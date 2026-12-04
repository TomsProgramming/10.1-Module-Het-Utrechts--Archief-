import L from 'leaflet';
import { LocateFixed, Minus, Plus, Route } from 'lucide-react';
import type { RefObject } from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { MapContainer, Marker, Polyline, useMap } from 'react-leaflet';
import { BaseLayer } from '@/components/map/base-layer';
import type { Clock } from '@/hooks/use-video-clock';
import { useClockFrame } from '@/hooks/use-video-clock';
import {
    boatIcon,
    FOLLOW_ZOOM,
    locationIcon,
    routeBounds,
    toLatLngTuples,
    touchTargetSize,
    UTRECHT_BOUNDS,
} from '@/lib/map';
import { headingAt, positionAt, travelledPath } from '@/lib/route';
import type { RoutePoint, TourLocation, TourSettings } from '@/lib/types';
import { KioskButton } from './kiosk-button';

type Props = {
    clock: Clock;
    points: RoutePoint[];
    locations: TourLocation[];
    active: TourLocation | null;
    settings: TourSettings['map'];
    following: boolean;
    onFollowingChange: (following: boolean) => void;
    onSelect: (location: TourLocation) => void;
};

/** Na zoveel seconden zonder slepen volgt de kaart de boot weer (technisch ontwerp 7.1). */
const RESUME_AFTER_MS = 5000;

/**
 * Kaart die meeloopt met de film: de boot vaart over de route en de kaart schuift mee.
 */
export function RouteMap({
    clock,
    points,
    locations,
    active,
    settings,
    following,
    onFollowingChange,
    onSelect,
}: Props) {
    const [size, setSize] = useState(touchTargetSize);
    // Staat aan zolang de app zelf de kaart beweegt (knoppen, terug naar de boot).
    const animating = useRef(false);
    const start = positionAt(points, clock.getTime()) ?? {
        lat: settings.center[0],
        lng: settings.center[1],
    };

    useEffect(() => {
        const onResize = () => setSize(touchTargetSize());
        window.addEventListener('resize', onResize);

        return () => window.removeEventListener('resize', onResize);
    }, []);

    return (
        <div className="relative isolate min-h-0 overflow-hidden rounded-[clamp(0.75rem,1vw,2rem)] bg-[#e9e4d8] shadow-[inset_0_0_0_1px_rgb(27_26_23/0.08)]">
            <MapContainer
                center={[start.lat, start.lng]}
                zoom={FOLLOW_ZOOM}
                minZoom={15}
                maxZoom={20}
                zoomSnap={0.25}
                zoomDelta={0.5}
                zoomControl={false}
                attributionControl={false}
                maxBounds={UTRECHT_BOUNDS.pad(0.2)}
                maxBoundsViscosity={0.8}
                className="size-full"
                aria-label="Kaart van de Oudegracht met de route van de boot"
            >
                <BaseLayer
                    type={settings.type}
                    historicImage={settings.historicImage}
                    historicBounds={settings.historicBounds}
                />

                {points.length > 1 && (
                    <>
                        <Polyline
                            positions={toLatLngTuples(points)}
                            pathOptions={{
                                color: '#1b1a17',
                                weight: 4,
                                opacity: 0.45,
                                dashArray: '1 9',
                                lineCap: 'round',
                                interactive: false,
                            }}
                        />
                        <TravelledLine clock={clock} points={points} />
                    </>
                )}

                {locations.map((location) => (
                    <Marker
                        key={location.id}
                        position={[location.lat, location.lng]}
                        icon={locationIcon({
                            ...location,
                            active: active?.id === location.id,
                            size,
                        })}
                        zIndexOffset={active?.id === location.id ? 500 : 0}
                        keyboard
                        title={`${location.code} ${location.name}`}
                        eventHandlers={{
                            click: () => {
                                onSelect(location);
                                onFollowingChange(true);
                            },
                        }}
                    />
                ))}

                {points.length > 0 && (
                    <Boat clock={clock} points={points} size={size} />
                )}

                <FollowController
                    clock={clock}
                    points={points}
                    following={following}
                    onFollowingChange={onFollowingChange}
                    animating={animating}
                />
                <MapButtons
                    points={points}
                    following={following}
                    onFollowingChange={onFollowingChange}
                    animating={animating}
                />
            </MapContainer>
        </div>
    );
}

