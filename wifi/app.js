'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), m = v => v === null || v === undefined || !isFinite(v) ? '–' : (Math.round(v) < 0 ? '\u2212' : '') + Math.abs(Math.round(v));
const lin = d => 10 ** (d / 10), dB = l => 10 * Math.log10(l), now = () => S.pausedAt || performance.now();
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const BN = { 2: '2.4', 5: '5', 6: '6' }, STD = { 4: '802.11n', 5: '802.11ac', 6: '802.11ax', 7: '802.11be' };
const P = {
  chan: 'M3 20Q8-4 14 20M10 20q5-16 11 0M2 20h20', sig: 'M3 15l4-5 4 6 4-10 3 7 3-3', list: 'M4 6h2M4 12h2M4 18h2M9 6h11M9 12h11M9 18h11', lock: 'M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3',
  pause: 'M8 5v14M16 5v14', play: 'M7 5l12 7-12 7z', mask: 'M3 12q9-10 18 0-9 10-18 0zM12 9.500a2.500 2.500 0 1 0 .01 0M4 20L20 4', eye: 'M3 12q9-10 18 0-9 10-18 0zM12 9.500a2.500 2.500 0 1 0 .01 0', x: 'M6 6l12 12M18 6L6 18', pin: 'M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11zM12 8a2 2 0 1 0 .01 0'
};
const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg>`;

/* ============ state: in memory only ============ */
const KEEP = 180e3;
const S = {
  tab: 'chan', band: 2, ref: {}, sel: null, perm: 'yes', mask: false, throttle: false, zoom: false, win: 60, sort: 'level', q: '', only: false,
  nets: new Map(), scans: [], link: [], n: 0, last: 0, pausedAt: 0, gap: false, dark: matchMedia('(prefers-color-scheme:dark)').matches
};
const every = () => S.throttle ? 30000 : 3000;
let cursor = null; // {chart,x}
const alias = new Map();
const nameOf = b => { if (!b.ssid && b.redacted) return 'Your network'; if (S.mask) { if (!alias.has(b.id)) alias.set(b.id, 'AP-' + String(alias.size + 1).padStart(2, '0')); return alias.get(b.id); } return b.ssid || '(hidden)'; };
const macOf = b => b.redacted ? 'withheld by Android' : S.mask ? b.bssid.slice(0, 2) + ':··:··:··:··:··' : b.bssid;

function ingest(list, t) {
  S.n++; S.last = t; const snap = [];
  list.forEach(r => {
    let b = S.nets.get(r.id);
    if (!b) { b = { h: [], d: -100, avg: r.level }; S.nets.set(r.id, b); }
    Object.assign(b, r, { seen: t, redacted: false }); b.avg = b.avg * .8 + r.level * .2;
    b.h.push({ t, v: r.level, gap: S.gap }); while (b.h.length && t - b.h[0].t > KEEP) b.h.shift();
    snap.push({ id: r.id, lo: r.lo, hi: r.hi, v: r.level, w: r.width });
  });
  S.gap = false; S.scans.push({ t, snap }); while (S.scans.length && t - S.scans[0].t > KEEP) S.scans.shift();
  for (const [id, b] of S.nets) if (t - b.seen > every() * 4 + 1000) S.nets.delete(id);
  wfKey = '';
}
function readLink(t) {
  const l = Air.link(); if (!l) { S.linkNow = null; return; } S.linkNow = l; S.link.push({ t, v: l.rssi, gap: S.lgap }); S.lgap = false;
  while (S.link.length && t - S.link[0].t > KEEP) S.link.shift();
  if (S.perm === 'no') { // only what WifiInfo gives: frequency and RSSI of your own link
    const [lo, hi] = Air.block(l.band, l.ch, 20); let b = S.nets.get(l.id);
    if (!b || !b.redacted) { S.nets.clear(); b = { h: [], d: -100, avg: l.rssi }; S.nets.set(l.id, b); }
    Object.assign(b, { ...l, ssid: '', bssid: '', redacted: true, width: 20, lo, hi, level: l.rssi, seen: t, util: undefined, sec: '' }); b.avg = b.avg * .8 + l.rssi * .2; b.h = S.link.filter(p => p.t >= (b.from = b.from || t));
  }
}
const mine = b => Air.aps[0].r.some(r => r.id === b.id);
const inBand = () => [...S.nets.values()].filter(b => b.band === S.band);
function ref() { const r = S.nets.get(S.ref[S.band]); return r && r.band === S.band ? r : inBand().find(mine) || null; }
const overlap = (a, b) => Math.max(0, Math.min(a.hi, b.hi) - Math.max(a.lo, b.lo));
function rel(b, r = ref()) { return !r ? 'no' : b.id === r.id ? 'own' : b.ch === r.ch ? 'co' : overlap(b, r) ? 'ov' : 'no'; }
const RN = { own: 'Reference', co: 'Co-channel', ov: 'Partial overlap', no: 'Clear' };
/* Sum of other networks' power falling inside [lo,hi], assuming each spreads evenly and all transmit at once. */
const inside = (lo, hi, skip) => { const s = inBand().reduce((a, b) => b.id === skip ? a : a + lin(b.level) * overlap(b, { lo, hi }) / (b.hi - b.lo), 0); return s ? dB(s) : null; };

/* ============ canvas helpers ============ */
let K = {};
function colours() { const c = getComputedStyle(document.documentElement); K = {}; ['bg', 'surf', 'ink', 'soft', 'line', 'grid', 'own', 'co', 'ov', 'no', 'w0', 'w1', 'w2'].forEach(k => K[k] = c.getPropertyValue('--' + k).trim()); wfKey = ''; }
function cv(c, h) { const w = c.clientWidth, r = Math.min(3, devicePixelRatio || 1); if (c.width !== Math.round(w * r) || c.height !== Math.round(h * r)) { c.width = Math.round(w * r); c.height = Math.round(h * r); c.style.height = h + 'px'; wfKey = ''; } const g = c.getContext('2d'); g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, w, h); g.lineJoin = 'round'; return [g, w]; }
const font = (g, s, b = 500) => g.font = `${b} ${s}px "Barlow Semi Condensed","Arial Narrow",sans-serif`;
const L0 = 34, R0 = 10;
function axis(w) { // frequency → x, with the gap between 5 GHz sub-bands cut out
  const r = ref(); let sg = S.band === 2 ? [[2399, 2485]] : S.band === 5 ? [[5165, 5335], [5485, 5820]] : [[5940, 6430]];
  if (S.zoom && S.band !== 2 && r) sg = [[r.lo - 50, r.hi + 50]];
  const tot = sg.reduce((a, s) => a + s[1] - s[0], 0), k = (w - L0 - R0 - (sg.length - 1) * 8) / tot; let x = L0; const seg = sg.map(s => { const o = { lo: s[0], hi: s[1], x }; x += (s[1] - s[0]) * k + 8; return o; });
  return { seg, k, X: f => { const s = seg.find(q => f <= q.hi) || seg[seg.length - 1]; return s.x + (Math.max(f, s.lo) - s.lo) * k; }, F: px => { const s = [...seg].reverse().find(q => px >= q.x) || seg[0]; return clamp(s.lo + (px - s.x) / k, s.lo, s.hi); }, has: f => seg.some(q => f >= q.lo && f <= q.hi) };
}
const nearCh = f => Air.C[S.band].reduce((a, c) => Math.abs(Air.freq(S.band, c) - f) < Math.abs(Air.freq(S.band, a) - f) ? c : a);
function yGrid(g, w, y, lo, hi, step) { font(g, 12.5); g.textAlign = 'right'; g.textBaseline = 'middle'; for (let v = lo; v <= hi; v += step) { g.strokeStyle = v === lo ? K.ink : K.grid; g.lineWidth = 1; g.beginPath(); g.moveTo(L0, y(v)); g.lineTo(w - R0, y(v)); g.stroke(); g.fillStyle = K.soft; g.fillText(m(v), L0 - 6, y(v)); } }
function chTicks(g, A, y) {
  const r = ref(); let last = -99; font(g, 12.5); g.textAlign = 'center'; g.textBaseline = 'top';
  const rc = r && A.has(r.freq) ? A.X(r.freq) : -99; if (rc > 0) { g.fillStyle = K.ink; font(g, 13, 700); g.fillText(r.ch, rc, y); font(g, 12.5); }
  Air.C[S.band].forEach(c => { const f = Air.freq(S.band, c), x = A.X(f); if (!A.has(f) || x - last < 21 || Math.abs(x - rc) < 21) return; last = x; g.fillStyle = K.soft; g.fillText(c, x, y); });
}
const dash = r => r === 'ov' ? [6, 4] : [];

function drawSpectrum() {
  const c = $('#spec'); if (!c) return; const H = 286, [g, w] = cv(c, H), A = axis(w), y = v => 14 + (-20 - v) / 80 * (H - 40), r = ref(), base = y(-100), o = { no: 0, ov: 1, co: 2, own: 3 };
  if (r && A.has(r.freq)) { g.fillStyle = K.own; g.globalAlpha = .08; g.fillRect(A.X(r.lo), 14, A.X(r.hi) - A.X(r.lo), base - 14); g.globalAlpha = 1; }
  yGrid(g, w, y, -100, -20, 20); chTicks(g, A, base + 7);
  const L = inBand().map(b => ({ b, r: rel(b, r) })).sort((a, b) => (o[a.r] - o[b.r]) || (a.b.id === S.sel) - (b.b.id === S.sel));
  g.save(); g.beginPath(); g.rect(L0, 0, w - L0 - R0, H); g.clip();
  L.forEach(({ b, r }) => {
    const mid = (b.lo + b.hi) / 2, hf = b.width / 2 + 1, p = b.width <= 20 ? 2.4 : b.width <= 40 ? 4 : b.width <= 80 ? 7 : 12, stale = b.seen < S.last - 50;
    if (!A.has(b.lo + 1) && !A.has(b.hi - 1)) return; const pa = new Path2D();
    for (let i = 0; i <= 48; i++) { const t = i / 24 - 1, v = -100 + (b.d + 100) * (1 - Math.abs(t) ** p), x = A.X(mid + t * hf); i ? pa.lineTo(x, y(v)) : pa.moveTo(x, y(v)); }
    const s = b.id === S.sel; g.globalAlpha = stale ? .4 : 1; g.strokeStyle = s && r === 'no' ? K.ink : K[r]; g.fillStyle = K[r];
    const ga = g.globalAlpha; g.globalAlpha = ga * (r === 'own' ? .2 : r === 'no' ? .05 : .09); g.fill(pa); g.globalAlpha = ga;
    g.setLineDash(dash(r)); g.lineWidth = (r === 'own' ? 3 : r === 'no' ? 1.25 : 2) + (s ? 1.2 : 0); g.stroke(pa); g.setLineDash([]);
  });
  g.restore(); g.globalAlpha = 1;
  // direct labels: reference, selection and clashes first; anything that would collide is left to the tooltip and table
  const box = []; g.textBaseline = 'alphabetic'; g.textAlign = 'center';
  [...L].sort((a, b) => (b.b.id === S.sel) - (a.b.id === S.sel) || o[b.r] - o[a.r] || b.b.avg - a.b.avg).forEach(({ b, r }) => {
    const mid = (b.lo + b.hi) / 2; if (!A.has(mid)) return; font(g, 13.5, r === 'no' ? 500 : 700); let t = nameOf(b); if (t.length > 14) t = t.slice(0, 13) + '…';
    const ky = r === 'no' ? 0 : 13, tw = g.measureText(t).width + 6 + ky, x = clamp(A.X(mid), L0 + tw / 2, w - R0 - tw / 2); let ty = y(b.d) - 6, ok = false;
    for (let k = 0; k < (r === 'no' ? 1 : 4); k++, ty -= 15) if (ty > 12 && !box.some(q => Math.abs(q[0] - x) < (q[2] + tw) / 2 && Math.abs(q[1] - ty) < 14)) { ok = true; break; }
    if (!ok) return; box.push([x, ty, tw]); g.strokeStyle = K.surf; g.lineWidth = 4; g.strokeText(t, x + ky / 2, ty); g.fillStyle = r === 'no' ? K.soft : K.ink; g.fillText(t, x + ky / 2, ty);
    if (ky) { const kx = x - tw / 2 + 2; g.beginPath(); g.moveTo(kx, ty - 4.5); g.lineTo(kx + 10, ty - 4.5); g.stroke(); g.strokeStyle = K[r]; g.lineWidth = r === 'own' ? 4 : 3; g.setLineDash(r === 'ov' ? [4, 2] : []); g.stroke(); g.setLineDash([]); }
  });
  if (cursor && cursor.c === 'spec') { const x = A.X(cursor.f); g.strokeStyle = K.ink; g.lineWidth = 1; g.beginPath(); g.moveTo(x, 14); g.lineTo(x, base); g.stroke(); }
}

/* ---- waterfall: reconstructed from beacon levels ---- */
let wfKey = '', wfImg = document.createElement('canvas');
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
function drawWater() {
  const c = $('#water'); if (!c) return; const H = 168, ROWS = 120, [g, w] = cv(c, H), A = axis(w), r = ref(), t1 = now(), top = 4, ph = H - 30, sec = 120;
  const key = [S.n, S.band, S.zoom, r && r.id + r.ch + r.width, w].join();
  if (key !== wfKey) {
    wfKey = key; const pw = Math.max(1, Math.round(w - L0 - R0)); wfImg.width = pw; wfImg.height = ROWS; const ig = wfImg.getContext('2d'), im = ig.createImageData(pw, ROWS), a = hex(K.w0), b = hex(K.w1), d = hex(K.w2);
    const fs = Array.from({ length: pw }, (_, i) => A.F(i + L0)); let k = S.scans.length - 1;
    for (let j = 0; j < ROWS; j++) {
      const t = S.last - j * sec / ROWS * 1000; while (k > 0 && S.scans[k].t > t + 1) k--; const sc = S.scans[k]; if (!sc || sc.t > t + 1 || t - sc.t > every() * 1.6 + 1500) continue;
      const ns = sc.snap.filter(q => !r || q.id !== r.id).map(q => [q.lo, q.hi, lin(q.v)]);
      for (let i = 0; i < pw; i++) { let s = 0; for (const q of ns) if (fs[i] >= q[0] && fs[i] <= q[1]) s += q[2]; const v = s ? clamp((dB(s) + 92) / 57, .04, 1) : 0, u = v < .5 ? v * 2 : v * 2 - 1, p = v < .5 ? a : b, e = v < .5 ? b : d, n = (j * pw + i) * 4; for (let z = 0; z < 3; z++) im.data[n + z] = p[z] + (e[z] - p[z]) * u; im.data[n + 3] = 255; }
    }
    ig.putImageData(im, 0, 0);
  }
  g.imageSmoothingEnabled = false; const off = clamp((t1 - S.last) / 1000 / sec * ph, 0, ph);
  g.save(); g.beginPath(); g.rect(L0, top, w - L0 - R0, ph); g.clip(); g.drawImage(wfImg, L0, top + off, w - L0 - R0, ph); g.restore();
  font(g, 12.5); g.textAlign = 'right'; g.textBaseline = 'middle'; g.fillStyle = K.soft;['now', '30 s', '60 s', '90 s', '120 s'].forEach((s, i) => { const y = top + ph * i / 4; g.fillText(s, L0 - 5, clamp(y, 9, H)); });
  g.strokeStyle = K.ink; g.lineWidth = 1; g.beginPath(); g.moveTo(L0, top + ph + .5); g.lineTo(w - R0, top + ph + .5); g.stroke(); chTicks(g, A, top + ph + 7);
  if (r && A.has(r.freq)) { g.strokeStyle = K.own; g.lineWidth = 2.5; g.strokeRect(A.X(r.lo), top + 1, A.X(r.hi) - A.X(r.lo), ph - 2); }
}

/* ---- time series ---- */
function line(g, h, X, y, t0) { g.beginPath(); let pen = false; h.forEach(p => { if (p.t < t0 - 31000) return; const x = X(p.t); pen && !p.gap ? g.lineTo(x, y(p.v)) : g.moveTo(x, y(p.v)); pen = true; }); g.stroke(); }
function timeAxis(g, w, X, t1, H, rt) { font(g, 12.5); g.textBaseline = 'top'; for (let i = 0; i <= 3; i++) { const s = S.win * (1 - i / 3), x = X(t1 - s * 1000); g.textAlign = i === 0 ? 'left' : i === 3 ? 'right' : 'center'; g.fillStyle = K.soft; g.fillText(i === 3 ? 'now' : `${m(-s)} s`, i === 3 ? w - rt : x, H - 17); } }
function drawLink() {
  const c = $('#lnk'); if (!c) return; const H = 128, [g, w] = cv(c, H), t1 = now(), t0 = t1 - S.win * 1000, X = t => L0 + (t - t0) / (t1 - t0) * (w - L0 - R0), y = v => 8 + (-20 - v) / 80 * (H - 32);
  yGrid(g, w, y, -100, -20, 40); timeAxis(g, w, X, t1, H, R0); g.save(); g.beginPath(); g.rect(L0, 0, w - L0 - R0, H); g.clip(); g.strokeStyle = K.own; g.lineWidth = 2; line(g, S.link, X, y, t0); g.restore();
  if (cursor && cursor.c === 'lnk') { const p = at(S.link, cursor.t); if (p) { g.fillStyle = K.own; g.strokeStyle = K.surf; g.lineWidth = 2; g.beginPath(); g.arc(X(p.t), y(p.v), 5, 0, 7); g.fill(); g.stroke(); } }
}
const RT = 84;
function drawTime() {
  const c = $('#time'); if (!c) return; const H = 290, [g, w] = cv(c, H), t1 = now(), t0 = t1 - S.win * 1000, X = t => L0 + (t - t0) / (t1 - t0) * (w - L0 - RT), y = v => 10 + (-20 - v) / 80 * (H - 36), r = ref(), o = { no: 0, ov: 1, co: 2, own: 3 };
  g.save(); g.beginPath(); g.rect(0, 0, w - RT + R0, H); g.clip(); yGrid(g, w, y, -100, -20, 20); g.restore(); timeAxis(g, w, X, t1, H, RT);
  const L = inBand().map(b => ({ b, r: rel(b, r) })).sort((a, b) => (a.b.id === S.sel) - (b.b.id === S.sel) || o[a.r] - o[b.r]);
  g.save(); g.beginPath(); g.rect(L0, 0, w - L0 - RT, H); g.clip();
  L.forEach(({ b, r }) => { const s = b.id === S.sel; g.globalAlpha = S.sel && S.nets.has(S.sel) && !s && r !== 'own' ? .35 : 1; g.strokeStyle = s && r === 'no' ? K.ink : K[r]; g.lineWidth = (r === 'own' ? 2.75 : r === 'no' ? 1 : 1.75) + (s ? 1.25 : 0); g.setLineDash(dash(r)); line(g, b.h, X, y, t0); g.setLineDash([]); if (S.throttle) b.h.forEach(p => { g.fillStyle = K[r]; g.beginPath(); g.arc(X(p.t), y(p.v), 3, 0, 7); g.fill(); }); });
  g.restore(); g.globalAlpha = 1;
  const lb = L.filter(q => q.r !== 'no' || q.b.id === S.sel).sort((a, b) => (b.b.id === S.sel) - (a.b.id === S.sel) || o[b.r] - o[a.r] || b.b.avg - a.b.avg).slice(0, 6).map(q => ({ ...q, y: y(q.b.avg) })).sort((a, b) => a.y - b.y);
  lb.forEach((q, i) => { if (i) q.y = Math.max(q.y, lb[i - 1].y + 15); }); const over = lb.length ? lb[lb.length - 1].y - (H - 30) : 0; if (over > 0) lb.forEach(q => q.y -= over);
  g.textAlign = 'left'; g.textBaseline = 'middle'; lb.forEach(q => { const x = w - RT + 5; g.strokeStyle = K[q.r]; g.lineWidth = 3; g.setLineDash(q.r === 'ov' ? [3, 2] : []); g.beginPath(); g.moveTo(x, q.y); g.lineTo(x + 8, q.y); g.stroke(); g.setLineDash([]); font(g, 13, q.r === 'own' ? 700 : 500); g.fillStyle = K.ink; let t = nameOf(q.b); while (g.measureText(t).width > RT - 20 && t.length > 2) t = t.replace(/…$/, '').slice(0, -1) + '…'; g.fillText(t, x + 12, q.y); });
  if (cursor && cursor.c === 'time') { const x = X(cursor.t); g.strokeStyle = K.ink; g.lineWidth = 1; g.beginPath(); g.moveTo(x, 10); g.lineTo(x, y(-100)); g.stroke(); }
}
const at = (h, t) => { let b = null; h.forEach(p => { if (!b || Math.abs(p.t - t) < Math.abs(b.t - t)) b = p; }); return b; };

/* ---- pointer and keyboard readouts ---- */
function point(c, px) {
  const w = c.clientWidth, id = c.id, t1 = now(), t0 = t1 - S.win * 1000;
  if (id === 'spec' || id === 'water') { const f = axis(w).F(px), ch = nearCh(f); cursor = { c: 'spec', ch, f: Air.freq(S.band, ch), on: id }; }
  else { const t = t0 + clamp((px - L0) / (w - L0 - (id === 'time' ? RT : R0)), 0, 1) * (t1 - t0); const s = at(id === 'time' ? S.scans : S.link, t); if (!s) return; cursor = { c: id, t: s.t, on: id }; }
  tips();
}
function tips() {
  $$('.tip').forEach(t => { const c = t.previousElementSibling; if (!cursor || cursor.on !== c.id) { t.hidden = true; return; } const w = c.clientWidth; let x, head, rows = [];
    if (cursor.c === 'spec') { const f = cursor.f; x = axis(w).X(f); head = `Channel ${cursor.ch}, ${f} MHz`; rows = inBand().filter(b => b.lo < f && b.hi > f).map(b => [b, b.level]); }
    else if (cursor.c === 'time') { const t0 = now() - S.win * 1000; x = L0 + (cursor.t - t0) / (S.win * 1000) * (w - L0 - RT); head = `${Math.round((now() - cursor.t) / 1000)} s ago`; rows = inBand().map(b => [b, (b.h.find(p => Math.abs(p.t - cursor.t) < 50) || {}).v]).filter(q => q[1] !== undefined); }
    else { const p = at(S.link, cursor.t), t0 = now() - S.win * 1000; if (!p) return; x = L0 + (p.t - t0) / (S.win * 1000) * (w - L0 - R0); head = `${m(p.v)} dBm, ${Math.round((now() - p.t) / 1000)} s ago`; }
    rows.sort((a, b) => b[1] - a[1]); const more = rows.length - 7;
    t.innerHTML = `<b>${head}</b>` + rows.slice(0, 7).map(([b, v]) => `<div><i class="k ${rel(b)}"></i><strong>${m(v)}</strong><span>${esc(nameOf(b))}</span></div>`).join('') + (more > 0 ? `<div><span>and ${more} weaker</span></div>` : '') + (cursor.c === 'spec' && !rows.length ? '<div><span>No networks heard</span></div>' : '');
    t.hidden = false; const tw = t.offsetWidth; t.style.left = (x + 12 + tw > w ? Math.max(0, x - 12 - tw) : x + 12) + 'px'; });
}

/* ============ views ============ */
const chart = (id, label) => `<div class="chart"><canvas id="${id}" tabindex="0" role="img" aria-label="${label}"></canvas><div class="tip" hidden></div></div>`;
const legend = '<div class="leg"><span><i class="k own"></i>Reference</span><span><i class="k co"></i>Co-channel</span><span><i class="k ov"></i>Partial overlap</span><span><i class="k"></i>Clear of it</span></div>';
const seg = (a, opts, v, l) => `<div class="seg" role="group" aria-label="${l}">${opts.map(o => `<button data-a="${a}" data-v="${o[0]}" aria-pressed="${String(o[0]) === String(v)}">${o[1]}</button>`).join('')}</div>`;
const gate = () => S.perm === 'no' ? `<section class="p"><div class="ph"><h3>Other networks are hidden</h3></div><p>Android won’t return scan results without precise location, because nearby access points can reveal where you are. Until you allow it, you can only see your own link.</p><div class="btns"><button class="btn pri" data-a="ask">Allow scan access</button></div><p class="note">Results stay in memory on this phone. The app has no internet permission, so it can’t send them anywhere.</p></section>` : '';
const V = {
  chan: () => `${gate()}<section class="p"><div class="ph"><h3>Channel graph, dBm</h3>${S.band !== 2 ? seg('zoom', [['', 'Whole band'], ['1', 'Around yours']], S.zoom ? '1' : '', 'Frequency range') : ''}</div>${chart('spec', 'Networks by channel and signal level. The same values are in the Networks tab.')}${legend}</section>
   <section class="p" id="refp"></section>
   <section class="p"><div class="ph"><h3>Clashing networks</h3><span class="soft" id="cc"></span></div><div class="th clash"><span></span><span>Network</span><span>Level, ${m(-100)} to ${m(-20)}</span><span>dBm</span><span>vs yours</span></div><div class="rows" id="clash"></div><p class="note" id="c0"></p></section>
   <section class="p"><div class="ph"><h3>Interference over time</h3></div>${chart('water', 'Waterfall of summed level from other networks by channel over two minutes.')}<div class="ramp"><span>${m(-92)}</span><i></i><span>${m(-35)} dBm</span><span>Box: your channel</span></div><p class="note">Summed level of every network except the reference. Worked out from beacon levels, because phones can’t measure raw spectrum. Microwaves, Bluetooth and other non-Wi-Fi sources won’t show.</p></section>
   <section class="p"><div class="ph"><h3 id="bh"></h3></div><div class="bars" id="bars"></div><p class="note" id="bn"></p></section>`,
  sig: () => `${gate()}<section class="p"><div class="ph"><h3>Your link</h3>${seg('win', [[60, '60 s'], [180, '3 min']], S.win, 'Time window')}</div><dl class="nums" id="ln"></dl><div class="mt" style="margin-top:10px">${chart('lnk', 'Signal level of your own connection, read once a second.')}</div><p class="note">Read once a second from the active connection, without scanning.</p></section>
   <section class="p"><div class="ph"><h3>All networks, ${BN[S.band]} GHz, dBm</h3></div>${chart('time', 'Signal level over time for every network in this band. Statistics are in the table below.')}${legend}</section>
   <section class="p"><div class="ph"><h3>Statistics</h3><span class="soft">last ${S.win} s, dBm</span></div><table><thead><tr><th>Network</th><th>Now</th><th>Min</th><th>Mean</th><th>Max</th><th>σ</th></tr></thead><tbody id="stats"></tbody></table><p class="note">Tap a network to highlight its trace.</p></section>`,
  nets: () => `${gate()}<section class="p"><div class="tools"><input id="q" type="search" placeholder="Filter by name, BSSID or channel" aria-label="Filter networks" value="${esc(S.q)}"><select id="sort" aria-label="Sort by"><option value="level">By level</option><option value="ch">By channel</option><option value="name">By name</option></select></div><label class="chk"><input type="checkbox" id="only" ${S.only ? 'checked' : ''}>Only networks that clash with the reference</label><div class="rows" id="nets"></div><p class="note" id="n0"></p></section>`,
  priv: () => {
    const p = S.perm === 'no';
    return `<section class="p"><div class="ph"><h3>Permissions</h3></div>
    <div class="perm"><div class="ph"><b>Precise location</b><span>${p ? 'Not allowed' : S.perm === 'once' ? 'This time only' : 'While in use'}</span></div><p class="soft">Android requires it to read nearby Wi-Fi results. The app never requests GPS coordinates.</p><div class="btns" style="margin-top:8px">${p ? '<button class="btn pri" data-a="ask">Allow scan access</button>' : '<button class="btn" data-a="revoke">Remove access</button>'}</div></div>
    <div class="perm"><div class="ph"><b>Wi-Fi state</b><span>Granted at install</span></div><p class="soft">ACCESS_WIFI_STATE and CHANGE_WIFI_STATE, to read your link and start scans.</p></div>
    <div class="perm"><div class="ph"><b>Internet</b><span>Not in the app</span></div><p class="soft">Without the INTERNET permission, Android blocks the app from opening any network connection. No analytics, adverts, accounts or crash uploads.</p></div>
    <div class="perm"><div class="ph"><b>Local devices, background location, storage</b><span>Not in the app</span></div></div></section>
    <section class="p"><div class="ph"><h3>Names and addresses</h3></div><button class="swt" role="switch" aria-checked="${S.mask}" data-a="mask">Mask network names and BSSIDs<i></i></button><p class="note">Use this before taking screenshots or showing someone your screen.</p></section>
    <section class="p"><div class="ph"><h3>Data held now</h3></div><dl class="kv" id="held"></dl><p class="note">Nothing is written to storage. Readings older than 3 minutes are dropped, and everything goes when you close the app. Scanning stops when the app isn’t on screen.</p><div class="btns"><button class="btn" data-a="wipe">Clear readings</button><button class="btn" data-a="csv">Export scan</button></div></section>`;
  }
};
const TABS = [['chan', 'chan', 'Channels'], ['sig', 'sig', 'Signals'], ['nets', 'list', 'Networks'], ['priv', 'lock', 'Privacy']];
function shell() {
  $('#top').innerHTML = `<div class="r1"><h2>${TABS.find(t => t[0] === S.tab)[2]}</h2><button class="btn openb" data-a="bench">Simulator</button><button class="ib" data-a="mask" aria-pressed="${S.mask}" aria-label="Mask names">${ic(S.mask ? 'mask' : 'eye')}</button><button class="ib" data-a="pause" aria-label="${S.pausedAt ? 'Resume scanning' : 'Pause scanning'}">${ic(S.pausedAt ? 'play' : 'pause')}</button></div>
  ${S.tab === 'priv' ? '' : `<div class="r2">${seg('band', [[2, '2.4 GHz'], [5, '5 GHz'], [6, '6 GHz']], S.band, 'Band')}<button id="scan" data-a="timing" aria-label="Scan timing"><span></span><svg viewBox="0 0 22 22" aria-hidden="true"><circle cx="11" cy="11" r="8.500" fill="none" stroke="var(--line)" stroke-width="3"/><circle id="sweep" cx="11" cy="11" r="8.500" fill="none" stroke="var(--ink)" stroke-width="3" pathLength="100" stroke-dasharray="0 100"/></svg></button></div>`}`;
  $('#nav').innerHTML = TABS.map(t => `<button data-a="tab" data-v="${t[0]}" ${t[0] === S.tab ? 'aria-current="page"' : ''}>${ic(t[1])}${t[2]}</button>`).join('');
  $('#status').innerHTML = `<span>${new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</span><span>${S.linkNow ? m(S.linkNow.rssi) + ' dBm' : 'No Wi-Fi'}</span>`;
}
function build(keep) { const y = $('#app').scrollTop; cursor = null; shell(); $('#app').innerHTML = V[S.tab](); if ($('#sort')) $('#sort').value = S.sort; data(); $('#app').scrollTop = keep ? y : 0; }
/* keyed rows, so a live update never steals focus or swallows a tap */
function sync(box, items, make, fill) {
  if (!box) return; const old = new Map([...box.children].map(n => [n.dataset.k, n])), f = document.activeElement;
  items.forEach((b, i) => { let n = old.get(b.id); if (!n) { n = make(b); n.dataset.k = b.id; } old.delete(b.id); fill(n, b); if (box.children[i] !== n) box.insertBefore(n, box.children[i] || null); }); old.forEach(n => n.remove()); if (f && f !== document.activeElement && box.contains(f)) f.focus({ preventScroll: true });
}
const el = h => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstChild; };
const pc = v => clamp((v + 100) / 80 * 100, 0, 100) + '%';
const meta = b => `ch ${b.ch}, ${b.redacted ? 'width unknown' : b.width + ' MHz'}`;

function data() {
  const r = ref(), L = inBand();
  if (S.tab === 'chan') {
    const cl = L.filter(b => ['co', 'ov'].includes(rel(b, r))).sort((a, b) => (rel(b, r) === 'co') - (rel(a, r) === 'co') || b.avg - a.avg), sum = r ? inside(r.lo, r.hi, r.id) : null;
    $('#refp').innerHTML = r ? `<div class="ref"><h3>${esc(nameOf(r))}</h3><span class="soft">${meta(r)}, ${r.freq} MHz</span></div><dl class="nums"><div><dt>Level</dt><dd>${m(r.level)}<small>dBm</small></dd></div><div><dt>Co-channel</dt><dd>${S.perm === 'no' ? '–' : cl.filter(b => rel(b, r) === 'co').length}</dd></div><div><dt>Overlapping</dt><dd>${S.perm === 'no' ? '–' : cl.filter(b => rel(b, r) === 'ov').length}</dd></div><div><dt>Signal over others</dt><dd>${sum === null ? '–' : m(r.level - sum) + '<small>dB</small>'}</dd></div></dl><p class="note">${sum === null ? 'No overlapping power heard.' : `Others add up to ${m(sum)} dBm inside this channel if they all transmit at once.`}${r.util !== undefined ? ` The AP reports ${r.util}% airtime in use.` : ''}</p>` : '<h3>Your network isn’t in this band</h3><p class="note">Pick any network and choose “Use as reference” to measure clashes against it.</p>';
    $('#cc').textContent = r ? `against ${nameOf(r)}` : ''; $('#c0').textContent = S.perm === 'no' ? 'Needs scan access.' : cl.length ? 'The blue mark is the reference level. Co-channel networks share airtime with yours. Partly overlapping ones mostly raise its noise.' : 'Nothing overlaps this channel in the latest scans.';
    sync($('#clash'), cl, () => el('<button class="row clash" data-a="open"><i class="k"></i><span><div class="nm"></div><div class="sub"></div></span><span class="bul"><i></i><u></u></span><span class="num"></span><span class="num"></span></button>'), (n, b) => {
      const q = rel(b, r), d = b.level - r.level; n.dataset.v = b.id; n.classList.toggle('stale', b.seen < S.last - 50); n.children[0].className = 'k ' + q; $('.nm', n).textContent = nameOf(b);
      $('.sub', n).textContent = q === 'co' ? `Ch ${b.ch}, ${b.util !== undefined ? b.util + '% busy' : 'co-channel'}` : `Ch ${b.ch}, ${overlap(b, r)} MHz shared`; $('.bul i', n).className = q; $('.bul i', n).style.width = pc(b.level); $('.bul u', n).style.left = pc(r.level); n.children[3].textContent = m(b.level); n.children[4].textContent = (d > 0 ? '+' : '') + m(d);
    });
    const w = r ? r.width : 20, ch = S.band === 2 ? Air.C[2].filter(c => w === 20 || c < 14) : [...new Map(Air.C[S.band].map(c => [Air.block(S.band, c, w).join(), c])).entries()].map(e => +Air.C[S.band].find(c => Air.block(S.band, c, w).join() === e[0]));
    const good = ch.filter(c => { const [lo, hi] = Air.block(S.band, c, w); return S.band === 2 ? true : S.band === 6 ? hi <= 6425 : (lo >= 5170 && hi <= 5330) || (lo >= 5490 && hi <= 5730) || (lo >= 5735 && hi <= 5815); });
    $('#bh').textContent = `Summed interference at each ${w} MHz channel`; const few = good.length <= 14;
    $('#bars').innerHTML = S.perm === 'no' ? '' : good.map(c => { const [lo, hi] = Air.block(S.band, c, w), v = inside(lo, hi, r && r.id), me = r && r.lo === lo && (S.band !== 2 || r.ch === c), k = L.filter(b => b !== r && overlap(b, { lo, hi })).length; return `<div class="${me ? 'me' : ''}" title="Channel ${c}: ${v === null ? 'nothing heard' : m(v) + ' dBm'} from ${k} networks">${few ? `<span>${v === null ? 'none' : m(v)}</span>` : ''}<i style="height:${v === null ? 0 : clamp((v + 100) / 75, .02, 1) * 100}px"></i><em>${few || c % 8 === 1 || S.band === 5 && good.indexOf(c) % 3 === 0 ? c : ''}${few && w >= 40 && S.band === 5 && c >= 52 && c <= 144 ? '<br>DFS' : ''}</em></div>`; }).join('');
    $('#bn').textContent = S.perm === 'no' ? 'Needs scan access.' : `What the other networks add up to, in dBm, if the reference moved there from where you’re standing now. Lower is quieter. Blue is its current channel.${S.band === 5 ? ' DFS channels must give way to radar.' : ''}`;
  }
  if (S.tab === 'sig') {
    const l = S.linkNow; $('#ln').innerHTML = l ? `<div><dt>RSSI</dt><dd>${m(l.rssi)}<small>dBm</small></dd></div><div><dt>Send rate</dt><dd>${l.tx}<small>Mbps</small></dd></div><div><dt>Receive rate</dt><dd>${l.rx}<small>Mbps</small></dd></div><div><dt>Channel</dt><dd>${l.ch}<small>${BN[l.band]} GHz</small></dd></div>` : '<p>Not connected to Wi-Fi.</p>';
    const t0 = now() - S.win * 1000;
    sync($('#stats'), L.sort((a, b) => (rel(b) === 'own') - (rel(a) === 'own') || b.avg - a.avg), () => el('<table><tbody><tr><td><button data-a="sel"><i class="k"></i><span></span></button></td><td></td><td></td><td></td><td></td><td></td></tr></tbody></table>').querySelector('tr'), (n, b) => {
      const v = b.h.filter(p => p.t >= t0).map(p => p.v), a = v.reduce((x, y) => x + y, 0) / v.length, B = $('button', n); B.dataset.v = b.id; B.setAttribute('aria-pressed', S.sel === b.id); n.className = S.sel === b.id ? 'sel' : ''; $('.k', n).className = 'k ' + rel(b); $('span', n).textContent = nameOf(b);
      [b.level, Math.min(...v), a, Math.max(...v)].forEach((x, i) => n.children[i + 1].textContent = m(x)); n.children[5].textContent = v.length > 1 ? Math.sqrt(v.reduce((s, x) => s + (x - a) ** 2, 0) / v.length).toFixed(1) : '–';
    });
  }
  if (S.tab === 'nets') {
    const q = S.q.trim().toLowerCase(), N = L.filter(b => (!q || [nameOf(b), macOf(b), 'ch ' + b.ch, String(b.ch)].some(x => x.toLowerCase().includes(q))) && (!S.only || rel(b) !== 'no')).sort((a, b) => S.sort === 'ch' ? a.ch - b.ch || b.avg - a.avg : S.sort === 'name' ? nameOf(a).localeCompare(nameOf(b)) : b.avg - a.avg);
    sync($('#nets'), N, () => el('<button class="row net" data-a="open"><span class="num"></span><i class="k"></i><span><div class="nm"></div><div class="sub"></div><div class="sub"></div></span><svg viewBox="0 0 76 30" aria-hidden="true"><path fill="none" stroke-width="1.750"/></svg></button>'), (n, b) => {
      const c = rel(b), k = b.h.slice(-20); n.dataset.v = b.id; n.classList.toggle('stale', b.seen < S.last - 50); n.children[0].textContent = m(b.level); n.children[1].className = 'k ' + c; $('.nm', n).textContent = nameOf(b); const s = $$('.sub', n); s[0].textContent = `${meta(b)}, ${STD[b.std]}`; s[1].textContent = macOf(b);
      const p = $('path', n); p.setAttribute('stroke', `var(--${c})`); p.setAttribute('d', k.map((h, i) => `${i ? 'L' : 'M'}${(76 * i / Math.max(1, k.length - 1)).toFixed(1)} ${(28 - clamp((h.v + 95) / 70, 0, 1) * 26).toFixed(1)}`).join(''));
    });
    $('#n0').textContent = `${N.length} of ${L.length} networks in the ${BN[S.band]} GHz band. Faded rows were missing from the latest scan. Traces share one scale.`;
  }
  if (S.tab === 'priv') $('#held').innerHTML = `<dt>Networks</dt><dd>${S.nets.size}</dd><dt>Scans</dt><dd>${S.scans.length}</dd><dt>Link readings</dt><dd>${S.link.length}</dd><dt>Written to storage</dt><dd>None</dd>`;
  if (openId) detail(); tips();
}

/* ============ sheets ============ */
let openId = null, from = null;
function sheet(h, cls = 'sheet', label = 'Details') { if (!$('#overlay').firstChild) from = document.activeElement; $('#overlay').innerHTML = `<div class="${cls}" role="dialog" aria-modal="true" aria-label="${label}" tabindex="-1">${h}</div>`; ['#app', '#nav', '#top'].forEach(s => $(s).inert = true); $('#overlay').firstChild.focus({ preventScroll: true }); }
function shut() { openId = null; $('#overlay').innerHTML = ''; ['#app', '#nav', '#top'].forEach(s => $(s).inert = false); if (from && from.isConnected) from.focus({ preventScroll: true }); }
const head = t => `<div class="ph" style="align-items:center"><h3 style="font-size:20px">${t}</h3><button class="ib" data-a="shut" aria-label="Close">${ic('x')}</button></div>`;
function detail() {
  const b = S.nets.get(openId); if (!b) return shut(); const r = ref();
  const kv = [['level', m(b.level) + ' dBm'], ['BSSID', macOf(b)], ['frequency', b.freq + ' MHz'], ['channelWidth', b.redacted ? 'not reported' : b.width + ' MHz'], ['occupied range', b.redacted ? 'not reported' : `${b.lo} to ${b.hi} MHz`], ['wifiStandard', STD[b.std]], ['security', b.redacted ? 'not reported' : b.sec], ['BSS load', b.util === undefined ? 'not advertised' : `${b.util}% airtime, ${b.sta} stations`], ['last heard', `${Math.max(0, (now() - b.seen) / 1000).toFixed(0)} s ago`], ['against reference', !r ? 'no reference' : rel(b) === 'own' ? 'this is the reference' : `${RN[rel(b)]}${overlap(b, r) ? `, ${overlap(b, r)} MHz` : ''}`]].map(x => `<dt>${x[0]}</dt><dd>${x[1]}</dd>`).join('');
  if ($('#dkv')) { $('#dkv').innerHTML = kv; return; }
  sheet(`${head(esc(nameOf(b)))}<dl class="kv" id="dkv">${kv}</dl><div class="btns"><button class="btn" data-a="trace" data-v="${b.id}">Show trace</button><button class="btn pri" data-a="ref" data-v="${b.id}">${rel(b) === 'own' ? 'Reset reference' : 'Use as reference'}</button></div>`, 'sheet', 'Network details');
}
let csvMask = true;
function csv() { const k = S.mask, out = ['ssid,bssid,band_ghz,channel,freq_mhz,width_mhz,level_dbm,standard,security']; S.mask = csvMask; [...S.nets.values()].sort((a, b) => a.band - b.band || b.level - a.level).forEach(b => { let n = nameOf(b); if (/^[=+\-@]/.test(n)) n = "'" + n; out.push([`"${n.replace(/"/g, '""')}"`, csvMask ? 'masked' : macOf(b), BN[b.band], b.ch, b.freq, b.redacted ? '' : b.width, b.level, STD[b.std], b.sec].join(',')); }); S.mask = k; return out.join('\n'); }
function csvSheet() { sheet(`${head('Export latest scan')}<textarea id="csv" readonly aria-label="CSV contents">${esc(csv())}</textarea><button class="swt" role="switch" aria-checked="${csvMask}" data-a="csvmask">Mask names and BSSIDs<i></i></button><p class="note" style="margin-top:0">This is the whole file. BSSIDs can be looked up to find a location, so leave them masked unless someone needs them.</p><div class="btns"><button class="btn" data-a="copy">Copy</button><button class="btn pri" data-a="savecsv">Save file</button></div>`, 'sheet', 'Export'); }
let st; function snack(t) { const s = $('#snack'); s.textContent = t; s.classList.add('on'); clearTimeout(st); st = setTimeout(() => s.classList.remove('on'), 3200); }
function wipe() { S.nets.clear(); S.scans = []; S.link = []; S.last = 0; S.sel = null; alias.clear(); wfKey = ''; }

