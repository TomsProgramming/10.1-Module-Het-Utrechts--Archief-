/*
 * Service worker van de webapp (technisch ontwerp 7.1, T23).
 * Bewaart de app, de inhoud, de beelden, de geluiden en de kaarttegels, zodat de app
 * blijft werken als het internet even wegvalt. Het CMS (/beheer) wordt nooit bewaard.
 */
const VERSION = 'oudegracht-v1';
const SHELL = `${VERSION}-app`;
const MEDIA = `${VERSION}-media`;
const MAX_MEDIA = 600;

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches
            .open(SHELL)
            .then((cache) =>
                cache.addAll(['/', '/api/tour', '/ondertitels.vtt']),
            )
            .catch(() => undefined)
            .then(() => self.skipWaiting()),
    );
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches
            .keys()
            .then((keys) =>
                Promise.all(
                    keys
                        .filter((key) => !key.startsWith(VERSION))
                        .map((key) => caches.delete(key)),
                ),
            )
            .then(() => self.clients.claim()),
    );
});

self.addEventListener('fetch', (event) => {
    const request = event.request;

    // Inertia-verzoeken (JSON) niet onder de pagina-adressen bewaren.
    if (request.method !== 'GET' || request.headers.has('x-inertia')) {
        return;
    }

    const url = new URL(request.url);

    // Nooit het CMS, inloggen of de versiecontrole bewaren.
    if (
        url.origin === self.location.origin &&
        (url.pathname.startsWith('/beheer') ||
            url.pathname.startsWith('/login') ||
            url.pathname.startsWith('/logout') ||
            url.pathname.startsWith('/settings') ||
            url.pathname === '/api/tour/versie' ||
            url.pathname === '/up')
    ) {
        return;
    }

    // De video gebruikt range requests; die laat de browser zelf bufferen.
    if (
        request.headers.has('range') ||
        url.pathname.startsWith('/storage/video/') ||
        url.pathname.startsWith('/media/')
    ) {
        return;
    }

    // Pagina en inhoud: eerst het netwerk (altijd actueel), anders de bewaarde versie.
    if (
        url.origin === self.location.origin &&
        (url.pathname === '/' ||
            url.pathname === '/api/tour' ||
            url.pathname === '/ondertitels.vtt')
    ) {
        event.respondWith(networkFirst(request, SHELL));

        return;
    }

    // Gebouwde bestanden hebben een unieke naam: bewaren en direct gebruiken.
    if (
        url.origin === self.location.origin &&
        url.pathname.startsWith('/build/')
    ) {
        event.respondWith(cacheFirst(request, SHELL));

        return;
    }

    // Beelden, geluiden en kaarttegels.
    if (
        (url.origin === self.location.origin &&
            url.pathname.startsWith('/storage/')) ||
        url.hostname === 'images.memorix.nl' ||
        url.hostname.endsWith('tile.openstreetmap.org')
    ) {
        event.respondWith(cacheFirst(request, MEDIA, true));
    }
});

async function networkFirst(request, cacheName) {
    const cache = await caches.open(cacheName);

    try {
        const response = await fetch(request);

        if (response.ok) {
            cache.put(request, response.clone());
        }

        return response;
    } catch (error) {
        const cached = await cache.match(request, { ignoreVary: true });

        if (cached) {
            return cached;
        }

        throw error;
    }
}

async function cacheFirst(request, cacheName, trim = false) {
    const cache = await caches.open(cacheName);
    const cached = await cache.match(request);

    if (cached) {
        return cached;
    }

    const response = await fetch(request);

    // Ook "opaque" antwoorden van andere sites (beeldbank, kaarttegels) bewaren.
    if (response.ok || response.type === 'opaque') {
        await cache.put(request, response.clone());

        if (trim) {
            trimCache(cache);
        }
    }

    return response;
}

async function trimCache(cache) {
    const keys = await cache.keys();

    if (keys.length > MAX_MEDIA) {
        await Promise.all(
            keys
                .slice(0, keys.length - MAX_MEDIA)
                .map((key) => cache.delete(key)),
        );
    }
}
