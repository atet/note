// INCREMENT THIS VERSION NUMBER EVERY TIME YOU UPDATE YOUR HTML/JS/CSS!
const CACHE_NAME = 'notes-cache-v2'; 

const ASSETS_TO_CACHE = [
    './', // Good practice to cache the root path
    './index.html',
    './manifest.json'
];

// Install event: Cache files and bypass waiting phase
self.addEventListener('install', event => {
    // Force this new service worker to become the active one immediately
    self.skipWaiting(); 
    
    event.waitUntil(
        caches.open(CACHE_NAME)
        .then(cache => cache.addAll(ASSETS_TO_CACHE))
    );
});

// Activate event: Clean up old caches and take control
self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys().then(cacheNames => {
            return Promise.all(
                cacheNames.map(cache => {
                    // If the cache name doesn't match our current version, delete it
                    if (cache !== CACHE_NAME) {
                        console.log('Deleting stale cache:', cache);
                        return caches.delete(cache);
                    }
                })
            );
        })
        // Ensure the new service worker immediately intercepts requests 
        // without requiring the user to refresh the page.
        .then(() => self.clients.claim()) 
    );
});

// Fetch event: Serve from cache if offline
self.addEventListener('fetch', event => {
    event.respondWith(
        caches.match(event.request)
        .then(response => {
            // Return cached version or fetch from network
            return response || fetch(event.request);
        })
    );
});