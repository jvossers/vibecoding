const flower = (g, x, y, r, col) => { range(5).forEach(i => { const a = i / 5 * TAU - Math.PI / 2; g.circ(x + r * .62 * Math.cos(a), y + r * .62 * Math.sin(a), r * .5, col, g.bg, 1.5); }); g.circ(x, y, r * .3, '#ffd75e'); };
const WHITE = '#fdf0dc', PURPLE = '#b67be0', RED = '#ff6b6b', BLUE = '#6fb6ff';
const BASE = { A: '#ff9fb0', T: '#cfe36a', U: '#cfe36a', C: '#6fb6ff', G: '#ffc24d' }, MATE = { A: 'T', T: 'A', C: 'G', G: 'C' };
/* Punnett square: top and side are two alleles each, cb draws the child in a cell */
const punnett = (g, top, side, cb) => { const z = 84, x0 = 92, y0 = 50; top.forEach((t, i) => g.text(t, x0 + i * z + z / 2, 30, { size: 24, w: 700 })); side.forEach((t, j) => g.text(t, 68, y0 + j * z + z / 2, { size: 24, w: 700 }));
  side.forEach((b, j) => top.forEach((a, i) => { const x = x0 + i * z, y = y0 + j * z; g.rect(x + 2, y + 2, z - 4, z - 4, g.tone, null, 0, 4); cb(a, b, x + z / 2, y + z / 2); })); };
/* Follow a polyline: position at distance d */
const along = (P, d) => { let T = 0; const L = P.map((p, i) => i ? Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) : 0); L.forEach(l => T += l); d = ((d % T) + T) % T; let i = 1; while (d > L[i]) d -= L[i++]; const f = d / L[i]; return [lerp(P[i - 1][0], P[i][0], f), lerp(P[i - 1][1], P[i][1], f), T]; };

