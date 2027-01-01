const EL = ('H Hydrogen,He Helium,Li Lithium,Be Beryllium,B Boron,C Carbon,N Nitrogen,O Oxygen,F Fluorine,Ne Neon,Na Sodium,Mg Magnesium,Al Aluminium,Si Silicon,P Phosphorus,S Sulfur,Cl Chlorine,Ar Argon,K Potassium,Ca Calcium,Sc Scandium,Ti Titanium,V Vanadium,Cr Chromium,Mn Manganese,Fe Iron,Co Cobalt,Ni Nickel,Cu Copper,Zn Zinc,Ga Gallium,Ge Germanium,As Arsenic,Se Selenium,Br Bromine,Kr Krypton,Rb Rubidium,Sr Strontium,Y Yttrium,Zr Zirconium,Nb Niobium,Mo Molybdenum,Tc Technetium,Ru Ruthenium,Rh Rhodium,Pd Palladium,Ag Silver,Cd Cadmium,In Indium,Sn Tin,Sb Antimony,Te Tellurium,I Iodine,Xe Xenon,Cs Caesium,Ba Barium,La Lanthanum,Ce Cerium,Pr Praseodymium,Nd Neodymium,Pm Promethium,Sm Samarium,Eu Europium,Gd Gadolinium,Tb Terbium,Dy Dysprosium,Ho Holmium,Er Erbium,Tm Thulium,Yb Ytterbium,Lu Lutetium,Hf Hafnium,Ta Tantalum,W Tungsten,Re Rhenium,Os Osmium,Ir Iridium,Pt Platinum,Au Gold,Hg Mercury,Tl Thallium,Pb Lead,Bi Bismuth,Po Polonium,At Astatine,Rn Radon,Fr Francium,Ra Radium,Ac Actinium,Th Thorium,Pa Protactinium,U Uranium,Np Neptunium,Pu Plutonium,Am Americium,Cm Curium,Bk Berkelium,Cf Californium,Es Einsteinium,Fm Fermium,Md Mendelevium,No Nobelium,Lr Lawrencium,Rf Rutherfordium,Db Dubnium,Sg Seaborgium,Bh Bohrium,Hs Hassium,Mt Meitnerium,Ds Darmstadtium,Rg Roentgenium,Cn Copernicium,Nh Nihonium,Fl Flerovium,Mc Moscovium,Lv Livermorium,Ts Tennessine,Og Oganesson').split(',').map(e => e.split(' '));
/* [column, row] of element z in the 18-column table; rows 8.3 and 9.3 are the two strips below */
const cell = z => z === 1 ? [0, 0] : z === 2 ? [17, 0] : z <= 4 ? [z - 3, 1] : z <= 10 ? [z + 7, 1] : z <= 12 ? [z - 11, 2] : z <= 18 ? [z - 1, 2] : z <= 36 ? [z - 19, 3] : z <= 54 ? [z - 37, 4]
  : z <= 56 ? [z - 55, 5] : z <= 70 ? [z - 55, 7.3] : z <= 86 ? [z - 69, 5] : z <= 88 ? [z - 87, 6] : z <= 102 ? [z - 87, 8.3] : [z - 101, 6];
const shells = z => { const o = []; for (const m of [2, 8, 8, 2]) { if (z <= 0) break; o.push(Math.min(m, z)); z -= m; } return o; };
const drop = (g, x, y, r, sym, fill, col) => { g.circ(x, y, r, fill, g.ink, 2); if (sym) g.text(sym, x, y + 1, { size: r * 1.05, col, w: 700 }); };
const hill = (g, o) => { const X = u => 30 + u * 300, Y = e => 214 - e * 1.75, f = top => range(61).map(i => [X(i / 60), Y(profile(i / 60, o.y0, top, o.y1))]);
  g.line(30, 20, 30, 222, g.ink, 2); g.line(30, 222, 335, 222, g.ink, 2); g.at(16, 120, -Math.PI / 2, () => g.text('energy', 0, 0)); if (o.ghost) { g.c.setLineDash([6, 6]); g.path(f(o.ghost), g.ink, 2.5); g.c.setLineDash([]); }
  g.path([...f(o.top), [330, 222], [30, 222]], null, 0, g.tone, true); g.path(f(o.top), g.b, 6); return { X, Y }; };

