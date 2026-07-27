const CACHE = 'color-rabbit-v4';
const FILES = ['./', './index.html', './style.css', './rabbit.css', './game.js', './manifest.webmanifest', './assets/lab-background.png', './assets/rabbit-character.png'];
self.addEventListener('install', event => event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES))));
self.addEventListener('activate', event => event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key))))));
self.addEventListener('fetch', event => event.respondWith(caches.match(event.request).then(hit => hit || fetch(event.request))));
