// הצייר: הופך שם של מנה לאיור על הצלחת הפרחונית. הכל קורה בטלפון, בלי שרת.
// האיור נשמר כמחרוזת קצרה: g|בסיס|צבע|מרכיבים|זרע, כך שהוא זהה בכל הטלפונים.
let s = 1;
const R = (a = 1, b) => { s = (s * 16807) % 2147483647; const r = (s - 1) / 2147483646; return b === undefined ? r * a : a + r * (b - a); };
const pick = a => a[Math.floor(R(a.length))], f = n => (+n).toFixed(1), C = 200;
const hash = t => { let h = 7; for (const c of t) h = (h * 31 + c.codePointAt(0)) % 2147483000; return h + 1; };
function pts(n, rad, min) { const o = []; let t = 0; while (o.length < n && t++ < 4000) { const a = R(Math.PI * 2), r = rad * Math.sqrt(R(1)), x = C + r * Math.cos(a), y = C + r * Math.sin(a); if (o.every(p => Math.hypot(p[0] - x, p[1] - y) > min)) o.push([x, y]); } return o; }
const T = (x, y, r, i, k = 1) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(r)})${k === 1 ? '' : ` scale(${k})`}">${i}</g>`;
const el = (x, y, a, b, c, e = '') => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(a)}" ry="${f(b)}" fill="${c}" ${e}/>`;
const p = (d, c) => `<path d="${d}" fill="${c}"/>`;
const st = (d, c, w, e = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${e}/>`;
const rc = (w, h, r, c, x = -w / 2, y = -h / 2) => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${r}" fill="${c}"/>`;
const sh = i => `<g filter="url(#d)">${i}</g>`;
const cube = (c, l) => rc(22, 20, 5, c) + rc(14, 6, 3, l, -8, -8);
const chunk = (c, l) => p('M-19 -11Q-3 -20 14 -13Q24 0 14 12Q-3 19 -17 10Q-25 0 -19 -11Z', c) + st('M-10 -5Q2 -9 11 -3M-9 5Q2 1 10 5', l, 2.4);
const leaf = (c, v) => p('M0 26C-17 12 -15 -12 0 -28C15 -12 17 12 0 26Z', c) + st('M0 24V-19M0 8L-7 1M0 8L7 1', v, 1.4, 'opacity=".6"');

/* מרכיבים: ציור אחד לכל אחד */
const ING = {
  tomato: () => el(0, 0, 21, 20, '#CF2E2E') + el(0, 0, 16, 15, '#F07C62') + [0, 120, 240].map(a => T(0, 0, a, p('M0 -2C-7 -5 -6 -12 0 -13C6 -12 7 -5 0 -2Z', '#CF2E2E') + el(0, -8, 1.3, 2, '#FBE3A0'))).join(''),
  cucumber: () => el(0, 0, 19, 18, '#4E8F3C') + el(0, 0, 15.5, 14.5, '#D6EBB4') + [0, 60, 120, 180, 240, 300].map(a => T(0, 0, a, el(0, -7, 1.4, 2.8, '#A5C77C'))).join(''),
  carrot: () => el(0, 0, 14, 13, '#E67A1C') + el(0, 0, 8, 7, '#F6A046') + el(0, 0, 2.5, 2.5, '#E67A1C'),
  potato: () => p('M-18 -8Q-8 -18 8 -14Q22 -8 18 6Q8 18 -8 14Q-22 8 -18 -8Z', '#E8C166') + p('M-12 -6Q-4 -12 8 -8Q14 -4 10 0Q0 -4 -10 2Z', '#F8E0A0'),
  beet: () => cube('#8E1F55', '#C04A85'),
  egg: () => el(0, 0, 18, 22, '#FFFDF6') + el(0, 2, 10, 10, '#F6B52E') + el(-3, -1, 3, 2, '#FCDB86'),
  cheese: () => p('M-18 10L0 -16L18 10Z', '#F7CE55') + el(-3, 3, 3, 2.6, '#E3AE2E') + el(6, 5, 2.2, 2, '#E3AE2E') + el(1, -5, 1.8, 1.6, '#E3AE2E'),
  feta: () => cube('#F4F0E6', '#FFFFFF'),
  mushroom: () => p('M-19 2C-19 -22 19 -22 19 2Q10 6 5 4L6 18Q0 22 -6 18L-5 4Q-10 6 -19 2Z', '#D9BE9C') + p('M-14 0C-13 -15 13 -15 14 0Q0 4 -14 0Z', '#B98F63'),
  olive: () => el(0, 0, 11, 10, '#3B3046') + el(0, 0, 4, 4, '#F1E9DC') + el(-5, -5, 2.5, 1.6, '#8478A0'),
  corn: () => [[-6, 0], [5, -5], [4, 7]].map(([x, y]) => el(x, y, 5.5, 5, '#F8C93A') + el(x - 1.5, y - 1.5, 2, 1.4, '#FDE9A0')).join(''),
  peas: () => [[-8, 2], [3, -6], [7, 6]].map(([x, y]) => el(x, y, 6.5, 6.5, '#6BAA3F') + el(x - 2, y - 2, 2, 1.6, '#C5E3A0')).join(''),
  beans: () => p('M-13 -4C-10 -13 10 -13 13 -3C14 6 6 8 2 3C-1 0 -4 1 -6 5C-11 9 -15 3 -13 -4Z', '#8C2F2B') + el(-3, -6, 5, 1.8, '#C9736A'),
  chickpeas: () => el(0, 0, 9, 8.5, '#E6BE75') + st('M-3 3Q0 -3 4 -5', '#B98F45', 1.6) + el(-3, -3, 2.4, 1.6, '#FBE5B6'),
  greenbeans: () => st('M-24 3Q0 -8 24 4', '#4F9238', 9) + st('M-18 0Q0 -8 18 1', '#A3D07A', 1.8),
  onion: () => st('M-17 6Q0 -16 17 6', '#B873A8', 5) + st('M-17 6Q0 -16 17 6', '#F3DDEE', 2),
  garlic: () => p('M-7 5Q0 -13 8 4Q0 9 -7 5Z', '#FFF9E4') + st('M-1 -5Q1 0 0 6', '#DCC48C', 1.2),
  lemon: () => el(0, 0, 20, 20, '#F2C230') + el(0, 0, 16, 16, '#FFF4C4') + [0, 60, 120, 180, 240, 300].map(a => T(0, 0, a, p('M0 -2L-5 -13Q0 -16 5 -13Z', '#F8DC6B'))).join(''),
  chicken: () => chunk('#DDA052', '#F6D596'), beef: () => chunk('#7A3F22', '#A96A41'), lamb: () => chunk('#8C4A33', '#BF7F62'), liver: () => chunk('#6A332A', '#96574A'),
  fish: () => chunk('#F08B62', '#FBC2A2'), tuna: () => chunk('#D9A58C', '#F2D2C2'),
  sausage: () => el(0, 0, 15, 14, '#C2543F') + el(0, 0, 12, 11, '#E58A74') + el(-4, -3, 2, 1.6, '#F9CFC2') + el(4, 3, 1.8, 1.6, '#F9CFC2'),
  shrimp: () => st('M-14 10A17 17 0 1 1 14 9', '#F08A5D', 12) + st('M-14 10A17 17 0 1 1 14 9', '#F9B08C', 5) + p('M14 9L25 16L17 21L9 14Z', '#E0633A'),
  eggplant: () => el(0, 0, 20, 18, '#4A2550') + el(0, 0, 16.5, 14.5, '#EBD9A8') + [0, 72, 144, 216, 288].map(a => T(0, 0, a, el(0, -8, 1.4, 2.6, '#B99454'))).join(''),
  zucchini: () => el(0, 0, 17, 16, '#6BA045') + el(0, 0, 14, 13, '#EEF3CB') + [0, 90, 180, 270].map(a => T(0, 0, a, el(0, -6, 1.3, 2.4, '#C9D79A'))).join(''),
  pepper: () => { const c = pick(['#D5342E', '#F0B429', '#E8782A']); return st('M-16 6Q-6 -14 6 -4T18 -6', c, 9) + st('M-12 2Q-5 -9 4 -3', '#fff', 1.8, 'opacity=".5"'); },
  cabbage: () => st('M-18 4Q-6 -10 4 2T20 -2', '#BFD98C', 5) + st('M-14 8Q-2 -2 14 6', '#E3EFC2', 4),
  nuts: () => p('M-9 0C-11 -9 -2 -12 0 -7C2 -12 11 -9 9 0C11 9 2 12 0 7C-2 12 -11 9 -9 0Z', '#B47B43') + st('M0 -6V6M-5 -3L-4 4M5 -3L4 4', '#7F4F24', 1.6),
  mango: () => cube('#F3A21F', '#FFC95A'), pumpkin: () => cube('#E98A24', '#F9B867'), avocado: () => p('M-16 8Q-14 -14 6 -14Q20 -8 14 4Q2 -4 -16 8Z', '#9CC05A') + st('M-15 6Q-12 -13 6 -13', '#4F7A2F', 3),
  apple: () => p('M-17 8Q-18 -14 0 -14Q18 -14 17 8Q0 16 -17 8Z', '#FBF1C8') + st('M-17 8Q-18 -14 0 -14Q18 -14 17 8', '#D2433A', 4) + el(0, 2, 2, 3.4, '#6B3A24'),
  strawberry: () => p('M0 18C-16 8 -16 -10 0 -12C16 -10 16 8 0 18Z', '#D2263F') + p('M-9 -11L0 -17L9 -11L0 -7Z', '#4F9238') + [[-5, -2], [5, -2], [0, 6]].map(([x, y]) => el(x, y, 1.1, 1.8, '#F7D27E')).join(''),
  berries: () => [[-6, 2, '#4A4FA0'], [6, -4, '#C22B48'], [5, 8, '#4A4FA0']].map(([x, y, c]) => el(x, y, 7, 7, c) + el(x - 2, y - 2, 2, 1.6, '#fff', 'opacity=".5"')).join(''),
  cherry: () => el(0, 0, 9, 9, '#A3122F') + el(-3, -3, 2.6, 1.8, '#F08A97'), pomegranate: () => [[-5, 0], [4, -5], [5, 5]].map(([x, y]) => el(x, y, 4, 5, '#C21F3C') + el(x - 1, y - 2, 1.2, 1.4, '#F6A5B2')).join(''),
  banana: () => el(0, 0, 13, 12, '#F6DE7E') + el(0, 0, 10, 9, '#FDF3C4') + [0, 120, 240].map(a => T(0, 0, a, el(0, -3, .9, 1.7, '#A98236'))).join(''),
  chocolate: () => rc(20, 16, 4, '#5A2E1C') + rc(12, 5, 2, '#8B5232', -7, -6), leaf: () => leaf(...pick([['#4F8F3B', '#BBD9A0'], ['#6FA84A', '#D3E8B7'], ['#2F6B34', '#94BF82']])),
  spinach: () => leaf('#2F6B34', '#94BF82'), broccoli: () => p('M-4 4H4L6 18H-6Z', '#A9CF78') + [[-10, 0], [0, -8], [10, 0], [0, 2]].map(([x, y]) => el(x, y, 9, 8, '#3F8A35')).join('') + el(-3, -9, 3, 2, '#79B35F'),
  cauliflower: () => p('M-4 4H4L6 16H-6Z', '#D5E2A8') + [[-10, 0], [0, -8], [10, 0], [0, 2]].map(([x, y]) => el(x, y, 9, 8, '#FBF6E3')).join('') + el(4, -3, 3, 2, '#E3D9B4'),
  raisins: () => el(0, 0, 7, 5, '#5A2430') + el(-2, -1, 2, 1.2, '#8F4A5A'), noodles: () => st('M-22 4Q-10 -10 0 2T22 -2', '#F3D68A', 4), dill: () => st('M0 9V-9M0 2L-6 -3M0 2L6 -3M0 -4L-5 -9M0 -4L5 -9', '#4E8A3E', 2), rice: () => [0, 1, 2, 3].map(() => T(R(-9, 9), R(-7, 7), R(180), el(0, 0, 5.5, 2, '#FFF9E6'))).join('')
};
const put = (k, n, rad = 88, min = 38) => pts(n, rad, min).map(([x, y]) => sh(T(x, y, R(360), ING[k]()))).join('');
const mix = (ks, n, rad, min) => ks.length ? pts(n, rad, min).map(([x, y], i) => sh(T(x, y, R(360), ING[ks[i % ks.length]]()))).join('') : '';
const herb = (n = 26, r = 104) => pts(n, r, 9).map(([x, y]) => T(x, y, R(360), el(0, 0, 3.6, 1.9, pick(['#4E8A3E', '#79A94F'])))).join('');
const pool = (c, l) => el(200, 200, 126, 126, c) + el(200, 200, 118, 118, l);
const pal = (c, d) => (c && c.length ? c : d);
const ring = (n, r, fn) => Array.from({ length: n }, (_, i) => { const a = i * 360 / n, k = a * Math.PI / 180; return T(C + r * Math.sin(k), C - r * Math.cos(k), a, fn(i)); }).join('');

/* בסיסים: צורת המנה. t = גוון, k = מרכיבים */
const BASE = {
  soup: (t, k) => { const c = { red: ['#8E1F3F', '#A92C4E'], green: ['#6F9440', '#8BB054'], orange: ['#D9821F', '#EC9F3E'], white: ['#E8DBBE', '#F7EDD6'], brown: ['#8A5A2C', '#A8743E'] }[t] || ['#E0A63A', '#EEBF58']; return pool(...c) + pts(22, 108, 18).map(([x, y]) => el(x, y, R(3, 8), R(3, 7), '#fff', 'opacity=".22"')).join('') + mix(k.length ? k : ['carrot', 'potato'], 13, 88, 40) + (t === 'red' || t === 'white' ? sh(p('M172 186C180 164 216 164 228 184C240 206 224 224 202 222C180 222 164 206 172 186Z', '#fff')) : '') + herb(); },
  stew: (t, k) => pool(...({ green: ['#5E7E35', '#7A9A48'], white: ['#E6D3A8', '#F5E8C8'], orange: ['#C96A1C', '#DE8632'] }[t] || ['#8C3A1C', '#AA5228'])) + mix(k.length ? k : ['beef', 'carrot', 'potato'], 17, 94, 37) + herb(30),
  salad: (t, k) => pts(26, 104, 27).map(([x, y]) => sh(T(x, y, R(360), ING.leaf()))).join('') + mix(k.length ? k : ['tomato', 'cucumber'], 17, 94, 36) + herb(18),
  chopped: (t, k) => sh(pts(150, 114, 14).map(([x, y]) => { const c = pick(({ white: ['#F3EBD8', '#FBF6E8', '#E8C166', '#F39A3C', '#7DB350', '#F6D86A'], red: ['#8E1F55', '#A62C68', '#E8C166', '#F39A3C', '#7DB350'] })[t] || ['#D5342E', '#E2574A', '#7DB350', '#A9CF78', '#F3EBD8', '#E9B93C']), w = R(14, 20); return T(x, y, R(90), rc(w, w, 4, c)); }).join('')) + mix(k, 8, 86, 48) + herb(34),
  rice: (t, k) => { let o = sh(el(200, 200, 120, 118, t === 'white' ? '#EFE8D6' : '#F1DFA9')); for (const [x, y] of pts(360, 116, 5)) o += T(x, y, R(180), el(0, 0, 6.5, 2.3, pick(t === 'white' ? ['#fff', '#FBF8EE', '#F4EEDD'] : ['#FFF9E6', '#FBEFC9', '#F6D778', '#EFC04A']))); return o + mix(k, 11, 82, 40) + herb(16); },
  pasta: (t, k) => { let o = ''; for (let i = 0; i < 46; i++) { const a = R(360), r = R(20, 78); o += T(C + R(-26, 26), C + R(-26, 26), a, st(`M${f(-r)} 0A${f(r)} ${f(r * R(.6, 1))} 0 0 1 ${f(r)} 0`, pick(['#F0CE7A', '#F6DC98', '#E6BD5E']), 7)); } const sc = { green: '#6E9A3C', white: '#FBF1DA', brown: '#8C4A2A' }[t] || '#C9402B'; return sh(o) + sh(p('M150 190C156 152 236 146 252 184C268 226 232 250 200 248C164 248 142 224 150 190Z', sc)) + mix(k, 6, 40, 27) + herb(16, 80); },
  dumplings: (t, k) => pts(16, 96, 45).map(([x, y]) => sh(T(x, y, R(-40, 40), p('M-28 8C-30 -20 30 -20 28 8C16 22 -16 22 -28 8Z', '#FBF0D6') + st('M-26 9L-18 14L-10 11L-2 17L6 12L14 15L25 9', '#D3B276', 3) + el(-6, -5, 9, 4, '#fff')))).join('') + mix(k, 5, 84, 50) + herb(),
  pie: (t, k) => { const d = (x, y, r) => sh(el(C + x, C + y, r, r, '#D9A050') + el(C + x, C + y, r - 9, r - 9, { green: '#C6CF7A', red: '#E08A62', orange: '#F0B25C' }[t] || '#F0CB82')); let o = d(6, 7, 114) + d(0, 0, 114); o += pts(34, 96, 13).map(([x, y]) => el(x, y, R(4, 10), R(3, 7), pick(['#B87431', '#CC8B41']), 'opacity=".6"')).join('') + mix(k, 11, 84, 42); for (let i = 0; i < 3; i++) o += T(C, C, i * 60 + 15, st('M0 -112V112', '#A66A2C', 2.6)); return o; },
  pizza: (t, k) => sh(el(200, 200, 120, 120, '#D9A050')) + el(200, 200, 106, 106, '#C9402B') + pts(60, 98, 10).map(([x, y]) => el(x, y, R(8, 16), R(7, 13), pick(['#FBE08A', '#F8D266', '#FDEBB0']))).join('') + mix(k.length ? k : ['tomato', 'olive', 'mushroom'], 12, 84, 40) + herb(16),
  cake: (t, k) => { const [a, b, c] = { brown: ['#3F2015', '#5F3220', '#8B5232'], red: ['#B8344F', '#E2708A', '#F9D3DB'], orange: ['#D98A2E', '#F2B45A', '#FCE0A8'], green: ['#8FB05A', '#C3D895', '#F1F6DD'], yellow: ['#E0B23A', '#F7DC7C', '#FFF4C8'] }[t] || ['#F3E2C2', '#FFF8EA', '#FFFFFF']; return sh(el(200, 204, 116, 116, a) + el(200, 198, 110, 110, b)) + ring(12, 88, () => sh(el(0, 0, 15, 15, c) + el(0, 0, 8, 8, b))) + mix(k.length ? k : ['cherry'], k.length ? 8 : 5, 52, 32) + sh(p('M200 198L170 86A116 116 0 0 1 232 87Z', '#FBFAF8')) + p('M200 198L170 86L165 97L195 204Z', a); },
  bars: (t, k) => { const [a, b, c] = { brown: ['#4A2618', '#6B3A24', '#D9A15B'], yellow: ['#D9A63A', '#F7DE84', '#FFF6D0'], red: ['#A6304A', '#DE7088', '#F9D3DB'] }[t] || ['#B9762F', '#E2A851', '#F9DDA0']; return [[148, 152, -12], [244, 144, 10], [142, 240, 8], [238, 240, -9], [196, 194, 26]].map(([x, y, r]) => { let o = rc(84, 72, 8, a) + rc(76, 56, 6, b, -38, -32); for (let i = 0; i < 9; i++) o += el(R(-30, 30), R(-24, 18), R(3, 6), R(2, 5), c); return sh(T(x, y, r, o)); }).join('') + mix(k, 6, 104, 52); },
  cookies: (t, k) => { const [a, b, c] = { brown: ['#4A2618', '#6B3A24', '#D9A15B'], white: ['#E3CDA0', '#FBF0D6', '#fff'] }[t] || ['#B97A35', '#E3AD62', '#6B3A24']; return pts(9, 90, 60).map(([x, y]) => { let o = el(0, 0, 34, 33, a) + el(0, -2, 30, 29, b); for (let i = 0; i < 7; i++) { const q = R(6.28), r = R(20); o += el(r * Math.cos(q), r * Math.sin(q), 4, 3.4, c); } return sh(T(x, y, 0, o)); }).join('') + mix(k, 5, 104, 56); },
  cutlets: (t, k) => { const [a, b] = { green: ['#5E7E35', '#8DAA55'], orange: ['#D07A3A', '#F0A765'], yellow: ['#C98A2A', '#EDBE5C'] }[t] || ['#7C421F', '#B06A35']; return pts(7, 80, 64).map(([x, y]) => sh(T(x, y, R(-30, 30), el(0, 0, 40, 30, a) + el(0, -3, 35, 24, b) + pts(9, 1, 0).map(() => el(R(-24, 24), R(-16, 12), R(3, 7), R(2, 4), a, 'opacity=".55"')).join('')))).join('') + mix(k.length ? k : ['tomato', 'cucumber'], 6, 108, 58) + herb(20); },
  grill: (t, k) => { const [a, b, g] = { orange: ['#E0744A', '#F6A27E', '#B4472A'], white: ['#E3AE62', '#F5D6A0', '#8C4B1C'] }[t] || ['#6E351D', '#9A5630', '#3D1B0E']; return [[130, 178, -16], [182, 170, -6], [234, 176, 6], [284, 190, 16]].map(([x, y, r]) => sh(T(x, y, r, p('M-26 -52C2 -64 28 -48 27 -8C27 30 12 58 -8 56C-30 50 -34 -30 -26 -52Z', a) + p('M-19 -44C2 -54 19 -40 18 -6C18 24 8 47 -6 46C-22 40 -26 -26 -19 -44Z', b) + [-30, -8, 14, 34].map(q => st(`M-22 ${q + 6}L20 ${q - 8}`, g, 6, 'opacity=".8"')).join('')))).join('') + (k.length ? k : ['lemon', 'leaf']).slice(0, 3).flatMap(z => [z, z]).map((z, i, A) => sh(T(C + (i - (A.length - 1) / 2) * 38, 284 + Math.abs(i - (A.length - 1) / 2) * -7, R(40), ING[z]()))).join('') + herb(20); },
  roast: (t, k) => el(200, 206, 112, 96, '#6B2C10', 'opacity=".18"') + pts(9, 82, 56).map(([x, y]) => sh(T(x, y, R(360), p('M-34 12C-42 -8 -24 -24 -4 -17C10 -28 34 -24 38 -6C40 10 28 17 15 10C6 24 -26 30 -34 12Z', '#9A4A1C') + p('M-26 7C-30 -8 -18 -15 -4 -10C-4 2 -13 13 -26 7Z', '#C8762F') + st('M10 -11Q20 -15 27 -8', '#F0AE6A', 3)))).join('') + mix(k, 9, 106, 44) + herb(24),
  rolls: (t, k) => { const [a, b] = { green: ['#4E6B2C', '#7C9A48'], white: ['#C9D595', '#E8EFC4'], purple: ['#3E1F45', '#74497C'] }[t] || ['#CF9444', '#F2CB84']; return [-58, -29, 0, 29, 58].map((y, i) => [-1, 1].map(m => sh(T(C + m * (i % 4 ? 48 : 40), C + y * 1.25, R(-8, 8), rc(84, 32, 15, a) + rc(76, 20, 10, b, -38, -13) + st('M-24 -9Q-18 0 -24 9M4 -10Q10 0 4 10', a, 2.4)))).join('')).join('') + mix(k, 5, 100, 56) + herb(20); },
  skewers: (t, k) => [-54, -18, 18, 54].map(x => T(C + x * .95, C, R(-5, 5), st('M0 -116V120', '#C9A36A', 4) + Array.from({ length: 6 }, (_, i) => sh(T(0, -84 + i * 33, R(-10, 10), i % 2 && k.length ? ING[k[(i >> 1) % k.length]]() : ({ white: ING.chicken, orange: ING.fish }[t] || ING.beef)()))).join(''), .85)).join('') + herb(20),
  puree: (t, k) => { const [a, b, c] = { orange: ['#DB8427', '#F0A24A', '#FCD59A'], green: ['#6F9440', '#93B75E', '#D3E5AE'], brown: ['#9B6A3A', '#BD8A55', '#E3C196'], red: ['#A83A2A', '#CB5A42', '#F2A68F'] }[t] || ['#E6CB86', '#F6E3AC', '#FFF7DB']; return sh(el(200, 200, 118, 114, a) + el(200, 198, 110, 106, b)) + [92, 68, 44, 20].map(r => st(`M${200 - r} 200A${r} ${r * .92} 0 1 1 ${200 + r * .4} ${f(200 + r * .8)}`, c, 7)).join('') + el(206, 204, 20, 14, '#E0A92E', 'opacity=".8"') + mix(k, 7, 90, 48) + herb(24); },
  omelette: (t, k) => sh(el(200, 200, 122, 122, '#8A6A4A') + el(200, 200, 115, 115, '#F2C63C')) + pts(30, 102, 18).map(([x, y]) => el(x, y, R(7, 17), R(5, 11), pick(['#FAD968', '#EDB92E', '#F7D04F']))).join('') + pts(20, 100, 15).map(([x, y]) => el(x, y, R(3, 10), R(2, 5), '#A85B22', 'opacity=".6"')).join('') + mix(k, 11, 86, 40) + herb(),
  roasted: (t, k) => mix(k.length ? k : ['potato', 'carrot', 'pepper', 'zucchini'], 30, 106, 31) + herb(34),
  wholefish: (t, k) => sh(T(200, 192, -14, p('M-112 0C-80 -48 20 -52 70 -8L112 -36Q100 0 112 36L70 8C20 52 -80 48 -112 0Z', '#7F97A6') + p('M-104 2C-76 34 16 40 68 6C20 20 -60 18 -104 2Z', '#D5E0E6') + st('M-66 -28Q-52 0 -66 28', '#5C7382', 4) + el(-86, -7, 6, 6, '#fff') + el(-86, -7, 3, 3, '#1E1517') + [-40, -16, 8, 32].map(x => st(`M${x} -22Q${x + 10} -8 ${x} 4`, '#5C7382', 3)).join(''))) + ['lemon', ...(k.length ? k : ['lemon', 'tomato'])].slice(0, 4).map((z, i) => sh(T(134 + i * 44, 278 - Math.abs(i - 1.5) * -2, R(40), ING[z]()))).join('') + herb(24),
  caviar: (t, k) => sh(el(200, 200, 92, 88, t === 'black' ? '#1E1B24' : '#C8431B')) + pts(150, 90, 11.5).map(([x, y]) => el(x, y, 7.5, 7.5, t === 'black' ? '#38333F' : pick(['#F0702E', '#F58A45', '#E85F20'])) + el(x - 2.4, y - 2.6, 2.2, 1.7, '#fff', 'opacity=".75"')).join('') + ring(5, 114, () => sh(ING.lemon())) + mix(k, 3, 60, 40),
  sandwich: (t, k) => [[146, 150, -14], [254, 156, 12], [150, 250, 10], [252, 252, -10]].map(([x, y, r]) => sh(T(x, y, r, p('M-42 -28Q-46 -46 -24 -42Q0 -50 24 -42Q46 -46 42 -28V34Q42 40 36 40H-36Q-42 40 -42 34Z', '#B9762F') + p('M-35 -26Q-38 -38 -20 -35Q0 -42 20 -35Q38 -38 35 -26V29Q35 33 30 33H-30Q-35 33 -35 29Z', '#F6DDA6')) + [[-14, -14], [14, -4], [-8, 14]].map(([a, b], i) => T(x + a, y + b, R(360), ING[(k.length ? k : ['tomato', 'cucumber', 'cheese'])[i % (k.length || 3)]](), .85)).join(''))).join('') + herb(14)
};
const NAMES = Object.keys(BASE);

/* מילים בשם המנה -> צורה וצבע. הראשון שמתאים קובע. כולל שורשים ברוסית */
const SHAPES = [
  [/בורשט|борщ|סלק חם/, 'soup', 'red', ['beet', 'potato', 'beef']], [/אוקרושקה|окрошк/, 'soup', 'white', ['cucumber', 'egg', 'potato']], [/סוליאנקה|солянк/, 'soup', 'orange', ['sausage', 'olive', 'lemon']], [/חרצ|харчо/, 'soup', 'orange', ['beef', 'rice', 'garlic']], [/דובגה|довга|спас/, 'soup', 'white', ['chickpeas', 'dill']],
  [/מרק|суп|שורפה|шурпа|בוזבש|бозбаш|пити|פיטי|ראמן/, 'soup'], [/אוליבייה|оливье/, 'chopped', 'white', ['peas', 'egg']], [/ויניגרט|винегрет/, 'chopped', 'red', ['peas', 'potato']], [/טבולה|קצוץ/, 'chopped'],
  [/איקרה מחצ|икра бакл|חציל.*(ממרח|סלט)|באבא/, 'puree', 'brown', ['eggplant', 'tomato']], [/קוויאר|איקרה|икра/, 'caviar'],
  [/שניצל|קציצ|котлет|לביב|кюфт|קופתה|קבב|люля|לולה|פלאפל|סירניק|сырник|драник|המבורגר|бургер/, 'cutlets'], [/שישליק|шашлык|שיפוד/, 'skewers'],
  [/דולמה|долм|голубц|גולובצ|עלי גפן|ממולא|фарширов/, 'rolls', 'green'], [/בליני|блин|פנקייק|קרפ|סיגר|בורקס|ג.?חנון|מגולגל|רול/, 'rolls'],
  [/פיצה|пицц/, 'pizza'], [/קיש|פשטיד|חצ.?פורי|хачапур|пирог|פירוג|קוטאב|кутаб|גוזלמה|צ.?בורק|чебурек|פאי(?!יה)|לחמ|פיתה|פוקאצ/, 'pie'], [/ביצ|חבית|שקשוקה|אומלט|омлет|яичн|קוקו|кюкю/, 'omelette'],
  [/פסטה|ספגטי|לזניה|אטריות|נודלס|макарон|паст|לגמן|лагман|בשבמק|хинкал/, 'pasta'], [/ורניק|вареник|חינקלי|כיסונ|מנטי|манты|גיוזה|פלמנ|пельмен|רביולי|ניוקי|קרפל/, 'dumplings'],
  [/אורז|плов|פלוב|рис|ריזוטו|פאייה|קוסקוס|בורגול|קינואה|כוסמת|гречк|מוקפץ/, 'rice'], [/פירה|пюре|חומוס|טחינה|ממרח|קרם פטריות|מטבל|צזיקי|паштет/, 'puree'],
  [/כריכ|כריך|טוסט|ברוסקט|סנדוויץ|бутерброд/, 'sandwich'], [/עוגיות|עוגיה|печень|מקרון|שקרלמה/, 'cookies'], [/פחלווה|пахлав|בקלאוה|בראוני|חיתוכיות|קראנץ|שוקולד בר|נוגט|מגדנות|халва|חלווה/, 'bars'],
  [/עוג|торт|טורט|טארט|מדוביק|медовик|נפוליאון|наполеон|צ.?יזקייק|чизкейк|מוס|טירמיסו|גלידה|פבלובה|קינוח/, 'cake'],
  [/קובורמה|чыхыртма|תבשיל|גולש|гуляш|бозартма|рагу|חמין|צ.?ולנט|קדרה|עוף ברוטב|סטרוגנוף|קארי|אסאדו|ראגו|צלי|жаркое|אוסובוקו/, 'stew'],
  [/דג שלם|דניס|לברק|פורל|форель|קרפיון|дорад/, 'wholefish'], [/סטייק|אנטריקוט|פרגי|שווארמה|על האש|גריל|סלמון|лосос|семга|פילה|стейк/, 'grill'], [/כנפ|שוק(?!ו)|כרעיים|צלעות|עוף|кури|утк|ברווז|индейк|הודו|טלה|баран/, 'roast'], [/דג|рыб/, 'grill', 'orange'],
  [/סלט|салат/, 'salad'], [/תפוח.? אדמה|צ.?יפס|картош|אנטיפסטי|ירקות|овощ|קלוי|בתנור/, 'roasted'], [/בשר|мясо|אסאדו/, 'stew']
];
const TINTS = [[/שוקולד|шоколад|קקאו|קפה|מוקה|נוטלה/, 'brown'], [/עגבני|томат|פלפל אדום|סלק|свекл/, 'red'], [/תות|פטל|קרנברי|דובדבן|клубник|вишн/, 'red'], [/לימון|לומו|лимон|אננס|וניל|מנגו/, 'yellow'], [/דלעת|тыкв|גזר|морков|בטטה|כתום|כתומה|סלמון|лосос|семга/, 'orange'], [/תרד|шпинат|ירוק|зелен|ברוקולי|אפונה|פסטו|מאצ|פיסטוק/, 'green'], [/שמנת|сливк|אלפרדו|לבנה|לבן|קרם|יוגורט|עוף|кури|פרגי|כרוב|капуст/, 'white'], [/פטרי|гриб|בולונז|עדשים/, 'brown'], [/חציל|баклаж/, 'purple']];
const WORDS = [['tomato', /עגבני|томат|помидор|שקשוקה/], ['cucumber', /מלפפ|огурц|огурец/], ['carrot', /גזר|морков/], ['potato', /תפוח.? אדמה|תפוד|картош|картоф|צ.?יפס/], ['beet', /סלק|свекл/], ['egg', /ביצ|яйц/], ['feta', /פטה|בולגרית|צפתית|брынз|חלומי|מוצרלה|לבנה/], ['cheese', /גבינ|сыр|пармез|פרמז/], ['mushroom', /פטרי|гриб/], ['olive', /זית|олив|маслин/], ['corn', /תירס|кукуруз/], ['peas', /אפונה|горо[хш]/], ['greenbeans', /שעועית ירוקה|фасоль стр/], ['beans', /שעועית|фасол|לוביה/], ['chickpeas', /חומוס|нут|גרגרי/], ['onion', /בצל|лук/], ['garlic', /שום|чеснок/], ['lemon', /לימון|лимон/], ['eggplant', /חציל|баклаж/], ['zucchini', /קישוא|זוקיני|кабач/], ['pepper', /פלפל|перец|перц/], ['cabbage', /כרוב(?!ית)|капуст/], ['cauliflower', /כרובית|цветн/], ['broccoli', /ברוקולי|брокк/], ['spinach', /תרד|шпинат/], ['avocado', /אבוקדו|авокад/], ['pumpkin', /דלעת|тыкв|בטטה/], ['chicken', /עוף|פרגי|кури|הודו|индейк/], ['beef', /בשר|בקר|говядин|мяс|אסאדו|גולש/], ['lamb', /טלה|כבש|баран/], ['liver', /כבד|печен[ьк]/], ['tuna', /טונה|тун/], ['fish', /דג|סלמון|рыб|лосос|семг|הרינג|сельд/], ['shrimp', /שרימפ|חסילונ|креветк|פירות ים/], ['sausage', /נקניק|колбас|сосиск/], ['noodles', /אטריות|лапш/], ['nuts', /אגוז|орех|פקאן|שקד/], ['raisins', /צימוק|изюм/], ['pomegranate', /רימו|гранат/], ['mango', /מנגו|манго/], ['apple', /תפוח(?!.? אדמה|.?י אדמה)|яблок/], ['strawberry', /תות|клубник/], ['berries', /פירות יער|אוכמנ|פטל|ягод|черник/], ['cherry', /דובדבן|вишн/], ['banana', /בננ|банан/], ['chocolate', /שוקולד|шоколад/], ['rice', /אורז|рис/], ['dill', /שמיר|укроп/]];
const HOME = { salad: 'salad', starter: 'puree', main: 'stew', side: 'roasted', dessert: 'cake' };
const SWEET = new Set(['cake', 'bars', 'cookies']), FRUIT = new Set(['nuts', 'raisins', 'mango', 'apple', 'strawberry', 'berries', 'cherry', 'banana', 'chocolate', 'lemon', 'pomegranate', 'cheese', 'carrot', 'pumpkin']);

// variant מתחלף כשלוחצים על "ציור אחר"
export function plan(name, category, categoryName = '', variant = 0) {
  const n = name.toLowerCase(), hit = SHAPES.find(x => x[0].test(n)) || SHAPES.find(x => x[0].test(String(categoryName).toLowerCase()));
  const home = HOME[category] || 'stew', first = hit ? hit[1] : home;
  const like = SWEET.has(first) || category === 'dessert' ? ['cake', 'bars', 'cookies', 'pie', 'rolls'] : NAMES.filter(x => !SWEET.has(x) && x !== 'caviar');
  const order = [...new Set([first, first, home, ...like])];
  // קודם סידור אחר של אותה מנה, ואחר כך צורות אחרות
  const base = variant < 2 ? first : order[(variant - 1) % order.length];
  let ing = WORDS.filter(x => x[1].test(n)).map(x => x[0]);
  if (hit?.[3]) ing = [...new Set([...ing, ...hit[3]])];
  if (ing.includes('greenbeans')) ing = ing.filter(x => x !== 'beans');
  if (SWEET.has(base)) ing = ing.filter(x => FRUIT.has(x));
  if (['grill', 'roast', 'skewers', 'cutlets', 'wholefish'].includes(base)) ing = ing.filter(x => !['chicken', 'beef', 'lamb', 'fish', 'tuna'].includes(x));
  let tint = (hit?.[2] && base === first ? hit[2] : (TINTS.find(x => x[0].test(n)) || [])[1]) || '';
  if (base === 'soup' && tint === 'white' && !/שמנת|сливк|כרוב|אוקר|окр|דובג|довг|спас|יוגורט/.test(n)) tint = '';
  return ['g', base, tint, ing.slice(0, 5).join(','), hash(n + category) % 99991 + variant * 13].join('|');
}
export const isPlan = a => typeof a === 'string' && a.startsWith('g|');
const cache = new Map();
export function drawArt(a) {
  if (cache.has(a)) return cache.get(a);
  const [, base, t, ing, seed] = a.split('|');
  s = (+seed || 1) * 7 + 11;
  const body = (BASE[base] || BASE.stew)(t, (ing || '').split(',').filter(k => ING[k]));
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><defs><filter id="d" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="3" stdDeviation="2.5" flood-color="#2B1508" flood-opacity=".32"/></filter></defs>${body}</svg>`;
  const uri = 'data:image/svg+xml,' + encodeURIComponent(svg);
  if (cache.size > 80) cache.delete(cache.keys().next().value);
  cache.set(a, uri);
  return uri;
}
