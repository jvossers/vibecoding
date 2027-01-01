const $ = s => document.querySelector(s), el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
const icon = { down: '<path d="M9 2v13M3 9.500 9 15.500l6-6"/>', up: '<path d="M9 16V3M3 8.500 9 2.500l6 6"/>', right: '<path d="M2 9h13M9.500 3l6 6-6 6"/>', left: '<path d="M16 9H3M8.500 3l-6 6 6 6"/>' };
const svg = k => `<svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2.500" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icon[k]}</svg>`;
const touch = !matchMedia('(hover: hover) and (pointer: fine)').matches;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- memory: strength halves every `h` days ---------- */
const KEY = 'halflife.v1', DAY = 864e5;
let mem = {}; try { mem = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
const strength = id => mem[id] ? 2 ** (-(Date.now() - mem[id].t) / (mem[id].h * DAY)) : 0;
function recall(id, clean) {
  const m = mem[id], s = strength(id);
  const h = !clean ? 1 : !m ? 2 : s < .8 ? Math.min(m.h * 2, 365) : m.h;
  mem[id] = { t: Date.now(), h }; try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch {}
  return h;
}

/* ---------- build ---------- */
const feed = $('#feed'), rows = [];
const WORDS = ['F = ma', 'mitosis', 'SOHCAHTOA', 'pH 7', 'V = IR', 'osmosis', 'y = mx + c', 'moles', 'ATP', 'ionic', 'λ', 'DNA', 'dy/dx', 'isotope', 'a² + b²', 'enzyme', 'quarks?', 'log₁₀', 'aorta', 'E = mc²'];
const introViz = {
  alt: 'Half-remembered science words fading away. Tap to bring them back.',
  init(s) { s.w = WORDS.map((t, i) => ({ t, x: 46 + (i % 4) * 90, y: 28 + Math.floor(i / 4) * 50, life: 1, k: rnd(.06, .3) })); },
  tap(s) { s.w.forEach(w => { w.life = 1; w.k = rnd(.06, .3); }); },
  draw(g, s, dt) {
    s.w.forEach((w, i) => { w.life *= 2 ** (-dt * w.k);
      if (w.life > .12) g.fade(w.life * 1.1, () => g.text(w.t, w.x, w.y, { big: 1, size: 21, col: i % 3 ? g.ink : g.b }));
      else g.circ(w.x, w.y, 2.5, g.ink); });
  },
  ctl: [{ btn: 'Remember it all', fn: s => introViz.tap(s) }],
};
function addRow(subject, topic, cards) {
  const sec = el('section', 'topic s-' + subject); sec.setAttribute('aria-label', topic.name);
  cards.forEach(c => sec.append(c.node)); feed.append(sec);
  const row = { subject, topic, cards, sec, i: rows.length, x: 0 }; rows.push(row);
  sec.addEventListener('scroll', () => sync(), { passive: true });
}
function stage(v, pal) {
  const node = el('div', 'stage'), cv = el('canvas'); node.append(cv);
  cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', v.alt || '');
  const ctx = cv.getContext('2d'), pen = new Pen(ctx, pal), s = {}, ctl = el('div', 'ctl'), refresh = [];
  const S = { node, cv, s, v, t: 0, play: !calm, size() {
      const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(devicePixelRatio || 1, 2);
      if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
      S.k = Math.min(w / W, h / H); S.ox = (w - W * S.k) / 2; S.oy = (h - H * S.k) / 2; S.d = d;
    }, frame(dt) { S.size(); if (!S.k) return; S.t += dt;
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
      ctx.setTransform(S.k * S.d, 0, 0, S.k * S.d, S.ox * S.d, S.oy * S.d); ctx.lineCap = ctx.lineJoin = 'round'; pen.boost = clamp(.9 / S.k, 1, 1.12);
      v.draw(pen, s, dt, S.t); } };
  (v.ctl || []).forEach(c => {
    if (c.btn) { const b = el('button', '', c.btn); b.type = 'button'; b.onclick = () => { c.fn(s); refresh.forEach(f => f()); S.frame(0); }; ctl.append(b); return; }
    s[c.k] = c.val;
    if (c.opts) { const g = el('div', 'seg'); g.setAttribute('role', 'group'); g.setAttribute('aria-label', c.label);
      c.opts.forEach((o, i) => { const b = el('button', '', o); b.type = 'button'; b.onclick = () => { s[c.k] = i; c.on && c.on(s); up(); S.frame(0); }; g.append(b); });
      const up = () => [...g.children].forEach((b, i) => b.setAttribute('aria-pressed', i === s[c.k])); up(); refresh.push(up); if (c.show) { const w = el('div', 'named', `<span>${c.label}</span>`); w.append(g); ctl.append(w); } else ctl.append(g); return; }
    const l = el('label', '', `<span>${c.label}</span>`), o = el('output'), r = el('input');
    Object.assign(r, { type: 'range', min: c.min, max: c.max, step: c.step || 1, value: c.val });
    const show = () => { o.textContent = c.fmt ? c.fmt(s[c.k], s) : fx(s[c.k], (c.step || 1) < 1 ? 1 : 0); r.setAttribute('aria-valuetext', o.textContent); };
    r.oninput = () => { s[c.k] = +r.value; show(); c.on && c.on(s); S.frame(0); };
    refresh.push(() => { r.value = s[c.k]; show(); }); l.append(o, r); ctl.append(l); S.late = [...(S.late || []), show];
  });
  v.init && v.init(s); (S.late || []).forEach(f => f());
  if (calm) { const b = el('button', '', 'Play'); b.type = 'button'; b.onclick = () => { S.play = !S.play; b.textContent = S.play ? 'Pause' : 'Play'; }; ctl.append(b); }
  if (v.tap) { cv.style.cursor = 'pointer'; cv.addEventListener('click', e => { const r = cv.getBoundingClientRect();
    v.tap(s, (e.clientX - r.left - S.ox) / S.k, (e.clientY - r.top - S.oy) / S.k); refresh.forEach(f => f()); S.frame(0); }); }
  if (ctl.children.length) node.append(ctl);
  return S;
}
function card(d, topic, subject, deep) {
  const node = el('article', 'card' + (deep ? ' deep' : ''));
  node.append(el('div', 'head', (deep ? `<p>${topic.name}</p>` : '') + `<h2>${d.t}</h2>`));
  const st = stage(d.v, PAL[subject]); node.append(st.node);
  const long = d.f && d.f.replace(/<[^>]*>/g, '').length > 27;
  node.append(el('div', 'txt', `<p>${d.p}</p>` + (d.f ? `<div class="fm${long ? ' long' : ''}">${d.f}</div>` : '') + (d.eg ? `<p class="eg">${d.eg}</p>` : '')));
  return { node, st, name: d.short || d.t };
}
function quiz(topic) {
  const q = topic.q, node = el('article', 'card quiz'); let missed = false;
  node.append(el('div', 'head', `<p>${topic.name}: quick check</p><h2>${q.q}</h2>`));
  const box = el('div', 'opts'), why = el('p', 'why'); why.setAttribute('aria-live', 'polite');
  q.o.map((t, i) => ({ t, ok: !i })).sort(() => Math.random() - .5).forEach(o => {
    const b = el('button', '', o.t); b.type = 'button';
    b.onclick = () => {
      if (!o.ok) { missed = true; b.className = 'no'; b.disabled = true; why.textContent = 'Not that one. Have another go.'; return; }
      const h = recall(topic.id, !missed); b.className = 'yes'; box.querySelectorAll('button').forEach(x => x.disabled = true);
      why.innerHTML = `<b>That’s it.</b> ${q.why}<br><br>Your memory of this is at 100% and will be at 50% in ${h === 1 ? 'a day' : h + ' days'}. Check “Topics” to see what’s fading.`;
    };
    box.append(b);
  });
  node.append(box, why); return { node, name: 'Quick check' };
}
{
  const node = el('article', 'card intro'); node.append(el('div', 'head', '<h1>Half-<span>Life</span></h1>'));
  const st = stage(introViz, PAL.intro); node.append(st.node);
  node.append(el('div', 'txt', `<p>You learned all this once. Get the basics of science back, one moving diagram at a time.</p>
    <ul class="how"><li>${touch ? svg('left') + ' Swipe left for the next topic' : svg('right') + ' Press the right arrow for the next topic'}</li><li>${touch ? svg('up') + ' Swipe up to go deeper into it' : svg('down') + ' Scroll or press the down arrow to go deeper into it'}</li></ul>`));
  addRow('intro', { id: 'start', name: 'Start' }, [{ node, st, name: 'Start' }]);
}
SUBJECTS.forEach(S => {
  S.first = rows.length;
  S.topics.forEach(T => addRow(S.id, T, [...T.cards.map((d, i) => card(d, T, S.id, i > 0)), quiz(T)]));
  const b = el('button', '', S.name); b.type = 'button'; b.onclick = () => go(S.first, 0); $('#tabs').append(b); S.tab = b;
});

/* ---------- navigation: topics run sideways, cards within a topic run downwards ---------- */
let cur = null, topicAt = -1, cardAt = -1;
const size = () => [feed.clientWidth, feed.clientHeight];
function sync(force) {
  const [w, h] = size(); if (!w || !h) return;
  const y = clamp(Math.round(feed.scrollLeft / w), 0, rows.length - 1), row = rows[y], x = clamp(Math.round(row.sec.scrollTop / h), 0, row.cards.length - 1);
  if (y === topicAt && x === cardAt && !force) return;
  topicAt = y; cardAt = x; row.x = x; cur = row.cards[x];
  rows.forEach((r, i) => r.cards.forEach((c, j) => { c.node.inert = !(i === y && j === x); }));
  document.body.className = 's-' + row.subject;
  $('meta[name=theme-color]').content = PAL[row.subject].bg;
  SUBJECTS.forEach(S => S.id === row.subject ? S.tab.setAttribute('aria-current', 'true') : S.tab.removeAttribute('aria-current'));
  const nx = rows[y + 1]; $('#right').innerHTML = nx ? `<span>${nx.topic.name}</span>${svg('right')}` : `${svg('left')}<span>Back to start</span>`;
  $('#right').setAttribute('aria-label', nx ? `Next topic: ${nx.topic.name}` : 'Back to start');
  const deeper = row.cards[x + 1], R = $('#down'); R.style.visibility = row.cards.length < 2 ? 'hidden' : '';
  R.className = deeper ? '' : 'back'; R.innerHTML = deeper ? `${svg('down')}<span>${deeper.name}</span>` : `${svg('up')}<span>Summary</span>`;
  R.setAttribute('aria-label', deeper ? `Go deeper: ${deeper.name}` : 'Back to summary');
  const P = $('#pips'); P.innerHTML = '';
  if (row.cards.length > 1) row.cards.forEach((c, i) => { const b = el('button'); b.type = 'button'; b.setAttribute('aria-label', c.name); if (i === x) b.setAttribute('aria-current', 'true'); b.onclick = () => go(y, i); P.append(b); });
  // draw the neighbours once so they are not blank as they slide in
  [[y - 1], [y + 1], [y, x - 1], [y, x + 1]].forEach(([r, c]) => { const k = rows[r] && rows[r].cards[c ?? rows[r].x]; k && k.st && k.st.frame(0); });
  clearTimeout(sync.h); sync.h = setTimeout(() => { try { history.replaceState(null, '', y ? `#${row.topic.id}${x ? '/' + (x + 1) : ''}` : location.pathname + location.search); } catch {} }, 250);
}
function go(y, x, jump) {
  y = clamp(y, 0, rows.length - 1); const r = rows[y], [w, h] = size(), far = Math.abs(y - topicAt) > 1;
  x = clamp(x ?? r.x, 0, r.cards.length - 1); const b = jump || calm || far ? 'instant' : 'smooth';
  r.sec.scrollTo({ top: x * h, behavior: y === topicAt ? b : 'instant' }); feed.scrollTo({ left: y * w, behavior: b }); sync();
}
feed.addEventListener('scroll', () => sync(), { passive: true });
$('#right').onclick = () => go(rows[topicAt + 1] ? topicAt + 1 : 0);
$('#down').onclick = () => go(topicAt, rows[topicAt].cards[cardAt + 1] ? cardAt + 1 : 0);
addEventListener('keydown', e => {
  if ($('#index').open || e.altKey || e.ctrlKey || e.metaKey || e.target.type === 'range') return;
  const k = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], PageDown: [0, 1], ArrowUp: [0, -1], PageUp: [0, -1] }[e.key];
  if (!k) return; e.preventDefault(); k[0] ? go(topicAt + k[0]) : go(topicAt, cardAt + k[1]);
});
/* One wheel or trackpad gesture moves one card. Left to itself, mandatory snapping pulls a single wheel notch straight back. */
let wheelAt = 0, movedAt = 0;
feed.addEventListener('wheel', e => {
  if (e.ctrlKey || cur.node.scrollHeight > cur.node.clientHeight + 2) return;
  e.preventDefault(); const now = performance.now(), gap = now - wheelAt; wheelAt = now;
  const side = Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey, d = side ? e.deltaX || e.deltaY : e.deltaY;
  if (Math.abs(d) < 4 || now - movedAt < 450 || (gap < 90 && now - movedAt < 1400)) return;
  movedAt = now; side ? go(topicAt + Math.sign(d)) : go(topicAt, cardAt + Math.sign(d));
}, { passive: false });
let wasW = 0, wasH = 0;
new ResizeObserver(() => { const [w, h] = size(); if (w === wasW && h === wasH) return; wasW = w; wasH = h; if (topicAt < 0) return;
  const y = topicAt, x = cardAt; rows.forEach(r => r.sec.scrollTo({ top: r.x * h, behavior: 'instant' })); go(y, x, true); }).observe(feed);

