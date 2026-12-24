import { USERS, CATEGORIES, ART, STATS_FROM, VERSION } from './data.js';
import { translate, lookup, langOf, other } from './translate.js';
import { t, L, list, fmtDate, applyLang, setLang, useMyLang, getLang, LOCALES } from './i18n.js';
import { plan, isPlan, drawArt } from './art.js';
import { THEMES, currentTheme, themeChoice, setThemeChoice, applyTheme, snow } from './themes.js';
import { store, state, subscribe, setErrorHandler } from './store.js';

const $ = (s, r = document) => r.querySelector(s);
const view = $('#view'), nav = $('#nav'), toastEl = $('#toast');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const user = id => USERS.find(u => u.id === id);
let me = user(localStorage.getItem('me')) || null;
let phase = 'loading';               // loading | code | who | app | error
let installEvent = null;

/* ---------- עזרים ---------- */
const DAY = 864e5;
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
function nextFriday() { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + (5 - d.getDay() + 7) % 7); return d; }
const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const dishes = () => Object.values(state.dishes).sort((a, b) => L(a.name).localeCompare(L(b.name), getLang()));
// קטגוריות שהמשפחה הוסיפה נשמרות על המנה עצמה: { category: 'c-xyz', categoryName: { he: 'מרק' } }
function customCats() { const o = {}; for (const d of Object.values(state.dishes)) if (d.categoryName && !CATEGORIES.includes(d.category)) o[d.category] ??= d.categoryName; return o; }
const cats = () => { const c = Object.keys(customCats()).sort(); return [...CATEGORIES.slice(0, -1), ...c, CATEGORIES.at(-1)]; };
const catName = (c, plural) => CATEGORIES.includes(c) ? t((plural ? 'cats_' : 'cat_') + c) : L(customCats()[c]);
const tint = c => CATEGORIES.includes(c) ? 't-' + c : 't-custom' + Object.keys(customCats()).sort().indexOf(c) % 3;
const likes = d => USERS.filter(u => (d.likes || []).includes(u.id));
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
let toastTimer;
function toast(msg) { toastEl.textContent = msg; toastEl.classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => toastEl.classList.remove('on'), 2800); }
setErrorHandler(() => toast(t('err_save')));

