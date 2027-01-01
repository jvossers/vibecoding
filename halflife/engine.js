/* Drawing kit. Every diagram draws in a 360 x 260 space that is scaled to fit its stage. */
const W = 360, H = 260, TAU = Math.PI * 2;
const SUBJECTS = [];
const PAL = {
  intro:     { bg: '#1b1622', ink: '#fff3df', a: '#ffc93c', b: '#ff7f6b', tone: '#3a3044' },
  maths:     { bg: '#bf331d', ink: '#fff3df', a: '#ffd23f', b: '#2a1030', tone: '#a02511' },
  physics:   { bg: '#142a5c', ink: '#fff3df', a: '#ff9233', b: '#7fd6ef', tone: '#2a4788' },
  chemistry: { bg: '#f0b429', ink: '#2b1608', a: '#b3261e', b: '#0f5a66', tone: '#d99a0c' },
  biology:   { bg: '#0e4a3b', ink: '#fdf0dc', a: '#ff9fb0', b: '#cfe36a', tone: '#1f6b56' },
};
const fr = (a, b) => `<span class="fr"><span>${a}</span><span>${b}</span></span>`;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const rnd = (a, b) => a + Math.random() * (b - a);
const ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const range = n => [...Array(n).keys()];
const fx = (x, d = 1) => { const s = Number(x).toFixed(d); return (Number(s) === 0 ? s.replace('-', '') : s).replace('-', '−'); };

class Pen {
  constructor(ctx, pal) { this.c = ctx; Object.assign(this, pal); }
  line(x1, y1, x2, y2, col = this.ink, w = 2, dash) {
    const c = this.c; c.beginPath(); c.setLineDash(dash || []); c.moveTo(x1, y1); c.lineTo(x2, y2);
    c.strokeStyle = col; c.lineWidth = w; c.stroke(); c.setLineDash([]);
  }
  ink_(fill, stroke, w = 2) {
    const c = this.c; if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = w; c.stroke(); }
  }
  circ(x, y, r, fill, stroke, w) { this.c.beginPath(); this.c.arc(x, y, Math.max(0, r), 0, TAU); this.ink_(fill, stroke, w); }
  ell(x, y, rx, ry, fill, stroke, w, rot = 0) { this.c.beginPath(); this.c.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot, 0, TAU); this.ink_(fill, stroke, w); }
  rect(x, y, w, h, fill, stroke, lw, r = 0) { this.c.beginPath(); this.c.roundRect(x, y, w, h, r); this.ink_(fill, stroke, lw); }
  path(pts, col, w = 3, fill, close) {
    const c = this.c; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]));
    if (close) c.closePath(); this.ink_(fill, col, w);
  }
  arrow(x1, y1, x2, y2, col = this.ink, w = 4) {
    const L = Math.hypot(x2 - x1, y2 - y1); if (L < 1) return;
    const ux = (x2 - x1) / L, uy = (y2 - y1) / L, h = Math.min(w * 3, L * .7), k = h * .62;
    this.line(x1, y1, x2 - ux * h * .8, y2 - uy * h * .8, col, w);
    this.path([[x2, y2], [x2 - ux * h - uy * k, y2 - uy * h + ux * k], [x2 - ux * h + uy * k, y2 - uy * h - ux * k]], null, 0, col, true);
  }
  text(s, x, y, o = {}) {
    const c = this.c; const size = (o.size || 14) * (this.boost || 1);
    c.font = o.math ? `${o.roman ? '' : 'italic '}500 ${size}px "STIX Two Text",Georgia,serif`
      : o.big ? `900 ${size}px "Darker Grotesque","Arial Narrow",sans-serif` : `${o.w || 600} ${size}px "Instrument Sans",system-ui,sans-serif`;
    c.textAlign = o.al || 'center'; c.textBaseline = 'middle'; c.fillStyle = o.col || this.ink; c.fillText(s, x, y);
  }
  fade(a, fn) { const c = this.c, o = c.globalAlpha; c.globalAlpha = o * clamp(a, 0, 1); fn(); c.globalAlpha = o; }
  at(x, y, rot, fn) { const c = this.c; c.save(); c.translate(x, y); c.rotate(rot); fn(); c.restore(); }
  clip(x, y, w, h, fn) { const c = this.c; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); fn(); c.restore(); }
  /* axes: box is [left, top, right, bottom] in pixels, dom is [x0, x1, y0, y1] in data units */
  axes(box, dom, o = {}) {
    const [l, t, r, b] = box, [x0, x1, y0, y1] = dom, me = this;
    const X = x => l + (x - x0) / (x1 - x0) * (r - l), Y = y => b - (y - y0) / (y1 - y0) * (b - t);
    if (o.grid) { const [gx, gy] = o.grid;
      for (let x = Math.ceil(x0 / gx) * gx; x <= x1 + 1e-9; x += gx) this.line(X(x), t, X(x), b, this.tone, 1);
      for (let y = Math.ceil(y0 / gy) * gy; y <= y1 + 1e-9; y += gy) this.line(l, Y(y), r, Y(y), this.tone, 1); }
    const ax = clamp(X(0), l, r), ay = clamp(Y(0), t, b);
    this.line(l, ay, r, ay, this.ink, 2); this.line(ax, t, ax, b, this.ink, 2);
    if (o.xl) this.text(o.xl, r, b + 15, { al: 'right', size: 13 });
    if (o.yl) this.text(o.yl, l - 4, t - 11, { al: 'left', size: 13 });
    return { X, Y, plot(f, col, w = 4, a = x0, z = x1, dash) {
      const p = []; for (let i = 0; i <= 120; i++) { const x = a + (z - a) * i / 120; p.push([X(x), Y(f(x))]); }
      me.clip(l - 2, t - 2, r - l + 4, b - t + 4, () => { me.c.setLineDash(dash || []); me.path(p, col, w); me.c.setLineDash([]); });
    } };
  }
}

