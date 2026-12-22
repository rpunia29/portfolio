// The working demos. Each FIG[name](el) fills el and returns nothing; every take reuses them.
const FIG = {};
const trainTotal = TRAINS.length;
const demo = (el, html, cap) => { el.classList.add('demo'); el.innerHTML = html + (cap ? `<p class="cap">${cap}</p>` : ''); };

const MAP_H = 1.0815;
const plot = (c, test = () => true) => {
  const [g, w] = fit(c), s = w / 1000, z = Math.max(w < 100 ? .8 : 1.4, w / 210);
  const ink = css('--ink'), dot = css('--dot'), dim = css('--rule');
  for (const t of TRAINS) {
    g.fillStyle = test(t) ? (t[4] >= 60 ? dot : ink) : dim;
    g.fillRect(t[2] * s - z / 2, t[3] * s - z / 2, z, z);
  }
};
const nearest = (x, y, w, test = () => true) => {
  let best, d = 14 * 14;
  for (const t of TRAINS) {
    if (!test(t)) continue;
    const q = (t[2] * w / 1000 - x) ** 2 + (t[3] * w / 1000 - y) ** 2;
    if (q < d) { d = q; best = t; }
  }
  return best;
};

FIG.map = (el) => {
  const F = { All: () => true, 'On time': (t) => t[4] < 15, '15+ min late': (t) => t[4] >= 15, 'An hour late': (t) => t[4] >= 60 };
  demo(el, `<div class="bar">${Object.keys(F).map((k, i) => `<button aria-pressed="${!i}">${k}</button>`).join('')}<span></span></div>
    <div class="map"><canvas aria-label="Map of running trains in India"></canvas><output></output></div>
    <div class="hist" aria-hidden="true"></div><div class="hl"><span>On time</span><span>Minutes late</span><span>3 h+</span></div>`,
    `Every train that was running at 5:53 pm on 22 December 2026, from Rail Disha's own feed. Yellow is an hour late or more. Point at one to see which it is.`);
  const c = $('canvas', el), out = $('output', el), hist = $('.hist', el);
  let test = F.All;
  const bins = Array(19).fill(0);
  TRAINS.forEach((t) => bins[Math.min(18, Math.max(0, Math.floor(t[4] / 10)))]++);
  const top = Math.max(...bins);
  hist.innerHTML = bins.map((n, i) => `<i class="${i > 5 ? 'late' : ''}" style="height:${Math.max(3, n / top * 100)}%"></i>`).join('');
  const draw = () => {
    if (!c.clientWidth) return;
    plot(c, test);
    $('.bar span', el).textContent = `${TRAINS.filter(test).length.toLocaleString('en-IN')} trains`;
    [...hist.children].forEach((b, i) => b.classList.toggle('on', test([0, 0, 0, 0, i * 10 + 5]) && test([0, 0, 0, 0, i * 10])));
  };
  $$('.bar button', el).forEach((b) => (b.onclick = () => {
    $$('.bar button', el).forEach((x) => x.setAttribute('aria-pressed', x === b));
    test = F[b.textContent]; draw();
  }));
  const move = (e) => {
    const r = c.getBoundingClientRect(), p = el.querySelector('.map').getBoundingClientRect();
    const t = nearest(e.clientX - r.left, e.clientY - r.top, r.width, test);
    out.style.opacity = t ? 1 : 0;
    if (!t) return;
    out.textContent = `${t[0]} ${t[1]}, ${late(t[4])}`;
    const x = r.left - p.left + t[2] * r.width / 1000;
    out.style.transform = `translate(${Math.max(0, Math.min(p.width - out.offsetWidth, x - out.offsetWidth / 2))}px, ${t[3] * r.width / 1000 - 32}px)`;
  };
  c.onpointermove = move; c.onpointerdown = move; c.onpointerleave = () => (out.style.opacity = 0);
  new ResizeObserver(draw).observe(c); onTheme(draw);
};