/* ---------- index ---------- */
const dlg = $('#index');
$('#openIndex').onclick = () => {
  const G = $('#ixgrid'); G.innerHTML = '';
  SUBJECTS.forEach(S => { const sec = el('section', 's-' + S.id, `<h3>${S.name}</h3>`);
    S.topics.forEach((T, i) => { const p = Math.round(strength(T.id) * 100), b = el('button', '', `<span>${T.name}</span><small>${mem[T.id] ? p + '%' : 'Not checked yet'}</small><i style="--m:${p}%"></i>`);
      b.type = 'button'; b.onclick = () => { dlg.close(); go(S.first + i, 0, true); }; sec.append(b); });
    G.append(sec); });
  dlg.showModal(); dlg.scrollTop = 0;
};
$('#closeIndex').onclick = () => dlg.close();

/* ---------- run ---------- */
function fromHash() { const [id, n] = location.hash.slice(1).split('/'), y = rows.findIndex(r => r.topic.id === id); if (y > 0) go(y, (+n || 1) - 1, true); }
addEventListener('hashchange', fromHash);
fromHash(); sync(true);
let last = 0;
requestAnimationFrame(function loop(now) {
  const dt = Math.min((now - last) / 1000, .05); last = now;
  if (cur && cur.st && !dlg.open) cur.st.frame(cur.st.play ? dt : 0);
  requestAnimationFrame(loop);
});
document.fonts && document.fonts.ready.then(() => cur && cur.st && cur.st.frame(0));
