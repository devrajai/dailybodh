// Works under any deploy path (root or /dailybodh/) by deriving the base
// from this script's own URL, e.g. https://host/dailybodh/sw.js -> /dailybodh/.
const BASE = new URL('./', self.location.href).pathname;
const INDEX_URL = `${BASE}index.html`;
const CACHE_NAME = 'dailybodh-astro-v12';
const CORE_ASSETS = [
  BASE,
  INDEX_URL,
  `${BASE}manifest.webmanifest`,
  `${BASE}favicon.svg`,
  `${BASE}icons/icon-192.png`,
  `${BASE}icons/icon-512.png`,
  `${BASE}icons/icon-maskable-512.png`,
  `${BASE}icons/apple-touch-icon.png`,
];

// Collect the JS/CSS (and fonts referenced from the CSS) that the current
// index.html needs, so a single online visit is enough to run offline.
async function collectShellAssets() {
  const urls = new Set();
  const add = (raw, base) => {
    try {
      const u = new URL(raw, base || self.location.href);
      if (u.origin === self.location.origin) urls.add(u.href);
    } catch {}
  };
  try {
    const res = await fetch(INDEX_URL, { cache: 'reload' });
    if (!res.ok) return [];
    const html = await res.text();
    for (const m of html.matchAll(/(?:src|href)="([^"]+)"/g)) add(m[1]);
    const cssUrls = [...urls].filter((u) => u.endsWith('.css'));
    await Promise.all(
      cssUrls.map(async (cssUrl) => {
        try {
          const cssRes = await fetch(cssUrl, { cache: 'reload' });
          if (!cssRes.ok) return;
          const css = await cssRes.text();
          for (const m of css.matchAll(/url\((['"]?)([^)'"]+)\1\)/g)) add(m[2], cssUrl);
        } catch {}
      })
    );
  } catch {}
  return [...urls];
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      const fresh = (url) => new Request(url, { cache: 'reload' });
      await Promise.allSettled(CORE_ASSETS.map((url) => cache.add(fresh(url))));
      const shell = await collectShellAssets();
      await Promise.allSettled(shell.map((url) => cache.add(fresh(url))));
      await self.skipWaiting();
    })()
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  // Navigation requests (SPA): always ask the network for a fresh shell so a
  // GitHub Pages HTTP-cached index.html can never pin an old build. Fall back
  // to the cached shell only when offline.
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request, { cache: 'no-store' })
        .then((res) => {
          if (res.ok && res.type === 'basic') {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(INDEX_URL, copy));
          }
          return res;
        })
        .catch(async () => {
          const cache = await caches.open(CACHE_NAME);
          const cached = (await cache.match(INDEX_URL)) || (await cache.match(BASE));
          return cached || new Response('', { status: 504, statusText: 'Offline' });
        })
    );
    return;
  }

  // Same-origin assets and data use stable URLs, so revalidate online
  // (ETag/304 keeps this cheap) and fall back to the cached copy offline.
  event.respondWith(
    fetch(event.request, { cache: 'no-cache' })
      .then(async (res) => {
        if (res.ok && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          return res;
        }
        const cached = await caches.match(event.request);
        return cached || res;
      })
      .catch(async () => {
        const cached = await caches.match(event.request);
        return cached || new Response('', { status: 504, statusText: 'Offline' });
      })
  );
});