FIG.deed = (el) => {
  const finds = [['Seller', 'R. Venkatesh'], ['Survey number', '142/3'], ['Extent', '2,400 sq ft'], ['Mortgage', 'State Bank, 2014, not released']];
  demo(el, `<div class="bar"><button data-go>Read the deed</button><span></span></div><div class="deed">
    <p>This deed of sale is made by <mark>R. Venkatesh</mark>, owner of the land in survey no. <mark>142/3</mark>, measuring <mark>2,400 sq ft</mark>, bounded on the north by the village road. The land carries a <mark>mortgage to State Bank dated 2014</mark>, for which no release is on record.</p>
    <ul>${finds.map(([k, v], i) => `<li data-i="${i}" tabindex="0"><small>${k}</small>${v}</li>`).join('')}</ul></div>`,
    'A made-up deed. Point at a finding to see the words it came from.');
  const M = $$('mark', el), L = $$('li', el), b = $('[data-go]', el), n = $('.bar span', el);
  const run = async () => {
    b.disabled = true; [...M, ...L].forEach((x) => x.classList.remove('on'));
    n.textContent = 'Reading';
    for (let i = 0; i < 4; i++) { await wait(420); M[i].classList.add('on'); await wait(260); L[i].classList.add('on'); n.textContent = `${i + 1} of 4 found`; }
    b.disabled = false; b.textContent = 'Read it again';
  };
  const hot = (i, on) => { M[i].classList.toggle('hot', on); L[i].classList.toggle('hot', on); };
  [M, L].forEach((A) => A.forEach((x, i) => { x.onpointerenter = x.onfocus = () => hot(i, true); x.onpointerleave = x.onblur = () => hot(i, false); }));
  b.onclick = run; seen(el, run);
};

FIG.race = (el) => {
  const pg = '<div class="pg">' + [100, 90, 96, 60].map((w) => `<i style="width:${w}%"></i>`).join('') + '</div>';
  demo(el, `<div class="bar"><button data-go>Load both</button></div><div class="race"><div><div class="hd">Before<b>1.5 s</b></div>${pg}</div><div><div class="hd">After<b>300 ms</b></div>${pg}</div></div>`,
    'Runs in real time. The performance score went from about 74 to 98.');
  const P = $$('.pg', el), B = $$('b', el), go = $('[data-go]', el), T = [1500, 300];
  const run = () => {
    go.disabled = true; P.forEach((p) => p.classList.remove('in'));
    const t0 = performance.now();
    const tick = () => {
      const t = performance.now() - t0;
      T.forEach((m, i) => { const v = Math.min(t, m); B[i].textContent = v >= 1000 ? `${(v / 1000).toFixed(1)} s` : `${Math.round(v / 10) * 10} ms`; P[i].classList.toggle('in', t >= m); });
      t < 1500 ? requestAnimationFrame(tick) : ((go.disabled = false), (go.textContent = 'Load again'));
    };
    tick();
  };
  go.onclick = run; seen(el, run);
};

FIG.runner = (el) => {
  const S = ['Read the sale deed', 'Search the land register', 'Check for mortgages', 'Look up court cases', 'Write the report'];
  demo(el, `<div class="bar"><button data-go>Start</button><button data-kill disabled>Kill it</button><span></span></div><ul class="steps">${S.map((s) => `<li>${s}<small></small></li>`).join('')}</ul>`,
    'A toy version. Kill it halfway: finished steps are saved, so it picks up from the one it was on.');
  const L = $$('li', el), go = $('[data-go]', el), kill = $('[data-kill]', el), st = $('.bar span', el);
  let at = 0, timer, resumed = false;
  const paint = () => L.forEach((l, i) => { l.className = i < at ? 'ok' : i === at && (timer || resumed === null) ? 'run' : ''; $('small', l).textContent = i < at ? 'saved' : ''; });
  const next = () => {
    if (at === S.length) { timer = 0; kill.disabled = true; go.disabled = false; go.textContent = 'Run again'; st.textContent = 'Done'; return paint(); }
    timer = setTimeout(() => { at++; next(); }, 900); st.textContent = `Step ${at + 1} of ${S.length}`; paint();
  };
  go.onclick = () => { if (at === S.length) at = 0; resumed = false; el.classList.remove('dead'); go.disabled = true; kill.disabled = false; next(); };
  kill.onclick = () => { clearTimeout(timer); timer = 0; resumed = null; el.classList.add('dead'); kill.disabled = true; go.disabled = false; go.textContent = 'Resume'; st.textContent = `Crashed on step ${at + 1}`; paint(); };
};