/**
 * De boot: elke frame direct verplaatst via de Leaflet-marker (geen React-render).
 */
export function Boat({
    clock,
    points,
    size,
}: {
    clock: Clock;
    points: RoutePoint[];
    size: number;
}) {
    const markerRef = useRef<L.Marker | null>(null);
    const icon = useMemo(() => boatIcon(Math.round(size * 1.15)), [size]);
    const initial = positionAt(points, clock.getTime());

    useClockFrame(clock, (time) => {
        const marker = markerRef.current;
        const position = positionAt(points, time);

        if (!marker || !position) {
            return;
        }

        marker.setLatLng(position);

        const boat = marker.getElement()?.querySelector<SVGElement>('.boot');

        if (boat) {
            boat.style.transform = `rotate(${headingAt(points, time)}deg)`;
        }
    });

    if (!initial) {
        return null;
    }

    return (
        <Marker
            ref={markerRef}
            position={[initial.lat, initial.lng]}
            icon={icon}
            interactive={false}
            keyboard={false}
            zIndexOffset={1000}
        />
    );
}

/**
 * Het stuk dat al gevaren is, in rood. Een paar keer per seconde bijwerken is genoeg.
 */
function TravelledLine({
    clock,
    points,
}: {
    clock: Clock;
    points: RoutePoint[];
}) {
    const lineRef = useRef<L.Polyline | null>(null);
    const last = useRef(0);

    useClockFrame(clock, (time) => {
        const now = performance.now();

        if (!lineRef.current || now - last.current < 120) {
            return;
        }

        last.current = now;
        lineRef.current.setLatLngs(toLatLngTuples(travelledPath(points, time)));
    });

    return (
        <Polyline
            ref={lineRef}
            positions={toLatLngTuples(travelledPath(points, clock.getTime()))}
            pathOptions={{
                color: '#d72f19',
                weight: 6,
                opacity: 0.95,
                lineCap: 'round',
                lineJoin: 'round',
                interactive: false,
            }}
        />
    );
}

/**
 * Laat de kaart de boot volgen. Versleept of zoomt de bezoeker zelf, dan stopt het volgen
 * en gaat het na 5 seconden vanzelf weer verder.
 */
function FollowController({
    clock,
    points,
    following,
    onFollowingChange,
    animating,
}: {
    clock: Clock;
    points: RoutePoint[];
    following: boolean;
    onFollowingChange: (following: boolean) => void;
    animating: RefObject<boolean>;
}) {
    const map = useMap();
    const resumeTimer = useRef(0);
    const reducedMotion = useMemo(
        () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
        [],
    );

    // Bezoeker sleept of knijpt: volgen pauzeren en na 5 seconden hervatten.
    useEffect(() => {
        const onUserMove = () => {
            onFollowingChange(false);
            window.clearTimeout(resumeTimer.current);
        };

        const onUserMoveEnd = () => {
            window.clearTimeout(resumeTimer.current);
            resumeTimer.current = window.setTimeout(
                () => onFollowingChange(true),
                RESUME_AFTER_MS,
            );
        };

        const onZoomStart = () => {
            if (!animating.current) {
                onUserMove();
            }
        };

        const onZoomEnd = () => {
            if (!animating.current) {
                onUserMoveEnd();
            }
        };

        map.on('dragstart', onUserMove);
        map.on('dragend', onUserMoveEnd);
        map.on('zoomstart', onZoomStart);
        map.on('zoomend', onZoomEnd);

        return () => {
            map.off('dragstart', onUserMove);
            map.off('dragend', onUserMoveEnd);
            map.off('zoomstart', onZoomStart);
            map.off('zoomend', onZoomEnd);
            window.clearTimeout(resumeTimer.current);
        };
    }, [map, onFollowingChange, animating]);

    // Volgen weer aan: rustig terug naar de boot.
    useEffect(() => {
        if (!following) {
            return;
        }

        window.clearTimeout(resumeTimer.current);
        const position = positionAt(points, clock.getTime());

        if (!position) {
            return;
        }

        animating.current = true;
        map.once('moveend', () => {
            animating.current = false;
        });
        map.setView(position, Math.max(map.getZoom(), FOLLOW_ZOOM - 0.5), {
            animate: !reducedMotion,
            duration: 0.7,
        });
    }, [following, map, points, clock, reducedMotion, animating]);

    // Elke frame een klein stukje meeschuiven (alleen de kaartlaag verschuift: goedkoop).
    useClockFrame(clock, (time) => {
        if (!following || animating.current) {
            return;
        }

        const position = positionAt(points, time);

        if (!position) {
            return;
        }

        const point = map.latLngToContainerPoint(position);
        const center = map.getSize().divideBy(2);
        const offset = point.subtract(center);

        if (reducedMotion) {
            // Minder beweging: alleen verschuiven als de boot bijna uit beeld vaart.
            const margin = map.getSize().multiplyBy(0.3);

            if (
                Math.abs(offset.x) > margin.x ||
                Math.abs(offset.y) > margin.y
            ) {
                map.panTo(position, { animate: false });
            }

            return;
        }

        if (Math.abs(offset.x) >= 1 || Math.abs(offset.y) >= 1) {
            map.panBy(offset, { animate: false, noMoveStart: true });
        }
    });

    return null;
}