const I = {
  home: '<path d="M4 11h16v2a8 8 0 0 1-16 0zM2 11h20M9 3c-1.500 2 1.500 3 0 5M14 3c-1.500 2 1.500 3 0 5M8 21h8"/>',
  dishes: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/>',
  stats: '<path d="M5 20V12M12 20V5M19 20V9"/>',
  settings: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-5 4-7 8-7s8 2 8 7"/>',
  camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.500"/>',
  back: '<path d="M9 5l7 7-7 7"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', swap: '<path d="M4 9h14l-4-4M20 15H6l4 4"/>', plus: '<path d="M12 5v14M5 12h14"/>', check: '<path d="M5 13l4 4L19 7"/>'
};
const icon = (n, c = '') => `<svg class="ic ${c}" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;

const head = (u, c = '') => {
  // הדיוקנאות נשמרים במסד הנעול ולא בקוד הציבורי
  const ph = state.profiles[u.id]?.photo || (u.id === 'bella' ? 'icons/people/bella.svg' : '');
  return `<span class="head ${c}" style="--c:${u.color}" title="${esc(L(u.name))}">${ph ? `<img src="${esc(ph)}" alt="${esc(L(u.name))}">` : esc(L(u.name))}</span>`;
};

/* תמונות נטענות רק כשצריך, ונשמרות בזיכרון */
const photoCache = new Map();
const artOf = d => isPlan(d.art) ? d.art : plan(d.name?.he || L(d.name), d.category, d.categoryName?.he || L(d.categoryName));
const artHTML = a => `<img src="img/dishes/plate.svg" alt=""><img class="art" src="${drawArt(a)}" alt="">`;
const plate = (d, c = '') => d.photoAt
  ? `<span class="plate real ${c}"><img src="img/dishes/plate.svg" alt=""><img class="food" data-photo="${esc(d.id)}" data-at="${d.photoAt}" alt="${esc(L(d.name))}"></span>`
  : `<span class="plate ${c}">${ART.has(d.art) ? `<img src="img/dishes/${d.art}.svg" alt="">` : artHTML(artOf(d))}</span>`;
function fillPhotos() {
  document.querySelectorAll('img[data-photo]:not([src])').forEach(async img => {
    const k = img.dataset.photo + ':' + img.dataset.at;
    if (!photoCache.has(k)) photoCache.set(k, store.getPhoto(img.dataset.photo).catch(() => null));
    const src = await photoCache.get(k);
    if (src) img.src = src; else photoCache.delete(k);
  });
}
async function shrink(file, max, limit) {
  const url = URL.createObjectURL(file);
  try {
    const im = new Image(); im.src = url; await im.decode();
    let s = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight)), q = .82, out;
    do {
      const c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * s); c.height = Math.round(im.naturalHeight * s);
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      out = c.toDataURL('image/jpeg', q); s *= .85; q = Math.max(.6, q - .06);
    } while (out.length > limit);
    return out;
  } finally { URL.revokeObjectURL(url); }
}

/* ---------- מצב מסך הבית ---------- */
const ui = { mode: 'one', cat: '', who: '', deck: [], current: null, menu: {}, q: '', listCat: '', listWho: '' };
function pool() { return dishes().filter(d => (!ui.cat || d.category === ui.cat) && (!ui.who || (d.likes || []).includes(ui.who))); }
function draw() {
  const ids = new Set(pool().map(d => d.id));
  ui.deck = ui.deck.filter(i => ids.has(i));
  if (!ui.deck.length) ui.deck = shuffle([...ids].filter(i => i !== ui.current || ids.size === 1));
  ui.current = ui.deck.pop() || null;
}
function pickFor(cat, not) {
  let a = dishes().filter(d => d.category === cat);
  if (ui.who && a.some(d => d.likes?.includes(ui.who))) a = a.filter(d => d.likes?.includes(ui.who));
  if (a.length > 1) a = a.filter(d => d.id !== not);
  return shuffle(a)[0]?.id || null;
}
function drawMenu() { cats().forEach(c => { ui.menu[c] = pickFor(c, ui.menu[c]); }); }

/* ---------- מסכים ---------- */
const chips = (act, val, opts) => `<div class="chips" role="group">${opts.map(([v, label, h]) => `<button class="chip" data-act="${act}" data-v="${v}" aria-pressed="${v === val}">${h || ''}<span>${esc(label)}</span></button>`).join('')}</div>`;
const catOpts = pl => [['', t('all')], ...cats().filter(c => dishes().some(d => d.category === c)).map(c => [c, catName(c, pl)])];
const whoOpts = () => [['', t('all')], ...USERS.map(u => [u.id, L(u.name)])];
const likedText = d => { const n = likes(d).map(u => L(u.name)); return !n.length ? t('liked_none') : t(n.length > 1 ? 'liked_by' : 'liked_by_one', { names: list(n) }); };

function reminder() {
  if (!me?.cook) return '';
  const today = iso(new Date());
  const skip = JSON.parse(localStorage.getItem('remind') || '{}');
  for (const date of Object.keys(state.menus).filter(x => x <= today).sort().reverse()) for (const id of state.menus[date].items || []) {
    const d = state.dishes[id];
    if (!d || d.photoAt || skip[date + id] === 'no' || skip[date + id] === today) continue;
    return `<section class="remind"><div class="remind-top">${plate(d, 's')}<div><h2>${esc(t('remind_t', { name: L(d.name) }))}</h2><p>${t('remind_s')}</p></div></div>
      <div class="row"><label class="btn main">${icon('camera')}${t('remind_go')}<input type="file" accept="image/*" data-photo-for="${esc(id)}"></label>
      <button class="btn text" data-act="remind" data-k="${esc(date + id)}" data-v="${today}">${t('remind_later')}</button>
      <button class="btn text" data-act="remind" data-k="${esc(date + id)}" data-v="no">${t('remind_no')}</button></div></section>`;
  }
  return '';
}
function stageOne() {
  if (!ui.current || !pool().some(d => d.id === ui.current)) draw();
  const d = state.dishes[ui.current];
  if (!d) return `<div class="empty"><p>${t('none_match')}</p><button class="btn" data-act="clear">${t('clear')}</button></div>`;
  const on = (state.menus[iso(nextFriday())]?.items || []).includes(d.id);
  const h = likes(d);
  return `<div class="stage ${tint(d.category)}"><a class="seat" href="#/dish/${esc(d.id)}">${plate(d, 'l')}
    ${h.map((u, i) => { const a = (-90 + (i - (h.length - 1) / 2) * 34) * Math.PI / 180; return `<span class="pop" style="left:${(50 + 47 * Math.cos(a)).toFixed(2)}%;top:${(50 + 47 * Math.sin(a)).toFixed(2)}%;--i:${i}">${head(u, 'm')}</span>`; }).join('')}</a>
    <h2 class="dishname">${esc(L(d.name))}</h2><p class="meta">${esc(catName(d.category))}. ${esc(likedText(d))}</p>
    <div class="row center">${on ? `<span class="btn done">${icon('check')}${t('on_menu')}</span>` : `<button class="btn main" data-act="cook" data-id="${esc(d.id)}">${t('cook_it')}</button>`}
    <button class="btn" data-act="another">${t('another')}</button></div></div>`;
}
function stageMenu() {
  if (!cats().some(c => state.dishes[ui.menu[c]])) drawMenu();
  const rows = cats().map(c => [c, state.dishes[ui.menu[c]]]).filter(x => x[1]);
  return `<ul class="courses">${rows.map(([c, d]) => `<li class="${tint(c)}"><a href="#/dish/${esc(d.id)}">${plate(d, 's')}<span><small>${esc(catName(c))}</small><b>${esc(L(d.name))}</b><span class="heads">${likes(d).map(u => head(u, 'xs')).join('')}</span></span></a>
    <button class="round" data-act="swap" data-c="${esc(c)}" aria-label="${esc(t('swap', { name: L(d.name) }))}">${icon('swap')}</button></li>`).join('')}</ul>
    <div class="row center"><button class="btn main" data-act="cookmenu">${t('cook_menu')}</button><button class="btn" data-act="newmenu">${t('new_menu')}</button></div>`;
}
function home() {
  const fri = nextFriday(), items = (state.menus[iso(fri)]?.items || []).map(i => state.dishes[i]).filter(Boolean).sort((a, b) => cats().indexOf(a.category) - cats().indexOf(b.category));
  return `${reminder()}
  <div class="seg" role="group">${['one', 'menu'].map(m => `<button data-act="mode" data-v="${m}" aria-pressed="${ui.mode === m}">${t('mode_' + m)}</button>`).join('')}</div>
  ${ui.mode === 'one' ? stageOne() : stageMenu()}
  <div class="filters"><h3>${t('whose')}</h3>${chips('who', ui.who, whoOpts())}
  ${ui.mode === 'one' ? `<h3>${t('kind')}</h3>${chips('cat', ui.cat, catOpts())}` : ''}</div>
  <section class="friday"><h2>${esc(t('friday', { date: fmtDate(fri, { day: 'numeric', month: 'long' }) }))}</h2>
  ${items.length ? `<ul>${items.map(d => `<li><a href="#/dish/${esc(d.id)}">${plate(d, 'xs')}<span>${esc(L(d.name))}</span></a><button class="round" data-act="unmenu" data-id="${esc(d.id)}" aria-label="${esc(t('remove', { name: L(d.name) }))}">${icon('x')}</button></li>`).join('')}</ul>` : `<p>${t('friday_empty')}</p>`}</section>`;
}
function gridHTML() {
  const q = ui.q.trim().toLowerCase();
  const a = dishes().filter(d => (!ui.listCat || d.category === ui.listCat) && (!ui.listWho || d.likes?.includes(ui.listWho)) && (!q || Object.values(d.name || {}).some(n => n?.toLowerCase().includes(q))));
  if (!a.length) return `<p class="empty">${t('no_results')}</p>`;
  return cats().map(c => [c, a.filter(d => d.category === c)]).filter(x => x[1].length).map(([c, ds]) => `<h2 class="cat">${esc(catName(c, true))}</h2><ul class="grid ${tint(c)}">${ds.map(d => `<li><a href="#/dish/${esc(d.id)}">${plate(d, 'g')}<span class="heads">${likes(d).map(u => head(u, 'xs')).join('')}</span><b>${esc(L(d.name))}</b></a></li>`).join('')}</ul>`).join('');
}
const dishesPage = () => `<div class="bar"><input id="q" type="search" value="${esc(ui.q)}" placeholder="${t('search')}" aria-label="${t('search')}"><a class="btn main" href="#/new">${icon('plus')}${t('add_dish')}</a></div>
  ${chips('lcat', ui.listCat, catOpts(true))}${chips('lwho', ui.listWho, whoOpts())}<div id="grid">${gridHTML()}</div>`;
const backBar = (href, extra = '') => `<div class="bar"><a class="btn text" href="${href}">${icon('back', 'flip')}${t('back')}</a>${extra}</div>`;
function dishPage(id) {
  const d = state.dishes[id]; if (!d) { location.replace('#/dishes'); return ''; }
  return `${backBar('#/' + origin, `<a class="btn text" href="#/edit/${esc(id)}">${t('edit')}</a>`)}
  <article class="dish ${tint(d.category)}"><div class="hero">${d.photoAt ? `<img class="full" data-photo="${esc(id)}" data-at="${d.photoAt}" alt="${esc(L(d.name))}">` : `${plate(d, 'l')}<span class="tag">${t('drawing')}</span>`}</div>
  <h1>${esc(L(d.name))}</h1><p class="meta">${esc(catName(d.category))}</p>
  <label class="btn ${d.photoAt ? '' : 'main'}">${icon('camera')}${t(d.photoAt ? 'change_photo' : 'add_photo')}<input type="file" accept="image/*" data-photo-for="${esc(id)}"></label>
  <section><h2>${t('who_likes')}</h2><p class="hint">${t('who_likes_sub')}</p><div class="fans">${USERS.map(u => { const on = d.likes?.includes(u.id); return `<button data-act="like" data-id="${esc(id)}" data-u="${u.id}" aria-pressed="${!!on}">${head(u, 'm')}<span>${esc(L(u.name))}</span></button>`; }).join('')}</div></section>
  <section><h2>${t('notes')}</h2>${d.notes ? `<p class="notes" dir="auto">${esc(d.notes)}</p>` : `<p class="hint">${t('notes_empty')}</p><a class="btn" href="#/edit/${esc(id)}">${t('notes_add')}</a>`}</section></article>`;
}
function editPage(id) {
  const d = id ? state.dishes[id] : { name: {}, category: ui.listCat || 'main', notes: '' };
  if (!d) { location.replace('#/dishes'); return ''; }
  return `${backBar(id ? '#/dish/' + esc(id) : '#/dishes')}<form id="edit" data-id="${esc(id || '')}" novalidate>
  <label>${t('f_name')}<input name="name" dir="auto" maxlength="60" value="${esc(L(d.name))}" autocomplete="off"></label><p class="err" role="alert"></p>
  <label><span id="otherlabel">${t('f_other_' + other(langOf(L(d.name), getLang())))}</span><input name="other" dir="auto" maxlength="60" value="${esc(d.name?.[other(langOf(L(d.name), getLang()))] || '')}" autocomplete="off"><small id="othernote" role="status">${t('f_other_sub')}</small></label>
  <fieldset><legend>${t('f_cat')}</legend><div class="chips wrap">${cats().map(c => `<label class="chip"><input type="radio" name="category" value="${esc(c)}" ${d.category === c ? 'checked' : ''}><span>${esc(catName(c))}</span></label>`).join('')}<label class="chip add"><input type="radio" name="category" value="+">${icon('plus')}<span>${t('cat_new')}</span></label></div>
  <label class="newcat">${t('cat_new_name')}<input name="newcat" dir="auto" maxlength="24" autocomplete="off" placeholder="${t('cat_new_ph')}"></label><p class="err caterr" role="alert"></p></fieldset>
  ${id ? '' : `<fieldset><legend>${t('who_likes')}</legend><div class="fans pick">${USERS.map(u => `<label><input type="checkbox" name="likes" value="${u.id}">${head(u, 'm')}<span>${esc(L(u.name))}</span></label>`).join('')}</div></fieldset>`}
  ${id && (ART.has(d.art) || d.photoAt) ? '' : `<fieldset><legend>${t('art')}</legend><div class="artbox"><span class="plate" id="artprev">${artHTML(id ? artOf(d) : plan('', d.category))}</span><div><p class="hint">${t('art_sub')}</p><button type="button" class="btn" data-act="redraw">${icon('swap')}${t('art_more')}</button></div></div></fieldset>`}
  <label>${t('notes')}<textarea name="notes" dir="auto" rows="9" maxlength="8000" placeholder="${t('notes_ph')}">${esc(d.notes)}</textarea></label>
  <button class="btn main">${t('save')}</button>${id ? `<button type="button" class="btn text danger" data-act="del" data-id="${esc(id)}">${t('del')}</button>` : ''}</form>`;
}
const installBox = () => standalone() ? '' : `<section class="panel"><h2>${t('install')}</h2>${installEvent ? `<button class="btn main" data-act="install">${t('install_btn')}</button>` : `<p>${t(isIOS ? 'install_ios' : 'install_android')}</p>`}</section>`;
const settings = () => `<section class="panel"><h2>${t('set_user')}</h2><div class="me">${head(me, 'm')}<b>${esc(L(me.name))}</b><button class="btn" data-act="switch">${t('switch_user')}</button></div></section>
  ${Object.values(LOCALES).filter(l => l.ready).length > 1 ? `<section class="panel"><h2>${t('lang')}</h2>${chips('lang', getLang(), Object.entries(LOCALES).filter(x => x[1].ready).map(([k, v]) => [k, v.label]))}</section>` : ''}
  <section class="panel"><h2>${t('my_photo')}</h2><p>${t('my_photo_sub')}</p><label class="btn">${icon('camera')}${t('choose_photo')}<input type="file" accept="image/*" data-profile></label></section>
  <section class="panel"><h2>${t('theme')}</h2>${chips('theme', themeChoice(), [['auto', t('theme_auto')], ['off', t('theme_off')], ...Object.entries(THEMES).map(([k, v]) => [k, L(v.name)])])}</section>
  ${installBox()}${store.shared ? '' : `<p class="hint pad">${t('local_only')}</p>`}<a class="btn text quiet" href="#/trash">${t('trash')}${Object.keys(state.trash).length ? ` (${Object.keys(state.trash).length})` : ''}</a><p class="hint version">${t('version', { v: VERSION })}</p>`;
function trashPage() {
  const a = Object.values(state.trash).sort((x, y) => y.deletedAt - x.deletedAt);
  return `${backBar('#/settings')}<h1 class="ttl">${t('trash')}</h1>${a.length ? `<ul class="courses">${a.map(d => `<li class="t-trash"><div class="tr">${plate(d, 's')}<span><b>${esc(L(d.name))}</b><small>${esc(t('trashed_on', { date: fmtDate(d.deletedAt, { day: 'numeric', month: 'long' }) }))}</small><span class="row"><button class="btn" data-act="restore" data-id="${esc(d.id)}">${t('restore')}</button><button class="btn text danger" data-act="purge" data-id="${esc(d.id)}">${t('purge')}</button></span></span></div></li>`).join('')}</ul>` : `<p class="empty">${t('trash_empty')}</p>`}`;
}
let visits = null;
function statsPage() {
  if (!me.admin) { location.replace('#/home'); return ''; }
  if (!visits) { store.getVisits(Math.max(STATS_FROM, Date.now() - 30 * DAY)).then(v => { visits = v; if (route()[0] === 'stats') render(); }).catch(() => toast(t('load_bad'))); return ''; }
  return `<h1 class="ttl">${t('stats_t')}</h1><table class="stats"><thead><tr><th></th><th>${t('stats_last')}</th><th>${t('stats_7')}</th><th>${t('stats_30')}</th></tr></thead><tbody>${USERS.map(u => {
    const v = visits.filter(x => x.user === u.id), last = Math.max(0, ...v.map(x => x.at));
    return `<tr><th scope="row">${head(u, 's')}<span>${esc(L(u.name))}</span></th><td>${last ? esc(fmtDate(last, { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' })) : t('never')}</td><td>${v.filter(x => x.at > Date.now() - 7 * DAY).length}</td><td>${v.length}</td></tr>`;
  }).join('')}</tbody></table><p class="hint pad">${t('stats_note')}</p>${store.shared ? '' : `<p class="hint pad">${t('local_only')}</p>`}`;
}
const gate = inner => `<div class="gate"><img class="logo" src="icons/logo.svg" alt=""><h1>${t('app')}</h1>${inner}</div>`;
const codePage = () => gate(`${isIOS && !standalone() ? `<div class="panel"><p>${t('install_first')}</p><p>${t('install_ios')}</p></div>` : ''}<form id="code"><h2>${t('code_title')}</h2><p>${t('code_sub')}</p><label>${t('code_label')}<input name="code" dir="auto" autocomplete="off" autocapitalize="none" spellcheck="false" required></label><p class="err" role="alert"></p><button class="btn main">${t('code_go')}</button></form>`);
const whoPage = () => gate(`<h2>${t('who')}</h2><p>${t('who_sub')}</p><div class="people">${USERS.map(u => `<button data-act="iam" data-v="${u.id}">${head(u, 'l')}<span>${esc(L(u.name))}</span></button>`).join('')}</div>`);

/* ---------- ניתוב ורינדור ---------- */
const route = () => { const p = location.hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent); return p[0] ? p : ['home']; };
let lastRoute = '';
// חזרה ממנה מחזירה לאותו מקום ברשימה, ולמסך שממנו נכנסו אליה
history.scrollRestoration = 'manual';
const LISTS = ['home', 'dishes'], INNER = ['dish', 'edit', 'new'], scrollAt = {};
let prev = '', origin = 'dishes', lastDish = '';
function restoreScroll(r) {
  if (!LISTS.includes(r) || !INNER.includes(prev)) return scrollTo(0, 0);
  scrollTo(0, scrollAt[r] || 0);
  // אם המנה זזה (שם או קטגוריה חדשים), מגיעים אליה במקום החדש
  if (r !== 'dishes') return;
  const el = [...view.querySelectorAll('.grid a')].find(a => a.getAttribute('href') === '#/dish/' + lastDish);
  if (el) { const b = el.getBoundingClientRect(); if (b.top < 0 || b.bottom > innerHeight - 80) el.scrollIntoView({ block: 'center' }); }
}
function render() {
  const app = phase === 'app';
  document.body.className = app ? 'app r-' + route()[0] : 'entry';
  snow(!app || route()[0] === 'home');
  if (!app) {
    nav.innerHTML = '';
    view.innerHTML = phase === 'code' ? codePage() : phase === 'who' ? whoPage() : phase === 'error' ? gate(`<p>${t('load_bad')}</p>`) : gate('');
    return;
  }
  const [r, id] = route(), moved = lastRoute !== location.hash;
  if (LISTS.includes(prev)) { scrollAt[prev] = scrollY; if (moved && INNER.includes(r)) origin = prev; }
  if (r === 'dish') lastDish = id;
  const th = THEMES[currentTheme()], hero = th?.hero || 'icons/bella.svg';
  $('#hello').textContent = th?.hello ? th.hello(me) : t('hello', { name: L(me.name) }); $('#hello').dir = 'auto';
  if ($('#hero').getAttribute('src') !== hero) $('#hero').src = hero; $('#ask').textContent = t('friday_q');
  $('#brand').textContent = t('app'); $('#mehead').innerHTML = head(me, 'm'); $('#mehead').setAttribute('aria-label', L(me.name));
  view.innerHTML = r === 'dishes' ? dishesPage() : r === 'dish' ? dishPage(id) : r === 'edit' ? editPage(id) : r === 'new' ? editPage() : r === 'settings' ? settings() : r === 'trash' ? trashPage() : r === 'stats' ? statsPage() : home();
  const sec = { dish: 'dishes', edit: 'dishes', new: 'dishes', trash: 'settings' }[r] || r;
  nav.innerHTML = ['home', 'dishes', ...(me.admin ? ['stats'] : []), 'settings'].map(n => `<a href="#/${n}" ${n === sec ? 'aria-current="page"' : ''}>${icon(n)}<span>${t('nav_' + n)}</span></a>`).join('');
  if (moved) { restoreScroll(r); lastRoute = location.hash; }
  prev = r;
  fillPhotos();
}
function visit() {
  if (!me || phase !== 'app') return;
  const k = 'visit-' + me.id;
  if (Date.now() - (+localStorage.getItem(k) || 0) < 18e5) return;
  localStorage.setItem(k, Date.now()); store.logVisit(me.id); visits = null;
}
function enter() { phase = me ? 'app' : 'who'; render(); visit(); fillNames(); }

/* ---------- פעולות ---------- */
const friday = () => iso(nextFriday());
const actions = {
  iam(b) { me = user(b.v); localStorage.setItem('me', me.id); useMyLang(); location.hash = '#/home'; enter(); },
  switch() { phase = 'who'; render(); },
  mode(b) { ui.mode = b.v; render(); },
  who(b) { ui.who = b.v; ui.current = null; ui.deck = []; drawMenu(); render(); },
  cat(b) { ui.cat = b.v; ui.current = null; ui.deck = []; render(); },
  clear() { ui.cat = ui.who = ''; render(); },
  another() { draw(); render(); },
  cook(b) { store.menuAdd(friday(), [b.id]); toast(t('added', { name: L(state.dishes[b.id].name) })); },
  swap(b) { ui.menu[b.c] = pickFor(b.c, ui.menu[b.c]); render(); },
  newmenu() { drawMenu(); render(); },
  cookmenu() { store.menuAdd(friday(), cats().map(c => ui.menu[c]).filter(i => state.dishes[i])); toast(t('menu_set')); },
  unmenu(b) { store.menuRemove(friday(), b.id); },
  remind(b) { const s = JSON.parse(localStorage.getItem('remind') || '{}'); s[b.k] = b.v; localStorage.setItem('remind', JSON.stringify(s)); render(); },
  redraw(b, el) { const f = el.form; f.dataset.variant = (+f.dataset.variant || 0) + 1; preview(f); },
  lcat(b) { ui.listCat = b.v; render(); }, lwho(b) { ui.listWho = b.v; render(); },
  like(b) { store.setLike(b.id, b.u, !state.dishes[b.id].likes?.includes(b.u)); },
  del(b) { const n = L(state.dishes[b.id].name); if (confirm(t('del_q', { name: n }))) { location.hash = '#/dishes'; store.saveDish(b.id, { deletedAt: Date.now() }); toast(t('deleted')); } },
  restore(b) { const n = L(state.trash[b.id].name); store.saveDish(b.id, { deletedAt: null }); toast(t('restored', { name: n })); },
  purge(b) { if (confirm(t('purge_q', { name: L(state.trash[b.id].name) }))) { store.deleteDish(b.id); toast(t('purged')); } },
  theme(b) { setThemeChoice(b.v); render(); },
  lang(b) { setLang(b.v); render(); },
  async install() { installEvent.prompt(); await installEvent.userChoice; installEvent = null; render(); }
};
document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b) actions[b.dataset.act](b.dataset, b); });
function formPlan(f) {
  const c = f.elements.category.value, custom = c === '+' ? f.elements.newcat.value : CATEGORIES.includes(c) ? '' : catName(c);
  return plan(f.elements.name.value.trim(), c, custom, +f.dataset.variant || 0);
}
function preview(f) { const b = $('#artprev', f); if (b) b.innerHTML = artHTML(formPlan(f)); }
// במנה קיימת הציור לא משתנה מעצמו, רק כשמבקשים
const live = e => { const f = e.target.form; if (f?.id === 'edit' && !f.dataset.id && ['name', 'newcat', 'category'].includes(e.target.name)) preview(f); };
document.addEventListener('input', live);

/* השם בשפה השנייה מתמלא תוך כדי הקלדה, כל עוד לא תיקנו אותו ביד */
let otherTimer, otherRun = 0;
document.addEventListener('input', e => {
  const f = e.target.form; if (f?.id !== 'edit') return;
  if (e.target.name === 'other') { f.dataset.mine = e.target.value.trim() ? '1' : ''; otherRun++; clearTimeout(otherTimer); return; }
  if (e.target.name !== 'name') return;
  const name = e.target.value.trim(), from = langOf(name, getLang()), note = $('#othernote', f), run = ++otherRun;
  $('#otherlabel', f).textContent = t('f_other_' + other(from));
  clearTimeout(otherTimer); if (f.dataset.mine) return;
  f.elements.other.value = lookup(name, from); note.textContent = t('f_other_sub');
  if (f.elements.other.value || name.length < 3) return;
  otherTimer = setTimeout(async () => {
    note.textContent = t('f_other_wait');
    const s = await translate(name, from);
    if (run !== otherRun || !f.isConnected) return;
    f.elements.other.value = s; note.textContent = t(s ? 'f_other_sub' : 'f_other_none');
  }, 800);
});
/* השלמת שמות חסרים, למנות ולקטגוריות, גם אם נוספו בלי אינטרנט או מגרסה ישנה */
const busy = new Set();
async function fillNames() {
  if (phase !== 'app' || !navigator.onLine) return;
  const tried = JSON.parse(localStorage.getItem('tr-tried') || '{}');
  for (const d of Object.values(state.dishes)) for (const k of ['name', 'categoryName']) {
    const o = d[k]; if (!o || (o.he && o.ru)) continue;
    const from = o.he ? 'he' : 'ru', src = o[from], key = from + src; if (!src) continue;
    if (busy.has(d.id + k) || Date.now() - (tried[key] || 0) < DAY) continue;
    busy.add(d.id + k);
    translate(src, from).then(s => {
      busy.delete(d.id + k);
      const now = state.dishes[d.id]?.[k];
      if (s) { if (now && now[from] === src && !now[other(from)]) store.saveDish(d.id, { [k]: { ...now, [other(from)]: s } }); return; }
      const m = JSON.parse(localStorage.getItem('tr-tried') || '{}'); m[key] = Date.now(); localStorage.setItem('tr-tried', JSON.stringify(m));
    });
  }
}
document.addEventListener('input', e => { if (e.target.id === 'q') { ui.q = e.target.value; $('#grid').innerHTML = gridHTML(); fillPhotos(); } });
document.addEventListener('change', async e => {
  if (e.target.value === '+') { e.target.form.elements.newcat.focus(); return; }
  const f = e.target.files?.[0]; if (!f) return;
  toast(t('saving_photo'));
  try {
    if (e.target.dataset.photoFor) await store.setPhoto(e.target.dataset.photoFor, await shrink(f, 1200, 7e5));
    else store.setProfile(me.id, await shrink(f, 320, 9e4));
    toast(t('photo_saved'));
  } catch (err) { console.error(err); toast(t('photo_bad')); }
});
document.addEventListener('submit', async e => {
  e.preventDefault(); const f = e.target, err = $('.err', f), v = Object.fromEntries(new FormData(f));
  if (f.id === 'code') {
    const btn = $('button', f); btn.disabled = true; err.textContent = '';
    const r = await store.join(v.code); btn.disabled = false;
    if (r === 'ok') enter(); else err.textContent = t(r === 'bad' ? 'code_bad' : 'net_bad');
  } else {
    const name = v.name.trim(); if (!name) { err.textContent = t('name_missing'); f.elements.name.focus(); return; }
    err.textContent = ''; let category = v.category, categoryName = CATEGORIES.includes(category) ? null : customCats()[category] || null;
    if (category === '+') {
      const nc = v.newcat.trim(), same = nc && cats().find(c => [catName(c), catName(c, true), ...Object.values(customCats()[c] || {})].some(x => x?.toLowerCase() === nc.toLowerCase()));
      if (!nc) { $('.caterr', f).textContent = t('cat_missing'); f.elements.newcat.focus(); return; }
      category = same || 'c-' + Date.now().toString(36); categoryName = same ? customCats()[same] || null : (l => ({ [l]: nc, ...(lookup(nc, l) ? { [other(l)]: lookup(nc, l) } : {}) }))(langOf(nc, getLang()));
    }
    const id = f.dataset.id || 'd' + Date.now().toString(36), old = state.dishes[id];
    const from = langOf(name, getLang()), second = v.other.trim(), names = { [from]: name, [other(from)]: second || lookup(name, from) || null };
    store.saveDish(id, { name: names, category, categoryName, notes: v.notes.trim(), ...(old ? (f.dataset.variant ? { art: formPlan(f) } : {}) : { likes: new FormData(f).getAll('likes'), art: formPlan(f), photoAt: null }) });
    toast(t('saved')); location.replace('#/dish/' + id);
  }
});
addEventListener('hashchange', render);
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvent = e; if (phase === 'app' && route()[0] === 'settings') render(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) visit(); });
// לא לדרוס טופס פתוח כשמגיע עדכון מטלפון אחר
subscribe(() => { fillNames(); if (phase === 'app' && !['edit', 'new'].includes(route()[0]) && document.activeElement?.id !== 'q') render(); });

/* נעילה לאורך. באנדרואיד המותקן הנעילה אמיתית; אייפון לא מאפשר לאתר לנעול, אז מכסים את המסך.
   בודקים את כיוון המכשיר ולא את גודל החלון, כדי שפתיחת מקלדת לא תיחשב סיבוב. */
const sideways = () => matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 600 && innerWidth > innerHeight &&
  (screen.orientation?.type ? screen.orientation.type.startsWith('landscape') : Math.abs(window.orientation || 0) === 90);
let uprightY = 0, turned = false;
function checkTurn() {
  const now = sideways();
  if (now === turned) return;
  turned = now; document.documentElement.classList.toggle('turned', now);
  $('#turn').innerHTML = now ? `<img src="icons/logo.svg" alt=""><p>${t('turn')}</p>` : '';
  if (!now) { const y = uprightY; requestAnimationFrame(() => setTimeout(() => scrollTo(0, y), 60)); }
}
addEventListener('scroll', () => { if (!turned && !sideways()) uprightY = scrollY; }, { passive: true });
(screen.orientation || window).addEventListener(screen.orientation ? 'change' : 'orientationchange', checkTurn);
addEventListener('resize', checkTurn);
try { screen.orientation?.lock?.('portrait')?.catch(() => {}); } catch { /* לא נתמך */ }

// חג יכול להתחיל או להיגמר כשהאפליקציה פתוחה ברקע
document.addEventListener('visibilitychange', () => { if (document.hidden) return snow(false); const was = document.documentElement.dataset.theme || ''; applyTheme(); if (was !== currentTheme() && !['edit', 'new'].includes(route()[0])) render(); else snow(document.body.matches('.entry,.r-home')); });

applyLang(); applyTheme(); render(); checkTurn();
store.start().then(r => { if (r === 'code') { phase = 'code'; render(); } else enter(); }).catch(e => { console.error(e); phase = 'error'; render(); });
if ('serviceWorker' in navigator) {
  // כשמגיעה גרסה חדשה טוענים אותה מיד, אלא אם מישהו באמצע לכתוב
  let had = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (had && !['edit', 'new'].includes(route()[0])) location.reload();
    had = true;
  });
  navigator.serviceWorker.register('sw.js').then(r => document.addEventListener('visibilitychange', () => { if (!document.hidden) r.update().catch(() => {}); }));
}
