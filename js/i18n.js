import he from './i18n/he.js';
import ru from './i18n/ru.js';

export const LOCALES = {
  he: { label: 'עברית',   dir: 'rtl', dict: he, ready: true },
  ru: { label: 'Русский', dir: 'ltr', dict: ru, ready: true }
};
const forced = new URLSearchParams(location.search).get('lang');
// השפה שמורה לכל משתמש בנפרד
const keyOf = () => 'lang-' + (localStorage.getItem('me') || '');
const saved = () => { const l = localStorage.getItem(keyOf()); return LOCALES[l]?.ready ? l : 'he'; };
let lang = LOCALES[forced] ? forced : saved();

export const getLang = () => lang;
export function setLang(l) { lang = l; localStorage.setItem(keyOf(), l); applyLang(); }
export function useMyLang() { if (!forced) { lang = saved(); applyLang(); } }
export function applyLang() {
  document.documentElement.lang = lang;
  document.documentElement.dir = LOCALES[lang].dir;
  document.title = t('app');
}
export function t(key, vars = {}) {
  const s = LOCALES[lang].dict[key] ?? he[key] ?? key;
  return s.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');
}
// שם שנשמר לפי שפה: { he: '...', ru: '...' }
export const L = o => (o && (o[lang] || o.he || Object.values(o).find(Boolean))) || '';
export const list = a => new Intl.ListFormat(lang, { type: 'conjunction' }).format(a);
export const fmtDate = (d, o) => new Intl.DateTimeFormat(lang, o).format(d);