/**
 * Grote knoppen op de kaart: inzoomen, uitzoomen, de hele route en de boot volgen.
 * Wat met slepen kan, kan ook met knoppen (WCAG 2.5).
 */
function MapButtons({
    points,
    following,
    onFollowingChange,
    animating,
}: {
    points: RoutePoint[];
    following: boolean;
    onFollowingChange: (following: boolean) => void;
    animating: RefObject<boolean>;
}) {
    const map = useMap();
    const container = useRef<HTMLDivElement>(null);

    // Een beweging van de app zelf telt niet als slepen door de bezoeker.
    const programmatic = (move: () => void) => {
        animating.current = true;
        map.once('moveend', () => {
            animating.current = false;
        });
        move();
    };

    // Klikken en slepen op de knoppen niet doorgeven aan de kaart.
    useEffect(() => {
        if (container.current) {
            L.DomEvent.disableClickPropagation(container.current);
            L.DomEvent.disableScrollPropagation(container.current);
        }
    }, []);

    const zoom = (delta: number) => {
        const next = Math.min(
            Math.max(map.getZoom() + delta, map.getMinZoom()),
            map.getMaxZoom(),
        );

        if (next !== map.getZoom()) {
            programmatic(() => map.setZoom(next));
        }
    };

    const showRoute = () => {
        const bounds = routeBounds(points);
        onFollowingChange(false);

        if (bounds) {
            programmatic(() => map.fitBounds(bounds, { padding: [32, 32] }));
        }
    };

    return (
        <div
            ref={container}
            className="absolute top-[clamp(0.5rem,0.8vw,1.75rem)] right-[clamp(0.5rem,0.8vw,1.75rem)] z-[1000] flex flex-col items-end gap-[clamp(0.375rem,0.5vw,1rem)]"
        >
            <div className="flex flex-col overflow-hidden rounded-full bg-white shadow-[0_0_0_1px_rgb(27_26_23/0.1),0_4px_14px_-6px_rgb(27_26_23/0.3)]">
                <KioskButton
                    variant="ghost"
                    size="icon"
                    className="rounded-none"
                    onClick={() => zoom(0.5)}
                    aria-label="Inzoomen"
                >
                    <Plus aria-hidden="true" />
                </KioskButton>
                <span className="mx-[22%] h-px bg-inkt/10" aria-hidden="true" />
                <KioskButton
                    variant="ghost"
                    size="icon"
                    className="rounded-none"
                    onClick={() => zoom(-0.5)}
                    aria-label="Uitzoomen"
                >
                    <Minus aria-hidden="true" />
                </KioskButton>
            </div>
            {following ? (
                <KioskButton variant="soft" size="compact" onClick={showRoute}>
                    <Route aria-hidden="true" />
                    Hele route
                </KioskButton>
            ) : (
                <KioskButton
                    variant="primary"
                    size="compact"
                    onClick={() => onFollowingChange(true)}
                    className="animate-in duration-200 fade-in-0 zoom-in-95"
                >
                    <LocateFixed aria-hidden="true" />
                    Volg de boot
                </KioskButton>
            )}
        </div>
    );
}
