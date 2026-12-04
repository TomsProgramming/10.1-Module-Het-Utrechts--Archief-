import { describe, expect, it } from 'vite-plus/test';
import {
    activeLocationAt,
    nextLocation,
    paragraphs,
    previousLocation,
} from '@/lib/locations';

const locations = [
    { id: 1, start: 0, end: 30 },
    { id: 2, start: 30, end: 60 },
    { id: 3, start: 50, end: 80 },
];

describe('activeLocationAt', () => {
    it('kiest de locatie waarvan het tijdvak loopt', () => {
        expect(activeLocationAt(locations, 10)?.id).toBe(1);
        expect(activeLocationAt(locations, 30)?.id).toBe(2);
    });

    it('laat bij overlap de laatst begonnen locatie winnen', () => {
        expect(activeLocationAt(locations, 55)?.id).toBe(3);
    });

    it('geeft null buiten alle tijdvakken', () => {
        expect(activeLocationAt(locations, 90)).toBeNull();
    });
});

describe('nextLocation en previousLocation', () => {
    it('springt naar de volgende plek', () => {
        expect(nextLocation(locations, 10)?.id).toBe(2);
        expect(nextLocation(locations, 70)).toBeNull();
    });

    it('gaat terug naar het begin van de huidige plek, of de vorige als je net begon', () => {
        expect(previousLocation(locations, 45)?.id).toBe(2);
        expect(previousLocation(locations, 31)?.id).toBe(1);
    });

    // De knoppen 'Vorige plek' en 'Volgende plek' staan uit als deze functies null geven (B1).
    it('heeft alleen in de eerste seconden van de film geen vorige plek', () => {
        expect(previousLocation(locations, 0)).toBeNull();
        expect(previousLocation(locations, 2)).toBeNull();
        expect(previousLocation(locations, 8)?.id).toBe(1);
    });

    it('heeft na de start van de laatste plek geen volgende plek meer', () => {
        expect(nextLocation(locations, 0)?.id).toBe(2);
        expect(nextLocation(locations, 50)).toBeNull();
        expect(nextLocation(locations, 80)).toBeNull();
    });
});

describe('paragraphs', () => {
    it('splitst tekst op witregels en negeert lege tekst', () => {
        expect(paragraphs('Eerste alinea.\n\nTweede alinea.')).toEqual([
            'Eerste alinea.',
            'Tweede alinea.',
        ]);
        expect(paragraphs('')).toEqual([]);
        expect(paragraphs(null)).toEqual([]);
    });
});