const A = {
  tab(v) { S.tab = v; build(); }, band(v) { S.band = +v; S.sel = null; build(true); },
  zoom(v) { S.zoom = !!v; build(true); }, win(v) { S.win = +v; build(true); },
  mask() { S.mask = !S.mask; build(true); snack(S.mask ? 'Names and BSSIDs masked.' : 'Names and BSSIDs shown.'); },
  pause() { if (S.pausedAt) { S.pausedAt = 0; S.gap = S.lgap = true; S.nets.forEach(b => b.seen = performance.now()); S.last = 0; } else S.pausedAt = performance.now(); shell(); snack(S.pausedAt ? 'Scanning stopped. Readings are frozen.' : 'Scanning again.'); },
  timing() { sheet(`${head('Scan timing')}<dl class="kv"><dt>Nearby networks</dt><dd>every ${every() / 1000} s</dd><dt>Your own link</dt><dd>every 1 s</dd><dt>Scans so far</dt><dd>${S.n}</dd><dt>Android throttling</dt><dd>${S.throttle ? 'on' : 'off'}</dd></dl><p class="note">Android limits apps to 4 scans every 2 minutes by default. For faster updates, turn off “Wi-Fi scan throttling” in Developer options. No app can lift the limit itself. In this simulation, the switch is in the simulator controls.</p>`, 'sheet', 'Scan timing'); },
  sel(v) { S.sel = S.sel === v ? null : v; data(); }, open(v) { openId = v; $('#overlay').innerHTML = ''; detail(); }, shut,
  trace(v) { shut(); S.sel = v; S.tab = 'sig'; build(); const t = $('#time').closest('.p'); $('#app').scrollTop = t.offsetTop - 4; }, ref(v) { const b = S.nets.get(v); S.ref[S.band] = ref() === b ? null : v; shut(); build(true); const r = ref(); snack(r ? `Measuring clashes against ${nameOf(r)}.` : 'No reference in this band.'); },
  ask() { sheet(`${ic('pin')}<h2>Allow <b>Wi-Fi Analyser</b> to access this device’s precise location?</h2><button data-a="grant" data-v="yes">While using the app</button><button data-a="grant" data-v="once">Only this time</button><button data-a="grant" data-v="no">Don’t allow</button>`, 'dlg', 'Android permission request'); },
  grant(v) { shut(); setPerm(v); }, revoke() { setPerm('no'); snack('Access removed. Scan results cleared.'); },
  wipe() { wipe(); data(); snack('Readings cleared. New ones will appear with the next scan.'); },
  csv() { csvMask = true; csvSheet(); }, csvmask() { csvMask = !csvMask; csvSheet(); },
  async copy() { try { await navigator.clipboard.writeText($('#csv').value); snack('Copied.'); } catch (e) { $('#csv').select(); snack('Couldn’t copy. The text is selected so you can copy it.'); } },
  savecsv() { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([$('#csv').value], { type: 'text/csv' })); a.download = 'wifi-scan.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); snack('Saved wifi-scan.csv.'); },
  /* simulator */
  bench() { $('#bench').classList.add('open'); $('#phone').inert = true; $('#b-close').focus(); }, ap(v) { B = v; plan(); ctl(); const q = $(`.ap[data-v=${v}]`); q && q.focus({ preventScroll: true }); },
  bsw(v) { if (v === 'on') { const a = Air.aps.find(x => x.id === B); a.on = !a.on; plan(); } if (v === 'throttle') { S.throttle = !S.throttle; } if (v === 'dark') { S.dark = !S.dark; theme(); } if (v === 'perm') setPerm(S.perm === 'no' ? 'yes' : 'no'); ctl(); $(`#b-ctl [data-v=${v}]`).focus({ preventScroll: true }); },
  con(v) { Air.sel.on = +v; S.link = []; S.linkNow = null; if (S.perm === 'no') { S.band = +v; wipe(); } readLink(performance.now()); build(true); ctl(); }
};
function setPerm(v) { const was = S.perm; S.perm = v; if (v === 'no') { S.band = Air.sel.on; S.ref = {}; const l = S.link; wipe(); S.link = l; if (!S.pausedAt) readLink(performance.now()); } else if (was === 'no') { S.nets.clear(); S.last = 0; } build(); ctl(); }
function theme() { document.documentElement.classList.toggle('dark', S.dark); colours(); }

