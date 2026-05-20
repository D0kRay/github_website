/**
 * Service Worker — Offline caching & PWA support
 */

const CACHE_NAME = 'dokray-v2';
const STATIC_ASSETS = [
    '/github_website/',
    '/github_website/index.html',
    '/github_website/css/style.css',
    '/github_website/js/app.js',
    '/github_website/manifest.json',
    '/github_website/assets/icons/favicon.svg',
];

// Install — cache static assets
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            return cache.addAll(STATIC_ASSETS);
        })
    );
    self.skipWaiting();
});

// Activate — clean old caches
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((keys) => {
            return Promise.all(
                keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
            );
        })
    );
    self.clients.claim();
});

// Fetch — network-first with cache fallback
self.addEventListener('fetch', (event) => {
    const { request } = event;

    // Skip non-GET requests
    if (request.method !== 'GET') return;

    // Skip external requests (CDN resources)
    if (!request.url.startsWith(self.location.origin)) return;

    event.respondWith(
        fetch(request)
            .then((response) => {
                // Clone and cache successful responses
                if (response.ok) {
                    const clone = response.clone();
                    caches.open(CACHE_NAME).then((cache) => {
                        cache.put(request, clone);
                    });
                }
                return response;
            })
            .catch(() => {
                // Fallback to cache
                return caches.match(request).then((cached) => {
                    if (cached) return cached;
                    // For navigation requests, return index.html (SPA)
                    if (request.mode === 'navigate') {
                        return caches.match('/github_website/index.html');
                    }
                    return new Response('Offline', { status: 503 });
                });
            })
    );
});
