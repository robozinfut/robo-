const CACHE = 'roboctrl-v3';
const ASSETS = [
  './','./index.html','./style.css','./app.js','./ble.js',
  './manifest.json','./logo.svg','./robot1.svg','./robot2.svg','./robot3.svg',
  './click.wav','./beep.wav'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
  ));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