/* ============ simulator bench ============ */
let B = 'a';
function plan() {
  const p = Air.sel.me;
  $('#plan').innerHTML = `<svg viewBox="-.3 -.3 30.6 20.6" role="group" aria-label="Floor plan, 30 by 20 metres"><path d="M0 0H30V20H0zM10 0V20M20 0V20M0 10H30" fill="none" stroke="var(--soft)" stroke-width=".28"/><path d="M10 10h10v10H10z" fill="var(--own)" opacity=".09"/><text x="10.500" y="11">Your flat</text>
  ${Air.aps.map(a => `<g class="ap" data-a="ap" data-v="${a.id}" role="button" tabindex="0" aria-pressed="${a.id === B}" aria-label="Access point ${a.ssid || 'hidden'}" transform="translate(${a.x} ${a.y})" opacity="${a.on ? 1 : .4}"><circle class="hit" r=".950" fill="${a.id === B ? 'var(--tint)' : 'transparent'}" ${a.id === B ? 'stroke="var(--ink)" stroke-width=".1"' : ''}/><rect x="-.42" y="-.42" width=".84" height=".84" rx=".12" fill="${a.f ? 'var(--surf)' : a.mine ? 'var(--own)' : 'var(--ink)'}" stroke="${a.mine ? 'var(--own)' : 'var(--ink)'}" stroke-width=".16" ${a.f ? 'stroke-dasharray=".25 .15"' : ''}/><text y="-1.100" text-anchor="middle">${esc(a.ssid || '(hidden)')}${a.f ? a.f > 0 ? ' ↑' : ' ↓' : ''}</text></g>`).join('')}
  <g id="me" tabindex="0" role="application" aria-label="Phone position. Use the arrow keys to move." transform="translate(${p.x} ${p.y})"><circle class="hit" r="1.500" fill="var(--own)" fill-opacity=".18"/><rect x="-.5" y="-.85" width="1" height="1.700" rx=".22" fill="var(--ink)"/><rect x="-.34" y="-.62" width=".68" height="1.200" fill="var(--own)"/></g></svg>`;
}
function moveMe(x, y) { const p = Air.sel.me; p.x = clamp(x, .6, 29.4); p.y = clamp(y, .9, 19.1); $('#me').setAttribute('transform', `translate(${p.x} ${p.y})`); }
function ctl() {
  const a = Air.aps.find(x => x.id === B), sw = (v, l, on) => `<button class="swt" role="switch" data-a="bsw" data-v="${v}" aria-checked="${on}">${l}<i></i></button>`;
  $('#b-ctl').innerHTML = `<div class="bx"><h2>${esc(a.ssid || '(hidden)')}${a.mine ? ', your router' : ''}</h2>${sw('on', 'Transmitting', a.on)}${a.r.map(r => `<div class="rad"><span>${BN[r.band]} GHz</span><select data-r="${r.id}" data-f="ch" aria-label="${BN[r.band]} GHz channel">${Air.C[r.band].map(c => `<option value="${c}" ${c === r.ch ? 'selected' : ''}>ch ${c}</option>`).join('')}</select><select data-r="${r.id}" data-f="width" aria-label="${BN[r.band]} GHz width">${Air.W[r.band].filter(w => fits(r, r.ch, w) || w === r.width).map(w => `<option value="${w}" ${w === r.width ? 'selected' : ''}>${w} MHz</option>`).join('')}</select></div>`).join('')}<p class="note">↑ and ↓ are on other floors.</p></div>
  <div class="bx"><h2>Phone</h2><div class="rad"><span>Connected on</span>${seg('con', [[2, '2.4'], [5, '5'], [6, '6 GHz']], Air.sel.on, 'Connected band')}</div>${sw('throttle', 'Android scan throttling', S.throttle)}${sw('perm', 'Location permission', S.perm !== 'no')}${sw('dark', 'Dark theme', S.dark)}</div>`;
}
const fits = (r, ch, w) => { if (r.band === 2) return true; const [lo, hi] = Air.block(r.band, ch, w); return r.band === 6 ? hi <= 6425 : ch < 100 ? hi <= 5330 : ch < 149 ? hi <= 5730 : hi <= 5815; };

