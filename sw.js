// רשת קודם, ואם אין רשת - מהזיכרון. כך עדכונים מגיעים לבד בפתיחה הבאה.
const CACHE = 'shef-bella-1';
const SHELL = ['./', 'css/style.css', 'js/app.js', 'js/data.js', 'js/config.js', 'js/store.js', 'js/i18n.js', 'js/i18n/he.js', 'js/i18n/ru.js',
  'vendor/firebase.js', 'manifest.webmanifest', 'icons/logo.svg', 'icons/icon-192.png', 'img/chandelier.svg', 'img/damask.svg',
  'fonts/rubik-hebrew-wght-normal.woff2', 'fonts/rubik-latin-wght-normal.woff2', 'fonts/frank-ruhl-libre-hebrew-wght-normal.woff2',
  ...['plate', 'generic', 'kurze', 'chudu', 'hoyagusht', 'wings', 'seafood', 'clams', 'chicken', 'pelmeni', 'dushpara', 'tomatonuts', 'mangoleaf', 'chopped', 'shuba', 'plov', 'beans', 'crunch', 'creamcake'].map(n => `img/dishes/${n}.svg`)];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('shef-bella-') && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const key = e.request.mode === 'navigate' ? './' : e.request;
  const cached = () => caches.match(key, { ignoreSearch: true });
  const net = fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put(key, c)); } return r; });
  e.waitUntil(net.catch(() => {}));
  const slow = new Promise(r => setTimeout(r, 2500)).then(cached).then(r => r || net);
  e.respondWith(Promise.race([net, slow]).catch(async () => (await cached()) || Response.error()));
});
