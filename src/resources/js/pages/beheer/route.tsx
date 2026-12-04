import { Head, useForm } from '@inertiajs/react';
import L from 'leaflet';
import {
    Crosshair,
    Eye,
    MousePointerClick,
    Play,
    Save,
    Trash2,
    Undo2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
    CircleMarker,
    MapContainer,
    Marker,
    Polyline,
    Tooltip,
    useMapEvents,
} from 'react-leaflet';
import { CmsPlayer } from '@/components/beheer/cms-player';
import { ErrorSummary } from '@/components/beheer/field';
import { PageBody, PageHeader } from '@/components/beheer/page-header';
import { BaseLayer } from '@/components/map/base-layer';
import { Boat } from '@/components/tour/route-map';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { useUnsavedChanges } from '@/hooks/use-unsaved-changes';
import { useVideoClock } from '@/hooks/use-video-clock';
import type { Bounds, CmsTour } from '@/lib/beheer-types';
import { routeBounds, toLatLngTuples } from '@/lib/map';
import { clamp, formatTimePrecise } from '@/lib/time';
import type { RoutePoint } from '@/lib/types';
import { cn } from '@/lib/utils';
import { index, update } from '@/routes/beheer/route';

type Props = {
    tour: CmsTour;
    points: RoutePoint[];
    locations: {
        id: number;
        code: string;
        name: string;
        start_time: number;
        end_time: number;
        lat: number;
        lng: number;
    }[];
    bounds: Bounds;
};

const round = (value: number, decimals: number) =>
    Math.round(value * 10 ** decimals) / 10 ** decimals;
const sortPoints = (points: RoutePoint[]) =>
    [...points].sort((a, b) => a.time - b.time);

function pointIcon(label: number, selected: boolean): L.DivIcon {
    const size = selected ? 30 : 24;

    return L.divIcon({
        className: 'routepunt-icon',
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2],
        html: `<span class="grid size-full place-items-center rounded-full border-2 border-white text-[10px] font-bold text-white tabular-nums shadow-[0_2px_6px_rgb(0_0_0/0.35)] ${selected ? 'bg-hua-rood' : 'bg-hua-blauw'}" aria-hidden="true">${label}</span>`,
    });
}

/**
 * De route van de boot bewerken (technisch ontwerp 4.4): speel de film af, pauzeer en tik op de kaart
 * waar de boot op dat moment is. De webapp rekent tussen de punten de positie uit.
 */