/* ============ events ============ */
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); $('#snack').classList.remove('on'); if (b) A[b.dataset.a](b.dataset.v); else if (e.target.id === 'overlay') shut(); });
document.addEventListener('input', e => { const t = e.target; if (t.id === 'q') { S.q = t.value; data(); } if (t.id === 'sort') { S.sort = t.value; data(); } if (t.id === 'only') { S.only = t.checked; data(); } });
document.addEventListener('change', e => { const d = e.target.dataset; if (!d.r) return; const r = Air.aps.flatMap(a => a.r).find(x => x.id === d.r); r[d.f] = +e.target.value; while (!fits(r, r.ch, r.width)) r.width /= 2; ctl(); $(`#b-ctl [data-r="${d.r}"][data-f=${d.f}]`).focus(); });
document.addEventListener('keydown', e => {
  const t = e.target, k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
  if (t.id === 'me' && k) { e.preventDefault(); moveMe(Air.sel.me.x + k[0] * .5, Air.sel.me.y + k[1] * .5); }
  if (t.classList && t.classList.contains('ap') && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); A.ap(t.dataset.v); }
  if (t.tagName === 'CANVAS' && k && k[0]) { e.preventDefault(); const w = t.clientWidth; if (['spec', 'water'].includes(t.id)) { const C = Air.C[S.band], i = cursor && cursor.ch ? clamp(C.indexOf(cursor.ch) + k[0], 0, C.length - 1) : 0; cursor = { c: 'spec', ch: C[i], f: Air.freq(S.band, C[i]), on: t.id }; } else { const h = t.id === 'time' ? S.scans : S.link, i = cursor && cursor.t ? h.findIndex(p => p.t === cursor.t) : h.length; const p = h[clamp(i + k[0], 0, h.length - 1)]; if (p) cursor = { c: t.id, t: p.t, on: t.id }; } tips(); }
  if (e.key === 'Escape') { if ($('#overlay').firstChild) shut(); else if ($('#bench').classList.contains('open')) closeB(); else { cursor = null; tips(); } }
});
['pointermove', 'pointerdown'].forEach(n => $('#app').addEventListener(n, e => { if (e.target.tagName === 'CANVAS') point(e.target, e.offsetX); else if (cursor) { cursor = null; tips(); } }));
$('#app').addEventListener('pointerout', e => { if (e.pointerType === 'mouse' && e.target.tagName === 'CANVAS') { cursor = null; tips(); } });
$('#app').addEventListener('focusout', e => { if (e.target.tagName === 'CANVAS') { cursor = null; tips(); } });
let drag = false; const toPlan = e => { const s = $('#plan svg'), p = new DOMPoint(e.clientX, e.clientY).matrixTransform(s.getScreenCTM().inverse()); moveMe(p.x, p.y); };
$('#plan').addEventListener('pointerdown', e => { if (e.target.closest('#me') || !e.target.closest('.ap')) { drag = true; $('#plan').setPointerCapture(e.pointerId); toPlan(e); } });
$('#plan').addEventListener('pointermove', e => drag && toPlan(e));['pointerup', 'pointercancel'].forEach(n => $('#plan').addEventListener(n, () => drag = false));
function closeB() { $('#bench').classList.remove('open'); $('#phone').inert = false; $('.openb').focus(); }
$('#b-close').onclick = closeB;
matchMedia('(max-width:960px)').addEventListener('change', () => { $('#bench').classList.remove('open'); $('#phone').inert = false; });
document.addEventListener('visibilitychange', () => { if (!document.hidden && !S.pausedAt) { S.gap = S.lgap = true; S.nets.forEach(b => b.seen = performance.now()); S.last = 0; } });