/* Gas-style particles bouncing in a box */
function gas(n, x, y, w, h, r, v, extra) {
  return range(n).map(i => { const a = rnd(0, TAU), s = v * rnd(.6, 1.4);
    return { x: rnd(x + r, x + w - r), y: rnd(y + r, y + h - r), vx: Math.cos(a) * s, vy: Math.sin(a) * s, ...(extra ? extra(i) : {}) }; });
}
function bounce(p, x, y, w, h, r, dt, k = 1) {
  p.x += p.vx * dt * k; p.y += p.vy * dt * k; let hit = false;
  if (p.x < x + r) { p.x = x + r; p.vx = Math.abs(p.vx); hit = true; } if (p.x > x + w - r) { p.x = x + w - r; p.vx = -Math.abs(p.vx); hit = true; }
  if (p.y < y + r) { p.y = y + r; p.vy = Math.abs(p.vy); hit = true; } if (p.y > y + h - r) { p.y = y + h - r; p.vy = -Math.abs(p.vy); hit = true; }
  return hit;
}
/* Nucleus: protons and neutrons packed in a spiral */
function nucleus(g, x, y, p, n, r, pc, nc) {
  const N = p + n; let pi = 0;
  const pts = range(N).map(i => { const d = r * 1.05 * Math.sqrt(i), a = i * 2.4;
    const isP = Math.floor((i + 1) * p / N) > pi; if (isP) pi++; return [x + d * Math.cos(a), y + d * Math.sin(a), isP]; });
  pts.reverse().forEach(q => g.circ(q[0], q[1], r, q[2] ? pc : nc, g.bg, 1.5));
}
/* Energy profile shared by three chemistry cards. u runs 0..1 along the reaction */
const profile = (u, y0, yTop, y1) => u < .5 ? lerp(y0, yTop, ease((u - .15) / .35)) : lerp(yTop, y1, ease((u - .5) / .35));