export default function RouteEditor({
    tour,
    points: initialPoints,
    locations,
    bounds,
}: Props) {
    const { clock, videoRef, mode, paused } = useVideoClock({
        src: tour.video,
        duration: tour.duration,
        startPaused: true,
    });
    const form = useForm<{ points: RoutePoint[] }>({
        points: sortPoints(initialPoints),
    });
    const [adding, setAdding] = useState(true);
    const [selected, setSelected] = useState<number | null>(null);
    const [history, setHistory] = useState<RoutePoint[][]>([]);
    const points = form.data.points;

    useUnsavedChanges(form.isDirty && !form.processing);

    const maxBounds = useMemo(
        () =>
            L.latLngBounds(
                [bounds.lat[0], bounds.lng[0]],
                [bounds.lat[1], bounds.lng[1]],
            ),
        [bounds],
    );
    const initialView = useMemo(
        () =>
            routeBounds(initialPoints.length > 1 ? initialPoints : locations) ??
            maxBounds,
        [initialPoints, locations, maxBounds],
    );

    const change = (next: RoutePoint[]) => {
        setHistory((previous) => [...previous.slice(-49), points]);
        form.setData('points', sortPoints(next));
    };

    const addAt = (lat: number, lng: number) => {
        const time = round(clamp(clock.getTime(), 0, tour.duration), 1);
        const point = {
            time,
            lat: round(clamp(lat, bounds.lat[0], bounds.lat[1]), 7),
            lng: round(clamp(lng, bounds.lng[0], bounds.lng[1]), 7),
        };
        // Op hetzelfde tijdstip kan maar één punt staan: dat punt wordt verplaatst.
        change([
            ...points.filter(
                (existing) => Math.abs(existing.time - time) >= 0.05,
            ),
            point,
        ]);
        setSelected(time);
    };

    const move = (time: number, lat: number, lng: number) => {
        change(
            points.map((point) =>
                point.time === time
                    ? { ...point, lat: round(lat, 7), lng: round(lng, 7) }
                    : point,
            ),
        );
    };

    const remove = (time: number) => {
        change(points.filter((point) => point.time !== time));
        setSelected(null);
    };

    const undo = () => {
        const previous = history.at(-1);

        if (previous) {
            setHistory((stack) => stack.slice(0, -1));
            form.setData('points', previous);
        }
    };

    const preview = () => {
        clock.seek(points[0]?.time ?? 0);
        clock.play();
    };

    const seekTo = (time: number) => {
        clock.pause();
        clock.seek(time);
        setSelected(time);
    };

    const save = () => {
        form.submit(update(), {
            preserveScroll: true,
            onSuccess: () => setHistory([]),
        });
    };

    return (
        <>
            <Head title="Route" />
            <PageBody>
                <PageHeader
                    title="Route van de boot"
                    description="Speel de film af en pauzeer. Tik dan op de kaart waar de boot op dat moment vaart: er komt een routepunt op de huidige tijd. Tussen de punten rekent de webapp de positie zelf uit."
                    actions={
                        <>
                            <Button
                                type="button"
                                variant="ghost"
                                onClick={undo}
                                disabled={history.length === 0}
                            >
                                <Undo2 />
                                Ongedaan maken
                            </Button>
                            <Button
                                type="button"
                                size="lg"
                                onClick={save}
                                disabled={form.processing}
                                className="min-w-32"
                            >
                                {form.processing ? <Spinner /> : <Save />}
                                {form.processing ? 'Opslaan…' : 'Opslaan'}
                            </Button>
                        </>
                    }
                />

                {form.isDirty && (
                    <p
                        className="-mt-2 text-sm font-medium text-warning"
                        role="status"
                    >
                        Je hebt wijzigingen in de route die nog niet zijn
                        opgeslagen.
                    </p>
                )}
                <ErrorSummary errors={form.errors as Record<string, string>} />

                <div className="grid items-start gap-6 xl:grid-cols-2">
                    <div className="grid gap-4">
                        <CmsPlayer
                            clock={clock}
                            videoRef={videoRef}
                            mode={mode}
                            src={tour.video}
                            poster={tour.poster}
                            paused={paused}
                        />
                        <div className="flex flex-wrap gap-2">
                            <Button
                                type="button"
                                variant="secondary"
                                onClick={preview}
                                disabled={points.length < 2}
                            >
                                <Play />
                                Afspelen als voorbeeld
                            </Button>
                            <p className="self-center text-sm text-muted-foreground">
                                De rode boot laat zien hoe de route in de webapp
                                loopt.
                            </p>
                        </div>
                    </div>

                    <div className="grid gap-3">
                        <div className="relative isolate h-[26rem] overflow-hidden rounded-xl border xl:h-[32rem]">
                            <MapContainer
                                bounds={initialView}
                                boundsOptions={{ padding: [24, 24] }}
                                minZoom={14}
                                maxZoom={20}
                                zoomSnap={0.5}
                                maxBounds={maxBounds.pad(0.1)}
                                attributionControl={false}
                                className="size-full"
                                style={{
                                    cursor: adding ? 'crosshair' : undefined,
                                }}
                            >
                                <BaseLayer type="osm" />
                                {points.length > 1 && (
                                    <Polyline
                                        positions={toLatLngTuples(points)}
                                        pathOptions={{
                                            color: '#455cc7',
                                            weight: 4,
                                            opacity: 0.85,
                                        }}
                                    />
                                )}
                                {locations.map((location) => (
                                    <CircleMarker
                                        key={location.id}
                                        center={[location.lat, location.lng]}
                                        radius={10}
                                        pathOptions={{
                                            color: '#1b1a17',
                                            weight: 2,
                                            fillColor: '#ffffff',
                                            fillOpacity: 0.9,
                                        }}
                                        bubblingMouseEvents={false}
                                        eventHandlers={{
                                            click: () =>
                                                seekTo(location.start_time),
                                        }}
                                    >
                                        <Tooltip
                                            direction="top"
                                            offset={[0, -10]}
                                        >
                                            {location.code} {location.name} ·{' '}
                                            {formatTimePrecise(
                                                location.start_time,
                                            )}
                                        </Tooltip>
                                    </CircleMarker>
                                ))}
                                {points.map((point, position) => (
                                    <Marker
                                        key={`${point.time}`}
                                        position={[point.lat, point.lng]}
                                        icon={pointIcon(
                                            position + 1,
                                            selected === point.time,
                                        )}
                                        draggable
                                        keyboard={false}
                                        bubblingMouseEvents={false}
                                        eventHandlers={{
                                            click: () => seekTo(point.time),
                                            dragend: (event) => {
                                                const latLng = (
                                                    event.target as L.Marker
                                                ).getLatLng();
                                                move(
                                                    point.time,
                                                    latLng.lat,
                                                    latLng.lng,
                                                );
                                            },
                                        }}
                                    >
                                        <Tooltip
                                            direction="top"
                                            offset={[0, -12]}
                                        >
                                            Punt {position + 1} ·{' '}
                                            {formatTimePrecise(point.time)}
                                        </Tooltip>
                                    </Marker>
                                ))}
                                {points.length > 0 && (
                                    <Boat
                                        clock={clock}
                                        points={points}
                                        size={40}
                                    />
                                )}
                                <AddOnClick enabled={adding} onAdd={addAt} />
                            </MapContainer>
                            <p className="pointer-events-none absolute top-2 right-2 z-[500] rounded-md bg-background/90 px-2 py-1 text-xs font-medium shadow-sm">
                                {adding
                                    ? 'Tik op de kaart: nieuw punt op de huidige filmtijd'
                                    : 'Toevoegen staat uit; sleep punten om ze te verplaatsen'}
                            </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            <Button
                                type="button"
                                variant={adding ? 'default' : 'outline'}
                                size="sm"
                                aria-pressed={adding}
                                onClick={() => setAdding((value) => !value)}
                            >
                                <MousePointerClick />
                                Punten toevoegen: {adding ? 'aan' : 'uit'}
                            </Button>
                            <p className="text-xs text-muted-foreground">
                                Een punt slepen verplaatst het; klikken op een
                                punt zet de film op dat moment.
                            </p>
                        </div>
                    </div>
                </div>

                <section
                    className="rounded-xl border bg-card"
                    aria-labelledby="routepunten"
                >
                    <header className="flex flex-wrap items-baseline justify-between gap-2 border-b px-5 py-4">
                        <h2 id="routepunten" className="font-semibold">
                            Routepunten{' '}
                            <span className="font-normal text-muted-foreground tabular-nums">
                                ({points.length})
                            </span>
                        </h2>
                        <p className="text-xs text-muted-foreground">
                            Minimaal 2 punten. Gesorteerd op tijd in de film.
                        </p>
                    </header>
                    {points.length === 0 ? (
                        <p className="px-5 py-10 text-center text-sm text-muted-foreground">
                            Nog geen routepunten. Pauzeer de film en tik op de
                            kaart om te beginnen.
                        </p>
                    ) : (
                        <div className="max-h-[28rem] overflow-y-auto">
                            <table className="w-full text-sm">
                                <caption className="sr-only">
                                    Alle routepunten met tijd en coördinaten
                                </caption>
                                <thead className="sticky top-0 border-b bg-card text-left text-xs font-medium tracking-wide text-muted-foreground uppercase">
                                    <tr>
                                        <th
                                            scope="col"
                                            className="w-16 px-5 py-2.5"
                                        >
                                            Punt
                                        </th>
                                        <th scope="col" className="px-5 py-2.5">
                                            Tijd
                                        </th>
                                        <th scope="col" className="px-5 py-2.5">
                                            Breedtegraad
                                        </th>
                                        <th scope="col" className="px-5 py-2.5">
                                            Lengtegraad
                                        </th>
                                        <th scope="col" className="px-5 py-2.5">
                                            <span className="sr-only">
                                                Acties
                                            </span>
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {points.map((point, position) => (
                                        <tr
                                            key={point.time}
                                            className={cn(
                                                'transition-colors duration-150',
                                                selected === point.time &&
                                                    'bg-primary/5',
                                            )}
                                        >
                                            <td className="px-5 py-2 font-semibold tabular-nums">
                                                {position + 1}
                                            </td>
                                            <td className="px-5 py-2 font-mono tabular-nums">
                                                {formatTimePrecise(point.time)}
                                            </td>
                                            <td className="px-5 py-2 font-mono text-xs text-muted-foreground tabular-nums">
                                                {point.lat.toFixed(6)}
                                            </td>
                                            <td className="px-5 py-2 font-mono text-xs text-muted-foreground tabular-nums">
                                                {point.lng.toFixed(6)}
                                            </td>
                                            <td className="px-5 py-2">
                                                <div className="flex justify-end gap-1">
                                                    <Button
                                                        type="button"
                                                        size="sm"
                                                        variant="ghost"
                                                        onClick={() =>
                                                            seekTo(point.time)
                                                        }
                                                    >
                                                        <Eye />
                                                        Bekijk
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        size="sm"
                                                        variant="ghost"
                                                        onClick={() => {
                                                            const time = round(
                                                                clamp(
                                                                    clock.getTime(),
                                                                    0,
                                                                    tour.duration,
                                                                ),
                                                                1,
                                                            );

                                                            if (
                                                                !points.some(
                                                                    (other) =>
                                                                        other !==
                                                                            point &&
                                                                        Math.abs(
                                                                            other.time -
                                                                                time,
                                                                        ) <
                                                                            0.05,
                                                                )
                                                            ) {
                                                                change(
                                                                    points.map(
                                                                        (
                                                                            other,
                                                                        ) =>
                                                                            other ===
                                                                            point
                                                                                ? {
                                                                                      ...other,
                                                                                      time,
                                                                                  }
                                                                                : other,
                                                                    ),
                                                                );
                                                                setSelected(
                                                                    time,
                                                                );
                                                            }
                                                        }}
                                                        aria-label={`Tijd van punt ${position + 1} op de huidige filmtijd zetten`}
                                                    >
                                                        <Crosshair />
                                                        Tijd = nu
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        size="icon"
                                                        variant="ghost"
                                                        className="size-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
                                                        onClick={() =>
                                                            remove(point.time)
                                                        }
                                                        aria-label={`Punt ${position + 1} verwijderen`}
                                                    >
                                                        <Trash2 />
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>
            </PageBody>
        </>
    );
}

function AddOnClick({
    enabled,
    onAdd,
}: {
    enabled: boolean;
    onAdd: (lat: number, lng: number) => void;
}) {
    useMapEvents({
        click: (event) => {
            if (enabled) {
                onAdd(event.latlng.lat, event.latlng.lng);
            }
        },
    });

    return null;
}

RouteEditor.layout = {
    breadcrumbs: [{ title: 'Route', href: index() }],
};
