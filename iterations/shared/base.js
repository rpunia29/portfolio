// Theme, local time, copy-to-clipboard and the small helpers every take uses.
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.documentElement;
if (/^#(dark|light)$/.test(location.hash) || !location.hash) root.classList.toggle('dark', location.hash ? location.hash === '#dark' : matchMedia('(prefers-color-scheme: dark)').matches);
const css = (v) => getComputedStyle(root).getPropertyValue(v).trim();
const themeListeners = [];
const onTheme = (f) => themeListeners.push(f);
const tell = (m) => parent !== window && parent.postMessage(m, '*');

const setTheme = (dark) => {
  root.classList.toggle('dark', dark);
  themeListeners.forEach((f) => f());
  tell({ dark });
};

// The new theme opens as a circle from the button, as on the current site.
const toggleTheme = async () => {
  const dark = !root.classList.contains('dark');
  if (calm || !document.startViewTransition) return setTheme(dark);
  const r = $('[data-theme-toggle]')?.getBoundingClientRect();
  const x = r ? r.left + r.width / 2 : innerWidth / 2, y = r ? r.top + r.height / 2 : 0;
  const R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  await document.startViewTransition(() => setTheme(dark)).ready;
  root.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${R}px at ${x}px ${y}px)`] },
    { duration: 600, easing: 'cubic-bezier(.65,0,.35,1)', pseudoElement: '::view-transition-new(root)' });
};

document.addEventListener('click', (e) => {
  if (e.target.closest('[data-theme-toggle]')) toggleTheme();
  const c = e.target.closest('[data-copy]');
  if (c && !c.dataset.busy) {
    const old = c.textContent;
    navigator.clipboard?.writeText(ME.email).then(() => {
      c.dataset.busy = 1; c.textContent = 'Copied';
      setTimeout(() => { c.textContent = old; delete c.dataset.busy; }, 1400);
    }, () => {});
  }
});
addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === 't') toggleTheme();
  if (e.key === '[' || e.key === ']') tell({ step: e.key === ']' ? 1 : -1 });
});
addEventListener('message', (e) => { if (e.source === parent && 'setDark' in (e.data || {})) { root.classList.toggle('dark', e.data.setDark); themeListeners.forEach((f) => f()); } });

const clock = () => {
  const t = new Date().toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit' });
  $$('[data-clock]').forEach((el) => (el.textContent = t));
};
addEventListener('DOMContentLoaded', () => { clock(); setInterval(clock, 15000); });

const ext = (href, text) => `<a href="${href}" target="_blank" rel="noopener">${text}</a>`;
const wait = (ms) => new Promise((r) => setTimeout(r, calm ? 0 : ms));
const late = (m) => (m > 0 ? `${m} min late` : m < 0 ? `${-m} min early` : 'on time');

// Size a canvas to its box and hand back a context in CSS pixels.
const fit = (c) => {
  const d = Math.min(devicePixelRatio || 1, 2), w = c.clientWidth, h = c.clientHeight;
  c.width = w * d; c.height = h * d;
  const g = c.getContext('2d'); g.scale(d, d);
  return [g, w, h];
};