FIG.call = (el) => {
  demo(el, `<div class="bar"><button data-go>Play the call</button><span></span></div><div class="call"><canvas aria-hidden="true"></canvas><div class="two">
    <div><p>“The login page breaks on Android.”</p><p>“I can look at it tomorrow.”</p><p>“And someone should email the client.”</p></div>
    <ul><li>Fix login on Android</li><li>Set it due tomorrow</li><li>Email the client</li></ul></div></div>`, 'A made-up call. Drag across the waveform to move through it.');
  const c = $('canvas', el), P = $$('.two p', el), L = $$('.two li', el), go = $('[data-go]', el);
  const H = Array.from({ length: 96 }, (_, i) => { const seg = (i % 32) / 32; return seg > .82 ? .06 : .2 + .8 * Math.abs(Math.sin(i * 1.7) * Math.sin(seg * Math.PI / .82)) ; });
  let p = 0, raf = 0, last = 0;
  const draw = () => {
    if (!c.clientWidth) return;
    const [g, w, h] = fit(c), b = w / 96, ink = css('--ink'), dim = css('--rule');
    H.forEach((v, i) => { g.fillStyle = i / 96 < p ? ink : dim; g.fillRect(i * b, h / 2 - v * h * .46, Math.max(1, b - 2), v * h * .92); });
    P.forEach((x, i) => x.classList.toggle('on', p > i / 3 + .02)); L.forEach((x, i) => x.classList.toggle('on', p > (i + .8) / 3));
    $('.bar span', el).textContent = `0:${String(Math.round(p * 18)).padStart(2, '0')} / 0:18`;
  };
  const tick = (t) => { p = Math.min(1, p + (last ? (t - last) / 6000 : 0)); last = t; draw(); if (p < 1) raf = requestAnimationFrame(tick); else { raf = 0; go.textContent = 'Play again'; } };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; go.textContent = 'Play'; };
  const play = () => { if (raf) return stop(); if (p >= 1) p = 0; last = 0; go.textContent = 'Pause'; raf = requestAnimationFrame(tick); };
  go.onclick = play;
  const seek = (e) => { const r = c.getBoundingClientRect(); p = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)); draw(); };
  c.style.touchAction = 'pan-y'; c.style.cursor = 'ew-resize';
  c.onpointerdown = (e) => { stop(); c.setPointerCapture(e.pointerId); seek(e); }; c.onpointermove = (e) => e.buttons && seek(e);
  new ResizeObserver(draw).observe(c); onTheme(draw); seen(el, play);
};

FIG.extract = (el) => {
  const K = { PDF: ['document.pdf', 'Quarterly report\n\nRevenue grew in every region, led by the south.', 0], DOCX: ['letter.docx', 'Dear Asha,\n\nThank you for the draft. Two small changes below.', 0], Scan: ['receipt.png', 'Platform ticket\nKharagpur Jn\nValid for two hours', -4] };
  demo(el, `<div class="bar">${Object.keys(K).map((k) => `<button aria-pressed="false">${k}</button>`).join('')}<span></span></div><div class="xt"><div class="sheet"></div><pre></pre></div>`, 'Sample files. The scan goes through Tesseract, the others straight through the Rust core.');
  const sheet = $('.sheet', el), pre = $('pre', el), B = $$('.bar button', el);
  let run = 0;
  const show = async (k) => {
    const me = ++run, [f, text, tilt] = K[k];
    B.forEach((b) => b.setAttribute('aria-pressed', b.textContent === k));
    $('.bar span', el).textContent = f;
    sheet.style.rotate = `${tilt}deg`; sheet.innerHTML = text.split(' ').map((w, i) => `<i style="width:${40 + (w.length * 23 + i * 17) % 60}%"></i>`).slice(0, 9).join('');
    sheet.classList.remove('scan'); void sheet.offsetWidth; sheet.classList.add('scan'); pre.textContent = '';
    await wait(250);
    for (let i = 1; i <= text.length && me === run; i++) { pre.textContent = text.slice(0, i); await wait(14); }
  };
  B.forEach((b) => (b.onclick = () => show(b.textContent))); seen(el, () => show('PDF'));
};

