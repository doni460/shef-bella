// ערכות נושא לחגים. להוספת חג: שורה כאן, צבעים ב-css/themes.css, ציורים ב-img/themes.
// from/to בפורמט חודש-יום. טווח יכול לעבור את סוף השנה.
export const THEMES = {
  novygod: { name: { he: 'נובי גוד', ru: 'Новый год' }, from: '12-20', to: '01-14', hero: 'img/themes/ded-snegurochka.svg', bar: '#E3EFF9', snow: true,
    hello: u => `С Новым годом, ${u.name.ru}!` }     // עד ראש השנה הישן, 14 בינואר
};
const forced = new URLSearchParams(location.search).get('theme');
export const themeChoice = () => localStorage.getItem('theme') || 'auto';
export function setThemeChoice(v) { localStorage.setItem('theme', v); applyTheme(); }
export function themeByDate(d = new Date()) {
  const k = String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  return Object.keys(THEMES).find(id => { const { from, to } = THEMES[id]; return from <= to ? k >= from && k <= to : k >= from || k <= to; }) || '';
}
export function currentTheme() {
  const c = forced || themeChoice();
  return THEMES[c] ? c : c === 'auto' ? themeByDate() : '';
}
export function applyTheme() {
  const id = currentTheme(), h = document.documentElement;
  if (id) h.dataset.theme = id; else delete h.dataset.theme;
  document.querySelector('meta[name=theme-color]').content = THEMES[id]?.bar || '#FBF8F1';
}

/* שלג עדין. נעצר כשהאפליקציה ברקע, ולא מופיע אצל מי שביקש פחות תנועה בטלפון */
let cv, raf = 0, flakes = [], last = 0;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
export function snow(on) {
  on = on && !!THEMES[currentTheme()]?.snow && !calm.matches && !document.hidden;
  if (!on) { cancelAnimationFrame(raf); raf = 0; if (cv) cv.hidden = true; return; }
  if (!cv) { cv = document.createElement('canvas'); cv.id = 'snow'; cv.setAttribute('aria-hidden', 'true'); document.body.append(cv); addEventListener('resize', size); }
  cv.hidden = false;
  if (!raf) { size(); last = performance.now(); raf = requestAnimationFrame(tick); }
}
function size() {
  const k = Math.min(devicePixelRatio || 1, 2); cv.width = innerWidth * k; cv.height = innerHeight * k;
  const n = Math.round(Math.min(56, 12 + innerWidth * innerHeight / 18000));
  while (flakes.length < n) flakes.push({ x: Math.random(), y: Math.random(), z: Math.random(), p: Math.random() * 6.28 });
  flakes.length = n;
}
function tick(now) {
  raf = requestAnimationFrame(tick);
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  const c = cv.getContext('2d'), k = cv.width / innerWidth, W = innerWidth, H = innerHeight;
  c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, W, H);
  for (const f of flakes) {
    f.y += (14 + f.z * 26) * dt / H; f.p += dt * (.4 + f.z * .5);
    if (f.y > 1.02) { f.y = -.02; f.x = Math.random(); }
    const x = f.x * W + Math.sin(f.p) * (8 + f.z * 12), y = f.y * H, r = 1 + f.z * 2;
    c.globalAlpha = .55 + f.z * .4; c.fillStyle = '#A9CBE6'; c.beginPath(); c.arc(x, y + .7, r + .6, 0, 6.29); c.fill();
    c.globalAlpha = 1; c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, r, 0, 6.29); c.fill();
  }
}
