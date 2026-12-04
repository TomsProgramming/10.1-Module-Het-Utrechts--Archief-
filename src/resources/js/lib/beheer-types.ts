import type { RouteTuple } from '@/lib/types';

/** Gegevens die het CMS van de server krijgt (zie de Beheer-controllers). */

export type LocationKind = 'brug' | 'plek';

export type LocationSummary = {
    id: number;
    code: string;
    name: string;
    kind: LocationKind;
    start_time: number;
    end_time: number;
    lat: number;
    lng: number;
    is_published: boolean;
};

export type LocationListItem = LocationSummary & {
    thumb: string | null;
    imageCount: number;
    missing: string[];
    updatedAt: string | null;
    editor: string | null;
};

export type CmsImage = {
    id: number;
    url: string;
    thumb: string;
    alt: string;
    caption: string | null;
    source_url: string | null;
    catalog_number: string | null;
    maker: string | null;
    dating: string | null;
    license: string | null;
    isExternal: boolean;
};

export type LocationDetail = LocationSummary & {
    text: string | null;
    scene_description: string | null;
    needs_review: boolean;
    sound_id: number | null;
    images: CmsImage[];
    missing: string[];
};

export type CmsTour = {
    video: string | null;
    poster: string | null;
    duration: number;
};

export type Bounds = {
    lat: [number, number];
    lng: [number, number];
};

export type Option<T extends string = string> = {
    value: T;
    label: string;
};

export type LocationFormProps = {
    tour: CmsTour;
    route: RouteTuple[];
    otherLocations: LocationSummary[];
    sounds: { id: number; name: string }[];
    kinds: Option<LocationKind>[];
    bounds: Bounds;
    maxImages: number;
    location: LocationDetail | null;
    defaults: {
        start_time: number;
        end_time: number;
        lat: number;
        lng: number;
    } | null;
};

/** Leesbare namen voor wat er nog ontbreekt aan een locatie. */
export const MISSING_LABELS: Record<string, string> = {
    tekst: 'Tekst ontbreekt',
    afbeelding: 'Geen archiefbeeld',
    'alt-tekst': 'Alt-tekst ontbreekt',
    tijdvak: 'Tijdvak klopt niet',
    'controle tekst door HUA': 'Tekst nog controleren',
};

export function missingLabel(key: string): string {
    return MISSING_LABELS[key] ?? key;
}

/** Datum en tijd in het Nederlands, bijvoorbeeld "4 dec. 2026, 14:03". */
export function formatDateTime(iso: string | null): string {
    if (!iso) {
        return '–';
    }

    return new Intl.DateTimeFormat('nl-NL', {
        dateStyle: 'medium',
        timeStyle: 'short',
    }).format(new Date(iso));
}

export function formatDate(iso: string | null): string {
    if (!iso) {
        return '–';
    }

    return new Intl.DateTimeFormat('nl-NL', { dateStyle: 'long' }).format(
        new Date(iso),
    );
}

/** "zojuist", "5 minuten geleden", "gisteren" … */
export function relativeTime(iso: string | null): string {
    if (!iso) {
        return '–';
    }

    const seconds = (new Date(iso).getTime() - Date.now()) / 1000;
    const formatter = new Intl.RelativeTimeFormat('nl-NL', { numeric: 'auto' });
    const units: [Intl.RelativeTimeFormatUnit, number][] = [
        ['year', 31536000],
        ['month', 2592000],
        ['week', 604800],
        ['day', 86400],
        ['hour', 3600],
        ['minute', 60],
    ];

    for (const [unit, size] of units) {
        if (Math.abs(seconds) >= size) {
            return formatter.format(Math.round(seconds / size), unit);
        }
    }

    return 'zojuist';
}