/* ============ loop ============ */
let lastLink = 0, lastF = 0;
function frame(t) {
  requestAnimationFrame(frame); if (t - lastF < 30) return; const dt = Math.min(200, t - lastF); lastF = t; const n = performance.now();
  if (!S.pausedAt) {
    let fresh = false; if (n - lastLink >= 1000) { lastLink = n; readLink(n); fresh = S.tab === 'sig' || S.perm === 'no'; $('#status').lastChild.textContent = S.linkNow ? m(S.linkNow.rssi) + ' dBm' : 'No Wi-Fi'; }
    if (S.perm !== 'no' && n - S.last >= every()) { ingest(Air.scan(), n); fresh = true; } if (fresh || openId && fresh) data();
  }
  S.nets.forEach(b => b.d = calm ? b.level : b.d + (b.level - b.d) * (1 - Math.exp(-dt / 110)));
  const sc = $('#scan'); if (sc) { const a = n - S.last, no = S.perm === 'no'; $('#sweep').setAttribute('stroke-dasharray', `${S.pausedAt || no ? 0 : clamp(a / every() * 100, 0, 100)} 100`); const x = S.pausedAt ? 'Paused' : no ? 'Link only' : S.throttle ? `Next scan ${Math.ceil((every() - a) / 1000)} s` : `Scan ${S.n}`; if (sc.firstChild.textContent !== x) sc.firstChild.textContent = x; }
  drawSpectrum(); drawWater(); drawLink(); drawTime();
}
theme(); // start with two minutes of history, as if the app had been open
{ const n = performance.now(); S.throttle = false; for (let t = n - 120e3; t < n - 500; t += 3000) ingest(Air.scan(), t); for (let t = n - 120e3; t < n; t += 1000) readLink(t); lastLink = n; }
plan(); ctl(); build(); requestAnimationFrame(frame); document.fonts && document.fonts.ready.then(() => wfKey = '');
