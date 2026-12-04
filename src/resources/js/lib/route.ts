import type { LatLng, RoutePoint, RouteTuple } from '@/lib/types';

/**
 * Zet de compacte route uit de API om naar punten, gesorteerd op tijd.
 */
export function toRoutePoints(route: RouteTuple[]): RoutePoint[] {
    return route
        .map(([time, lat, lng]) => ({ time, lat, lng }))
        .sort((a, b) => a.time - b.time);
}

/**
 * Binair zoeken naar het segment rond tijdstip t:
 * points[i].time <= t < points[i + 1].time.
 * Werkt in O(log n), zodat dit elke frame kan zonder de app te vertragen.
 */
export function findSegment(points: RoutePoint[], t: number): number {
    let low = 0;
    let high = points.length - 2;

    while (low < high) {
        const mid = (low + high + 1) >> 1;

        if (points[mid].time <= t) {
            low = mid;
        } else {
            high = mid - 1;
        }
    }

    return Math.max(0, low);
}

/**
 * Positie van de boot op tijdstip t (in seconden), technisch ontwerp 7.4.
 * Tussen twee routepunten rekent de app de positie lineair uit.
 */
export function positionAt(points: RoutePoint[], t: number): LatLng | null {
    if (points.length === 0) {
        return null;
    }

    if (points.length === 1 || t <= points[0].time) {
        return { lat: points[0].lat, lng: points[0].lng };
    }

    const last = points[points.length - 1];

    if (t >= last.time) {
        return { lat: last.lat, lng: last.lng };
    }

    const i = findSegment(points, t);
    const a = points[i];
    const b = points[i + 1];
    const span = b.time - a.time;
    const f = span > 0 ? (t - a.time) / span : 0;

    return {
        lat: a.lat + (b.lat - a.lat) * f,
        lng: a.lng + (b.lng - a.lng) * f,
    };
}

/**
 * Kompasrichting van a naar b in graden (0 = noord, 90 = oost).
 */
export function bearing(a: LatLng, b: LatLng): number {
    const toRad = Math.PI / 180;
    const phi1 = a.lat * toRad;
    const phi2 = b.lat * toRad;
    const deltaLambda = (b.lng - a.lng) * toRad;
    const y = Math.sin(deltaLambda) * Math.cos(phi2);
    const x =
        Math.cos(phi1) * Math.sin(phi2) -
        Math.sin(phi1) * Math.cos(phi2) * Math.cos(deltaLambda);

    return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}

/**
 * Vaarrichting van de boot op tijdstip t: de richting van het huidige segment.
 */
export function headingAt(points: RoutePoint[], t: number): number {
    if (points.length < 2) {
        return 0;
    }

    const i = findSegment(
        points,
        Math.min(Math.max(t, points[0].time), points[points.length - 1].time),
    );

    return bearing(points[i], points[i + 1]);
}

/**
 * Het deel van de route dat de boot al heeft gevaren (voor de rode lijn op de kaart).
 */
export function travelledPath(points: RoutePoint[], t: number): LatLng[] {
    if (points.length === 0) {
        return [];
    }

    const current = positionAt(points, t);
    const passed = points.filter((point) => point.time <= t);

    return current ? [...passed, current] : passed;
}
