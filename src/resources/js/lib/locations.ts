import type { TourLocation } from '@/lib/types';

/**
 * De actieve locatie op tijdstip t: de tijd ligt tussen start en eind (technisch ontwerp 7.1).
 * Overlappen twee tijdvakken toch, dan wint de locatie die het laatst begon.
 */
export function activeLocationAt<T extends Pick<TourLocation, 'start' | 'end'>>(
    locations: T[],
    t: number,
): T | null {
    let active: T | null = null;

    for (const location of locations) {
        if (t >= location.start && t < location.end) {
            if (!active || location.start >= active.start) {
                active = location;
            }
        }
    }

    return active;
}

/**
 * Locaties gesorteerd op starttijd (de volgorde van de vaartocht).
 */
export function sortByStart<T extends Pick<TourLocation, 'start'>>(
    locations: T[],
): T[] {
    return [...locations].sort((a, b) => a.start - b.start);
}

/**
 * De volgende locatie na tijdstip t, of null aan het einde.
 */
export function nextLocation<T extends Pick<TourLocation, 'start'>>(
    locations: T[],
    t: number,
): T | null {
    return (
        sortByStart(locations).find((location) => location.start > t + 0.25) ??
        null
    );
}

/**
 * De vorige locatie. Ben je net in een locatie begonnen (minder dan 3 seconden),
 * dan ga je naar de locatie daarvoor, net als bij een muziekspeler.
 */
export function previousLocation<T extends Pick<TourLocation, 'start'>>(
    locations: T[],
    t: number,
): T | null {
    const earlier = sortByStart(locations).filter(
        (location) => location.start < t - 3,
    );

    return earlier.length > 0 ? earlier[earlier.length - 1] : null;
}

/**
 * Tekst uit het CMS is platte tekst met alinea's (geen HTML, technisch ontwerp 6.2).
 */
export function paragraphs(text: string | null | undefined): string[] {
    return (text ?? '')
        .split(/\n\s*\n/)
        .map((paragraph) => paragraph.trim())
        .filter(Boolean);
}
