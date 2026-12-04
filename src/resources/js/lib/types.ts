/**
 * Types voor de inhoud van de webapp (zie app/Http/Resources/TourResource.php).
 */

export type LatLng = { lat: number; lng: number };

/** Routepunt: op tijdstip `time` (seconden) is de boot op `lat`/`lng`. */
export type RoutePoint = LatLng & { time: number };

/** Zo komt de route uit de API: [tijd, breedtegraad, lengtegraad]. */
export type RouteTuple = [number, number, number];

export type TourImage = {
    id: number;
    url: string;
    thumb: string;
    alt: string;
    caption: string | null;
    sourceUrl: string | null;
    catalogNumber: string | null;
    maker: string | null;
    dating: string | null;
    license: string | null;
    width: number | null;
    height: number | null;
};

export type TourSound = {
    url: string;
    volume: number;
    loop: boolean;
};

export type TourLocation = {
    id: number;
    code: string;
    name: string;
    kind: 'brug' | 'plek';
    text: string;
    scene: string | null;
    start: number;
    end: number;
    lat: number;
    lng: number;
    sound: TourSound | null;
    images: TourImage[];
};

export type TourSettings = {
    title: string;
    introTitle: string;
    introText: string;
    colofonText: string;
    logo: string | null;
    video: {
        src: string | null;
        poster: string | null;
        subtitles: string | null;
        duration: number;
    };
    map: {
        type: 'osm' | 'historisch';
        historicImage: string | null;
        historicBounds: [[number, number], [number, number]] | null;
        center: [number, number];
    };
    idleTimeout: number;
    soundDefaultOn: boolean;
    ambientWater: boolean;
};

export type TourContent = {
    version: string;
    tour: TourSettings;
    route: RouteTuple[];
    locations: TourLocation[];
};