FIG.gateway = (el) => {
  demo(el, `<div class="bar"><button aria-pressed="true">Round robin</button><button aria-pressed="false">Least connections</button><button data-go>Send 12</button></div><div class="gw"><canvas></canvas></div>`, 'Server B is slow. Round robin keeps feeding it anyway; least connections works around it.');
  const c = $('canvas', el), [rr, lc, go] = $$('button', el), S = [0, 1, 2].map((i) => ({ q: [], slow: i === 1 ? 2600 : 700, done: 0, flash: 0 }));
  let mode = 0, turn = 0, R = [], raf = 0, last = 0;
  [rr, lc].forEach((b, i) => (b.onclick = () => { mode = i; rr.setAttribute('aria-pressed', !i); lc.setAttribute('aria-pressed', !!i); }));
  const draw = (t = 0) => {
    if (!c.clientWidth) return (raf = 0);
    const dt = last ? Math.min(50, t - last) : 0; last = t;
    const [g, w, h] = fit(c), ink = css('--ink'), rule = css('--rule'), dot = css('--dot'), mid = css('--mid');
    const gx = w * .3, sx = w * .66, sy = (i) => h * (.18 + i * .32);
    g.font = `13px ${getComputedStyle(document.body).fontFamily}`; g.textBaseline = 'middle'; g.strokeStyle = rule; g.lineWidth = 1;
    g.beginPath(); g.moveTo(0, h / 2); g.lineTo(gx, h / 2); S.forEach((_, i) => { g.moveTo(gx, h / 2); g.bezierCurveTo(gx + 50, h / 2, sx - 50, sy(i), sx, sy(i)); }); g.stroke();
    R = R.filter((r) => {
      if ((r.wait -= dt) > 0) return true;
      r.p += dt / 650;
      if (r.p >= 1 && r.to === undefined) { r.to = mode ? S.reduce((m, s, i) => (s.q.length + s.load < S[m].q.length + S[m].load ? i : m), 0) : turn++ % 3; S[r.to].load = (S[r.to].load || 0) + 1; }
      if (r.p >= 2) { S[r.to].load--; S[r.to].q.push(S[r.to].slow); return false; }
      let x, y; if (r.p < 1) { x = gx * r.p; y = h / 2; } else { const u = r.p - 1, v = 1 - u; x = v ** 3 * gx + 3 * v * v * u * (gx + 50) + 3 * v * u * u * (sx - 50) + u ** 3 * sx; y = h / 2 * (v ** 3 + 3 * v * v * u) + sy(r.to) * (3 * v * u * u + u ** 3); }
      g.fillStyle = ink; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); return true;
    });
    g.fillStyle = css('--bg'); g.fillRect(gx - 5, h / 2 - 13, 10, 26); g.strokeStyle = ink; g.strokeRect(gx - 5.5, h / 2 - 13.5, 11, 27);
    S.forEach((s, i) => {
      if (s.q.length && (s.q[0] -= dt) <= 0) { s.q.shift(); s.done++; }
      g.strokeStyle = s.q.length ? ink : rule; g.fillStyle = css('--bg'); g.fillRect(sx, sy(i) - 15, 28, 30); g.strokeRect(sx + .5, sy(i) - 14.5, 27, 29);
      g.fillStyle = ink; g.fillText('ABC'[i], sx + 10, sy(i) + 1); s.q.forEach((_, n) => { g.fillStyle = i === 1 ? dot : ink; g.fillRect(sx + 36 + n * 8, sy(i) - 6, 5, 12); });
      if (!s.q.length) { g.fillStyle = mid; g.fillText(s.done ? `${s.done} done` : 'idle', sx + 38, sy(i) + 1); }
    });
    raf = R.length || S.some((s) => s.q.length) ? requestAnimationFrame(draw) : 0; if (!raf) last = 0;
  };
  S.forEach((s) => (s.load = 0));
  go.onclick = () => { S.forEach((s) => (s.done = 0)); for (let i = 0; i < 12; i++) R.push({ p: 0, wait: i * 190 }); if (!raf) raf = requestAnimationFrame(draw); };
  new ResizeObserver(() => raf || draw()).observe(c); onTheme(() => raf || draw()); seen(el, () => go.click());
};

