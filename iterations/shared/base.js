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
  root.classList.add('th');
  const t = document.startViewTransition(() => setTheme(dark));
  t.finished.then(() => root.classList.remove('th'));
  await t.ready;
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

const ext = (href, text) => `<a href="${href}" target="_blank" rel="noopener">${text}</a>`;
const title = (x) => (x.url ? ext(x.url, x.name) : x.name);
// The top line every take shares: name, links, theme.
const top_ = `<nav class="t"><span>Rahul Punia</span>${ME.links.map(([t, u]) => ext(u, t)).join('')}<button data-copy title="Copy">${ME.email}</button><button data-theme-toggle>Theme</button></nav>`;
const more = () => ME.more.map(([n, d, u]) => `<li><b>${u ? ext(u, n) : n}</b><span class="mid">${d}</span></li>`).join('');
const before = () => ME.before.map(([n, d]) => `<li><b>${n}</b><span class="mid">${d}</span></li>`).join('');
// How every take ends.
const tail = (about = true) => `<div class="tail"${about ? '' : ' style="grid-template-columns:repeat(auto-fit,minmax(260px,1fr))"'}><section><h2>Smaller things</h2><ul>${more()}</ul></section><section><h2>Before that</h2><ul>${before()}</ul></section>${about ? `<section id="about"><h2>About me</h2><p>${ME.about}</p></section>` : ''}</div>
<footer class="end"><p>It’s <span data-clock></span> in Kharagpur. Say hi:</p><button class="mail" data-copy title="Copy">${ME.email}</button></footer>`;
const tick = () => $$('[data-clock]').forEach((e) => (e.textContent = new Date().toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit' })));
addEventListener('DOMContentLoaded', () => { tick(); setInterval(tick, 15000); });

// Size a canvas to its box and hand back a context in CSS pixels.
const fit = (c) => {
  const d = Math.min(devicePixelRatio || 1, 2), w = c.clientWidth, h = c.clientHeight;
  c.width = w * d; c.height = h * d;
  const g = c.getContext('2d'); g.scale(d, d);
  return [g, w, h];
};
