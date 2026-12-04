import L from 'leaflet';
import type { LatLng, RoutePoint } from '@/lib/types';

/** Kaartgebied: de binnenstad van Utrecht (zelfde grenzen als in config/oudegracht.php). */
export const UTRECHT_BOUNDS = L.latLngBounds([52.08, 5.1], [52.1, 5.14]);

/** Zoomniveau waarop de boot gevolgd wordt: de punten bij de Gaardbrug liggen dan niet over elkaar. */
export const FOLLOW_ZOOM = 18.5;

export const OSM_TILES = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';

/** Bronvermelding zonder links: in de kioskmodus kan een bezoeker niet van de app weg. */
export const OSM_ATTRIBUTION = '© OpenStreetMap-bijdragers';

export function escapeHtml(value: string): string {
    return value
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

/**
 * Grootte van een aanraakpunt op de kaart: minimaal 48 pixels, groter op een groot digibord.
 */
export function touchTargetSize(): number {
    if (typeof window === 'undefined') {
        return 48;
    }

    return Math.round(Math.min(Math.max(window.innerWidth * 0.027, 48), 104));
}

type MarkerOptions = {
    code: string;
    name: string;
    kind: 'brug' | 'plek';
    active?: boolean;
    size?: number;
    /** Tekst voor schermlezers, bijvoorbeeld "Ga naar". */
    action?: string;
};

/**
 * Genummerd kaartpunt. Bruggen zijn donker, plekken langs de gracht wit; de actieve plek is rood.
 * Namen komen uit het CMS en worden geëscaped, want Leaflet zet dit als HTML op de pagina.
 */
export function locationIcon({
    code,
    name,
    kind,
    active = false,
    size = touchTargetSize(),
    action = 'Ga naar',
}: MarkerOptions): L.DivIcon {
    const base =
        'kaartpunt grid size-full place-items-center rounded-full border-[3px] font-bold leading-none tabular-nums shadow-[0_3px_10px_-2px_rgb(0_0_0/0.35)]';
    const colors = active
        ? 'border-white bg-hua-rood text-white'
        : kind === 'brug'
          ? 'border-white bg-inkt text-white'
          : 'border-inkt bg-white text-inkt';

    return L.divIcon({
        className: 'kaartpunt-icon',
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2],
        html: `<span class="${base} ${colors}" data-active="${active}" style="font-size:${Math.round(size * 0.36)}px" aria-hidden="true">${escapeHtml(code)}</span><span class="sr-only">${escapeHtml(`${action} ${code} ${name}`)}</span>`,
    });
}

/**
 * Bootje van bovenaf gezien; de punt wijst naar het noorden en draait mee met de vaarrichting.
 */
export function boatIcon(
    size = Math.round(touchTargetSize() * 1.15),
): L.DivIcon {
    return L.divIcon({
        className: 'boot-icon',
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2],
        html: `<span class="relative grid size-full place-items-center" aria-hidden="true">
            <span class="boot-golf absolute inset-[12%] rounded-full bg-hua-rood/35"></span>
            <svg class="boot relative size-[78%] drop-shadow-[0_3px_4px_rgb(0_0_0/0.35)]" viewBox="0 0 24 24">
                <path d="M12 1.5c3.1 3 4.6 7 4.6 11.6v6.4a2.9 2.9 0 0 1-2.9 2.9h-3.4a2.9 2.9 0 0 1-2.9-2.9v-6.4C7.4 8.5 8.9 4.5 12 1.5Z" fill="#d72f19" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/>
                <path d="M9.4 13.2h5.2M9.4 17h5.2" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity=".9"/>
            </svg>
        </span>`,
    });
}

export function routeBounds(points: LatLng[]): L.LatLngBounds | null {
    if (points.length === 0) {
        return null;
    }

    return L.latLngBounds(
        points.map((point) => [point.lat, point.lng] as [number, number]),
    );
}

export function toLatLngTuples(
    points: Array<LatLng | RoutePoint>,
): [number, number][] {
    return points.map((point) => [point.lat, point.lng]);
}
