// רשת קודם, ואם אין רשת - מהזיכרון. כך עדכונים מגיעים לבד בפתיחה הבאה.
const CACHE = 'shef-bella-0.15';
const SHELL = ['./', 'css/style.css', 'js/app.js', 'js/art.js', 'js/themes.js', 'js/translate.js', 'fonts/rubik-cyrillic-wght-normal.woff2', 'css/themes.css', 'img/themes/ded-snegurochka.svg', 'img/themes/garland.svg', 'img/themes/drift.svg', 'img/themes/branch.svg', 'js/data.js', 'js/config.js', 'js/store.js', 'js/i18n.js', 'js/i18n/he.js', 'js/i18n/ru.js',
  'vendor/firebase.js', 'manifest.webmanifest', 'icons/logo.svg', 'icons/icon-192.png', 'icons/bella.svg', 'icons/people/bella.svg',
  'fonts/rubik-hebrew-wght-normal.woff2', 'fonts/rubik-latin-wght-normal.woff2',
  ...['plate', 'generic', 'kurze', 'chudu', 'hoyagusht', 'wings', 'seafood', 'clams', 'chicken', 'pelmeni', 'dushpara', 'tomatonuts', 'mangoleaf', 'chopped', 'shuba', 'plov', 'beans', 'crunch', 'creamcake'].map(n => `img/dishes/${n}.svg`)];
// GitHub Pages מבקש מהדפדפן לשמור קבצים 10 דקות. מבטלים את זה, אחרת תיקונים מתעכבים.
const fresh = r => { const h = new Headers(r.headers); h.set('cache-control', 'no-cache'); return new Response(r.body, { status: r.status, statusText: r.statusText, headers: h }); };
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('shef-bella-') && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const key = e.request.mode === 'navigate' && /\/(index\.html)?$/.test(u.pathname) ? './' : e.request;
  const cached = () => caches.match(key, { ignoreSearch: true }).then(r => r && fresh(r));
  const net = fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put(key, c)); } return r.ok && !r.redirected ? fresh(r) : r; });
  e.waitUntil(net.catch(() => {}));
  const slow = new Promise(r => setTimeout(r, 2500)).then(cached).then(r => r || net);
  e.respondWith(Promise.race([net, slow]).catch(async () => (await cached()) || Response.error()));
});