// Run once, the first time a demo is properly on screen.
const seen = (el, f) => {
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); f(); } }, { threshold: .4 });
  io.observe(el);
};

const mount = (scope = document) => $$('[data-fig]', scope).forEach((el) => { if (!el.dataset.on) { el.dataset.on = 1; FIG[el.dataset.fig](el); } });

// Case pages: label column on the left, content on the right.
const item = (id) => [...ME.work, ...ME.projects].find((x) => x.id === id);
const CASES = {
  brikby: [['The agent', 'text', 'deed'], ['Long runs', 'more:1', 'runner'], ['The platform', 'I rewrote the core platform from the ground up so pages feel instant.', 'race'], ['The records', 'more:0']],
  neosophical: [['The office', 'text'], ['The meeting agent', 'It listens to the call, writes down what people agreed to and files it as tasks. Nobody takes notes.', 'call'], ['On the phone', 'more:0']],
  disha: [['The map', 'text', 'map'], ['The planner', 'more:0']],
  extractous: [['The library', 'text', 'extract'], ['Builds', 'more:0']],
  gateway: [['The gateway', 'text', 'gateway']],
};
const caseHTML = (id) => {
  const x = item(id), ids = Object.keys(CASES), nx = item(ids[(ids.indexOf(id) + 1) % ids.length]);
  const say = (t) => (t === 'text' ? x.text : t.startsWith('more:') ? x.more[+t.slice(5)] : t);
  return `<header class="top"><button class="bk" data-back>← Back</button><div><div class="hd1 mid"><span>${x.role || 'Project'}</span><span>${x.when}</span></div><h1>${x.name}</h1><p>${x.line}.${x.url ? ` ${ext(x.url, x.url.replace('https://', '') + ' ↗')}` : ''}</p></div></header>
  ${x.facts.length ? `<section class="row"><h2>In numbers</h2><dl>${x.facts.map(([n, t]) => `<div><dt>${n}</dt><dd>${t}</dd></div>`).join('')}</dl></section>` : ''}
  ${CASES[id].map(([h, t, f]) => `<section class="row"><h2>${h}</h2><div><p>${say(t)}</p>${f ? `<figure class="demo" data-fig="${f}"></figure>` : ''}</div></section>`).join('')}
  <section class="row"><h2>Built with</h2><p>${x.stack.join(', ')}</p></section>
  <section class="row"><h2>Next</h2><p><a href="#${nx.id}" data-open="${nx.id}">${nx.name} →</a></p></section>`;
};

// Opening a case morphs the clicked name into the page title. onCase lets a take react.
let homeY = 0;
const openCase = (id, from) => {
  const box = $('.case'), home = $('.home');
  const swap = () => {
    const back = !id;
    if (!back && box.hidden) homeY = scrollY;
    home.hidden = !back; box.hidden = back;
    box.innerHTML = back ? '' : caseHTML(id);
    document.title = back ? ME.name : `${item(id).name}, ${ME.name}`;
    if (!back) { mount(box); $('h1', box).style.viewTransitionName = 'title'; }
    scrollTo({ top: back ? homeY : 0, behavior: 'instant' });
    window.onCase?.(id);
    if (!back) $('[data-back]').focus({ preventScroll: true }); else from?.focus({ preventScroll: true });
  };
  if (calm || !document.startViewTransition) return swap();
  const name = from?.matches?.('[data-open]') ? $('[data-name]', from) || from : null;
  if (id && name) { $$('.case h1').forEach((h) => (h.style.viewTransitionName = '')); name.style.viewTransitionName = 'title'; }
  root.classList.add('vt');
  document.startViewTransition(() => { if (name) name.style.viewTransitionName = ''; swap(); }).finished.finally(() => root.classList.remove('vt'));
};
let opener;
document.addEventListener('click', (e) => {
  const o = e.target.closest('[data-open]');
  if (o) { e.preventDefault(); if (o.closest('.home')) opener = o; openCase(o.dataset.open, o); }
  if (e.target.closest('[data-back]')) openCase(null, opener);
});

