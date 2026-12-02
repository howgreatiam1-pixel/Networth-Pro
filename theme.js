/* Applies the colour theme before the first paint. Runs synchronously in <head>. */
const THEME_KEY = 'nwpro.theme';
const THEME_COLORS = { light: '#f4f5f9', dark: '#151924', amoled: '#000000' };
function getTheme() { return localStorage.getItem(THEME_KEY) || 'system'; }
function resolveTheme() {
  const t = getTheme();
  if (t !== 'system') return t;
  return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}
function applyTheme() {
  const r = resolveTheme();
  document.documentElement.dataset.theme = r;
  const m = document.querySelector('meta[name="theme-color"]');
  if (m) m.content = THEME_COLORS[r];
}
function setTheme(t) { localStorage.setItem(THEME_KEY, t); applyTheme(); }
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
  if (getTheme() === 'system') { applyTheme(); if (typeof render === 'function') render(); }
});
applyTheme();
