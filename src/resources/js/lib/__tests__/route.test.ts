import { describe, expect, it } from 'vite-plus/test';
import {
    findSegment,
    headingAt,
    positionAt,
    toRoutePoints,
    travelledPath,
} from '@/lib/route';

// Een rechte route van noord naar zuid, in drie stukken.
const points = toRoutePoints([
    [20, 52.09, 5.12],
    [0, 52.1, 5.12],
    [40, 52.08, 5.12],
]);

describe('toRoutePoints', () => {
    it('sorteert de punten op tijd', () => {
        expect(points.map((point) => point.time)).toEqual([0, 20, 40]);
    });
});

describe('findSegment', () => {
    it('vindt het segment rond een tijdstip met binair zoeken', () => {
        expect(findSegment(points, 0)).toBe(0);
        expect(findSegment(points, 19.9)).toBe(0);
        expect(findSegment(points, 20)).toBe(1);
        expect(findSegment(points, 39)).toBe(1);
    });
});

describe('positionAt', () => {
    it('rekent tussen twee punten lineair de positie uit', () => {
        expect(positionAt(points, 10)?.lat).toBeCloseTo(52.095, 6);
        expect(positionAt(points, 10)?.lng).toBe(5.12);
        expect(positionAt(points, 30)?.lat).toBeCloseTo(52.085, 6);
    });

    it('blijft op het eerste en laatste punt buiten de route', () => {
        expect(positionAt(points, -5)).toEqual({ lat: 52.1, lng: 5.12 });
        expect(positionAt(points, 999)).toEqual({ lat: 52.08, lng: 5.12 });
    });

    it('geeft null zonder route', () => {
        expect(positionAt([], 10)).toBeNull();
    });
});

describe('headingAt', () => {
    it('wijst naar het zuiden als de boot naar het zuiden vaart', () => {
        expect(headingAt(points, 10)).toBeCloseTo(180, 0);
    });
});

describe('travelledPath', () => {
    it('loopt van het begin tot de huidige positie', () => {
        const path = travelledPath(points, 30);

        expect(path).toHaveLength(3);
        expect(path[0]).toMatchObject({ lat: 52.1, lng: 5.12 });
        expect(path.at(-1)?.lat).toBeCloseTo(52.085, 6);
    });
});