// Gliding highlight behind list rows.
const glide = (list) => {
  const b = document.createElement('li'); b.className = 'block'; b.setAttribute('role', 'presentation'); list.append(b); list.classList.add('glide');
  const sync = (e) => {
    const r = e?.type === 'focusin' ? e.target.closest('[data-row]') : $('[data-row]:hover', list);
    $$('[data-row]', list).forEach((x) => x.classList.toggle('lit', x === r));
    if (!r) return b.classList.remove('on');
    b.classList.toggle('snap', !b.classList.contains('on'));
    Object.assign(b.style, { width: `${r.offsetWidth}px`, height: `${r.offsetHeight}px`, transform: `translate(${r.offsetLeft}px,${r.offsetTop}px)` });
    void b.offsetWidth; b.classList.remove('snap'); b.classList.add('on');
  };
  ['pointerover', 'pointerleave', 'focusin'].forEach((n) => list.addEventListener(n, sync)); list.addEventListener('focusout', () => sync());
};

// A small card that trails the cursor. html(el) gives its contents, after(card) can draw in it.
const peek = (sel, html, after) => {
  if (!matchMedia('(hover:hover) and (pointer:fine)').matches) return;
  const p = document.createElement('div'); p.className = 'peek'; document.body.append(p);
  let x = 0, y = 0, tx = 0, ty = 0, raf = 0;
  const go = () => { x += (tx - x) * .22; y += (ty - y) * .22; if (Math.abs(tx - x) + Math.abs(ty - y) < .5) { x = tx; y = ty; } p.style.transform = `translate(${x}px,${y}px)`; raf = x !== tx || y !== ty ? requestAnimationFrame(go) : 0; };
  const to = (e) => { const w = p.offsetWidth, h = p.offsetHeight; tx = e.clientX + 18 + w > innerWidth - 8 ? e.clientX - 18 - w : e.clientX + 18; ty = Math.max(8, Math.min(innerHeight - h - 8, e.clientY + 18)); if (!p.classList.contains('on') || calm) { x = tx; y = ty; } if (!raf) raf = requestAnimationFrame(go); };
  $$(sel).forEach((a) => {
    a.addEventListener('pointerenter', (e) => { p.innerHTML = html(a); after?.(p, a); to(e); p.classList.add('on'); });
    a.addEventListener('pointermove', to); a.addEventListener('pointerleave', () => p.classList.remove('on')); a.addEventListener('click', () => p.classList.remove('on'));
  });
};

// Keyboard: j and k walk links marked data-row, ? lists shortcuts, h goes home.
const KEYS = [['j k', 'Move through the list'], ['Enter', 'Open'], ['h', 'Back'], ['t', 'Light or dark'], ['[ ]', 'Switch take'], ['?', 'Show or hide this']];
let help;
const toggleHelp = (open) => {
  if (!help) { help = document.createElement('div'); help.className = 'help'; help.hidden = true; help.innerHTML = KEYS.map(([k, t]) => `<div><span>${k.split(' ').map((x) => `<kbd>${x}</kbd>`).join(' ')}</span><span>${t}</span></div>`).join(''); document.body.append(help); }
  help.hidden = open === undefined ? !help.hidden : !open;
};
document.addEventListener('click', (e) => { if (e.target.closest('[data-help]')) toggleHelp(); else if (help && !e.target.closest('.help')) help.hidden = true; });
addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented) return;
  if (e.key === '?') toggleHelp();
  if (e.key === 'Escape' && help && !help.hidden) return toggleHelp(false);
  if ((e.key === 'h' || e.key === 'Escape') && $('.case') && !$('.case').hidden) openCase(null, opener);
  if ((e.key === 'j' || e.key === 'k') && !window.ownKeys) {
    const L = $$('[data-row]').filter((x) => x.offsetParent), i = L.indexOf(document.activeElement), n = L[e.key === 'j' ? Math.min(i + 1, L.length - 1) : Math.max(i < 0 ? 0 : i - 1, 0)];
    n?.focus({ preventScroll: true }); n?.scrollIntoView({ block: 'nearest' });
  }
});
