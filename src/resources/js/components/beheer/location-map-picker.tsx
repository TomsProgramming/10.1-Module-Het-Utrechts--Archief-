import L from 'leaflet';
import { Ship } from 'lucide-react';
import { useEffect, useMemo, useRef } from 'react';
import {
    CircleMarker,
    MapContainer,
    Marker,
    Polyline,
    Tooltip,
    useMap,
    useMapEvents,
} from 'react-leaflet';
import { BaseLayer } from '@/components/map/base-layer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { Bounds, LocationKind, LocationSummary } from '@/lib/beheer-types';
import { locationIcon, toLatLngTuples } from '@/lib/map';
import { positionAt, toRoutePoints } from '@/lib/route';
import { clamp } from '@/lib/time';
import type { RouteTuple } from '@/lib/types';
import { Field, fieldProps } from './field';

type Props = {
    lat: number;
    lng: number;
    code: string;
    name: string;
    kind: LocationKind;
    route: RouteTuple[];
    others: LocationSummary[];
    bounds: Bounds;
    /** Tijdstip waarop de locatie in beeld komt: daar staat de boot op de route. */
    startTime: number;
    onChange: (lat: number, lng: number) => void;
    errors: { lat?: string; lng?: string };
};

const round = (value: number) => Math.round(value * 1e7) / 1e7;

/**
 * Plek op de kaart kiezen: tik op de kaart, sleep het punt, of neem de positie
 * van de boot op de starttijd over. De coördinaten zijn ook als getal in te vullen.
 */
export function LocationMapPicker({
    lat,
    lng,
    code,
    name,
    kind,
    route,
    others,
    bounds,
    startTime,
    onChange,
    errors,
}: Props) {
    const points = useMemo(() => toRoutePoints(route), [route]);
    const maxBounds = useMemo(
        () =>
            L.latLngBounds(
                [bounds.lat[0], bounds.lng[0]],
                [bounds.lat[1], bounds.lng[1]],
            ),
        [bounds],
    );
    const boatAtStart = positionAt(points, startTime);

    const set = (nextLat: number, nextLng: number) => {
        onChange(
            round(clamp(nextLat, bounds.lat[0], bounds.lat[1])),
            round(clamp(nextLng, bounds.lng[0], bounds.lng[1])),
        );
    };

    return (
        <div className="grid gap-3">
            <div className="relative isolate h-[22rem] overflow-hidden rounded-xl border lg:h-[26rem]">
                <MapContainer
                    center={[lat, lng]}
                    zoom={17}
                    minZoom={14}
                    maxZoom={20}
                    zoomSnap={0.5}
                    maxBounds={maxBounds.pad(0.1)}
                    attributionControl={false}
                    className="size-full"
                >
                    <BaseLayer type="osm" />
                    {points.length > 1 && (
                        <Polyline
                            positions={toLatLngTuples(points)}
                            pathOptions={{
                                color: '#455cc7',
                                weight: 4,
                                opacity: 0.7,
                                dashArray: '6 8',
                            }}
                        />
                    )}
                    {others.map((other) => (
                        <CircleMarker
                            key={other.id}
                            center={[other.lat, other.lng]}
                            radius={9}
                            pathOptions={{
                                color: '#ffffff',
                                weight: 2,
                                fillColor: '#1b1a17',
                                fillOpacity: 0.55,
                            }}
                            interactive
                        >
                            <Tooltip direction="top" offset={[0, -8]}>
                                {other.code} {other.name}
                            </Tooltip>
                        </CircleMarker>
                    ))}
                    <DraggableMarker
                        lat={lat}
                        lng={lng}
                        code={code || '?'}
                        name={name || 'Nieuwe locatie'}
                        kind={kind}
                        onMove={set}
                    />
                    <ClickToPlace onPlace={set} />
                    <KeepInView lat={lat} lng={lng} />
                </MapContainer>
                <p className="pointer-events-none absolute top-2 right-2 z-[500] rounded-md bg-background/90 px-2 py-1 text-xs font-medium shadow-sm">
                    Tik op de kaart of sleep het rode punt
                </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
                <Field id="lat" label="Breedtegraad" error={errors.lat}>
                    <Input
                        {...fieldProps('lat', errors.lat)}
                        type="number"
                        step={0.00001}
                        min={bounds.lat[0]}
                        max={bounds.lat[1]}
                        value={lat}
                        onChange={(event) =>
                            set(Number(event.target.value), lng)
                        }
                        className="font-mono tabular-nums"
                    />
                </Field>
                <Field id="lng" label="Lengtegraad" error={errors.lng}>
                    <Input
                        {...fieldProps('lng', errors.lng)}
                        type="number"
                        step={0.00001}
                        min={bounds.lng[0]}
                        max={bounds.lng[1]}
                        value={lng}
                        onChange={(event) =>
                            set(lat, Number(event.target.value))
                        }
                        className="font-mono tabular-nums"
                    />
                </Field>
                <Button
                    type="button"
                    variant="outline"
                    disabled={!boatAtStart}
                    onClick={() =>
                        boatAtStart && set(boatAtStart.lat, boatAtStart.lng)
                    }
                >
                    <Ship />
                    Positie van de boot bij start
                </Button>
            </div>
        </div>
    );
}

function DraggableMarker({
    lat,
    lng,
    code,
    name,
    kind,
    onMove,
}: {
    lat: number;
    lng: number;
    code: string;
    name: string;
    kind: LocationKind;
    onMove: (lat: number, lng: number) => void;
}) {
    const icon = useMemo(
        () =>
            locationIcon({
                code,
                name,
                kind,
                active: true,
                size: 44,
                action: 'Positie van',
            }),
        [code, name, kind],
    );

    return (
        <Marker
            position={[lat, lng]}
            icon={icon}
            draggable
            keyboard={false}
            zIndexOffset={1000}
            eventHandlers={{
                dragend: (event) => {
                    const position = (event.target as L.Marker).getLatLng();
                    onMove(position.lat, position.lng);
                },
            }}
        />
    );
}

function ClickToPlace({
    onPlace,
}: {
    onPlace: (lat: number, lng: number) => void;
}) {
    useMapEvents({
        click: (event) => onPlace(event.latlng.lat, event.latlng.lng),
    });

    return null;
}

/** Schuift de kaart mee als de coördinaten via de invoervelden buiten beeld raken. */
function KeepInView({ lat, lng }: { lat: number; lng: number }) {
    const map = useMap();
    const first = useRef(true);

    useEffect(() => {
        if (first.current) {
            first.current = false;

            return;
        }

        if (!map.getBounds().pad(-0.1).contains([lat, lng])) {
            map.panTo([lat, lng], {
                animate: !window.matchMedia('(prefers-reduced-motion: reduce)')
                    .matches,
            });
        }
    }, [map, lat, lng]);

    return null;
}
