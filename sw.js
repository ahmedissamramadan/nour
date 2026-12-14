/* Artelligence · service worker for the offline demo. */
const CACHE = 'nour-v0.15.0';
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './favicon.ico',
  './assets/css/fonts.css',
  './assets/css/base.css',
  './assets/css/home.css',
  './assets/css/start.css',
  './assets/css/learning.css',
  './assets/css/chat.css',
  './assets/css/profile.css',
  './assets/css/overlays.css',
  './assets/css/brand.css',
  './assets/css/nour.css',
  './assets/css/office.css',
  './assets/css/nour-tokens.css',
  './assets/fonts/IBMPlexSansArabic-400-arabic.woff2',
  './assets/fonts/IBMPlexSansArabic-500-arabic.woff2',
  './assets/fonts/IBMPlexSansArabic-600-arabic.woff2',
  './assets/fonts/IBMPlexSansArabic-700-arabic.woff2',
  './assets/fonts/NotoKufiArabic-Variable-arabic.woff2',
  './assets/fonts/NotoNaskhArabic-Variable-arabic.woff2',
  './assets/fonts/Inter-Variable-latin.woff2',
  './assets/fonts/PlusJakartaSans-Variable-latin.woff2',
  './assets/fonts/DejaVuSansMono-latin.woff2',
  './assets/audio/welcome.mp3',
  './assets/audio/lesson1.mp3',
  './assets/audio/lesson2.mp3',
  './assets/audio/lesson3.mp3',
  './assets/audio/mission.mp3',
  './assets/audio/ask-ahmed.mp3',
  './assets/icons/icon-32.png',
  './assets/icons/icon-48.png',
  './assets/icons/icon-180.png',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/icons/icon-maskable-512.png',
  './assets/icons/icon-rounded-512.png',
  './assets/icons/icon-monochrome-512.png',
  './assets/js/app.js',
  './assets/js/ui/privacy.js',
  './assets/js/core/rag.js',
  './assets/js/core/store.js',
  './assets/js/core/sync.js',
  './assets/js/core/speech.js',
  './assets/js/core/utils.js',
  './assets/js/data/knowledge.js',
  './assets/js/data/lessons.js',
  './assets/js/data/tasks.js',
  './assets/js/data/tools.js',
  './assets/js/data/glossary.js',
  './assets/js/data/persona.js',
  './assets/js/data/themes.js',
  './assets/js/data/profile-options.js',
  './assets/js/data/eval-summary.js',
  './assets/js/data/eval-set.js',
  './assets/js/ui/components.js',
  './assets/js/ui/artelligence-icons.js',
  './assets/js/ui/screens/onboarding.js',
  './assets/js/ui/screens/start.js',
  './assets/js/ui/screens/services.js',
  './assets/js/data/needs.js',
  './assets/js/data/reward.js',
  './assets/js/ui/screens/home.js',
  './assets/js/ui/screens/lesson.js',
  './assets/js/ui/screens/mission.js',
  './assets/js/ui/screens/chat.js',
  './assets/js/ui/screens/tools.js',
  './assets/js/ui/screens/profile.js',
  './assets/js/ui/screens/glossary.js',
  './assets/js/ui/screens/about.js',
  './assets/js/ui/screens/book.js',
  './assets/js/ui/screens/office.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(ASSETS.map((url) => new Request(url, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(request, copy));
          return response;
        })
        .catch(() => caches.match(request).then((cached) => cached || caches.match('./index.html')))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((response) => {
        if (response && response.status === 200 && response.type === 'basic') {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(request, copy));
        }
        return response;
      });
    })
  );
});
