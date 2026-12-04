<?php

return [

    /*
    | Kaartgebied: alleen coördinaten in de binnenstad van Utrecht zijn geldig.
    | Zo kan een typefout (bijvoorbeeld lat en lng omgedraaid) de kaart niet breken.
    */
    'bounds' => [
        'lat' => [52.080, 52.100],
        'lng' => [5.100, 5.140],
    ],

    /* Middelpunt van de kaart (tussen Gaardbrug en Stadhuisbrug). */
    'center' => [52.0900, 5.1205],

    /*
    | De film uit 1929 die met de app wordt meegeleverd (in public/). Deze speelt
    | altijd, tenzij een beheerder in het CMS een eigen film of link instelt.
    */
    'default_video' => 'media/oudegracht-1929.mp4',

    /* Hoeveel archiefbeelden er maximaal bij één locatie horen (technisch ontwerp 5.3). */
    'max_images' => 3,

    /* Maximale bestandsgroottes in kilobytes. */
    'uploads' => [
        'image' => 20 * 1024,
        'video' => 1024 * 1024,
        'sound' => 10 * 1024,
        'subtitles' => 512,
        'logo' => 2 * 1024,
        'historic_map' => 20 * 1024,
    ],

    /* Back-ups: zoveel dagelijkse back-ups worden bewaard. */
    'backups_keep' => 14,

    /* Eerste beheerder, aangemaakt door `php artisan oudegracht:installeer`. */
    'admin' => [
        'name' => env('ADMIN_NAME', 'Beheerder'),
        'email' => env('ADMIN_EMAIL'),
        'password' => env('ADMIN_PASSWORD'),
    ],

];