SUBJECTS.push({ id: 'chemistry', name: 'Chemistry', topics: [
{ id: 'atoms', name: 'Atoms', cards: [
  { t: 'Atoms', p: 'Everything is made of atoms: a tiny nucleus of protons and neutrons, with electrons around it in shells. The number of protons decides which element it is. Nothing else does.',
    f: 'shells fill 2, 8, 8…', eg: '<b>Example:</b> 6 protons is always carbon. Add one more and it’s nitrogen, a completely different substance.',
    v: { alt: 'An atom with electrons orbiting in shells. The slider adds protons and electrons.',
      draw(g, s, dt, t) {
        const sh = shells(s.z), N = [0, 4, 7, 9, 11, 12, 14, 16, 19, 20, 23, 24, 27, 28, 31, 32, 35, 40, 39, 40][s.z - 1], x = 128, y = 126;
        sh.forEach((n, i) => { const r = 44 + i * 24; g.circ(x, y, r, null, g.ink, 1.5); range(n).forEach(k => { const a = k / n * TAU + t * (.9 - i * .18) * (i % 2 ? -1 : 1); g.circ(x + r * Math.cos(a), y + r * Math.sin(a), 6, g.b); }); });
        nucleus(g, x, y, s.z, s.z === 1 ? 0 : N - s.z, 5.2 - s.z * .09, g.a, g.ink);
        g.text(EL[s.z - 1][0], 302, 62, { big: 1, size: 76, col: g.a }); g.text(EL[s.z - 1][1], 302, 108, { size: 16, w: 700 });
        [['protons', s.z, g.a], ['neutrons', s.z === 1 ? 0 : N - s.z, g.ink], ['electrons', s.z, g.b]].forEach(([l, v, c], i) => { g.circ(262, 144 + i * 24, 6, c); g.text(`${v} ${l}`, 274, 145 + i * 24, { al: 'left', size: 14 }); });
        g.text('electrons ' + sh.join(', '), 302, 226, { size: 14 });
      }, ctl: [{ k: 'z', label: 'Protons', min: 1, max: 20, val: 6 }] } },
  { t: 'Isotopes', p: 'Same protons, different number of neutrons. Chemically they behave the same, because the electrons match. But some are heavier, and some are unstable, which makes them radioactive.',
    f: 'mass number = protons + neutrons', eg: '<b>Example:</b> living things keep topping up carbon-14. After death it ticks down, which is how carbon dating works.',
    v: { alt: 'The nucleus of carbon-12, 13 and 14.',
      draw(g, s, dt, t) {
        const n = 6 + s.i, w = s.i === 2 ? 1.5 : .3; nucleus(g, 120 + Math.sin(t * 31) * w, 118 + Math.cos(t * 27) * w, 6, n, 20, g.a, g.ink);
        g.text('C', 292, 78, { big: 1, size: 100, col: g.a }); g.text(12 + s.i, 250, 42, { size: 21 }); g.text('6', 255, 104, { size: 21 });
        g.circ(238, 146, 8, g.a); g.text('6 protons', 254, 147, { al: 'left', size: 15 }); g.circ(238, 172, 8, g.ink); g.text(n + ' neutrons', 254, 173, { al: 'left', size: 15 });
        g.text(['Stable: 98.9% of all carbon', 'Stable: about 1.1% of all carbon', 'Radioactive: about 1 atom in a trillion'][s.i], 180, 242, { size: 16 });
      }, ctl: [{ k: 'i', label: 'Isotope', opts: ['Carbon-12', 'Carbon-13', 'Carbon-14'], val: 0 }] } },
  { t: 'Ions', p: 'Atoms are most stable with a full outer shell. Some get there by losing electrons, some by gaining. The charges no longer balance, so the atom is now a charged ion.',
    f: 'Na → Na⁺ + e⁻', eg: '<b>Example:</b> the “electrolytes” in sports drinks are just ions, mostly sodium and potassium.',
    v: { alt: 'Sodium or magnesium losing outer electrons, or chlorine gaining one.',
      init(s) { s.k = 0; s.on = false; },
      draw(g, s, dt, t) {
        const E = [[11, 'Na', 1], [12, 'Mg', 2], [17, 'Cl', -1]][s.e], d = E[2]; s.k = clamp(s.k + (s.on ? 1 : -1) * (dt || .02) * 1.3, 0, 1); const u = ease(s.k), x = 130, y = 124;
        const sh = [2, 8, d > 0 ? d : 7]; sh.forEach((n, i) => { const r = 40 + i * 30, out = d > 0 && i === 2; g.fade(out ? 1 - u : 1, () => g.circ(x, y, r, null, g.ink, 1.5)); const m = d < 0 && i === 2 ? 8 : n;
          range(n).forEach(k => { const a = k / m * TAU + t * .3 + (i === 2 ? -.4 : 0), R = out ? r + u * 130 : r, A = out ? a * (1 - u) + (k * .25 - .12) * u : a; g.circ(x + R * Math.cos(A), y + R * Math.sin(A), 7, g.b); });
          if (d < 0 && i === 2) { const a = 7 / 8 * TAU + t * .3 - .4, R = r + (1 - u) * 130, A = a * u - .5 * (1 - u); g.circ(x + R * Math.cos(A), y + R * Math.sin(A), 7, g.b, g.a, 3); } });
        g.circ(x, y, 23, g.a); g.text(E[0] + '+', x, y + 1, { size: 17, col: g.bg, w: 700 });
        const ch = s.k > .6 ? (d > 0 ? (d > 1 ? d + '+' : '+') : '−') : ''; g.text(E[1], 305, 176, { big: 1, size: 62, col: g.a }); g.text(ch, 340, 152, { size: 24, w: 700, col: g.a, al: 'left' });
        g.text(`${E[0]} protons (+), ${E[0] - (s.k > .6 ? d : 0)} electrons (−)`, 180, 246, { size: 15 });
      }, ctl: [{ k: 'e', label: 'Element', opts: ['Sodium', 'Magnesium', 'Chlorine'], val: 0, on: s => { s.on = false; s.k = 0; } }, { btn: 'Make or undo the ion', fn: s => { s.on = !s.on; } }] } }],
  q: { q: 'An atom has 6 protons and 8 neutrons. What is it?', o: ['Carbon-14', 'Oxygen-14', 'Silicon-14', 'Carbon-8'], why: 'Six protons makes it carbon. 6 + 8 gives a mass number of 14.' } },

{ id: 'periodic', name: 'Periodic table', cards: [
  { t: 'The periodic table', short: 'Periodic table', p: 'Every element, in order of protons. The clever part is the wrapping: each main column has the same number of outer electrons, so elements in a column behave like family.',
    f: 'columns = groups, rows = periods', eg: '<b>Example:</b> tap the far right column: helium, neon, argon. Full outer shells, so they barely react with anything.',
    v: { alt: 'The full periodic table. Tap or slide to pick an element.',
      tap(s, x, y) { for (let z = 1; z <= 118; z++) { const c = cell(z); if (x >= 9 + c[0] * 19 && x < 28 + c[0] * 19 && y >= 62 + c[1] * 19 && y < 81 + c[1] * 19) { s.z = z; return; } } },
      draw(g, s) {
        const S = cell(s.z), nm = [1, 2, 6, 7, 8, 9, 10, 15, 16, 17, 18, 34, 35, 36, 53, 54, 86], md = [5, 14, 32, 33, 51, 52];
        for (let z = 1; z <= 118; z++) { const c = cell(z), x = 9 + c[0] * 19, y = 62 + c[1] * 19, col = nm.includes(z) ? g.a : md.includes(z) ? g.ink : g.b, same = c[0] === S[0] && c[1] < 7 && S[1] < 7; g.fade(same || z === s.z ? 1 : .5, () => g.rect(x + 1, y + 1, 17, 17, col, null, 0, 2)); if (z === s.z) g.rect(x - 1, y - 1, 21, 21, '#fff3df', g.ink, 3, 3); }
        g.text(EL[s.z - 1][0], 34, 30, { big: 1, size: 52, al: 'left' }); g.text(`${s.z}. ${EL[s.z - 1][1]}`, 102, 21, { al: 'left', size: 18, w: 700 }); g.text(S[1] >= 7 ? 'Inner transition metal' : `Group ${S[0] + 1}, period ${S[1] + 1}`, 102, 42, { al: 'left', size: 14 });
        [['metal', g.b], ['in-between', g.ink], ['non-metal', g.a]].forEach(([l, c], i) => { g.rect(72 + i * 76 + (i > 1 ? 16 : 0), 72, 9, 9, c); g.text(l, 84 + i * 76 + (i > 1 ? 16 : 0), 77, { al: 'left', size: 11.5 }); });
      }, ctl: [{ k: 'z', label: 'Element', min: 1, max: 118, val: 26 }] } },
  { t: 'Going down a group', p: 'Group 1 metals all have one outer electron they’re keen to lose. Further down, that electron is further from the nucleus and easier to lose, so the reaction gets wilder.',
    f: '2Na + 2H₂O → 2NaOH + H₂', eg: '<b>Example:</b> lithium fizzes gently in water, sodium melts into a ball and darts about, potassium catches fire.',
    v: { alt: 'Lithium, sodium or potassium skating and fizzing on water.',
      init(s) { s.x = 180; s.vx = 1; s.b = []; },
      draw(g, s, dt, t) {
        const P = [24, 75, 130][s.m], n = s.m + 2; s.x += s.vx * P * dt; if (s.x > 222 || s.x < 62) { s.x = clamp(s.x, 62, 222); s.vx *= -1; }
        g.rect(26, 128, 232, 100, g.b, null, 0, 4); g.path([[24, 70], [24, 230], [260, 230], [260, 70]], g.ink, 5);
        if (dt && Math.random() < (s.m + 1) * .3) s.b.push([s.x + rnd(-12, 12), 128 + rnd(0, 6), rnd(2, 5), 1]); s.b = s.b.filter(b => { b[1] -= 34 * dt; b[3] -= dt * .9; if (b[3] > 0) g.fade(b[3], () => g.circ(b[0], b[1], b[2], null, g.ink, 1.5)); return b[3] > 0; });
        if (s.m === 2) { const f = 20 + Math.sin(t * 20) * 6; g.path([[s.x - 13, 122], [s.x - 8, 122 - f], [s.x, 112 - f * 1.3], [s.x + 8, 122 - f], [s.x + 13, 122]], null, 0, '#a779c9', true); }
        g.circ(s.x, 124, 13, '#e9e4dc', g.ink, 3);
        const cx = 310, cy = 128; g.circ(cx, cy, 8, g.a); range(n).forEach(i => g.circ(cx, cy, 15 + i * 9, null, g.ink, 1.5)); const R = 15 + (n - 1) * 9; g.circ(cx + R * Math.cos(t), cy + R * Math.sin(t), 5.5, g.b); g.text('outer electron', 310, 190, { size: 13 });
        g.text(['Lithium: steady fizzing', 'Sodium: melts and darts about', 'Potassium: lilac flame'][s.m], 20, 30, { al: 'left', big: 1, size: 30, col: g.a });
      }, ctl: [{ k: 'm', label: 'Metal', opts: ['Lithium', 'Sodium', 'Potassium'], val: 0 }] } },
  { t: 'Atoms get smaller?', p: 'Going down a group, atoms get bigger because there’s an extra shell. Going across a row, they shrink. Each extra proton pulls the same outer shell in more tightly.',
    f: 'more protons, same shell → smaller', eg: '<b>Example:</b> that grip is why chlorine grabs electrons so eagerly while sodium, in the same row, gives one away.',
    v: { alt: 'Atoms drawn to scale across period 3 and down group 1.',
      draw(g, s, dt, t) {
        const D = s.d ? [['Li', 167, 3], ['Na', 190, 11], ['K', 243, 19], ['Rb', 265, 37], ['Cs', 298, 55]] : [['Na', 190, 11], ['Mg', 145, 12], ['Al', 118, 13], ['Si', 111, 14], ['P', 98, 15], ['S', 88, 16], ['Cl', 79, 17]], k = s.d ? .118 : .158; let x = 8;
        D.forEach(([n, r, z], i) => { const R = r * k * (1 + .015 * Math.sin(t * 3 + i)); x += r * k; g.circ(x, 112, R, i % 2 ? g.tone : g.b, g.ink, 2); g.text(n, x, 112, { big: 1, size: 25, col: i % 2 ? g.ink : '#fff3df' }); g.text(z, x, 178, { size: 15 }); g.text(r, x, 202, { size: 14, col: g.a }); x += r * k + (s.d ? 6 : 8); });
        g.text(s.d ? 'Down group 1' : 'Across period 3', 12, 26, { al: 'left', big: 1, size: 32 }); g.text('top: protons', 12, 240, { al: 'left' }); g.text('bottom: radius in picometres', 120, 240, { al: 'left', col: g.a });
      }, ctl: [{ k: 'd', label: 'Direction', opts: ['Across a row', 'Down a group'], val: 0 }] } }],
  q: { q: 'Why do elements in the same group react in similar ways?', o: ['Same number of outer electrons', 'Same number of protons', 'Similar mass', 'Same number of shells'], why: 'Reactions are all about outer electrons. Same number there, similar chemistry.' } },

{ id: 'bonding', name: 'Bonding', cards: [
  { t: 'Bonding', p: 'Atoms stick together to get full outer shells. Ionic: one gives electrons, the other takes. Covalent: they share. Metallic: everyone throws theirs into a shared pool.',
    f: 'give, share or pool', eg: '<b>Example:</b> salt is ionic, water is covalent, copper wire is metallic. That electron pool is why metals conduct.',
    v: { alt: 'Animated ionic, covalent and metallic bonds.',
      draw(g, s, dt, t) {
        if (s.b === 0) { const u = ease(((t * .4) % 2.4) - .5), x1 = lerp(92, 122, u), x2 = lerp(264, 222, u); g.fade(1 - u, () => g.circ(x1, 116, 62, null, g.ink, 2)); g.circ(x2, 116, 62, null, g.ink, 2); g.circ(x1, 116, 34, g.a); g.circ(x2, 116, 34, g.b);
          g.text(u > .7 ? 'Na⁺' : 'Na', x1, 116, { size: 20, col: '#fff3df', w: 700 }); g.text(u > .7 ? 'Cl⁻' : 'Cl', x2, 116, { size: 20, col: '#fff3df', w: 700 }); range(7).forEach(i => { const a = Math.PI + (i + 1) * TAU / 8; g.circ(x2 + 62 * Math.cos(a), 116 + 62 * Math.sin(a), 6, g.ink); });
          g.circ(lerp(x1 + 62, x2 - 62, u), 116 - Math.sin(u * Math.PI) * 26, 7, g.a, g.ink, 2); g.text('Sodium gives. Opposite charges attract.', 180, 224, { size: 16 }); }
        else if (s.b === 1) { const w = Math.sin(t * 2) * 3; [[104 - w, 0], [256 + w, 0]].forEach(p => { g.circ(p[0], 112, 52, null, g.ink, 2); g.circ(p[0], 112, 19, g.b); g.text('H', p[0], 113, { size: 18, col: '#fff3df', w: 700 }); });
          g.circ(180, 112, 72, null, g.ink, 2); g.circ(180, 112, 27, g.a); g.text('O', 180, 113, { size: 22, col: '#fff3df', w: 700 }); [[130, 1], [230, 1]].forEach(([x]) => { g.circ(x, 103 + w, 6.5, g.ink); g.circ(x, 121 - w, 6.5, g.b, g.ink, 1.5); }); [[170, 40], [190, 40], [170, 184], [190, 184]].forEach(p => g.circ(p[0], p[1], 6, g.ink)); g.text('Water: oxygen shares a pair with each hydrogen', 180, 232, { size: 15 }); }
        else { range(3).forEach(j => range(6).forEach(i => { const x = 48 + i * 53, y = 42 + j * 64; g.circ(x + Math.sin(t * 9 + i * 3 + j) * 1.2, y, 20, g.b); g.text('Cu²⁺', x, y + 1, { size: 13, col: '#fff3df' }); })); range(26).forEach(i => g.circ((i * 67 + t * (40 + i % 5 * 9)) % 380 - 10, 24 + (i * 41) % 165 + Math.sin(t * 2 + i) * 9, 4.5, g.a)); g.text('Free electrons flow between fixed metal ions', 180, 228, { size: 16 }); }
      }, ctl: [{ k: 'b', label: 'Type of bond', opts: ['Ionic', 'Covalent', 'Metallic'], val: 0 }] } },
  { t: 'Structure is everything', p: 'Diamond and graphite are both pure carbon. In diamond, each atom bonds to four others in a rigid 3D lattice. In graphite, they form flat sheets that slide over each other.',
    f: 'same atoms, different bonds', eg: '<b>Example:</b> writing with a pencil peels off graphite sheets. Diamond tips a drill bit.',
    v: { alt: 'A rotating diamond lattice, or graphite sheets sliding.',
      init(s) {
        const A = []; for (let x = 0; x < 2; x++) for (let y = 0; y < 2; y++) for (let z = 0; z < 2; z++) [[0, 0, 0], [0, 2, 2], [2, 0, 2], [2, 2, 0], [1, 1, 1], [1, 3, 3], [3, 1, 3], [3, 3, 1]].forEach(p => A.push([p[0] + x * 4, p[1] + y * 4, p[2] + z * 4]));
        s.D = A.filter(p => p.every(v => v <= 5)).map(p => p.map(v => (v - 2.5) * 1.05));
        s.G = []; const q = Math.sqrt(3) / 2; [-1, 0, 1].forEach(l => { for (let i = -3; i < 3; i++) for (let j = -2; j < 2; j++) [[0, 0], [q, .5], [q, 1.5], [0, 2]].forEach(p => { const x = (i * 2 * q + p[0]) * 1.1, z = (j * 3 + p[1] + .6) * 1.1; if (Math.abs(x) < 4.2 && Math.abs(z) < 3.2) s.G.push([x, l * 2.5, z, l]); }); });
        const bonds = (P, d) => { const o = []; P.forEach((a, i) => P.forEach((b, j) => { if (j > i && Math.abs(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) - d) < .05 && a[3] === b[3]) o.push([i, j]); })); return o; };
        s.DB = bonds(s.D, Math.sqrt(3) * 1.05); s.GB = bonds(s.G, 1.1);
      },
      draw(g, s, dt, t) {
        const P = s.m ? s.G : s.D, B = s.m ? s.GB : s.DB, a = s.m ? .45 + Math.sin(t * .3) * .25 : t * .35, tl = s.m ? .17 : .28, k = s.m ? 22 : 27;
        const Q = P.map(p => { const sl = s.m ? p[3] * Math.sin(t * 1.3) * .8 : 0, x = p[0] + sl, X = x * Math.cos(a) + p[2] * Math.sin(a), Z = -x * Math.sin(a) + p[2] * Math.cos(a), Y = p[1] * Math.cos(tl) - Z * Math.sin(tl), d = Z * Math.cos(tl) + p[1] * Math.sin(tl), f = 11 / (11 - d); return [180 + X * k * f, 116 + Y * k * f, d, f]; });
        B.forEach(b => g.line(Q[b[0]][0], Q[b[0]][1], Q[b[1]][0], Q[b[1]][1], g.b, 3)); Q.slice().sort((a, b) => a[2] - b[2]).forEach(q => g.circ(q[0], q[1], 6 * q[3], q[2] > 0 ? g.ink : '#6b4a20', g.bg, 1.2));
        g.text(s.m ? 'Soft, slippery, conducts electricity' : 'Hardest natural material, doesn’t conduct', 180, 246, { size: 15 });
      }, ctl: [{ k: 'm', label: 'Material', opts: ['Diamond', 'Graphite'], val: 0 }] } },
  { t: 'Solid, liquid, gas', p: 'Melting and boiling don’t break the molecules. They loosen the weak pulls between them. Heat water to 100 °C and it’s still H₂O, just with every molecule on its own.',
    f: 'warmer → looser → free', eg: '<b>Example:</b> the “smoke” from a kettle is liquid droplets. Real steam is the clear gap by the spout.',
    v: { alt: 'Water molecules as a solid, liquid or gas as temperature changes.',
      init(s) { s.p = range(35).map(i => ({ hx: 48 + (i % 7) * 27 + (Math.floor(i / 7) % 2) * 13, hy: 196 - Math.floor(i / 7) * 24, x: 48 + (i % 7) * 27, y: 196 - Math.floor(i / 7) * 24, vx: rnd(-1, 1) || 1, vy: rnd(-1, 1) || 1, a: rnd(0, 6) })); },
      draw(g, s, dt, t) {
        const T = s.T, ph = T < 0 ? 0 : T < 100 ? 1 : 2; g.rect(26, 20, 216, 190, g.tone, g.ink, 4, 4);
        s.p.forEach((p, i) => { if (ph === 0) { const j = 1 + (T + 50) * .05; p.x += (p.hx - p.x) * Math.min(1, dt * 5) + Math.sin(t * 24 + i * 7) * j * dt * 12; p.y += (p.hy - p.y) * Math.min(1, dt * 5) + Math.cos(t * 22 + i * 5) * j * dt * 12; }
          else { const v = ph === 1 ? 24 + T * .4 : 120 + T * .5, top = ph === 1 ? 94 : 20; p.a += dt * (ph === 1 ? 1.5 : 4); const n = Math.hypot(p.vx, p.vy) || 1; p.vx /= n; p.vy /= n; if (ph === 1) { p.vx += rnd(-.3, .3); p.vy += rnd(-.3, .3); if (p.y < top + 8) p.y += dt * 130; } bounce(p, 26, p.y < top ? 20 : top, 216, 210 - (p.y < top ? 20 : top), 9, dt, v); 
            if (ph === 1) s.p.forEach(q => { if (q !== p) { const dx = p.x - q.x, dy = p.y - q.y, d = Math.hypot(dx, dy) || 1; if (d < 20) { p.x += dx / d * (20 - d) * .3; p.y += dy / d * (20 - d) * .3; } } }); p.x = clamp(p.x, 36, 232); p.y = clamp(p.y, 30, 200); }
          const a = ph === 0 ? .6 : p.a; [-.9, .9].forEach(o => g.circ(p.x + 9 * Math.cos(a + o), p.y + 9 * Math.sin(a + o), 4.5, '#fff3df', g.ink, 1)); g.circ(p.x, p.y, 7.5, g.a); });
        g.text(['Ice', 'Water', 'Steam'][ph], 302, 58, { big: 1, size: 34, col: g.a }); g.rect(292, 88, 16, 118, g.bg, g.ink, 3, 8); const h = (T + 50) / 200 * 100; g.rect(296, 200 - h, 8, h, g.a, null, 0, 4); g.line(312, 175, 322, 175); g.text('0', 326, 175, { al: 'left' }); g.line(312, 125, 322, 125); g.text('100', 326, 125, { al: 'left', size: 13 }); 
      }, ctl: [{ k: 'T', label: 'Temperature', min: -50, max: 150, step: 5, val: 20, fmt: v => fx(v, 0) + ' °C' }] } }],
  q: { q: 'What is a covalent bond?', o: ['A shared pair of electrons', 'An electron moving from one atom to another', 'Attraction between two molecules', 'A shared proton'], why: 'Covalent means sharing. Handing electrons over completely gives you an ionic bond.' } },

{ id: 'reactions', name: 'Reactions', cards: [
  { t: 'Reactions', p: 'Atoms are never created or destroyed, just rearranged. So both sides of an equation must have the same number of each atom. You may only change how many molecules there are.',
    f: '2H₂ + O₂ → 2H₂O', eg: '<b>Try it:</b> slide the numbers until hydrogen and oxygen match on both sides.',
    v: { alt: 'Molecules on both sides of a reaction with atom counts to balance.',
      draw(g, s) {
        const H = (x, y) => g.circ(x, y, 7, '#fff3df', g.ink, 2), O = (x, y) => g.circ(x, y, 11, g.a, g.ink, 2), ok = s.a * 2 === s.c * 2 && s.b * 2 === s.c;
        range(s.a).forEach(i => { H(32, 54 + i * 30); H(45, 54 + i * 30); }); range(s.b).forEach(i => { O(110, 54 + i * 30); O(130, 54 + i * 30); }); range(s.c).forEach(i => { const y = 56 + i * 30; H(264, y + 8); H(288, y + 8); O(276, y); });
        g.text(`${s.a} H₂`, 38, 22, { size: 20, w: 700 }); g.text('+', 78, 22, { size: 20 }); g.text(`${s.b} O₂`, 120, 22, { size: 20, w: 700 }); g.text(`${s.c} H₂O`, 276, 22, { size: 20, w: 700 }); g.arrow(176, 22, 222, 22, g.ink, 6);
        g.text(`H: ${s.a * 2}   O: ${s.b * 2}`, 82, 196, { size: 17 }); g.text(`H: ${s.c * 2}   O: ${s.c}`, 276, 196, { size: 17 }); g.text(ok ? (s.b === 1 ? 'Balanced!' : 'Balanced, but it can be simpler') : 'Not balanced yet', 180, 236, { big: 1, size: 34, col: ok ? g.b : g.a });
      }, ctl: [{ k: 'a', label: 'H₂', min: 1, max: 4, val: 1 }, { k: 'b', label: 'O₂', min: 1, max: 4, val: 1 }, { k: 'c', label: 'H₂O', min: 1, max: 4, val: 1 }] } },
  { t: 'Moles', p: 'Atoms are far too small to count, so chemists weigh them. A mole is just a number, like “a dozen”, but 6 × 10²³. One mole weighs the formula mass in grams.',
    f: 'moles = ' + fr('mass (g)', 'formula mass'), eg: '<b>Example:</b> water is H₂O: 1 + 1 + 16 = 18. So 18 g of water, about a tablespoon, is one mole.',
    v: { alt: 'A scale showing the mass of a chosen number of moles of a substance.',
      draw(g, s) {
        const D = [['Water', 18, 'H₂O'], ['Carbon', 12, 'C'], ['Salt', 58.5, 'NaCl'], ['Gold', 197, 'Au']][s.d], m = s.n * D[1], r = 15 * Math.cbrt(m / (D[0] === 'Gold' ? 19.3 : D[0] === 'Water' ? 1 : 2.2));
        if (s.d === 0) { const h = r * 1.5; g.rect(180 - 40, 132 - h, 80, h, g.b); g.path([[136, 56], [140, 134], [220, 134], [224, 56]], g.ink, 4); } else if (s.d === 3) { const w = r * 2; g.path([[180 - w, 134], [180 - w * .8, 134 - w * .6], [180 + w * .8, 134 - w * .6], [180 + w, 134]], g.ink, 3, '#fff3df', true); } else g.path([[180 - r * 1.8, 134], [180 - r, 134 - r * .7], [180, 134 - r * 1.2], [180 + r * .9, 134 - r * .8], [180 + r * 1.8, 134]], g.ink, 3, s.d === 1 ? g.ink : '#fff3df', true);
        g.rect(90, 136, 180, 10, g.ink, null, 0, 4); g.rect(104, 148, 152, 50, g.b, null, 0, 6); g.text(fx(m, m % 1 ? 1 : 0) + ' g', 180, 174, { size: 27, col: '#fff3df', w: 700 });
        g.text(`${D[2]}, formula mass ${D[1]}`, 180, 20, { size: 17 }); g.text(`${fx(s.n)} mol = ${(s.n * 6.02).toFixed(1)} × 10²³ ${s.d % 2 ? 'atoms' : s.d ? 'NaCl units' : 'molecules'}`, 180, 232, { size: 17, col: g.a });
      }, ctl: [{ k: 'd', label: 'Substance', opts: ['Water', 'Carbon', 'Salt', 'Gold'], val: 0 }, { k: 'n', label: 'Moles', min: .5, max: 4, step: .5, val: 1, fmt: v => v.toFixed(1) }] } },
  { t: 'Hot and cold reactions', p: 'Breaking bonds costs energy; making bonds releases it. If making wins, the reaction gives out heat (exothermic). If breaking wins, it pulls heat in (endothermic).',
    f: 'break = energy in, make = energy out', eg: '<b>Example:</b> burning gas is exothermic. An instant ice pack is endothermic: it steals heat from your ankle.',
    v: { alt: 'An energy profile with a hump, ending lower for exothermic and higher for endothermic.',
      draw(g, s, dt, t) {
        const o = s.e ? { y0: 25, y1: 65, top: 100 } : { y0: 62, y1: 16, top: 98 }, A = hill(g, o), u = (t * .28) % 1.25, k = Math.min(u, 1); g.circ(A.X(k), A.Y(profile(k, o.y0, o.top, o.y1)) - 13, 11, g.a, g.ink, 2);
        g.line(282, A.Y(o.y0), 330, A.Y(o.y0), g.ink, 2, [5, 5]); g.arrow(316, A.Y(o.y0), 316, A.Y(o.y1) + (s.e ? 4 : -4), g.a, 6); g.text(s.e ? 'heat in' : 'heat out', 335, Math.min(A.Y(o.y0), A.Y(o.y1)) - 14, { al: 'right', size: 16, col: g.a, w: 700 });
        g.text('before', 60, 206, { size: 14 }); g.text('after', 300, 211, { size: 14 }); g.text(s.e ? 'Feels cold' : 'Feels hot', 335, 24, { al: 'right', big: 1, size: 34, col: g.a }); g.text('progress of reaction', 180, 242);
      }, ctl: [{ k: 'e', label: 'Type', opts: ['Exothermic', 'Endothermic'], val: 0 }] } }],
  q: { q: 'How many moles are in 36 g of water? (H = 1, O = 16)', o: ['2', '1', '18', '0.5'], why: 'One mole of water is 18 g, and 36 ÷ 18 = 2.' } },

{ id: 'acids', name: 'Acids & bases', cards: [
  { t: 'Acids & bases', p: 'Acids release H⁺ ions in water. pH measures how many, on a log scale: each step down means ten times more. Below 7 is acid, 7 is neutral, above 7 is alkaline.',
    f: 'pH = −log<sub>10</sub>[H⁺]', eg: '<b>Example:</b> lemon juice (pH 2) is about 1,000 times more acidic than black coffee (pH 5).',
    v: { alt: 'A beaker of indicator that changes colour along the pH scale.',
      draw(g, s, dt, t) {
        const C = ['#d7261e', '#dd3a1e', '#e5581f', '#ec7f22', '#f2a51e', '#f4cf2c', '#c3cf3a', '#4f9d45', '#2f8b62', '#26807f', '#2a6c9c', '#3457a6', '#443f9e', '#4f3391', '#4b2480'], p = Math.round(s.p), N = ['Battery acid', 'Stomach acid', 'Lemon juice', 'Vinegar', 'Tomato juice', 'Black coffee', 'Milk', 'Pure water', 'Sea water', 'Baking soda', 'Milk of magnesia', 'Household ammonia', 'Soapy bleach', 'Oven cleaner', 'Drain cleaner'];
        g.path([[30, 40], [36, 168], [144, 168], [150, 40]], null, 0, g.bg, true); const w = range(13).map(i => [32 + i * 9.7, 66 + Math.sin(t * 2 + i) * 2]); g.path([...w, [144, 168], [36, 168]], null, 0, C[p], true); g.path([[26, 36], [34, 170], [146, 170], [154, 36]], g.ink, 5);
        const n = Math.max(0, Math.round(26 * (7 - s.p) / 7)), m = Math.max(0, Math.round(26 * (s.p - 7) / 7)); range(n + m).forEach(i => { const x = 50 + (i * 37) % 82 + Math.sin(t + i) * 4, y = 80 + (i * 29) % 80 + Math.cos(t * 1.3 + i) * 4; g.circ(x, y, 6, '#fff3df'); g.text(n ? '+' : '−', x, y, { size: 12, col: '#2b1608', w: 700 }); });
        g.text('pH ' + s.p, 258, 52, { big: 1, size: 66 }); g.text(N[p], 258, 100, { size: 18, w: 700, col: g.a }); const k = 7 - s.p; g.text(k === 0 ? 'neutral' : `${(10 ** Math.abs(k)).toLocaleString('en-GB')}×`, 258, 130, { size: 17 }); g.text(k ? `${k > 0 ? 'more' : 'less'} H⁺ than pure water` : 'H⁺ and OH⁻ balance', 258, 152, { size: 13.5 });
        C.forEach((c, i) => g.rect(14 + i * 22.2, 194, 22.6, 28, c)); g.rect(14 + p * 22.2 - 2, 190, 26, 36, null, g.ink, 4, 3); g.text('acid', 14, 242, { al: 'left' }); g.text('neutral', 180, 242); g.text('alkali', 346, 242, { al: 'right' });
      }, ctl: [{ k: 'p', label: 'pH', min: 0, max: 14, val: 2 }] } },
  { t: 'Neutralisation', p: 'Mix an acid with an alkali and the H⁺ meets the OH⁻ to make plain water, leaving a salt behind. Add drop by drop and not much happens, until suddenly the pH leaps.',
    f: 'H⁺ + OH⁻ → H₂O', eg: '<b>Example:</b> indigestion tablets contain a mild base that neutralises spare stomach acid.',
    v: { alt: 'Alkali added to acid with a titration curve that jumps at 25 millilitres.',
      draw(g, s, dt, t) {
        const f = v => { const n = (25 - v) * .1 / (25 + v); return Math.abs(v - 25) < 1e-6 ? 7 : n > 0 ? -Math.log10(n) : 14 + Math.log10(-n); }, pH = f(s.v), A = g.axes([168, 30, 342, 200], [0, 50, 0, 14], { grid: [10, 7], yl: 'pH', xl: 'ml of alkali added' });
        g.path(range(251).map(i => [A.X(i / 5), A.Y(f(i / 5))]), g.ink, 2); g.path(range(Math.floor(s.v * 5) + 1).map(i => [A.X(i / 5), A.Y(f(i / 5))]), g.b, 6); g.circ(A.X(s.v), A.Y(pH), 8, g.a, g.ink, 2);
        g.rect(62, 4, 16, 88, '#fff3df', g.ink, 3); g.rect(64, 6 + s.v * 1.6, 12, 84 - s.v * 1.6, g.b); g.path([[66, 92], [70, 104], [74, 92]], g.ink, 3, g.ink, true); if (s.v < 50) { const q = (t * 1.4) % 1; g.circ(70, 108 + q * 50, 4, g.b); }
        const col = pH < 4 ? '#d7261e' : pH < 6.5 ? '#f0902a' : pH < 7.6 ? '#4f9d45' : pH < 11 ? '#2a6c9c' : '#4f3391', lv = 196 - s.v * .5; g.path([[70 - 20 - (lv - 150) * .6, lv], [70 + 20 + (lv - 150) * .6, lv], [122, 216], [18, 216]], null, 0, col, true); g.path([[58, 116], [58, 146], [16, 218], [124, 218], [82, 146], [82, 116]], g.ink, 4);
        g.text(`pH ${pH.toFixed(1)}`, 70, 242, { size: 18, w: 700 }); 
      }, ctl: [{ k: 'v', label: 'Alkali added', min: 0, max: 50, step: .5, val: 12, fmt: v => v + ' ml' }] } },
  { t: 'Strong isn’t concentrated', p: 'Strong means nearly every molecule splits to release H⁺. Weak means only a few do. That’s different from concentrated, which is how much acid is in the water to begin with.',
    f: 'strong: HCl → H⁺ + Cl⁻', eg: '<b>Example:</b> vinegar is a weak acid you can eat. Hydrochloric acid at the same concentration is far harsher.',
    v: { alt: 'Acid molecules in water, fully split for a strong acid and mostly whole for a weak one.',
      init(s) { s.p = gas(36, 20, 20, 320, 180, 9, 22); },
      draw(g, s, dt) {
        g.rect(20, 20, 320, 180, g.tone, g.ink, 4, 4); const n = s.c, split = s.w ? Math.max(1, Math.round(n / 14)) : n;
        s.p.slice(0, n).forEach((p, i) => { bounce(p, 20, 20, 320, 180, 16, dt); g.circ(p.x, p.y, 9, g.b, g.ink, 1.5); if (i < split) { const q = s.p[(i + 7) % 36], x = clamp(360 - p.x, 30, 330), y = clamp(220 - q.y, 30, 190); g.circ(x, y, 6.5, g.a, g.ink, 1.5); g.text('+', x, y, { size: 12, col: '#fff3df', w: 700 }); } else g.circ(p.x + 11, p.y - 4, 6.5, g.a, g.ink, 1.5); });
        g.text(`${split} of ${n} have split`, 180, 226, { size: 18, w: 700 }); g.text(s.w ? 'In real vinegar it’s nearer 1 in 200' : 'Free H⁺ is what makes it bite', 180, 248);
      }, ctl: [{ k: 'w', label: 'Acid strength', opts: ['Strong', 'Weak'], val: 0 }, { k: 'c', label: 'Concentration', min: 4, max: 36, step: 4, val: 16, fmt: v => v < 13 ? 'dilute' : v > 27 ? 'concentrated' : 'medium' }] } }],
  q: { q: 'How much more acidic is pH 3 than pH 5?', o: ['100 times', 'Twice', '20 times', '1.67 times'], why: 'Each pH step is a factor of ten, so two steps is 10 × 10 = 100.' } },

{ id: 'rates', name: 'Reaction rates', cards: [
  { t: 'Reaction rates', p: 'To react, particles have to collide, and hard enough. So anything that makes collisions harder or more frequent speeds things up: heat, concentration, or more surface area.',
    f: 'rate = useful collisions per second', eg: '<b>Example:</b> a fridge doesn’t stop food going off. It just slows the reactions down.',
    v: { alt: 'Two kinds of particles colliding and reacting, faster when hot or crowded.',
      init(s) { s.reset = () => { s.p = gas(s.c * 2, 14, 14, 332, 190, 8, 70, i => ({ k: i % 2 })); s.d = 0; s.T0 = 0; s.fl = []; }; s.reset(); },
      draw(g, s, dt) {
        const v = .35 + s.T / 45; g.rect(14, 14, 332, 190, g.tone, g.ink, 4, 4); if (s.p.some(p => p.k < 2)) s.T0 += dt; s.p.forEach(p => bounce(p, 14, 14, 332, 190, 8, dt, v));
        if (dt) for (let i = 0; i < s.p.length; i++) for (let j = i + 1; j < s.p.length; j++) { const a = s.p[i], b = s.p[j]; if (a.k + b.k !== 1 || a.k > 1 || b.k > 1) continue; if (Math.hypot(a.x - b.x, a.y - b.y) < 16 && Math.hypot(a.vx - b.vx, a.vy - b.vy) * v > 125) { a.k = 2; s.fl.push([a.x, a.y, 1]); s.p.splice(j, 1); s.d++; break; } }
        s.p.forEach(p => p.k === 2 ? (g.circ(p.x - 6, p.y, 8, g.a, g.ink, 1.5), g.circ(p.x + 6, p.y, 8, g.b, g.ink, 1.5)) : g.circ(p.x, p.y, 8, p.k ? g.b : g.a, g.ink, 1.5)); s.fl = s.fl.filter(f => { f[2] -= dt * 2.5; if (f[2] > 0) g.fade(f[2], () => g.circ(f[0], f[1], 12 + (1 - f[2]) * 22, null, '#fff3df', 5)); return f[2] > 0; });
        g.text(`${s.d} of ${s.c} reacted in ${s.T0.toFixed(0)} s`, 180, 234, { size: 18, w: 700 });
      }, ctl: [{ k: 'T', label: 'Temperature', min: 0, max: 100, step: 5, val: 25, fmt: v => v < 30 ? 'cool' : v < 70 ? 'warm' : 'hot' }, { k: 'c', label: 'Concentration', min: 5, max: 30, step: 5, val: 15, fmt: v => v + ' pairs', on: s => s.reset() }, { btn: 'Start again', fn: s => s.reset() }] } },
  { t: 'Catalysts', p: 'Reactions need a push to get going: the activation energy. A catalyst offers an easier route with a lower hump, so more collisions succeed. It isn’t used up along the way.',
    f: 'lower hump → faster reaction', eg: '<b>Example:</b> the platinum in a car’s exhaust turns toxic carbon monoxide into CO₂. Enzymes do the same job in you.',
    v: { alt: 'Particles trying to get over an energy hump that gets lower with a catalyst.',
      init(s) { s.h = 100; s.b = []; s.n = 0; s.a = 0; },
      draw(g, s, dt) {
        const to = s.c ? 66 : 100; s.h += (to - s.h) * Math.min(1, dt * 5); const A = hill(g, { y0: 40, y1: 14, top: s.h, ghost: s.c ? 100 : 0 }); s.a += dt; if (s.a > .35) { s.a = 0; const e = 50 + 60 * Math.random() ** 1.7; s.b.push({ u: 0, v: 1, e }); }
        s.b = s.b.filter(b => { b.u += b.v * dt * .45; const y = profile(clamp(b.u, 0, 1), 40, s.h, 14); if (b.v > 0 && b.u < .5 && y > b.e) b.v = -1; if (b.u > 1) { s.n++; return false; } if (b.u < 0) return false; g.circ(A.X(b.u), A.Y(y) - 11, 8, b.u > .5 ? g.b : g.a, g.ink, 2); return true; });
        g.text(s.c ? 'With catalyst' : 'No catalyst', 335, 20, { al: 'right', big: 1, size: 34, col: g.a }); g.text(`${s.n} made it over`, 335, 48, { al: 'right', size: 16, w: 700 }); g.text('progress of reaction', 180, 242);
      }, ctl: [{ k: 'c', label: 'Catalyst', opts: ['No catalyst', 'Add catalyst'], val: 0, on: s => { s.n = 0; } }] } },
  { t: 'Equilibrium', p: 'Some reactions run both ways at once. Eventually forwards and backwards balance, so the amounts stop changing even though both keep going. Change the conditions and the balance shifts.',
    f: 'A &nbsp;⇌&nbsp; B', eg: '<b>Example:</b> fizzy drinks. Under pressure CO₂ stays dissolved. Open the bottle and the balance shifts to bubbles.',
    v: { alt: 'Particles hopping between two sides until the numbers settle.',
      init(s) { s.p = range(60).map(i => ({ b: 0, k: 0, x: 24 + (i * 47) % 132, y: 54 + (i * 31) % 120 })); },
      draw(g, s, dt, t) {
        const kf = .5 * s.f / 50, kb = .5 * (100 - s.f) / 50; g.rect(12, 42, 156, 144, g.tone, g.ink, 4, 4); g.rect(192, 42, 156, 144, g.tone, g.ink, 4, 4);
        s.p.forEach((p, i) => { if (dt && Math.random() < (p.b ? kb : kf) * dt) p.b = 1 - p.b; p.k += (p.b - p.k) * Math.min(1, dt * 5); g.circ(p.x + p.k * 180 + Math.sin(t * 2 + i) * 3, p.y + Math.cos(t * 2.3 + i) * 3 - Math.sin(p.k * Math.PI) * 24, 6.5, p.b ? g.b : g.a, g.ink, 1.5); });
        const n = s.p.filter(p => p.b).length; g.text(`A: ${60 - n}`, 90, 20, { big: 1, size: 32, col: g.a }); g.text(`B: ${n}`, 270, 20, { big: 1, size: 32, col: g.b }); g.rect(12, 204, 336 * (60 - n) / 60, 18, g.a); g.rect(12 + 336 * (60 - n) / 60, 204, 336 * n / 60, 18, g.b); g.text(`Settles near ${Math.round(60 * s.f / 100)} on the right, but never stops swapping`, 180, 244, { size: 13.5 });
      }, ctl: [{ k: 'f', label: 'Conditions favour', min: 10, max: 90, step: 10, val: 50, fmt: v => v < 50 ? 'A' : v > 50 ? 'B' : 'neither' }] } }],
  q: { q: 'How does a catalyst speed up a reaction?', o: ['It lowers the activation energy', 'It heats the particles up', 'It adds extra energy', 'It increases the concentration'], why: 'It opens an easier route, so more collisions have enough energy. And it’s still there at the end.' } },

{ id: 'carbon', name: 'Carbon chemistry', cards: [
  { t: 'Carbon chemistry', p: 'Carbon makes four bonds, including with itself, so it can build chains, rings and huge molecules. Crude oil is a mix of simple hydrogen and carbon chains. Longer chains are stickier, so they boil at higher temperatures.',
    f: 'C<sub><i>n</i></sub>H<sub>2<i>n</i>+2</sub>', eg: '<b>Example:</b> oil refineries use those boiling points to separate gas, petrol, diesel and tar.',
    v: { alt: 'A chain of carbon atoms with hydrogens, from methane to octane.',
      draw(g, s, dt, t) {
        const n = s.n, d = Math.min(44, 300 / (n + 1)), x0 = 180 - (n - 1) * d / 2, r = Math.min(14, d * .36), h = r * .72, y = 112, D = [['Methane', -162, 'natural gas'], ['Ethane', -89, 'making plastics'], ['Propane', -42, 'gas bottles'], ['Butane', -1, 'lighters, camping gas'], ['Pentane', 36, 'solvents'], ['Hexane', 69, 'glues, extracting oils'], ['Heptane', 98, 'petrol'], ['Octane', 126, 'petrol']][n - 1], w = i => Math.sin(t * 2 + i) * 2;
        range(n).forEach(i => { const x = x0 + i * d; g.line(x, y - 40, x, y + 40, g.ink, 3); if (i) g.line(x - d, y, x, y, g.ink, 3); }); g.line(x0 - d * .9, y, x0, y, g.ink, 3); g.line(x0 + (n - 1) * d, y, x0 + (n - .1) * d, y, g.ink, 3);
        const A = (x, y, l, R, c, k) => { g.circ(x, y, R, c, g.ink, 2); g.text(l, x, y + 1, { size: R * 1.1, col: k, w: 700 }); }; A(x0 - d * .9, y, 'H', h, '#fff3df', g.ink); A(x0 + (n - .1) * d, y, 'H', h, '#fff3df', g.ink); range(n).forEach(i => { const x = x0 + i * d; A(x + w(i), y - 40, 'H', h, '#fff3df', g.ink); A(x - w(i), y + 40, 'H', h, '#fff3df', g.ink); A(x, y, 'C', r, g.b, '#fff3df'); });
        const sb = v => v === 1 ? '' : String(v).replace(/\d/g, c => '₀₁₂₃₄₅₆₇₈₉'[c]); g.text(`${D[0]}, C${sb(n)}H${sb(2 * n + 2)}`, 180, 28, { big: 1, size: 36, col: g.a }); g.text(`Boils at ${fx(D[1], 0)} °C: a ${D[1] < 20 ? 'gas' : 'liquid'} at room temperature`, 180, 198, { size: 15.5, w: 700 }); g.text('Used for: ' + D[2], 180, 226, { size: 15 });
      }, ctl: [{ k: 'n', label: 'Carbon atoms', min: 1, max: 8, val: 3 }] } },
  { t: 'Plastics are chains', p: 'Take a small molecule with a double bond between its carbons. Open that bond and each one can grab its neighbour. Do that thousands of times and you have a polymer: a plastic.',
    f: '<i>n</i> ethene → poly(ethene)', eg: '<b>Example:</b> those strong carbon chains are why a carrier bag can last for centuries. Your DNA and hair are polymers too.',
    v: { alt: 'Separate ethene molecules linking up into a polymer chain.',
      draw(g, s, dt, t) {
        s.q = s.q == null ? s.j : s.q + clamp(s.j - s.q, -(dt || 9) * 3, (dt || 9) * 3); const q = s.q, P = range(5).map(i => { const k = ease(i ? q - i + 1 : q > 0 ? q : 0); return { k, x: 44 + i * 68, y: lerp(118 + (i % 2 ? 24 : -24) + Math.sin(t * 1.5 + i * 2) * 5, 118, k), o: ease(q - (i ? i - 1 : 0)) }; });
        P.forEach((p, i) => { if (i && p.k > .9) g.line(P[i - 1].x + 17, P[i - 1].y, p.x - 17, p.y, g.a, 6); }); if (q >= 1) { g.line(8, P[0].y, 27, P[0].y, g.a, 6, [5, 6]); if (q > 3.95) g.line(333, 118, 356, 118, g.a, 6, [5, 6]); }
        P.forEach(p => { const a = p.x - 17, b = p.x + 17; if (p.o < .8) { g.line(a, p.y - 4, b, p.y - 4, g.ink, 4); g.line(a, p.y + 4, b, p.y + 4, g.a, 4); } else g.line(a, p.y, b, p.y, g.ink, 4); [a, b].forEach(x => { [-1, 1].forEach(k => { g.line(x, p.y, x, p.y + k * 29, g.ink, 3); g.circ(x, p.y + k * 29, 8, '#fff3df', g.ink, 2); }); g.circ(x, p.y, 11, g.b, g.ink, 2); g.text('C', x, p.y + 1, { size: 13, col: '#fff3df', w: 700 }); }); });
        g.text(s.j ? `${s.j + 1} joined into a chain` : 'Separate ethene: a gas', 180, 28, { big: 1, size: 34, col: g.a }); g.text(s.j === 4 ? 'Keep going for thousands more: polythene' : 'Each double bond opens to make the next link', 180, 226, { size: 15 });
      }, ctl: [{ k: 'j', label: 'Links made', min: 0, max: 4, val: 0 }] } },
  { t: 'Burning fuel', p: 'Burning is a fast reaction with oxygen. Hydrocarbons turn into carbon dioxide and water, and release heat. If there’s too little oxygen, you get soot and poisonous carbon monoxide instead.',
    f: 'CH₄ + 2O₂ → CO₂ + 2H₂O', eg: '<b>Example:</b> a gas hob should burn blue. A lazy yellow flame means it’s short of air, so get it checked.',
    v: { alt: 'A gas flame that is blue with plenty of air and yellow with soot when air is short.',
      init(s) { s.p = []; },
      draw(g, s, dt, t) {
        const o = s.o / 100, x = 120, f = (h, w, c, ph) => g.path([...range(21).map(i => { const u = i / 20; return [x - w * Math.sin(Math.PI * u ** .6) * (1 - u * .35) + Math.sin(t * 7 + u * 5 + ph) * 5 * u * (1.6 - o), 208 - h * u]; }), ...range(21).map(i => { const u = 1 - i / 20; return [x + w * Math.sin(Math.PI * u ** .6) * (1 - u * .35) + Math.sin(t * 7 + u * 5 + ph) * 5 * u * (1.6 - o), 208 - h * u]; })], null, 0, c, true), bl = o > .75;
        f(bl ? 108 : 122, bl ? 32 : 40, bl ? '#2c6fc2' : '#f26b1d', 0); f(bl ? 62 : 84, bl ? 17 : 26, bl ? '#a9dcf5' : '#fff0a0', 1); g.rect(x - 26, 208, 52, 12, g.ink, null, 0, 3); g.rect(x - 11, 220, 22, 30, g.ink);
        if (dt && Math.random() < dt * 2.6) { const w = Math.random(); s.p.push({ x: x + rnd(-12, 12), y: bl ? 92 : 78, v: rnd(-26, 30), a: 1, k: w < .45 ? 'H₂O' : bl ? 'CO₂' : o > .45 ? (w < .75 ? 'CO₂' : 'CO') : w < .75 ? 'CO' : '•' }); }
        s.p = s.p.filter(p => { p.y -= 36 * dt; p.x += p.v * dt; p.a -= dt * .45; if (p.a > 0) g.fade(p.a * 1.6, () => { if (p.k === '•') g.circ(p.x, p.y, 5, g.ink); else { g.circ(p.x, p.y, 15, p.k === 'CO' ? g.a : p.k === 'CO₂' ? g.b : '#fff3df', g.ink, 1.5); g.text(p.k, p.x, p.y + 1, { size: 12, w: 700, col: p.k === 'H₂O' ? g.ink : '#fff3df' }); } }); return p.a > 0; });
        g.text(bl ? 'Clean burn' : o > .45 ? 'Short of air' : 'Dangerous', 268, 74, { big: 1, size: 34, col: g.a }); (bl ? ['Carbon dioxide', 'Water', 'Most heat'] : ['Carbon monoxide', o > .45 ? 'Some CO₂, water' : 'Soot, water', 'Less heat']).forEach((l, i) => g.text(l, 268, 112 + i * 26, { size: 16 }));
      }, ctl: [{ k: 'o', label: 'Air supply', min: 20, max: 100, step: 5, val: 100, fmt: v => v > 75 ? 'plenty' : v > 45 ? 'low' : 'very low' }] } }],
  q: { q: 'Butane has 4 carbon atoms in a chain. How many hydrogen atoms does it have?', o: ['10', '8', '4', '12'], why: 'The pattern is 2n + 2, so 2 × 4 + 2 = 10. Two per carbon, plus one to cap each end.' } },

{ id: 'batteries', name: 'Batteries & rust', cards: [
  { t: 'Batteries & rust', p: 'Some metals give up electrons more easily than others. Put two different metals in a salty or acidic liquid, join them with a wire, and electrons flow from the keener one to the other. That’s a battery.',
    f: 'Zn → Zn²⁺ + 2e⁻', eg: '<b>Example:</b> stick a zinc nail and a copper coin in a lemon and you get about 1 volt.',
    v: { alt: 'Two metal strips in liquid joined by a wire, with electrons flowing through a bulb.',
      draw(g, s, dt, t) {
        const D = [['Magnesium', 'Mg', 2.71], ['Zinc', 'Zn', 1.1], ['Iron', 'Fe', .78], ['Copper', 'Cu', 0]][s.m], V = D[2], x1 = 92, x2 = 214; s.q = ((s.q || 0) + dt * V * 26) % 30; g.rect(40, 128, 226, 104, '#d6e6df'); g.path([[40, 96], [40, 234], [266, 234], [266, 96]], g.ink, 5);
        const P = [[x1, 92], [x1, 44], [x2, 44], [x2, 92]]; g.path(P, g.ink, 4); g.fade(V / 3.2, () => g.circ(153, 44, 20 + V * 11, '#fff8c9')); g.circ(153, 44, 17, V ? '#ffe96b' : g.bg, g.ink, 3); g.line(142, 33, 164, 55, g.ink, 2.5); g.line(164, 33, 142, 55, g.ink, 2.5);
        g.rect(x1 - 15, 88, 30, 124, s.m === 3 ? '#b5602c' : '#9aa3ad', g.ink, 3, 2); g.rect(x2 - 15, 88, 30, 124, '#b5602c', g.ink, 3, 2); g.text(D[1], x1, 108, { size: 17, w: 700, col: s.m === 3 ? '#fff3df' : g.ink }); g.text('Cu', x2, 108, { size: 17, w: 700, col: '#fff3df' });
        if (V) { for (let d = s.q; d < 218; d += 30) { const p = d < 48 ? [x1, 92 - d] : d < 170 ? [x1 + d - 48, 44] : [x2, 44 + d - 170]; if (Math.abs(p[0] - 153) > 18) { g.circ(p[0], p[1], 7, g.b); g.line(p[0] - 3, p[1], p[0] + 3, p[1], '#fff3df', 2); } } range(3).forEach(i => { const k = (t * V * .22 + i / 3) % 1; g.fade(1 - k, () => { g.circ(x1 + 18 + k * 30, 142 + i * 28, 9, '#9aa3ad', g.ink, 1.5); g.text('2+', x1 + 18 + k * 30, 143 + i * 28, { size: 10 }); }); }); }
        g.text(V.toFixed(2), 319, 106, { big: 1, size: 39, col: g.a }); g.text('volts', 319, 132, { size: 15 }); g.text(V ? `${D[0]} gives electrons, copper takes them` : 'Same metal both sides: nothing to drive it', 180, 250, { size: 14 });
      }, ctl: [{ k: 'm', label: 'Metal on the left', opts: ['Magnesium', 'Zinc', 'Iron', 'Copper'], val: 1 }] } },
  { t: 'Electrolysis', p: 'Run a battery backwards: push electricity in and force a reaction that wouldn’t happen by itself. Positive ions go to the negative electrode, and negative ions go to the positive one.',
    f: '2H₂O → 2H₂ + O₂', eg: '<b>Example:</b> this is how we get aluminium from its ore, how jewellery is plated, and how green hydrogen is made.',
    v: { alt: 'Water being split into hydrogen and oxygen in two tubes, twice as much hydrogen.',
      init(s) { s.h = 0; s.b = []; },
      draw(g, s, dt) {
        s.h = Math.min(104, s.h + dt * s.I * .9); if (s.h >= 104 && dt) s.w = (s.w || 0) + dt; if (s.w > 2) { s.h = 0; s.w = 0; } const T = [[112, s.h, g.a], [232, s.h / 2, g.b]]; g.path([[46, 110], [46, 226], [298, 226], [298, 110]], g.ink, 5); g.rect(49, 130, 246, 94, '#cfe0dc');
        T.forEach(([x, h, c], i) => { g.rect(x - 24, 34, 48, 156, '#cfe0dc'); g.fade(.55, () => g.rect(x - 24, 34, 48, h, c)); g.path([[x - 24, 192], [x - 24, 34], [x + 24, 34], [x + 24, 192]], g.ink, 4); g.rect(x - 5, 156, 10, 70, g.ink); g.text(i ? 'O₂' : 'H₂', x, 18, { size: 20, w: 700, col: c }); g.circ(x, 238, 13, c, g.ink, 2); g.text(i ? '+' : '−', x, 239, { size: 18, col: '#fff3df', w: 700 }); });
        if (dt && s.h < 104) { if (Math.random() < dt * s.I * 3) s.b.push([112 + rnd(-13, 13), 190, 0]); if (Math.random() < dt * s.I * 1.5) s.b.push([232 + rnd(-13, 13), 190, 1]); } s.b = s.b.filter(b => { b[1] -= 70 * dt; g.circ(b[0], b[1], 4, '#fff3df', g.ink, 1.5); return b[1] > 38 + T[b[2]][1]; });
        g.text('2 : 1', 330, 88, { big: 1, size: 32, col: g.a }); g.text('always', 330, 112, { size: 14 });
      }, ctl: [{ k: 'I', label: 'Current', min: 0, max: 10, val: 5, fmt: v => v ? v : 'off' }] } },
  { t: 'Rust and redox', p: 'Losing electrons is oxidation, gaining them is reduction, and they always happen together. Rust is iron being oxidised. It needs both water and oxygen, so keep either one out and it stops.',
    f: 'OIL RIG', eg: '<b>OIL RIG</b> = Oxidation Is Loss, Reduction Is Gain. <b>Example:</b> a zinc coating protects steel because zinc gives up its electrons first.',
    v: { alt: 'A nail that rusts over time depending on its conditions.',
      init(s) { s.r = range(70).map(() => [rnd(0, 1), rnd(-1, 1), rnd(3, 8), rnd(0, 1)]); },
      draw(g, s, dt, t) {
        const k = [0, 1, .03, 0][s.c] * s.d / 30, x = 62, L = 236, y = 112; if (s.c === 1 || s.c === 3) { g.rect(20, 92, 320, 110, '#9cc3c8'); g.path(range(33).map(i => [20 + i * 10, 92 + Math.sin(i + t * 2) * 2]), g.b, 3); } if (s.c === 2) { g.rect(20, 92, 320, 110, '#9cc3c8'); g.rect(20, 78, 320, 15, '#f7e08a', g.ink, 1.5); g.text('oil keeps air out', 180, 86, { size: 12 }); } g.path([[20, 60], [20, 204], [340, 204], [340, 60]], g.ink, 4);
        const Y = y + 32; g.path([[x - 8, Y - 24], [x + 6, Y - 24], [x + 6, Y - 9], [x + L - 24, Y - 9], [x + L, Y], [x + L - 24, Y + 9], [x + 6, Y + 9], [x + 6, Y + 24], [x - 8, Y + 24]], g.ink, 3, s.c === 3 ? '#dfe5ea' : '#9aa3ad', true);
        s.r.forEach(r => { if (r[3] < k) g.circ(x + 8 + r[0] * (L - 30), Y + r[1] * 7, r[2] * (.5 + k * .5), r[3] > .5 * k ? '#a8481a' : '#7d2f10'); });
        g.text(['Dry air: no rust', k > .6 ? 'Water and air: badly rusted' : k > .1 ? 'Water and air: rusting' : 'Water and air', 'Boiled water, sealed: no oxygen', 'Zinc coated: zinc goes first'][s.c], 180, 30, { big: 1, size: 28, col: g.a }); g.text(`Day ${s.d}`, 180, 228, { size: 18, w: 700 });
      }, ctl: [{ k: 'c', label: 'Conditions', opts: ['Dry', 'Wet', 'No oxygen', 'Zinc'], val: 1 }, { k: 'd', label: 'Time', min: 0, max: 30, val: 14, fmt: v => v + ' days' }] } }],
  q: { q: 'In a zinc and copper battery, which way do electrons flow through the wire?', o: ['From zinc to copper', 'From copper to zinc', 'Both ways at once', 'They don’t, only ions move'], why: 'Zinc gives up electrons more easily, so they set off from the zinc and travel through the wire to the copper.' } },
] });