SUBJECTS.push({ id: 'biology', name: 'Biology', topics: [
{ id: 'cells', name: 'Cells', cards: [
  { t: 'Cells', p: 'Every living thing is built from cells. Each is a tiny factory: DNA in the nucleus holds the instructions, ribosomes build proteins, and mitochondria release the energy to run it.',
    f: 'about 0.01 to 0.1 mm across', eg: '<b>Explore:</b> tap the parts. Plant cells have three extras: a wall, chloroplasts and a big water-filled vacuole.',
    v: { alt: 'An animal or plant cell. Tap a part to see what it does.',
      init(s) { s.i = 0; s.parts = () => [['Nucleus', 'holds the DNA', 130, 100], ['Mitochondria', 'release energy from food', 228, 68], ['Ribosomes', 'build proteins', 92, 160], ['Cell membrane', 'controls what gets in and out', s.k ? 44 : 50, 72], ['Cytoplasm', 'jelly where reactions happen', s.k ? 130 : 200, s.k ? 52 : 150], ...(s.k ? [['Chloroplasts', 'catch sunlight to make sugar', 288, 98], ['Vacuole', 'stores water, keeps the cell firm', 220, 128], ['Cell wall', 'stiff cellulose outer case', 324, 160]] : [])]; },
      tap(s, x, y) { let b = 1e9; s.parts().forEach((p, i) => { const d = Math.hypot(p[2] - x, p[3] - y); if (d < b) { b = d; s.i = i; } }); },
      draw(g, s, dt, t) {
        const P = s.parts(); s.i %= P.length; if (s.k) { g.rect(30, 12, 300, 186, null, g.b, 10, 14); g.rect(38, 20, 284, 170, g.tone, g.a, 3, 10); } else { const q = range(49).map(i => { const a = i / 48 * TAU, r = 1 + .05 * Math.sin(a * 3 + t * .8) + .03 * Math.sin(a * 5 - t); return [178 + 146 * r * Math.cos(a), 106 + 88 * r * Math.sin(a)]; }); g.path(q, g.a, 4, g.tone, true); }
        if (s.k) { g.ell(222, 128, 66, 42, g.bg, g.ink, 2); [[290, 46], [292, 98], [70, 168], [150, 172], [262, 180]].forEach(p => { g.ell(p[0], p[1], 19, 10, g.b); g.line(p[0] - 9, p[1], p[0] + 9, p[1], g.bg, 2); }); }
        g.circ(130, 100, 33, g.a, g.ink, 2); g.circ(136, 94, 10, g.bg); [[228, 68, .2], [78, 104, 1.3], [s.k ? 200 : 250, s.k ? 46 : 130, -.3]].forEach(p => g.at(p[0], p[1], p[2], () => { g.ell(0, 0, 21, 11, '#ffb35c', g.ink, 1.5); g.path([[-13, 0], [-8, -6], [-3, 5], [2, -6], [7, 5], [12, 0]], g.bg, 2); }));
        range(16).forEach(i => g.circ(72 + (i * 37) % 59, 142 + (i * 17) % 32, 2.6, g.ink));
        const p = P[s.i]; g.circ(p[2], p[3], (s.i ? 15 : 39) + Math.sin(t * 4) * 2, null, '#fff', 4); g.text(p[0], 180, 222, { big: 1, size: 32, col: g.a }); g.text(p[1], 180, 248, { size: 16 });
      }, ctl: [{ k: 'k', label: 'Cell type', opts: ['Animal', 'Plant'], val: 0 }, { btn: 'Next part', fn: s => s.i++ }] } },
  { t: 'Diffusion and osmosis', p: 'Particles wander at random, so they spread from crowded areas to empty ones. That’s diffusion, and it’s free. Osmosis is the same thing for water, through a membrane.',
    f: 'high → low concentration', eg: '<b>Example:</b> oxygen gets from your lungs into your blood by diffusion alone. Nothing pumps it across.',
    v: { alt: 'Particles spreading through a gap in a membrane until both sides are equal.',
      init(s) { s.reset = () => { s.p = gas(60, 16, 16, 150, 190, 5, 75); }; s.reset(); },
      draw(g, s, dt) {
        g.rect(14, 14, 332, 192, g.tone, g.ink, 4, 4); const gap = s.o * 3, slots = [60, 110, 160]; const open = y => slots.some(q => Math.abs(y - q) < gap);
        s.p.forEach(p => { const ox = p.x; bounce(p, 14, 14, 332, 192, 5, dt); if ((ox - 180) * (p.x - 180) <= 0 && !open(p.y)) { p.x = ox; p.vx *= -1; } p.vx += rnd(-9, 9); p.vy += rnd(-9, 9); const v = Math.hypot(p.vx, p.vy) || 1; p.vx *= 75 / v; p.vy *= 75 / v; g.circ(p.x, p.y, 5.5, g.a); });
        for (let y = 20; y < 204; y += 6) if (!open(y)) g.circ(180, y, 4, g.b); const L = s.p.filter(p => p.x < 180).length; g.text(L, 90, 234, { big: 1, size: 42 }); g.text(60 - L, 270, 234, { big: 1, size: 42 }); g.text('left', 130, 236); g.text('right', 314, 236);
      }, ctl: [{ k: 'o', label: 'Membrane gaps', min: 0, max: 8, val: 4, fmt: v => v ? (v < 3 ? 'small' : v < 6 ? 'medium' : 'large') : 'closed' }, { btn: 'Start again', fn: s => s.reset() }] } },
  { t: 'Cell division', p: 'To grow or repair, a cell copies all its DNA, lines the copies up and pulls them apart. You get two identical cells. That’s mitosis. When the controls on it fail, you get cancer.',
    f: '1 cell → 2 identical copies', eg: '<b>Example:</b> you make millions of new red blood cells every second, all from dividing cells in your bone marrow.',
    v: { alt: 'A cell going through mitosis, stage by stage.',
      draw(g, s, dt) {
        s.q = s.q == null ? s.p : s.q + clamp(s.p - s.q, -(dt || 9) * 1.6, (dt || 9) * 1.6); const q = s.q, sp = ease(q - 3), an = ease(q - 2), me = ease(q - 1), cp = ease(q), d = sp * 62, rx = 74 + an * 34 * (1 - sp) - sp * 10, y = 108;
        [-1, 1].forEach(k => g.ell(180 + k * (d + an * (1 - sp) * 14), y, rx, 80 - sp * 14, null, g.a, 8)); [-1, 1].forEach(k => g.ell(180 + k * (d + an * (1 - sp) * 14), y, rx, 80 - sp * 14, g.tone));
        if (me > 0 && sp < 1) g.fade(me * (1 - sp), () => [-1, 1].forEach(k => [-48, -16, 16, 48].forEach(o => g.line(180 + k * 92, y, 180, y + o, g.ink, 1)))); if (me < 1) g.fade(1 - me, () => g.circ(180, y, 52, null, g.ink, 2));
        [[-24, -24, .5, g.b, 15], [22, -18, -.6, g.a, 15], [-14, 20, -.4, g.a, 10], [20, 22, .7, g.b, 10]].forEach(([x, yy, r, c, L], i) => { const X = lerp(180 + x, 180, me), Y = lerp(y + yy, y - 48 + i * 32, me); [-1, 1].forEach(k => { const o = k * (cp * 4.5 + an * 46 + sp * 20), bend = an * (1 - sp) * 8; g.at(X + o, lerp(Y, y + (Y - y) * .7, sp), r * (1 - me), () => g.path([[-k * bend, -L], [k * 1.5 * cp, 0], [-k * bend, L]], c, 6)); }); });
        g.text(['The DNA is in the nucleus', 'Every chromosome gets copied', 'Copies line up in the middle', 'Fibres pull the copies apart', 'Two identical cells'][Math.round(q)], 180, 234, { big: 1, size: 29, col: g.a });
      }, ctl: [{ k: 'p', label: 'Stage', min: 0, max: 4, val: 0, fmt: v => `${v + 1} of 5` }] } }],
  q: { q: 'Which part of the cell releases energy from food?', o: ['Mitochondria', 'Nucleus', 'Ribosomes', 'Cell membrane'], why: 'Respiration mostly happens in the mitochondria. Muscle cells are packed with them.' } },

{ id: 'dna', name: 'DNA', cards: [
  { t: 'DNA', p: 'DNA is a code written in four letters: A, T, C and G. They always pair A with T and C with G, so each strand is a backup of the other. A gene is a stretch that spells out one protein.',
    f: 'A–T &nbsp; C–G', eg: '<b>In software terms:</b> your genome is about 3 billion letters at 2 bits each, so roughly 750 MB.',
    v: { alt: 'A rotating DNA double helix with coloured base pairs.',
      draw(g, s, dt, t) {
        const S = 'ATGCCGTAACGGTCATTGCA', n = 20, z = []; range(n).forEach(i => { const a = i * .52 + t * .9, x = 16 + i * 17.3; z.push({ x, a, y1: 112 + 74 * Math.sin(a), y2: 112 - 74 * Math.sin(a), d: Math.cos(a), c: S[i] }); });
        const strand = (sg, front) => { for (let i = 0; i < (n - 1) * 4; i++) { const f = i / 4, a = f * .52 + t * .9, b = a + .13, d = Math.cos(a) * sg; if ((d > 0) !== front) continue; const X = 16 + f * 17.3; g.line(X, 112 + sg * 74 * Math.sin(a), X + 4.4, 112 + sg * 74 * Math.sin(b), front ? g.ink : '#8fb3a2', front ? 8 : 5); } };
        strand(1, false); strand(-1, false); z.forEach(p => { g.line(p.x, p.y1, p.x, 112, BASE[p.c], 7); g.line(p.x, 112, p.x, p.y2, BASE[MATE[p.c]], 7); }); strand(1, true); strand(-1, true);
        z.forEach(p => { if (Math.abs(Math.sin(p.a)) > .72) { g.text(p.c, p.x, lerp(112, p.y1, .5), { size: 12, col: g.bg, w: 700 }); g.text(MATE[p.c], p.x, lerp(112, p.y2, .5), { size: 12, col: g.bg, w: 700 }); } });
        'ATCG'.split('').forEach((c, i) => { g.rect(74 + i * 56, 224, 24, 24, BASE[c], null, 0, 4); g.text(c, 86 + i * 56, 237, { size: 16, col: g.bg, w: 700 }); if (!(i % 2)) g.line(100 + i * 56, 236, 128 + i * 56, 236, g.ink, 2, [3, 5]); });
      } } },
  { t: 'From gene to protein', p: 'The cell copies a gene into a message (mRNA). A ribosome reads it three letters at a time, and each triplet adds one amino acid to a chain. The chain folds up into a protein.',
    f: 'DNA → mRNA → protein', eg: '<b>In software terms:</b> DNA is the source, mRNA the build artefact, the ribosome the interpreter, and STOP the return.',
    v: { alt: 'A ribosome moves along mRNA building a chain of amino acids.',
      draw(g, s, dt, t) {
        const C = [['AUG', 'Met'], ['GGC', 'Gly'], ['UUU', 'Phe'], ['AAA', 'Lys'], ['GAC', 'Asp'], ['CUG', 'Leu'], ['UAA', 'STOP']], u = t * .7 % 9, i = Math.min(Math.floor(u), 6), f = i < 6 ? ease((u % 1 - .6) / .4) : 0, off = (i + f) * 72, X = k => 180 + k * 72 - off;
        g.ell(180, 128, 62, 42, g.a); g.ell(180, 186, 54, 24, g.a); g.rect(-5, 176, 370, 5, g.ink);
        C.forEach((c, k) => { const x = X(k); c[0].split('').forEach((l, j) => { g.rect(x - 33 + j * 22.3, 150, 20, 26, BASE[l], null, 0, 3); g.text(l, x - 23 + j * 22.3, 164, { size: 15, col: g.bg, w: 700 }); }); });
        const done = Math.min(i + 1, 6), co = [g.b, '#ffc24d', BLUE, WHITE]; for (let k = 0; k < done; k++) { const q = done - 1 - k, nw = q === 0 ? ease(u % 1 * 4) : 1, mv = q + (i < 6 ? f : 1), x = 180 - mv * 45, y = 112 - Math.sin(Math.min(mv, 1) * Math.PI / 2) * 56 + Math.sin(mv * 1.4 + t) * 7; g.fade(i === 6 ? 1 : nw, () => { g.circ(x, y, 21, co[k % 4], g.bg, 2); g.text(C[k][1], x, y + 1, { size: 13, col: g.bg, w: 700 }); }); }
        g.text(i === 6 ? 'STOP: the protein is finished' : `${C[i][0]} means “add ${C[i][1]}”`, 180, 236, { size: 18, w: 700 });
      } } },
  { t: 'Mutations', p: 'A mutation is a typo in the DNA. Many do nothing, as several triplets mean the same thing. Some swap one amino acid. Deleting a letter shifts everything after it, which is usually a disaster.',
    f: 'GAG → GUG', eg: '<b>Example:</b> that one-letter change in the haemoglobin gene causes sickle cell disease. It also gives carriers protection from malaria.',
    v: { alt: 'A short stretch of the haemoglobin message and how different mutations change its amino acids.',
      draw(g, s, dt, t) {
        const S = ['ACUCCUGAGGAGAAG', 'ACUCCUGAAGAGAAG', 'ACUCCUGUGGAGAAG', 'ACUCCUAGGAGAAG'], A = { ACU: 'Thr', CCU: 'Pro', GAG: 'Glu', GAA: 'Glu', GUG: 'Val', AAG: 'Lys', AGG: 'Arg', AGA: 'Arg' }, hot = [-1, 8, 7, 6][s.m], q = S[s.m];
        q.split('').forEach((l, i) => { const x = 18 + i * 21.6 + Math.floor(i / 3) * 1.5; g.rect(x, 40, 19, 28, BASE[l], i === hot && s.m < 3 ? '#fff' : null, 4, 3); g.text(l, x + 9.5, 55, { size: 15, col: g.bg, w: 700 }); }); if (s.m === 3) g.arrow(147, 12, 147, 36, '#fff', 5);
        const ref = ['Thr', 'Pro', 'Glu', 'Glu', 'Lys']; range(5).forEach(k => { const c = q.slice(k * 3, k * 3 + 3), a = A[c] || '…', x = 49 + k * 66.3, bad = a !== ref[k]; g.line(x, 72, x, 92, g.ink, 2); if (k) g.line(x - 44, 114, x - 22, 114, g.ink, 4); g.circ(x, 114, 22, bad ? g.a : g.b); g.text(a, x, 115, { size: 15, col: g.bg, w: 700 }); });
        const y = 192; if (s.m === 2) { g.at(180, y, Math.sin(t) * .1 - .3, () => g.path([[-58, 6], [-32, -10], [0, -16], [34, -9], [60, 8], [30, 5], [0, 2], [-30, 7]], null, 0, RED, true)); } else if (s.m === 3) range(7).forEach(i => g.circ(120 + i * 20, y + (i % 3) * 9 - 9, 5, RED)); else { g.ell(180, y, 38, 30, RED); g.ell(180, y, 20, 14, '#d94a4a'); }
        g.text(['Normal: a round red blood cell', 'Silent: new letter, same protein', 'Sickle cell: Glu becomes Val', 'Frameshift: everything after is wrong'][s.m], 180, 243, { size: 16, w: 700 });
      }, ctl: [{ k: 'm', label: 'Mutation', opts: ['None', 'Silent', 'Swap', 'Delete'], val: 0 }] } }],
  q: { q: 'One DNA strand reads A C G T. What does the strand opposite it read?', o: ['T G C A', 'A C G T', 'G T A C', 'U G C A'], why: 'A pairs with T and C pairs with G. U only shows up in RNA.' } },

{ id: 'inheritance', name: 'Inheritance', cards: [
  { t: 'Inheritance', p: 'You carry two copies of most genes, one from each parent. Versions of a gene are called alleles. A dominant one shows if you have even one copy. A recessive one needs two.',
    f: 'Pp × Pp → 3 purple : 1 white', eg: '<b>Example:</b> Mendel worked this out with pea plants in the 1860s, decades before anyone knew what DNA did.',
    v: { alt: 'A Punnett square of pea flowers that changes with the parents’ alleles.',
      draw(g, s) {
        const G = ['PP', 'Pp', 'pp']; let n = 0; punnett(g, G[s.a].split(''), G[s.b].split(''), (a, b, x, y) => { const pur = a === 'P' || b === 'P'; n += pur; flower(g, x, y - 10, 24, pur ? PURPLE : WHITE); g.text([a, b].sort().join(''), x, y + 28, { size: 16, w: 700 }); });
        flower(g, 300, 60, 24, s.a < 2 ? PURPLE : WHITE); g.text('parent 1', 300, 96, { size: 13 }); flower(g, 30, 200, 20, s.b < 2 ? PURPLE : WHITE); g.text('parent 2', 34, 232, { size: 13 }); g.text(`${n * 25}%`, 308, 158, { big: 1, size: 44, col: g.a }); g.text('purple', 308, 186, { size: 15 });
      }, ctl: [{ k: 'a', label: 'Parent 1', show: 1, opts: ['PP', 'Pp', 'pp'], val: 1 }, { k: 'b', label: 'Parent 2', show: 1, opts: ['PP', 'Pp', 'pp'], val: 1 }] } },
  { t: 'Odds, not promises', p: 'A Punnett square gives the odds for each child, separately. Two carriers of a recessive condition have a 1 in 4 chance every time, whatever happened with the last one.',
    f: 'each child: ¼, every time', eg: '<b>Example:</b> cystic fibrosis. About 1 in 25 people in the UK carry it, mostly without knowing.',
    v: { alt: 'Randomly generated families of four from two carrier parents.',
      init(s) { s.r = () => { s.f = range(12).map(() => range(4).map(() => (Math.random() < .5) + (Math.random() < .5))); s.t = 0; }; s.r(); },
      draw(g, s, dt) {
        s.t += dt || 9; const kid = (x, y, k) => { const c = k === 2 ? g.a : k === 1 ? g.b : g.ink; g.circ(x, y - 7, 5.5, c); g.rect(x - 6, y, 12, 14, c, null, 0, 5); };
        s.f.forEach((f, i) => { const x = 14 + (i % 4) * 84, y = 12 + Math.floor(i / 4) * 62; if (s.t < i * .06) return; g.rect(x, y, 78, 54, g.tone, null, 0, 5); f.forEach((k, j) => kid(x + 13 + j * 17.5, y + 27, k)); });
        const all = s.f.flat(), n = all.filter(k => k === 2).length; [['unaffected', 0], ['carrier', 1], ['affected', 2]].forEach(([l, k], i) => { kid(40 + i * 112, 215, k); g.text(l, 54 + i * 112, 216, { al: 'left' }); }); g.text(`${n} of 48 affected. Expected: 12`, 180, 247, { size: 16, w: 700 });
      }, ctl: [{ btn: 'Roll 12 new families', fn: s => s.r() }] } },
  { t: 'Genes on the X', p: 'Females are usually XX and males XY. If a faulty gene sits on the X, a male has no spare copy to cover for it. That’s why some conditions are far more common in men.',
    f: 'mum XX, dad XY', eg: '<b>Example:</b> red–green colour blindness affects about 1 in 12 men, but only 1 in 200 women.',
    v: { alt: 'A Punnett square for a gene on the X chromosome.',
      draw(g, s) {
        const F = 'X*', mum = [['X', 'X'], ['X', F], [F, F]][s.m], dad = [s.d ? F : 'X', 'Y']; let b = 0, gi = 0;
        punnett(g, mum, dad, (a, c, x, y) => { const boy = c === 'Y', hit = a === F && (boy || c === F), car = !boy && !hit && (a === F || c === F); if (hit) boy ? b++ : gi++; const col = hit ? g.a : car ? g.b : g.ink; g.text(a + ' ' + c, x, y - 24, { size: 17, w: 700, col }); g.text(boy ? 'boy' : 'girl', x, y, { size: 16 }); g.text(hit ? 'colour-blind' : car ? 'carrier' : 'typical', x, y + 21, { size: 12.5, col }); });
        g.text('from mum', 300, 30); g.text('from dad', 50, 226); g.text('X* = faulty copy', 176, 242, { size: 15 }); [['boys', b], ['girls', gi]].forEach(([l, n], i) => { g.text(`${n * 50}%`, 312, 108 + i * 62, { big: 1, size: 38, col: g.a }); g.text('of ' + l, 312, 132 + i * 62); });
      }, ctl: [{ k: 'm', label: 'Mum', show: 1, opts: ['Typical', 'Carrier', 'Col.-blind'], val: 1 }, { k: 'd', label: 'Dad', show: 1, opts: ['Typical', 'Col.-blind'], val: 0 }] } }],
  q: { q: 'Two healthy parents each carry one copy of a recessive condition. What’s the chance their next child has it?', o: ['1 in 4', '1 in 2', '3 in 4', 'None'], why: 'The child needs the recessive copy from both: ½ × ½ = ¼.' } },

{ id: 'evolution', name: 'Evolution', cards: [
  { t: 'Evolution', p: 'Individuals vary. Some variations help you survive and have young, and those get passed on. Repeat for many generations and the whole population shifts. Nobody’s steering.',
    f: 'vary → survive → inherit → repeat', eg: '<b>Example:</b> peppered moths turned mostly dark when soot blackened the trees, then pale again once the air cleared.',
    v: { alt: 'Moths on bark. Birds eat the easy-to-spot ones each generation, so the population shifts to match.',
      init(s) { s.reset = () => { s.g = 0; s.m = range(30).map(i => ({ c: clamp(rnd(.55, 1), 0, 1), ...s.pos(i) })); s.ph = 0; }; s.pos = i => ({ x: 34 + (i % 6) * 58 + rnd(-12, 12), y: 26 + Math.floor(i / 6) * 34 + rnd(-6, 6), a: rnd(-.6, .6), dead: 0 }); s.reset(); },
      draw(g, s, dt) {
        const col = v => { const k = Math.round(lerp(38, 236, v)); return `rgb(${k},${Math.round(k * .95)},${Math.round(k * .86)})`; }, bg = s.b / 100; g.rect(4, 4, 352, 180, col(bg), null, 0, 6); g.clip(4, 4, 352, 180, () => range(14).forEach(i => g.line(i * 27 + 6, 0, i * 27 - 8 + (i % 3) * 9, 190, col(clamp(bg + (i % 2 ? .07 : -.07), 0, 1)), 5)));
        if (s.ph > 0) { s.ph += dt || 2; if (s.ph > 1.1) { const a = s.m.filter(m => !m.dead); s.m = range(30).map(i => { const p = a[Math.floor(Math.random() * a.length)]; return { c: clamp(p.c + rnd(-.14, .14), 0, 1), ...s.pos(i) }; }); s.g++; s.ph = 0; } }
        s.m.forEach(m => { if (m.dead) m.dead = Math.min(1, m.dead + dt * 2); g.fade(1 - m.dead, () => g.at(m.x, m.y, m.a, () => { const c = col(m.c); g.ell(-8, 0, 11, 7, c, null, 0, .4); g.ell(8, 0, 11, 7, c, null, 0, -.4); g.ell(0, 1, 2.5, 8, c); })); if (m.dead) g.fade(1 - m.dead, () => g.circ(m.x, m.y, 16, null, RED, 3)); });
        const H = Array(10).fill(0); s.m.forEach(m => H[Math.min(9, Math.floor(m.c * 10))]++); H.forEach((h, i) => g.rect(14 + i * 20, 246 - h * 1.8, 18, h * 1.8 + 2, col(i / 9), g.ink, 1)); g.path([[14 + bg * 198 - 5, 258], [14 + bg * 198 + 5, 258], [14 + bg * 198, 250]], null, 0, g.a, true);
        g.text(`Generation ${s.g}`, 346, 212, { al: 'right', big: 1, size: 24, col: g.a }); g.text('▲ colour of bark', 346, 240, { al: 'right' });
      }, ctl: [{ k: 'b', label: 'Bark', min: 5, max: 95, step: 5, val: 15, fmt: v => v < 35 ? 'sooty' : v < 65 ? 'in between' : 'clean' }, { btn: 'Next generation', fn: s => { if (s.ph) return; const b = s.b / 100; [...s.m].sort((p, q) => Math.abs(q.c - b) * rnd(.6, 1.4) - Math.abs(p.c - b) * rnd(.6, 1.4)).slice(0, 15).forEach(m => m.dead = .01); s.ph = .01; } }] } },
  { t: 'One family tree', p: 'Go back far enough and any two living things share an ancestor. We didn’t evolve from chimps. We and chimps both evolved from something that lived millions of years ago.',
    f: 'everything alive is a cousin', eg: '<b>Example:</b> you share about half your genes with a banana, because running a cell is an old, shared problem.',
    v: { alt: 'A family tree of animals showing how long ago each one shared an ancestor with humans.',
      draw(g, s, dt) {
        const N = [['Chimp', 7], ['Mouse', 90], ['Chicken', 320], ['Frog', 350], ['Zebrafish', 430], ['Fruit fly', 600]], X = m => 250 - 232 * Math.sqrt(m / 620), Y = i => 22 + i * 31, hy = Y(0), sel = s.i + 1; s.k = s.k == null ? 1 : Math.min(1, s.k + dt * 1.4);
        N.forEach((n, i) => { const x = X(n[1]); g.line(x, hy, x, Y(i + 1), g.ink, 2); g.line(x, Y(i + 1), 250, Y(i + 1), g.ink, 2); }); g.line(8, hy, 250, hy, g.ink, 2);
        const n = N[s.i], x = X(n[1]), e = ease(s.k); const P = [[250, hy], [x, hy], [x, Y(sel)], [250, Y(sel)]], T = along(P, 0)[2], q = []; for (let d = 0; d < T * e - .5; d += 2) q.push(along(P, d).slice(0, 2)); g.path(q, g.a, 6); g.circ(x, hy, 8, g.a, g.ink, 3);
        g.text('You', 260, hy, { al: 'left', size: 17, w: 700, col: g.a }); N.forEach((m, i) => g.text(m[0], 260, Y(i + 1), { al: 'left', size: 16, w: i === s.i ? 700 : 400, col: i === s.i ? g.a : g.ink })); g.text(`Shared ancestor: about ${n[1]} million years ago`, 180, 240, { size: 16, w: 700 });
      }, ctl: [{ k: 'i', label: 'Compare with', min: 0, max: 5, val: 0, fmt: v => ['Chimp', 'Mouse', 'Chicken', 'Frog', 'Zebrafish', 'Fruit fly'][v], on: s => { s.k = 0; } }] } },
  { t: 'Resistance, live', p: 'Evolution isn’t only ancient history. An antibiotic kills most bacteria, but any that happen to resist it survive, with no competition. They multiply, and the drug stops working.',
    f: 'the drug selects, it doesn’t create', eg: '<b>Example:</b> MRSA. Using antibiotics only when they’re really needed slows this down.',
    v: { alt: 'A dish of bacteria. Each antibiotic dose leaves the resistant ones to multiply.',
      init(s) { s.reset = () => { s.n = 0; s.b = range(70).map(i => s.mk(rnd(0, TAU), 88 * Math.sqrt(Math.random()), i < 4)); s.w = 0; }; s.mk = (a, r, R) => ({ x: 130 + r * Math.cos(a), y: 110 + r * Math.sin(a), a: rnd(0, 6), R, d: 0, s: 1 }); s.reset(); },
      draw(g, s, dt, t) {
        g.circ(130, 110, 104, g.tone, g.ink, 5); if (s.w > 0) { s.w -= dt; g.fade(s.w * .5, () => g.circ(130, 110, 101, WHITE)); }
        if (dt && s.w <= 0 && s.b.length < 90 && Math.random() < dt * s.b.length * .45) { const p = s.b[Math.floor(Math.random() * s.b.length)]; if (!p.d) { const a = rnd(0, 6), x = p.x + 13 * Math.cos(a), y = p.y + 13 * Math.sin(a); if (Math.hypot(x - 130, y - 110) < 93) s.b.push({ x, y, a, R: p.R, d: 0, s: .2 }); } }
        s.b = s.b.filter(b => { if (b.d) b.d += dt * 1.2 || 2; b.s = Math.min(1, b.s + dt * 2); g.fade(1 - b.d, () => g.at(b.x, b.y, b.a + Math.sin(t + b.x) * .2, () => g.rect(-8 * b.s, -4 * b.s, 16 * b.s, 8 * b.s, b.R ? g.a : g.b, null, 0, 4))); return b.d < 1; });
        const L = s.b.filter(b => !b.d), R = L.filter(b => b.R).length; g.text(L.length ? Math.round(R / L.length * 100) + '%' : '0%', 298, 76, { big: 1, size: 58, col: g.a }); g.text('resistant', 298, 112, { size: 16 }); g.text(`${s.n} dose${s.n === 1 ? '' : 's'}`, 298, 150, { size: 16 }); g.rect(40, 230, 16, 8, g.b, null, 0, 4); g.text('killed by the drug', 62, 235, { al: 'left' }); g.rect(214, 230, 16, 8, g.a, null, 0, 4); g.text('resistant', 236, 235, { al: 'left' });
      }, ctl: [{ btn: 'Give antibiotic', fn: s => { s.n++; s.w = 1; s.b.forEach(b => { if (!b.R && Math.random() < .93) b.d = .01; }); } }, { btn: 'New dish', fn: s => s.reset() }] } }],
  q: { q: 'Which of these does the evolving?', o: ['A population, over generations', 'One animal, during its life', 'An animal that tries hard to adapt', 'Only simple organisms'], why: 'Individuals just live or die with what they’ve got. It’s the mix in the population that changes.' } },

{ id: 'photosynthesis', name: 'Energy for life', cards: [
  { t: 'Photosynthesis', p: 'Plants use sunlight to turn carbon dioxide and water into sugar, and release oxygen. Nearly all the food you eat and oxygen you breathe starts here.',
    f: '6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂', eg: '<b>Example:</b> a tree’s wood is mostly made from air. The carbon comes from CO₂, not from the soil.',
    v: { alt: 'A leaf taking in light, carbon dioxide and water and giving out oxygen and sugar.',
      draw(g, s, dt) {
        s.q = (s.q || 0) + dt * (.06 + s.L / 130); const q = s.q, L = s.L / 100, sun = [42, 40]; g.fade(.25 + L * .75, () => { g.circ(...sun, 24, '#ffd75e'); range(10).forEach(i => { const a = i / 10 * TAU + q * .2; g.line(42 + 30 * Math.cos(a), 40 + 30 * Math.sin(a), 42 + 39 * Math.cos(a), 40 + 39 * Math.sin(a), '#ffd75e', 4); }); });
        range(3).forEach(i => g.fade(L, () => { const k = (q * 1.4 + i / 3) % 1; const x = lerp(76, 150, k), y = lerp(62, 104, k) + i * 9 - 9; g.line(x, y, x + 16, y + 9, '#ffd75e', 5); }));
        g.path([[178, 258], [176, 190], [180, 150]], g.b, 9); const lf = range(41).map(i => { const u = i / 20, k = u <= 1 ? u : 2 - u, w = Math.sin(Math.PI * k ** .8) * 44 * (u <= 1 ? -1 : 1); return [86 + k * 190, 142 + w - k * 20]; }); g.path(lf, null, 0, g.b, true); g.line(90, 142, 270, 123, g.bg, 3); range(5).forEach(i => { const x = 120 + i * 30, y = 139 - i * 3.2; g.line(x, y, x + 15, y - 21, g.bg, 2); g.line(x, y, x + 15, y + 19, g.bg, 2); });
        const mol = (x, y, t, c) => { g.circ(x, y, 15, c); g.text(t, x, y + 1, { size: 12.5, col: g.bg, w: 700 }); }; const A = .15 + L * .85; range(3).forEach(i => { const k = (q * .8 + i / 3) % 1; g.fade(Math.sin(k * Math.PI) * 2 * A, () => { mol(lerp(28, 120, k), lerp(208, 160, k) + i * 3, 'CO₂', WHITE); mol(lerp(240, 330, k), lerp(112, 32, k) + i * 4, 'O₂', g.a); mol(178 + Math.sin(k * 9) * 2, lerp(262, 178, k), 'H₂O', BLUE); mol(lerp(250, 318, k), lerp(146, 196, k), 'sugar', '#ffb35c'); }); });
        g.text(L < .05 ? 'Dark: no photosynthesis' : '', 180, 20, { size: 15 });
      }, ctl: [{ k: 'L', label: 'Sunlight', min: 0, max: 100, step: 5, val: 60, fmt: v => v + '%' }] } },
  { t: 'Respiration', p: 'The reverse deal: every living cell breaks sugar down to release energy, stored in a molecule called ATP. With oxygen you get lots. Without it, a little, plus lactic acid.',
    f: 'glucose + O₂ → CO₂ + H₂O + energy', eg: '<b>Example:</b> sprinting flat out outruns your oxygen supply, so your muscles switch to the quick, wasteful version.',
    v: { alt: 'One glucose molecule making about 30 ATP with oxygen or 2 without.',
      draw(g, s, dt, t) {
        const n = s.o ? 2 : 30, u = t % 6, k = ease(u / 1.1), hex = (x, y, r) => g.path(range(6).map(i => [x + r * Math.cos(i * TAU / 6), y + r * Math.sin(i * TAU / 6)]), g.ink, 2, '#ffb35c', true);
        g.ell(140, 108, 84, 62, g.a, g.ink, 3); if (s.o) { g.ell(140, 108, 84, 62, g.tone, g.ink, 3); g.text('no oxygen,', 140, 100, { size: 15 }); g.text('mitochondria idle', 140, 120, { size: 15 }); } else g.path(range(13).map(i => [74 + i * 11, 108 + (i % 2 ? 1 : -1) * (i && i < 12 ? 34 : 0)]), g.bg, 5);
        g.fade(1 - ease((u - .9) / .3), () => { hex(lerp(-10, 70, k), 108, 17); g.text('glucose', lerp(-10, 70, k), 138, { size: 13 }); }); if (!s.o) g.fade(1 - ease((u - .9) / .3), () => { g.circ(lerp(60, 110, k), lerp(0, 70, k), 14, BLUE); g.text('O₂', lerp(60, 110, k), lerp(0, 70, k), { size: 13, col: g.bg, w: 700 }); });
        const m = clamp(Math.floor((u - 1.1) * (s.o ? 3 : 14)), 0, n); range(m).forEach(i => { const c = i % 5, r = Math.floor(i / 5); g.circ(252 + c * 22, 34 + r * 27, 9.5, '#ffd75e'); const X = 252 + c * 22, Y = 34 + r * 27; g.path([[X + 2, Y - 7], [X - 4, Y + 1], [X, Y + 1], [X - 2, Y + 7], [X + 4, Y - 1], [X, Y - 1]], null, 0, g.bg, true); }); g.text(s.o ? '2 ATP' : '~30 ATP', 296, 212, { big: 1, size: 30, col: '#ffd75e' }); g.text(s.o ? 'Fast, but wasteful' : 'Slow and efficient', 120, 212, { size: 16, w: 700 }); g.text(s.o ? 'leftover: lactic acid' : 'leftover: CO₂ (breathed out) and water', 180, 243, { size: 15 });
      }, ctl: [{ k: 'o', label: 'Oxygen', opts: ['With oxygen', 'Without oxygen'], val: 0 }] } },
  { t: 'Limiting factors', p: 'Photosynthesis is only as fast as its scarcest ingredient. Add more light and it speeds up, until it’s short of CO₂ instead. From then on, extra light does nothing.',
    f: 'rate = the slowest step', eg: '<b>In software terms:</b> it’s a bottleneck. Growers pump CO₂ into greenhouses because that’s often the one to fix.',
    v: { alt: 'Rate of photosynthesis rising with light then flattening at a level set by carbon dioxide.',
      draw(g, s) {
        const cap = c => 22 + c * .7, f = (x, c) => { const a = x * 1.5, b = cap(c); return (a + b - Math.sqrt((a + b) ** 2 - 4 * .93 * a * b)) / 1.86; }, A = g.axes([34, 30, 336, 200], [0, 100, 0, 100], { grid: [20, 20], xl: 'light', yl: 'rate of photosynthesis' });
        [10, 50, 100].forEach(c => A.plot(x => f(x, c), g.tone, 3)); A.plot(x => f(x, s.c), g.b, 6); g.circ(A.X(s.l), A.Y(f(s.l, s.c)), 9, g.a, g.ink, 3); g.text(s.l * 1.5 < cap(s.c) ? 'Light is the bottleneck' : 'CO₂ is the bottleneck', 180, 240, { big: 1, size: 30, col: g.a });
      }, ctl: [{ k: 'l', label: 'Light', min: 0, max: 100, val: 20, fmt: v => v + '%' }, { k: 'c', label: 'CO₂', min: 10, max: 100, step: 5, val: 40, fmt: v => v < 40 ? 'low' : v < 75 ? 'medium' : 'high' }] } }],
  q: { q: 'When do plants respire?', o: ['All the time', 'Only at night', 'Only in daylight', 'Never, they photosynthesise'], why: 'Their cells need energy day and night, just like yours. In daylight they simply make more oxygen than they use.' } },

{ id: 'heart', name: 'Heart & blood', cards: [
  { t: 'Heart & blood', p: 'Your heart is two pumps side by side. The right one sends blood to the lungs to collect oxygen. The left one sends it round the body. Every drop goes through both.',
    f: 'output = heart rate × 70 ml', eg: '<b>Example:</b> at rest, all 5 litres of your blood go round in about a minute.',
    v: { alt: 'Blood flowing in a figure of eight between heart, lungs and body, blue without oxygen and red with it.',
      draw(g, s, dt) {
        s.ph = (s.ph || 0) + dt * s.r / 60; const b = s.ph % 1, sq = b < .3 ? Math.sin(b / .3 * Math.PI) : 0; s.d = (s.d || 0) + dt * s.r / 60 * (16 + sq * 62);
        const R = [[160, 128], [160, 62], [118, 62], [118, 30], [180, 30]], R2 = [[180, 30], [242, 30], [242, 62], [204, 62], [204, 118]], B1 = [[204, 128], [204, 156], [292, 156], [292, 222], [180, 222]], B2 = [[180, 222], [68, 222], [68, 110], [160, 110]];
        [[R, BLUE], [R2, RED], [B1, RED], [B2, BLUE]].forEach(([P, c]) => g.path(P, c, 15)); [[R, 0], [R2, 9], [B1, 4], [B2, 13]].forEach(([P, o]) => { const T = along(P, 0)[2]; for (let d = (s.d + o) % 22; d < T; d += 22) { const p = along(P, d); g.circ(p[0], p[1], 4, WHITE); } });
        g.rect(134, 14, 92, 34, g.tone, g.ink, 3, 16); g.text('lungs', 180, 32, { size: 16, w: 700 }); g.rect(124, 205, 112, 34, g.tone, g.ink, 3, 16); g.text('body', 180, 223, { size: 16, w: 700 });
        g.at(182, 124, 0, () => { const k = 1 - sq * .1; g.c.scale(k, k); const h = range(61).map(i => { const a = i / 60 * TAU; return [3.1 * 16 * Math.sin(a) ** 3 * .92, -2.9 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * .92]; }); g.path(h, g.ink, 4, g.a, true); g.line(0, -12, 0, 42, g.ink, 4); g.text('R', -20, 0, { size: 18, col: g.bg, w: 700 }); g.text('L', 20, 0, { size: 18, col: g.bg, w: 700 }); });
        g.text(fx(s.r * .07), 320, 56, { big: 1, size: 44, col: g.a }); g.text('heart seen from the front', 180, 253, { size: 12.5 }); g.text('litres a minute', 306, 84, { size: 12.5 }); g.text('low oxygen', 36, 96, { size: 12.5, col: BLUE });
      }, ctl: [{ k: 'r', label: 'Heart rate', min: 40, max: 180, step: 5, val: 70, fmt: v => v + ' bpm' }] } },
  { t: 'Blood vessels', p: 'Arteries carry blood away from the heart at high pressure, so they have thick, stretchy walls. Veins bring it back gently, with valves. Capillaries are thin enough for oxygen to slip out.',
    f: 'artery → capillary → vein', eg: '<b>Example:</b> you feel a pulse in an artery, never a vein. Each beat arrives as a pressure wave.',
    v: { alt: 'Cross-sections and flow in an artery, capillary and vein.',
      draw(g, s, dt, t) {
        const b = t * 1.1 % 1, p = Math.exp(-b * 4) * Math.min(1, b * 14), V = [[RED, 17, 30], ['#c98ae0', 4, 13], [BLUE, 7, 40]][s.v], w = V[1], r = V[2] + (s.v ? 0 : p * 5); s.d = (s.d || 0) + dt * (s.v === 0 ? 40 + p * 230 : s.v === 1 ? 14 : 48);
        g.circ(66, 92, r + w, g.a); g.circ(66, 92, r, V[0]); g.rect(140, 92 - r - w, 212, (r + w) * 2, g.a); g.rect(140, 92 - r, 212, r * 2, V[0]);
        g.clip(140, 20, 212, 150, () => { const n = s.v === 1 ? 6 : 16; range(n).forEach(i => { const x = 130 + (i * 37 * (s.v === 1 ? 1 : .63) + s.d) % 232, y = s.v === 1 ? 92 : 92 + ((i * 53) % 100 / 50 - 1) * (r - 9); g.ell(x, y, 8, 6, '#a3262e', WHITE, 1); if (s.v === 1) { const q = (t * .6 + i * .17) % 1; g.fade(1 - q, () => g.circ(150 + i * 36, 92 + (i % 2 ? 1 : -1) * (12 + q * 42), 4, WHITE)); } }); if (s.v === 2) [196, 290].forEach(x => { const o = 15 + Math.sin(t * 2) * 7; g.line(x, 92 - r, x + 27, 92 - o * .6, g.a, 5); g.line(x, 92 + r, x + 27, 92 + o * .6, g.a, 5); }); });
        g.text(['Thick muscular wall, strong pulse', 'Wall one cell thick, oxygen leaks out', 'Thin wall, valves stop backflow'][s.v], 180, 190, { size: 17, w: 700 }); g.text(['Typical pressure: 120/80 mmHg', 'So narrow that red cells go single file', 'Leg muscles squeeze blood back up'][s.v], 180, 222, { size: 15 });
      }, ctl: [{ k: 'v', label: 'Vessel', opts: ['Artery', 'Capillary', 'Vein'], val: 0 }] } },
  { t: 'What’s in blood?', p: 'A bit over half is plasma: water carrying sugar, salts and waste. Nearly all the rest is red cells carrying oxygen. Under 1% is white cells, which fight infection, and platelets, which form clots.',
    f: '55% plasma, 45% red cells', eg: '<b>Example:</b> a blood test for anaemia checks how much haemoglobin, the red oxygen carrier, you have.',
    v: { alt: 'A tube of separated blood beside a magnified view of blood cells.',
      init(s) { s.c = gas(30, 120, 12, 228, 190, 10, 20, i => ({ k: i < 20 ? 0 : i < 22 ? 1 : 2, a: rnd(0, 3), w: rnd(-.6, .6) })); },
      draw(g, s, dt) {
        const Y = '#f3d476'; g.rect(30, 12, 50, 192, null, g.ink, 4, 20); g.c.save(); g.c.beginPath(); g.c.roundRect(34, 16, 42, 184, 17); g.c.clip(); g.fade(s.f === 0 ? 1 : .4, () => g.rect(34, 24, 42, 97, Y)); g.fade(s.f > 1 ? 1 : .4, () => g.rect(34, 119, 42, 5, WHITE)); g.fade(s.f === 1 ? 1 : .4, () => g.rect(34, 124, 42, 80, RED)); g.c.restore();
        g.rect(112, 12, 236, 192, g.tone, g.ink, 4, 6); if (s.f === 0) g.fade(.55, () => g.rect(114, 14, 232, 188, Y, null, 0, 5));
        s.c.forEach(c => { bounce(c, 116, 16, 228, 184, c.k === 1 ? 24 : 14, dt); c.a += c.w * dt; const on = (c.k === 0 && s.f === 1) || (c.k === 1 && s.f === 2) || (c.k === 2 && s.f === 3); g.fade(on ? 1 : .32, () => { if (c.k === 0) { g.ell(c.x, c.y, 15, 12, RED, g.bg, 1.5, c.a); g.ell(c.x, c.y, 7, 5, '#c93f47', null, 0, c.a); } else if (c.k === 1) { g.circ(c.x, c.y, 23, WHITE, g.bg, 2); [[-7, -4], [5, -7], [5, 6]].forEach(p => g.circ(c.x + p[0], c.y + p[1], 8, PURPLE)); } else g.at(c.x, c.y, c.a, () => g.path([[-5, -2], [0, -6], [5, -1], [3, 5], [-4, 4]], null, 0, '#ffc24d', true)); }); });
        g.text(['Plasma delivers food, hormones and heat', 'Red cells carry oxygen on haemoglobin', 'White cells hunt down germs', 'Platelets plug cuts and start clots'][s.f], 180, 234, { size: 16, w: 700 });
      }, ctl: [{ k: 'f', label: 'Show', opts: ['Plasma', 'Red', 'White', 'Platelets'], val: 1 }] } }],
  q: { q: 'Where does the right side of your heart pump blood?', o: ['To the lungs', 'Round the body', 'To the brain', 'To the left side directly'], why: 'The right side takes used blood and sends it to collect oxygen. The left side then pushes it round the body.' } },

{ id: 'immune', name: 'Immune system', cards: [
  { t: 'Immune system', p: 'Skin and mucus keep most germs out. Anything that gets in meets white blood cells that swallow invaders whole. That first response is fast, but it treats every germ the same.',
    f: 'block → swallow → remember', eg: '<b>Try it:</b> tap the picture to let germs in. Redness and swelling round a cut are extra blood bringing white cells.',
    v: { alt: 'White blood cells chasing and swallowing germs. Tap to add more germs.',
      init(s) { s.g = range(7).map(() => [rnd(190, 335), rnd(30, 190), rnd(0, 6)]); s.w = [[60, 60], [70, 110], [55, 165]].map(p => ({ x: p[0], y: p[1], f: 0 })); s.n = 0; },
      tap(s, x, y) { if (s.g.length < 45) range(4).forEach(() => s.g.push([clamp(x + rnd(-16, 16), 24, 336), clamp(y + rnd(-16, 16), 24, 196), rnd(0, 6)])); },
      draw(g, s, dt, t) {
        g.rect(8, 8, 344, 204, g.tone, g.a, 5, 10); s.g.forEach(q => { q[2] += rnd(-1, 1) * dt * 9; q[0] = clamp(q[0] + Math.cos(q[2]) * 20 * dt, 22, 338); q[1] = clamp(q[1] + Math.sin(q[2]) * 20 * dt, 22, 198); }); if (dt && s.g.length && s.g.length < 45 && Math.random() < dt * s.g.length * .035) { const q = s.g[0]; s.g.push([q[0] + 8, q[1] + 8, rnd(0, 6)]); }
        const tk = new Set(); s.w.forEach((w, i) => { let b = null, d = 1e9; s.g.forEach(q => { const e = Math.hypot(q[0] - w.x, q[1] - w.y); if (!tk.has(q) && e < d) { d = e; b = q; } }); w.f = Math.max(0, w.f - dt); if (b) { tk.add(b); w.a = Math.atan2(b[1] - w.y, b[0] - w.x); const v = 46 * dt; w.x += Math.cos(w.a) * v; w.y += Math.sin(w.a) * v; if (d < 18) { s.g.splice(s.g.indexOf(b), 1); w.f = 1; s.n++; } } });
        s.g.forEach(q => { range(8).forEach(i => { const a = i / 8 * TAU + q[2] * .3; g.line(q[0], q[1], q[0] + 9.5 * Math.cos(a), q[1] + 9.5 * Math.sin(a), g.b, 2.5); }); g.circ(q[0], q[1], 6, g.b); });
        s.w.forEach((w, i) => { const R = 22 + w.f * 4; g.path(range(25).map(k => { const a = k / 24 * TAU, r = R * (1 + .1 * Math.sin(a * 3 + t * 3 + i)) * (1 + .22 * Math.max(0, Math.cos(a - (w.a || 0)))); return [w.x + r * Math.cos(a), w.y + r * Math.sin(a)]; }), g.bg, 2, WHITE, true); [[-6, -3], [4, -6], [4, 5]].forEach(p => g.circ(w.x + p[0], w.y + p[1], 7, PURPLE)); });
        g.text(s.g.length ? `${s.g.length} germs left, ${s.n} swallowed` : `All clear: ${s.n} swallowed`, 180, 238, { size: 18, w: 700 });
      }, ctl: [{ btn: 'Let more germs in', fn: s => { if (s.g.length < 40) range(8).forEach(() => s.g.push([rnd(180, 335), rnd(28, 192), rnd(0, 6)])); } }] } },
  { t: 'Antibodies', p: 'Each germ has markers on its surface, called antigens. Your body makes millions of antibodies, each fitting one shape. One that fits gets mass-produced, and flags the germs to be destroyed.',
    f: 'one shape, one match', eg: '<b>Example:</b> flu keeps changing the shape of its markers. So last year’s antibodies may not fit, and there’s a new jab each year.',
    v: { alt: 'Antibodies that attach to a germ only when their tips match its markers.',
      init(s) { s.k = 0; },
      draw(g, s, dt, t) {
        const ok = s.g === s.a; s.k = clamp(s.k + (ok ? 1 : -1) * (dt || 1) * 1.5, 0, 1); const x = 180, y = 116, R = 38, tip = (sh, z, c) => { if (sh === 0) g.path([[-z, 0], [0, -z * 1.5], [z, 0]], null, 0, c, true); else if (sh === 1) g.rect(-z, -z * 1.5, z * 2, z * 1.5, c); else { g.c.beginPath(); g.c.arc(0, 0, z, Math.PI, 0); g.ink_(c); } };
        range(6).forEach(i => { const a = i / 6 * TAU + Math.PI / 6; g.at(x + (R + 9) * Math.cos(a), y + (R + 9) * Math.sin(a), a + Math.PI / 2, () => { g.line(0, 12, 0, 0, g.b, 7); tip(s.g, 8, g.b); }); }); g.circ(x, y, R, g.b); g.text('germ', x, y, { size: 16, col: g.bg, w: 700 });
        range(6).forEach(i => { const a = i / 6 * TAU + Math.PI / 6, e = ease(s.k), d = R + 9 + lerp(36 + Math.sin(t * 2 + i) * 5, ok || e > 0 ? 15 : 36, e); g.at(x + d * Math.cos(a) , y + d * Math.sin(a) * (1 - .1 * (1 - e)), a - Math.PI / 2 + (1 - e) * Math.sin(t + i) * .25, () => { g.line(0, 4, 0, 24, g.a, 6); g.path([[-11, -12], [-11, -2], [0, 6], [11, -2], [11, -12]], g.a, 6); g.at(0, 2, 0, () => tip(s.a, 7, WHITE)); }); });
        g.text(ok ? 'It fits: germ neutralised' : 'Wrong shape: it can’t attach', 180, 238, { big: 1, size: 27, col: ok ? g.b : g.a });
      }, ctl: [{ k: 'g', label: 'Germ', show: 1, opts: ['Pointed', 'Square', 'Round'], val: 0 }, { k: 'a', label: 'Antibody', show: 1, opts: ['Pointed', 'Square', 'Round'], val: 2 }] } },
  { t: 'Memory and vaccines', p: 'The first time, making the right antibody takes days, and you’re ill while you wait. Afterwards, memory cells stay on guard. A vaccine gives you that memory without the illness.',
    f: 'first time slow, next time fast', eg: '<b>Example:</b> vaccination wiped out smallpox, which killed around 300 million people in the 20th century.',
    v: { alt: 'Germ and antibody levels after infection, with and without a vaccine.',
      init(s) { s.t = 0; },
      draw(g, s, dt) {
        s.t += dt * 3.2; if (s.t > 24) s.t = 0; const T = dt || s.t ? Math.min(s.t, 20) : 20, A = g.axes([30, 30, 336, 196], [0, 20, 0, 100], { grid: [5, 25] }), ab = s.v ? x => 12 + 84 * ease((x - 1) / 4) : x => 78 * ease((x - 6) / 7), ge = s.v ? x => 24 * Math.exp(-(((x - 2.4) / 1.5) ** 2)) : x => 88 * Math.exp(-(((x - 8) / 3.1) ** 2));
        g.line(30, A.Y(45), 336, A.Y(45), g.ink, 2, [6, 6]); g.text('you feel ill above here', 332, A.Y(45) - 10, { al: 'right', size: 12.5 }); A.plot(ge, g.a, 5, 0, Math.max(.01, T)); A.plot(ab, g.b, 5, 0, Math.max(.01, T)); g.circ(A.X(T), A.Y(ge(T)), 6, g.a, g.ink, 2); g.circ(A.X(T), A.Y(ab(T)), 6, g.b, g.ink, 2);
        g.line(34, 15, 54, 15, g.a, 5); g.text('germs', 60, 15, { al: 'left' }); g.line(124, 15, 144, 15, g.b, 5); g.text('antibodies', 150, 15, { al: 'left' }); [5, 10, 15, 20].forEach(d => g.text(d, A.X(d), 209, { size: 13 })); g.text('days since catching it', 336, 225, { al: 'right', size: 13 }); g.text(s.v ? 'Dealt with before you notice' : 'Ill for several days', 20, 247, { al: 'left', big: 1, size: 27, col: s.v ? g.b : g.a });
      }, ctl: [{ k: 'v', label: 'Vaccinated?', opts: ['Never met it', 'Vaccinated'], val: 0, on: s => { s.t = 0; } }] } }],
  q: { q: 'How does a vaccine stop you getting ill later on?', o: ['It leaves memory cells ready to respond', 'It kills germs in your blood for years', 'It makes your skin harder to get through', 'It works like an antibiotic'], why: 'A vaccine shows your immune system a harmless version, so the right antibodies can be made within days, not weeks, if the real thing turns up.' } },

{ id: 'nerves', name: 'Nervous system', cards: [
  { t: 'Nervous system', p: 'Nerve cells carry messages as electrical pulses. A nerve either fires or it doesn’t, like a bit. A fatty coating called myelin lets the pulse leap from gap to gap, making it far quicker.',
    f: 'up to about 100 m/s', eg: '<b>Example:</b> stub your toe and the touch reaches your brain first. Dull pain uses slow, uncoated nerves, so it arrives a second or so later.',
    v: { alt: 'An electrical pulse travelling along two nerve cells, one coated and one bare.',
      init(s) { s.x = 0; },
      draw(g, s, dt, t) {
        s.x += dt * .55; if (s.x > 3.4) s.x = 0;
        [[66, 1, 'With myelin'], [172, 0, 'Without']].forEach(([y, m, l]) => { const k = m ? s.x * 3.2 : s.x * .36, hot = k > 0 && k < 1; g.text(l, 348, y - 36, { al: 'right', size: 15 }); g.text(m ? 'up to 100 m/s' : 'about 1 m/s', 348, y + 36, { al: 'right', size: 15, col: g.a, w: 700 });
          [[-26, -20], [-32, 2], [-22, 24], [6, -32], [4, 33]].forEach(p => { g.line(44, y, 44 + p[0], y + p[1], g.b, 5); g.line(44 + p[0] * .7, y + p[1] * .7, 44 + p[0] * 1.1 + 5, y + p[1] * .8 - 5, g.b, 3); }); g.line(44, y, 318, y, g.b, 7); [-12, 0, 12].forEach(o => { g.line(318, y, 338, y + o, g.b, 4); g.circ(340, y + o, 4.5, g.b); }); g.circ(44, y, 19, g.b); g.circ(44, y, 8, g.bg);
          if (m) range(5).forEach(i => g.rect(74 + i * 48, y - 11, 40, 22, WHITE, null, 0, 9)); if (hot) { const q = m ? Math.floor(k * 6) / 6 + ease((k * 6 % 1 - .5) * 2) / 6 : k, X = 70 + q * 248; g.fade(.35, () => g.circ(X, y, 21, '#ffe14d')); g.circ(X, y, 10, '#ffe14d', g.bg, 2); } });
        g.text('Same pulse, slowed down so you can see it', 180, 246, { size: 14 });
      }, ctl: [{ btn: 'Fire again', fn: s => { s.x = 0; } }] } },
  { t: 'Crossing the gap', p: 'Nerve cells don’t quite touch. At each gap, or synapse, the pulse releases chemicals that drift across and dock on the other side. If enough dock, the next cell fires.',
    f: 'electrical → chemical → electrical', eg: '<b>Example:</b> caffeine works here. It sits in the docks meant for a chemical that makes you sleepy, and blocks it.',
    v: { alt: 'Chemicals released across a synapse, docking on the next nerve cell.',
      init(s) { s.t = 0; s.p = []; s.f = 0; },
      draw(g, s, dt, t) {
        s.t += dt; if (s.t > 4) { s.t = 0; s.p = []; s.f = 0; } const n = s.n * 2, need = 8; if (s.t > .8 && !s.p.length) s.p = range(n).map(i => ({ x: 112 + rnd(0, 6), y: rnd(56, 168), v: rnd(.6, 1), d: 48 + (i * 7 % 10) * 14, u: 0 }));
        g.path([[-10, 92], [64, 92], [92, 40], [122, 40], [122, 184], [92, 184], [64, 132], [-10, 132]], null, 0, g.b, true); g.path([[370, 92], [292, 92], [264, 40], [234, 40], [234, 184], [264, 184], [292, 132], [370, 132]], null, 0, s.f ? '#ffe14d' : g.a, true); range(10).forEach(i => { const y = 48 + i * 14; g.path([[226, y - 4], [232, y - 4], [232, y + 4], [226, y + 4]], g.ink, 2.5); });
        if (s.t < .8) { const X = s.t / .8 * 100; g.fade(.4, () => g.circ(X, 112, 20, '#ffe14d')); g.circ(X, 112, 10, '#ffe14d'); } range(7).forEach(i => g.circ(100 + (i % 2) * 9, 56 + i * 18, 6, g.bg, WHITE, 1.5)); let k = 0;
        s.p.forEach((p, i) => { p.u = Math.min(1, p.u + dt * p.v * 1.1); const dock = i < 10; const x = lerp(p.x, dock ? 226 : 218, p.u) - (!dock && p.u === 1 ? 10 + Math.sin(t * 3 + i) * 6 : 0), y = lerp(p.y, dock ? 48 + (i * 7 % 10) * 14 : p.y, ease(p.u)) + Math.sin(t * 9 + i * 3) * 3 * (1 - p.u); k += dock && p.u === 1; g.circ(x, y, 4.5, '#ffc24d'); }); if (k >= need) s.f = 1;
        g.text(s.f ? 'Fires!' : `${k} docked, needs ${need}`, 180, 216, { big: 1, size: 32, col: s.f ? '#ffe14d' : g.ink }); g.text('nerve cell 1', 40, 27, { al: 'left', size: 13 }); g.text('nerve cell 2', 320, 27, { al: 'right', size: 13 }); g.text('gap: about 20 millionths of a millimetre', 180, 247, { size: 13.5 });
      }, ctl: [{ k: 'n', label: 'Signal strength', min: 1, max: 7, val: 5, on: s => { s.t = .5; s.p = []; s.f = 0; } }] } },
  { t: 'Test your reactions', p: 'Light hits your eye, the signal goes to your brain, your brain decides, and a message runs down to your finger. About a quarter of a second, start to finish. A reflex skips the brain, so it’s quicker.',
    f: 'eye → brain → finger', eg: '<b>Example:</b> at 30 mph, a car covers over 3 metres before an alert driver even starts to react. Most take far longer.',
    v: { alt: 'A reaction timer. Press when the circle turns yellow.',
      init(s) { s.m = 0; s.ms = 0; s.h = []; s.hit = () => { const n = performance.now(); if (s.m === 0 || s.m === 3 || s.m === 4) { s.m = 1; s.at = n + rnd(1200, 3600); } else if (s.m === 1) s.m = 4; else if (s.m === 2) { s.ms = Math.round(n - s.at); s.h.push(s.ms); s.m = 3; } }; },
      tap(s) { s.hit(); },
      draw(g, s) {
        if (s.m === 1 && performance.now() >= s.at) { s.m = 2; s.at = performance.now(); } const hot = s.m === 2; g.circ(180, 96, 82, hot ? '#ffe14d' : s.m === 1 ? g.tone : g.b, g.ink, 5);
        const c = s.m === 1 ? g.ink : g.bg; if (s.m === 3) { g.text(s.ms, 180, 88, { big: 1, size: 64, col: c }); g.text('milliseconds', 180, 124, { size: 15, col: c }); } else g.text(['Start', 'Wait…', 'Tap!', '', 'Too soon'][s.m], 180, 97, { big: 1, size: 42, col: c });
        g.text(s.m === 3 ? `At 30 mph you’d have travelled ${fx(s.ms * .01341)} m` : s.m === 1 ? 'Tap as soon as it turns yellow' : s.m === 2 ? '' : 'Tap the circle to start', 180, 206, { size: 16, w: 700 }); if (s.h.length) g.text(`Best ${Math.min(...s.h)} ms, average ${Math.round(s.h.reduce((a, b) => a + b) / s.h.length)} ms over ${s.h.length}`, 180, 238, { size: 15 });
      }, ctl: [{ btn: 'Start / tap', fn: s => s.hit() }] } }],
  q: { q: 'How does a signal get from one nerve cell to the next?', o: ['Chemicals drift across a tiny gap', 'A spark jumps across', 'The cells are fused together', 'Blood carries it across'], why: 'The pulse is electrical inside each cell, but it crosses the synapse as chemicals called neurotransmitters.' } },
] });
