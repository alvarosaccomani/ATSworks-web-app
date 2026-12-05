const CACHE_NAME = 'ATSWorks-web-app-cache-v1.0.8';
const PRECACHE_URLS = [
  '/index.html'
];

const IMMUTABLE_BUNDLE_PATTERN = /^\/[^/]+-[A-Z0-9]{8}\.(?:js|mjs|css)$/;
const STATIC_ASSET_PATTERN = /\.(?:js|mjs|css|png|jpg|jpeg|gif|svg|webp|ico|woff|woff2|ttf|eot|otf|webmanifest)$/i;

function isNavigationRequest(request, url) {
  return (
    request.mode === 'navigate' ||
    request.destination === 'document' ||
    url.pathname === '/' ||
    url.pathname === '/index.html'
  );
}

function isImmutableAssetPath(pathname) {
  return IMMUTABLE_BUNDLE_PATTERN.test(pathname) || pathname.startsWith('/media/');
}

function isStaticAssetRequest(request, url) {
  return (
    STATIC_ASSET_PATTERN.test(url.pathname) ||
    ['script', 'style', 'image', 'font', 'manifest'].includes(request.destination)
  );
}

function isBypassedPath(pathname) {
  return (
    pathname === '/service-worker.js' ||
    pathname === '/api' ||
    pathname.startsWith('/api/') ||
    pathname === '/socket.io' ||
    pathname.startsWith('/socket.io/')
  );
}

function isCacheableResponse(response) {
  return Boolean(response && response.status === 200 && response.type === 'basic');
}

function isHtmlResponse(response) {
  const contentType = response.headers.get('content-type') || '';
  return contentType.includes('text/html');
}

// Listen for SKIP_WAITING message to activate the waiting worker on user confirmation
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

// Install: precache the application shell with a fresh network fetch
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return Promise.all(
        PRECACHE_URLS.map((url) =>
          fetch(new Request(url, { cache: 'reload' })).then((response) => {
            if (isCacheableResponse(response) && isHtmlResponse(response)) {
              return cache.put(url, response);
            }
            return undefined;
          })
        )
      );
    })
  );
});

// Activate: remove old caches and take control of open clients
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames
            .filter((cacheName) => cacheName !== CACHE_NAME)
            .map((cacheName) => caches.delete(cacheName))
        );
      })
      .then(() => self.clients.claim())
  );
});

// Fetch: network-first for navigations & unhashed static assets, cache-first only for immutable hashed assets
self.addEventListener('fetch', (event) => {
  const { request } = event;

  if (request.method !== 'GET') {
    return;
  }

  const url = new URL(request.url);

  if (url.origin !== self.location.origin || isBypassedPath(url.pathname)) {
    return;
  }

  if (isNavigationRequest(request, url)) {
    event.respondWith(
      fetch(request)
        .then((networkResponse) => {
          if (isCacheableResponse(networkResponse) && isHtmlResponse(networkResponse)) {
            const responseToCache = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put('/index.html', responseToCache);
            });
          }
          return networkResponse;
        })
        .catch(() =>
          caches.match('/index.html').then((cachedResponse) => cachedResponse || Response.error())
        )
    );
    return;
  }

  if (isImmutableAssetPath(url.pathname)) {
    event.respondWith(
      caches.match(request).then((cachedResponse) => {
        if (cachedResponse) {
          return cachedResponse;
        }

        return fetch(request).then((networkResponse) => {
          if (isCacheableResponse(networkResponse)) {
            const responseToCache = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(request, responseToCache);
            });
          }
          return networkResponse;
        });
      })
    );
    return;
  }

  if (isStaticAssetRequest(request, url)) {
    event.respondWith(
      fetch(request)
        .then((networkResponse) => {
          if (isCacheableResponse(networkResponse)) {
            const responseToCache = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(request, responseToCache);
            });
          }
          return networkResponse;
        })
        .catch(() =>
          caches.match(request).then((cachedResponse) => cachedResponse || Response.error())
        )
    );
  }
});
