SUBJECTS.push({ id: 'maths', name: 'Maths', topics: [
{ id: 'percentages', name: 'Percentages', cards: [
  { t: 'Percentages', p: '“Per cent” just means “out of a hundred”. To find a percentage of something, turn it into a decimal and multiply: 15% is 0.15. And it works both ways round: 8% of 50 is 50% of 8.',
    f: 'part = ' + fr('%', '100') + ' × whole', eg: '<b>Example:</b> a 12.5% service charge on a £48 meal. 10% is £4.80 and 2.5% is £1.20, so £6.',
    v: { alt: 'A grid of 100 squares with the chosen percentage filled in.',
      draw(g, s) {
        range(100).forEach(i => g.rect(22 + (i % 10) * 20, 22 + Math.floor(i / 10) * 20, 17, 17, i < s.p ? g.a : g.tone, null, 0, 3));
        g.text(s.p + '%', 294, 66, { big: 1, size: 54, col: g.a }); g.text(`of £${s.w}`, 294, 106, { size: 18 }); g.text('is', 294, 132); g.text('£' + (s.p * s.w / 100).toFixed(2), 294, 164, { size: 24, w: 700 });
        g.text(`${(s.p / 100).toFixed(2)} × ${s.w} = ${(s.p * s.w / 100).toFixed(2)}`, 180, 243, { math: 1, roman: 1, size: 20 });
      }, ctl: [{ k: 'p', label: 'Percentage', min: 0, max: 100, val: 15, fmt: v => v + '%' }, { k: 'w', label: 'Of', min: 10, max: 200, step: 2, val: 48, fmt: v => '£' + v }] } },
  { t: 'Up 20%, down 20%', p: 'That doesn’t get you back to the start, because the second 20% is taken from a bigger number. Percentage changes multiply, they don’t add. So treat each one as a multiplier.',
    f: '1.2 × 0.8 = 0.96', eg: '<b>Example:</b> a share that falls 50% has to rise 100%, not 50%, to get back to where it was.',
    v: { alt: 'Three bars showing 100, then a rise, then a fall.',
      draw(g, s) {
        const A = 100, B = A * (1 + s.u / 100), C = B * (1 - s.d / 100), k = 158 / 200, V = [[A, 'start', g.ink], [B, `up ${s.u}%`, g.a], [C, `down ${s.d}%`, g.b]];
        V.forEach(([v, l, c], i) => { const x = 40 + i * 104; g.rect(x, 205 - v * k, 72, v * k, c); g.text(fx(v, v % 1 ? 1 : 0), x + 36, 205 - v * k - 15, { size: 19, w: 700 }); g.text(l, x + 36, 219, { size: 15 }); });
        g.line(26, 205 - 100 * k, 334, 205 - 100 * k, g.ink, 1.5, [5, 5]); g.line(26, 205, 334, 205, g.ink, 3);
        g.text(Math.abs(C - 100) < .05 ? 'Back where you started' : `${fx(Math.abs(C - 100))}% ${C < 100 ? 'below' : 'above'} where you started`, 180, 246, { size: 17, w: 700, col: g.a });
      }, ctl: [{ k: 'u', label: 'Up', min: 0, max: 100, step: 5, val: 20, fmt: v => v + '%' }, { k: 'd', label: 'Down', min: 0, max: 100, step: 5, val: 20, fmt: v => v + '%' }] } },
  { t: 'Adding fractions', p: 'You can only add slices that are the same size. So cut both fractions into smaller, matching slices first, then count them up. That shared slice size is the common denominator.',
    f: '½ + ⅓ = ' + fr('3', '6') + ' + ' + fr('2', '6') + ' = ' + fr('5', '6'), eg: '<b>To multiply</b>, skip all that: times the tops, times the bottoms. Half of a third is a sixth.',
    v: { alt: 'Two fraction bars recut into equal slices and added together.',
      draw(g, s) {
        const gcd = (a, b) => b ? gcd(b, a % b) : a, L = s.a * s.b / gcd(s.a, s.b), x = 24, w = 236, pa = L / s.a, pb = L / s.b, n = pa + pb, q = gcd(n, L);
        const bar = (y, cuts, fills, lab) => { let at = 0; g.rect(x, y, w, 40, g.tone); fills.forEach(([f, c]) => { g.rect(x + at * w, y, f * w, 40, c); at += f; }); for (let i = 0; i <= cuts; i++) g.line(x + i * w / cuts, y, x + i * w / cuts, y + 40, g.bg, 2); g.text(lab, x + w + 14, y + 21, { al: 'left', size: 20, w: 700 }); };
        bar(18, s.a, [[1 / s.a, g.a]], `1/${s.a}`); bar(76, s.b, [[1 / s.b, g.b]], `1/${s.b}`); g.text(`Recut into ${L} equal slices, then count`, x, 140, { al: 'left' });
        bar(156, L, [[1 / s.a, g.a], [1 / s.b, g.b]], `${n}/${L}`); g.text(`${pa}/${L} + ${pb}/${L} = ${n}/${L}${q > 1 ? ` = ${n / q === L / q ? 1 : n / q + '/' + L / q}` : ''}`, 180, 232, { math: 1, roman: 1, size: 23, col: g.a });
      }, ctl: [{ k: 'a', label: 'First', min: 2, max: 8, val: 2, fmt: v => '1/' + v }, { k: 'b', label: 'Second', min: 2, max: 8, val: 3, fmt: v => '1/' + v }] } }],
  q: { q: 'A coat costs £60 after 25% off. What was the full price?', o: ['£80', '£75', '£85', '£90'], why: '£60 is 75% of the original, and 60 ÷ 0.75 = 80. Adding 25% back on to £60 gives £75, which is the classic mistake.' } },

{ id: 'algebra', name: 'Algebra', cards: [
  { t: 'Algebra', p: 'A letter is just a number you don’t know yet. An equation is a balanced scale: do the same thing to both sides and it stays balanced, until the letter is alone.',
    f: '3<i>x</i> + 2 = 11', eg: '<b>Example:</b> three coffees and a £2 tip cost £11. Take off the tip (£9), split by three: coffee is £3.',
    v: { alt: 'A balance with three x boxes and two units on the left, eleven units on the right.',
      init(s) { s.n = 0; s.tilt = 0; s.bad = false; },
      draw(g, s, dt) {
        const L = [[3, 2], [3, 0], [1, 0]][s.n], R = [11, 9, 3][s.n], lhsU = s.bad ? 0 : L[1];
        s.tilt += ((s.bad ? .16 : 0) - s.tilt) * Math.min(1, dt * 6 || (s.bad ? 1 : 1));
        const eq = [s.bad ? '3x ≠ 11' : '3x + 2 = 11', '3x = 9', 'x = 3'][s.n];
        g.text(eq, 180, 24, { math: 1, size: 30, col: g.a });
        g.path([[180, 120], [160, 238], [200, 238]], null, 0, g.b, true); g.line(130, 240, 230, 240, g.b, 6);
        const pan = (side, boxes, units) => {
          const px = 180 + side * 105 * Math.cos(s.tilt), py = 120 + side * 105 * Math.sin(s.tilt) + 72;
          g.line(px, py - 72, px - 52, py, g.ink, 1.5); g.line(px, py - 72, px + 52, py, g.ink, 1.5); g.line(px - 60, py, px + 60, py, g.ink, 5);
          for (let i = 0; i < boxes; i++) { const x = px - boxes * 15 + i * 30 - (units ? 14 : 0); g.rect(x + 1, py - 31, 28, 28, g.a, null, 0, 3); g.text('x', x + 15, py - 18, { math: 1, size: 20, col: g.b }); }
          const per = boxes ? 1 : Math.min(units, 4);
          for (let i = 0; i < units; i++) g.circ(boxes ? px + boxes * 15 - 2 : px - (per - 1) * 9 + (i % per) * 18, py - 12 - Math.floor(i / per) * 18, 8, g.ink);
        };
        pan(-1, L[0], lhsU); pan(1, 0, R);
        g.line(180 - 105 * Math.cos(s.tilt), 120 - 105 * Math.sin(s.tilt), 180 + 105 * Math.cos(s.tilt), 120 + 105 * Math.sin(s.tilt), g.ink, 6); g.circ(180, 120, 7, g.a);
      },
      ctl: [{ btn: 'Do the next step', fn: s => { s.bad = false; s.n = (s.n + 1) % 3; } }, { btn: 'Cheat on one side', fn: s => { s.n = 0; s.bad = !s.bad; } }] } },
  { t: 'Undo it backwards', p: 'Rearranging is running a function in reverse. List what happens to <i>x</i>, then undo each step in the opposite order, like popping a stack. Adding undoes subtracting; dividing undoes multiplying.',
    f: '<i>v</i> = <i>u</i> + <i>at</i> &nbsp;→&nbsp; <i>t</i> = ' + fr('<i>v</i> − <i>u</i>', '<i>a</i>'), eg: '<b>Example:</b> 30 = 10 + 4<i>t</i>. Subtract the 10, divide by the 4: <i>t</i> = 5.',
    v: { alt: 'A number passes through times 3 and plus 2 machines, then back through minus 2 and divide by 3.',
      draw(g, s, dt, t) {
        const x = s.x, st = [x, 3 * x, 3 * x + 2], u = (t * .35) % 2, back = u > 1, k = back ? u - 1 : u;
        const row = (y, labs, vals, on, dir) => g.fade(on ? 1 : .55, () => {
          g.line(30, y, 330, y, g.ink, 2, [4, 6]);
          labs.forEach((l, i) => { const mx = 125 + i * 110; g.rect(mx - 30, y - 28, 60, 56, g.b, null, 0, 6); g.text(l, mx, y, { size: 24, col: g.a }); });
          if (on) { const p = ease(k), tx = dir > 0 ? lerp(30, 330, p) : lerp(330, 30, p), v = tx < 125 ? st[0] : tx < 235 ? st[1] : st[2];
            g.circ(tx, y, 19, g.ink); g.text(v, tx, y + 1, { size: 17, col: g.b }); } });
        g.text('Forwards', 24, 22, { al: 'left' }); row(68, ['× 3', '+ 2'], 0, !back, 1);
        g.text('Undo, right to left', 336, 140, { al: 'right' }); row(188, ['÷ 3', '− 2'], 0, back, -1);
        g.text(back ? `(${st[2]} − 2) ÷ 3 = ${x}` : `3 × ${x} + 2 = ${st[2]}`, 180, 244, { math: 1, roman: 1, size: 20, col: g.a });
      }, ctl: [{ k: 'x', label: 'Start with x', min: 1, max: 9, val: 4 }] } },
  { t: 'Quadratics', p: 'An <i>x</i>² bends the line into a U. Solving means asking where the U crosses zero, which can happen twice, once or never. The bit under the root tells you which.',
    f: '<i>x</i> = ' + fr('−<i>b</i> ± √(<i>b</i>² − 4<i>ac</i>)', '2<i>a</i>'), eg: '<b>Example:</b> a thrown ball’s height is a quadratic in time. The solutions are when it’s at ground level.',
    v: { alt: 'A parabola whose crossing points with zero move as b and c change.',
      draw(g, s) {
        const A = g.axes([20, 12, 340, 222], [-6, 6, -9, 9], { grid: [1, 3] }), f = x => x * x + s.b * x + s.c, D = s.b * s.b - 4 * s.c;
        A.plot(f, g.a, 5);
        const r = D < 0 ? [] : D === 0 ? [-s.b / 2] : [(-s.b - Math.sqrt(D)) / 2, (-s.b + Math.sqrt(D)) / 2];
        r.forEach(x => Math.abs(x) <= 6 && g.circ(A.X(x), A.Y(0), 7, g.ink, g.b, 3));
        g.text(r.length ? 'x = ' + r.map(x => fx(x)).join(' or ') : 'Never reaches zero', 180, 244, { size: 17 });
      }, ctl: [{ k: 'b', label: 'b', min: -4, max: 4, val: 1 }, { k: 'c', label: 'c', min: -6, max: 6, val: -6 }] } }],
  q: { q: 'Solve 5x − 3 = 17', o: ['x = 4', 'x = 2.8', 'x = 14', 'x = 3.4'], why: 'Add 3 to both sides to get 5x = 20, then divide both sides by 5.' } },

{ id: 'graphs', name: 'Straight lines', cards: [
  { t: 'Straight lines', p: 'Every straight line needs two facts. <i>m</i> is the gradient: how far up for each step across. <i>c</i> is the intercept: where it starts on the <i>y</i>-axis.',
    f: '<i>y</i> = <i>mx</i> + <i>c</i>', eg: '<b>Example:</b> a plumber charges £40 to turn up, then £30 an hour. Cost = 30<i>x</i> + 40.',
    v: { alt: 'A line on a grid with its gradient shown as a step triangle.',
      draw(g, s) {
        const A = g.axes([30, 14, 330, 224], [-5, 5, -7, 7], { grid: [1, 1] }), f = x => s.m * x + s.c;
        A.plot(f, g.a, 5); g.path([[A.X(0), A.Y(f(0))], [A.X(1), A.Y(f(0))], [A.X(1), A.Y(f(1))]], g.ink, 3);
        g.circ(A.X(0), A.Y(s.c), 7, g.b, g.ink, 3);
        g.text(`y = ${fx(s.m)}x ${s.c < 0 ? '−' : '+'} ${Math.abs(s.c)}`, 180, 245, { math: 1, size: 22 });
      }, ctl: [{ k: 'm', label: 'Gradient m', min: -3, max: 3, step: .5, val: 1.5 }, { k: 'c', label: 'Intercept c', min: -4, max: 4, val: -1 }] } },
  { t: 'Gradient is a rate', p: 'Steepness means “how fast is this changing?” On a distance–time graph, the gradient is speed. Steep is fast, flat is standing still, downhill is coming back.',
    f: 'gradient = ' + fr('change in <i>y</i>', 'change in <i>x</i>'), eg: '<b>Example:</b> 60 m in 20 s is a gradient of 3, so 3 m/s: a gentle jog.',
    v: { alt: 'A walker moves along a track while a dot traces their distance-time graph.',
      draw(g, s, dt, t) {
        const P = [[0, 0], [3, 30], [5, 30], [8, 90], [12, 0]], A = g.axes([30, 24, 335, 178], [0, 12, 0, 100], { xl: 'time', yl: 'distance', grid: [1, 25] });
        g.path(P.map(p => [A.X(p[0]), A.Y(p[1])]), g.ink, 3);
        const u = t * 1.6 % 12.6, x = Math.min(u, 12), i = Math.min(3, P.findIndex((p, j) => P[j + 1] && x <= P[j + 1][0])), q = P[i], r = P[i + 1], d = lerp(q[1], r[1], (x - q[0]) / (r[0] - q[0])), m = (r[1] - q[1]) / (r[0] - q[0]);
        g.line(A.X(q[0]), A.Y(q[1]), A.X(r[0]), A.Y(r[1]), g.a, 7); g.circ(A.X(x), A.Y(d), 7, g.b, g.ink, 3);
        g.text(['Walking', 'Stopped', 'Running', 'Heading back'][i], 30, 208, { al: 'left', col: g.a, size: 16 }); g.text(`gradient ${fx(m)}`, 335, 208, { al: 'right', size: 15 });
        const px = lerp(40, 325, d / 100), sw = m ? Math.sin(u * 9) * 7 : 2; g.line(30, 252, 335, 252, g.ink, 2);
        g.circ(px, 223, 5, g.a); g.line(px, 228, px, 240, g.a, 4); g.line(px, 240, px + sw, 251, g.a, 3); g.line(px, 240, px - sw, 251, g.a, 3);
      } } },
  { t: 'Where lines cross', p: 'Two equations, two unknowns: draw both lines and the answer is the one point on both. In algebra, set them equal and solve. That’s all “simultaneous equations” are.',
    f: '5 + <i>x</i> = 2 + 2<i>x</i>', eg: '<b>Example:</b> taxi A is £5 plus £1 a mile. Taxi B is £2 plus £2 a mile. At 3 miles, both cost £8.',
    v: { alt: 'Cost lines for two taxis crossing at three miles.',
      draw(g, s) {
        const A = g.axes([34, 26, 325, 205], [0, 8, 0, 18], { grid: [1, 3], xl: 'miles', yl: 'cost (£)' }), a = 5 + s.x, b = 2 + 2 * s.x;
        A.plot(x => 5 + x, g.a, 5); A.plot(x => 2 + 2 * x, g.ink, 5); g.circ(A.X(3), A.Y(8), 11, null, g.b, 4);
        g.line(A.X(s.x), 26, A.X(s.x), 205, g.b, 2, [5, 5]); g.circ(A.X(s.x), A.Y(a), 6, g.a, g.b, 2); g.circ(A.X(s.x), A.Y(b), 6, g.ink, g.b, 2);
        g.text('A', A.X(7.6), A.Y(12.6) + 17, { col: g.a, size: 17 }); g.text('B', A.X(7.1), A.Y(16.2) - 12, { size: 17 });
        g.text(a === b ? 'Same price: £8' : `A £${a.toFixed(2)}  B £${b.toFixed(2)}  take ${a < b ? 'A' : 'B'}`, 180, 245, { size: 16 });
      }, ctl: [{ k: 'x', label: 'Journey', min: 0, max: 8, step: .5, val: 3, fmt: v => v + ' miles' }] } }],
  q: { q: 'What’s the gradient of the line through (1, 2) and (3, 8)?', o: ['3', '2', '6', '⅓'], why: 'Up 6, across 2. Six divided by two is 3.' } },

{ id: 'triangles', name: 'Triangles', cards: [
  { t: 'Triangles', p: 'In any right-angled triangle, the squares on the two short sides have exactly the same total area as the square on the longest side. Know two sides and you get the third for free.',
    f: '<i>a</i>² + <i>b</i>² = <i>c</i>²', eg: '<b>Example:</b> a screen 1920 × 1080 pixels has a diagonal of √(1920² + 1080²) ≈ 2203 pixels.',
    v: { alt: 'A right-angled triangle with a square drawn on each side.',
      draw(g, s) {
        const { a, b } = s, k = Math.min(340 / (2 * a + b), 222 / (2 * b + a)), w = (2 * a + b) * k, h = (2 * b + a) * k;
        const ox = 180 - w / 2 + a * k, oy = 2 + (224 - h) / 2 + (a + b) * k, A = [ox, oy - a * k], B = [ox + b * k, oy];
        g.rect(ox - a * k, oy - a * k, a * k, a * k, g.b); g.rect(ox, oy, b * k, b * k, g.ink);
        g.path([A, B, [B[0] + a * k, B[1] - b * k], [A[0] + a * k, A[1] - b * k]], null, 0, g.a, true);
        g.path([[ox, oy], A, B], g.ink, 2, g.bg, true);
        const T = (n, x, y, col) => g.text(n, x, y, { size: 18, col });
        T(a * a, ox - a * k / 2, oy - a * k / 2, g.ink); T(b * b, ox + b * k / 2, oy + b * k / 2, g.b); T(a * a + b * b, (A[0] + B[0] + a * k) / 2, (A[1] + B[1] - b * k) / 2, g.b);
        g.text(`${a * a} + ${b * b} = ${a * a + b * b}, so c = ${fx(Math.hypot(a, b), 2).replace('.00', '')}`, 180, 246, { size: 16 });
      }, ctl: [{ k: 'a', label: 'a', min: 2, max: 8, val: 3 }, { k: 'b', label: 'b', min: 2, max: 8, val: 4 }] } },
  { t: 'Sin, cos and tan', p: 'They’re just ratios. For a given angle, the sides of a right-angled triangle always keep the same proportions, however big it is. SOH CAH TOA tells you which ratio is which.',
    f: 'sin = ' + fr('opp', 'hyp') + ' cos = ' + fr('adj', 'hyp') + ' tan = ' + fr('opp', 'adj'), eg: '<b>Example:</b> a 5 m ladder at 70° reaches 5 × sin 70° ≈ 4.7 m up the wall.',
    v: { alt: 'A right-angled triangle that changes as its angle changes, with sin, cos and tan values.',
      draw(g, s) {
        const a = s.d * Math.PI / 180, L = 195, x = 40, y = 212, X = x + L * Math.cos(a), Y = y - L * Math.sin(a);
        g.path([[x, y], [X, y], [X, Y]], null, 0, g.tone, true);
        g.line(x, y, X, Y, g.ink, 5); g.line(x, y, X, y, g.b, 6); g.line(X, y, X, Y, g.a, 6);
        g.c.beginPath(); g.c.arc(x, y, 34, -a, 0); g.ink_(null, g.ink, 2); g.text(s.d + '°', x + 54, y - Math.max(12, 26 * Math.sin(a)), { size: 15 });
        g.text('adjacent', (x + X) / 2, y + 17); g.text('opposite', X + 8, (y + Y) / 2, { al: 'left', col: g.a });
        g.at((x + X) / 2 - 13 * Math.sin(a), (y + Y) / 2 - 13 * Math.cos(a), -a, () => g.text('hypotenuse', 0, 0));
        [['sin', Math.sin(a), g.a], ['cos', Math.cos(a), g.ink], ['tan', Math.tan(a), g.ink]].forEach(([n, v, c], i) => g.text(`${n} ${v.toFixed(2)}`, 348, 22 + i * 24, { al: 'right', size: 17, col: c }));
      }, ctl: [{ k: 'd', label: 'Angle', min: 10, max: 80, val: 35, fmt: v => v + '°' }] } },
  { t: 'Circles make waves', p: 'Send a point round a circle and plot its height over time: you get a sine wave. That’s why sine turns up wherever things rotate or vibrate, from sound to mains electricity.',
    f: '<i>y</i> = sin <i>θ</i>', eg: '<b>Example:</b> UK mains voltage is a sine wave going round 50 times a second: 50 Hz.',
    v: { alt: 'A point goes round a circle and its height traces a sine wave.',
      draw(g, s, dt) {
        s.th = (s.th || 0) + dt * s.sp; const cx = 82, cy = 130, r = 62, px = cx + r * Math.cos(s.th), py = cy - r * Math.sin(s.th);
        g.circ(cx, cy, r, g.tone, g.ink, 3); g.line(165, cy, 350, cy, g.ink, 1.5); g.line(cx, cy, px, py, g.ink, 3); g.line(px, cy, px, py, g.b, 4);
        g.path(range(93).map(i => [165 + i * 2, cy - r * Math.sin(s.th - i * .09)]), g.a, 5);
        g.line(px, py, 165, py, g.ink, 1.5, [4, 5]); g.circ(px, py, 8, g.a, g.b, 3); g.circ(165, py, 6, g.ink);
        g.text('height = sin θ', 258, 226, { math: 1, size: 19 }); g.text(Math.sin(s.th).toFixed(2).replace('-', '−'), cx, 226, { size: 17 });
      }, ctl: [{ k: 'sp', label: 'Speed', min: .5, max: 5, step: .5, val: 1.5 }] } }],
  q: { q: 'A right-angled triangle has short sides of 6 and 8. How long is the longest side?', o: ['10', '14', '100', '12'], why: '36 + 64 = 100, and the square root of 100 is 10.' } },

{ id: 'exponentials', name: 'Growth & logs', cards: [
  { t: 'Growth & logs', p: 'Linear growth adds the same amount each time. Exponential growth multiplies by the same amount each time. It looks dull at first, then leaves everything else behind.',
    f: 'total = start × (1 + <i>r</i>)<sup><i>t</i></sup>', eg: '<b>Example:</b> £1,000 at 7% interest doubles in about 10 years. Quick rule: 70 ÷ the percentage = years to double.',
    v: { alt: 'Compound growth curving away above simple growth over 40 years.',
      draw(g, s) {
        const r = s.r / 100, e = x => 1000 * (1 + r) ** x, l = x => 1000 * (1 + r * x), top = Math.max(e(40), 3000);
        const A = g.axes([30, 28, 335, 200], [0, 40, 0, top], { grid: [10, top / 4], xl: 'years', yl: '£1,000 invested' });
        A.plot(l, g.ink, 4); A.plot(e, g.a, 6);
        const f = v => '£' + Math.round(v).toLocaleString('en-GB');
        g.circ(A.X(40), A.Y(e(40)), 7, g.a, g.b, 3);
        g.text(`Compound ${f(e(40))}`, 44, 48, { al: 'left', size: 17, col: g.a }); g.text(`Simple ${f(l(40))}`, 44, 72, { al: 'left', size: 17 });
        g.text(`Doubles in ${fx(Math.log(2) / Math.log(1 + r))} years`, 180, 245, { size: 16 });
      }, ctl: [{ k: 'r', label: 'Interest rate', min: 1, max: 12, val: 7, fmt: v => v + '%' }] } },
  { t: 'Logarithms', p: 'A log runs the exponential backwards. It asks: “10 to the power of what gives me this?” So logs turn multiplying into adding, and squash enormous ranges into something readable.',
    f: '10³ = 1000 &nbsp;⇔&nbsp; log<sub>10</sub> 1000 = 3', eg: '<b>Example:</b> binary search is log<sub>2</sub>: a million sorted items take about 20 steps, as 2<sup>20</sup> ≈ 1,000,000.',
    v: { alt: 'The same number shown on an ordinary scale and on a log scale.',
      draw(g, s) {
        const v = 10 ** s.n, L = 24, R = 336, P = (p, y) => { g.path([[p, y - 8], [p - 9, y - 25], [p + 9, y - 25]], null, 0, g.a, true); };
        g.text(Math.round(v).toLocaleString('en-GB'), 180, 28, { big: 1, size: 50, col: g.a });
        g.text('Ordinary scale', L, 66, { al: 'left' }); g.line(L, 105, R, 105, g.ink, 4);
        range(6).forEach(i => g.line(L + i * 62.4, 105, L + i * 62.4, 113, g.ink, 2)); g.text('0', L, 125); g.text('500k', 180, 125); g.text('1 million', R, 125, { al: 'right' }); P(L + (R - L) * v / 1e6, 105);
        g.text('Log scale', L, 160, { al: 'left' }); g.line(L, 200, R, 200, g.ink, 4);
        ['1', '10', '100', '1k', '10k', '100k', '1m'].forEach((t, i) => { const x = L + i * 52; g.line(x, 200, x, 208, g.ink, 2); g.text(t, x, 220, { size: 13 }); }); P(L + s.n * 52, 200);
        g.text(`log = ${s.n.toFixed(1)}`, 180, 246, { math: 1, size: 20 });
      }, ctl: [{ k: 'n', label: 'Power of 10', min: 0, max: 6, step: .1, val: 3 }] } },
  { t: 'Half-life', p: 'Exponentials shrink things too. If something halves in a fixed time, it halves again in the next, and the next. It never quite reaches zero, just gets too small to matter.',
    f: 'left = start × (½)<sup><i>t</i>/<i>T</i></sup>', eg: '<b>Example:</b> caffeine’s half-life is about 5 hours. A 4 pm coffee is still half there at 9 pm, and a quarter at 2 am.',
    v: { alt: 'A cup of coffee draining as its caffeine halves every five hours.',
      draw(g, s) {
        const f = x => 100 * .5 ** (x / 5), A = g.axes([30, 28, 222, 210], [0, 24, 0, 100], { grid: [5, 25], xl: 'hours', yl: 'caffeine %' });
        A.plot(f, g.a, 5); [5, 10, 15, 20].forEach(x => { g.line(A.X(x), A.Y(0), A.X(x), A.Y(f(x)), g.ink, 1.5, [3, 4]); });
        g.circ(A.X(s.t), A.Y(f(s.t)), 8, g.ink, g.b, 3);
        const x = 246, y = 84, h = 110; g.rect(x + 66, y + 24, 28, 50, null, g.ink, 6, 14); g.rect(x, y, 76, h, g.bg, g.ink, 4, 8);
        const k = f(s.t) / 100 * (h - 12); g.rect(x + 6, y + h - 6 - k, 64, k, g.b, null, 0, Math.min(4, k / 2));
        g.text(Math.round(f(s.t)) + '%', x + 38, 58, { big: 1, size: 42, col: g.a }); g.text(`${Math.floor((16 + s.t) % 24)}:${s.t % 1 ? '30' : '00'}`, x + 38, 214, { size: 17 });
      }, ctl: [{ k: 't', label: 'Since a 4 pm coffee', min: 0, max: 24, step: .5, val: 5, fmt: v => v + ' h' }] } }],
  q: { q: 'What is log₂ 32?', o: ['5', '16', '6', '64'], why: '2 × 2 × 2 × 2 × 2 = 32, so the power is 5.' } },

{ id: 'calculus', name: 'Calculus', cards: [
  { t: 'Calculus', p: 'A curve’s steepness keeps changing. Differentiation gives you a formula for the steepness at any point. In other words: how fast is this changing, right now?',
    f: fr('<i>dy</i>', '<i>dx</i>') + ' of <i>x</i><sup><i>n</i></sup> is <i>nx</i><sup><i>n</i>−1</sup>', eg: '<b>Example:</b> differentiate position and you get speed. Differentiate speed and you get acceleration.',
    v: { alt: 'The curve y equals x squared with a tangent line sliding along it.',
      draw(g, s) {
        const A = g.axes([24, 10, 336, 218], [-3.2, 3.2, -2, 9], { grid: [1, 1] }), m = 2 * s.x, y = s.x * s.x;
        A.plot(x => x * x, g.ink, 5); A.plot(x => y + m * (x - s.x), g.a, 4, s.x - 1.5, s.x + 1.5); g.circ(A.X(s.x), A.Y(y), 8, g.a, g.b, 3);
        g.text('y = x²', A.X(.2), 24, { math: 1, size: 20, al: 'left' }); g.text(`At x = ${fx(s.x)}, slope = 2x = ${fx(m)}`, 180, 243, { size: 17 });
      }, ctl: [{ k: 'x', label: 'Move along the curve', min: -2.8, max: 2.8, step: .1, val: 1 }] } },
  { t: 'Zoom until it’s straight', p: 'How do you measure slope at a single point? Take two points, find the slope between them, then slide them together. The value it settles on is the derivative.',
    f: fr('<i>f</i>(<i>x</i> + <i>h</i>) − <i>f</i>(<i>x</i>)', '<i>h</i>') + ' as <i>h</i> → 0', eg: '<b>Example:</b> a speedometer does this. It measures distance over a tiny slice of time.',
    v: { alt: 'A line through two points on a curve approaching the tangent as the gap shrinks.',
      draw(g, s) {
        const A = g.axes([30, 12, 330, 215], [-.4, 3.2, -1, 9], { grid: [1, 1] }), x = 1, z = 1 + s.h, m = 2 + s.h;
        A.plot(q => q * q, g.ink, 5); A.plot(q => 1 + m * (q - 1), g.a, 4, .2, 3.2);
        g.path([[A.X(x), A.Y(1)], [A.X(z), A.Y(1)], [A.X(z), A.Y(z * z)]], g.b, 3); g.circ(A.X(x), A.Y(1), 7, g.a, g.b, 3); g.circ(A.X(z), A.Y(z * z), 7, g.a, g.b, 3);
        g.text(`slope = ${m.toFixed(2)}`, 74, 34, { al: 'left', size: 20, col: g.a }); g.text(s.h < .05 ? 'Practically 2, the true slope at x = 1' : 'Shrink h and watch it head for 2', 180, 243, { size: 15 });
      }, ctl: [{ k: 'h', label: 'Gap h', min: .01, max: 1.8, step: .01, val: 1.6, fmt: v => v.toFixed(2) }] } },
  { t: 'Integration', p: 'The reverse: adding up. Slice the area under a curve into thin strips and sum them. Make the strips infinitely thin and the answer is exact. It undoes differentiation.',
    f: '∫<sub>0</sub><sup>3</sup> <i>x</i>² <i>dx</i> = ' + fr('3³', '3') + ' = 9', eg: '<b>Example:</b> the area under a speed–time graph is the distance you travelled.',
    v: { alt: 'Rectangles filling the area under x squared, getting more accurate as they get thinner.',
      draw(g, s) {
        const A = g.axes([34, 10, 326, 214], [0, 3.2, 0, 10], { grid: [1, 2] }), w = 3 / s.n; let sum = 0;
        range(s.n).forEach(i => { const h = (i * w) ** 2; sum += h * w; g.rect(A.X(i * w), A.Y(h), A.X(w) - A.X(0), A.Y(0) - A.Y(h), g.a, s.n < 40 ? g.bg : null, 1.5); });
        A.plot(x => x * x, g.ink, 5, 0, 3); g.text(`${s.n} strips add up to ${sum.toFixed(2)}`, 180, 241, { size: 17 }); g.text('Exact: 9', 50, 30, { al: 'left', size: 17 });
      }, ctl: [{ k: 'n', label: 'Strips', min: 3, max: 100, val: 6 }] } }],
  q: { q: 'What is the derivative of x³?', o: ['3x²', 'x²', 'x⁴ ÷ 4', '3x³'], why: 'Bring the power down to the front, then drop the power by one.' } },

{ id: 'probability', name: 'Probability', cards: [
  { t: 'Probability', p: 'A number from 0 (never) to 1 (certain). If every outcome is equally likely, count the ones you want and divide by the total. Short runs are messy; long runs settle down.',
    f: '<i>P</i> = ' + fr('outcomes you want', 'all outcomes'), eg: '<b>Example:</b> rolling a six is 1 in 6. Five misses in a row don’t make the next roll any luckier.',
    v: { alt: 'Bars counting dice rolls, evening out as more dice are rolled.',
      init(s) { s.c = [0, 0, 0, 0, 0, 0]; s.q = 12; s.l = 6; s.acc = 0; },
      draw(g, s, dt) {
        s.acc += dt; if (s.q > 0 && (s.acc > .05)) { s.acc = 0; const k = Math.max(1, Math.floor(s.q / 12)); for (let i = 0; i < k; i++) { s.l = 1 + Math.floor(Math.random() * 6); s.c[s.l - 1]++; } s.q -= k; }
        const N = s.c.reduce((a, b) => a + b), D = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
        const die = (n, x, y, z, hot) => { g.rect(x, y, z, z, hot ? g.a : g.ink, null, 0, z * .18); D[n].forEach(p => g.circ(x + z * (.25 + .25 * (p % 3)), y + z * (.25 + .25 * Math.floor(p / 3)), z * .09, g.b)); };
        const mx = Math.max(.34, ...s.c.map(c => c / (N || 1)));
        s.c.forEach((c, i) => { const h = 150 * (N ? c / N : 0) / mx; g.rect(28 + i * 52, 190 - h, 40, h, i === s.l - 1 ? g.a : g.ink); die(i + 1, 33 + i * 52, 198, 30, i === s.l - 1); });
        const y = 190 - 150 / 6 / mx; g.line(20, y, 342, y, g.b, 3, [7, 6]); g.text('expected', 342, 26, { al: 'right', size: 14 }); g.line(246, 26, 274, 26, g.b, 3, [7, 6]);
        g.text(`${N.toLocaleString('en-GB')} rolls`, 24, 26, { al: 'left', size: 17 });
      }, ctl: [{ btn: 'Roll 1', fn: s => s.q += 1 }, { btn: 'Roll 20', fn: s => s.q += 20 }, { btn: 'Roll 2,000', fn: s => s.q += 2000 }] } },
  { t: 'And means multiply', p: 'For independent events, “this <i>and</i> that” means multiply. “This <i>or</i> that”, when both can’t happen at once, means add. Two dice have 6 × 6 = 36 equally likely pairs.',
    f: '<i>P</i>(six and six) = ⅙ × ⅙ = ' + fr('1', '36'), eg: '<b>Example:</b> two servers each fail 1% of the time. If failures are independent, both fail 0.01% of the time.',
    v: { alt: 'A six by six grid of two-dice results with the chosen total highlighted along a diagonal.',
      draw(g, s) {
        const z = 32, x0 = 42, y0 = 34; let n = 0;
        range(6).forEach(i => { g.text(i + 1, x0 + i * z + 15, 20, { size: 15 }); g.text(i + 1, 26, y0 + i * z + 15, { size: 15 });
          range(6).forEach(j => { const v = i + j + 2, on = v === s.s; n += on; g.rect(x0 + i * z, y0 + j * z, z - 3, z - 3, on ? g.a : g.tone, null, 0, 3); g.text(v, x0 + i * z + 14.5, y0 + j * z + 15, { size: 14, col: on ? g.b : g.ink }); }); });
        g.text(`${n}/36`, 295, 92, { big: 1, size: 54, col: g.a }); g.text(`${(n / .36).toFixed(1)}%`, 295, 132, { size: 20 }); g.text('add up the squares', 180, 245, { size: 14 });
      }, ctl: [{ k: 's', label: 'Two dice total', min: 2, max: 12, val: 7 }] } },
  { t: 'The bell curve', p: 'Add up lots of small random nudges and the results pile up in the middle. That’s the normal distribution. The standard deviation (SD) tells you how spread out it is.',
    f: '68% within 1 SD, 95% within 2', eg: '<b>Example:</b> heights work like this. If the mean is 175 cm and the SD is 7, about 95% of people are between 161 and 189.',
    v: { alt: 'Balls falling through pegs and piling into a bell shape.',
      init(s) { s.b = []; s.h = Array(11).fill(0); s.a = 0; },
      draw(g, s, dt) {
        const R = 10, dx = 26, dy = 11.5, X = (r, k) => 180 + (k - r / 2) * dx;
        s.a += dt; if (s.a > .07 && s.h.reduce((a, b) => a + b, 0) + s.b.length < 260) { s.a = 0; s.b.push({ r: 0, k: 0, f: 0, d: Math.random() < .5 ? 0 : 1 }); }
        range(R).forEach(r => range(r + 1).forEach(k => g.circ(X(r, k), 22 + r * dy, 2.2, g.ink)));
        s.b = s.b.filter(b => { b.f += dt * 9; while (b.f >= 1) { b.f--; b.r++; b.k += b.d; b.d = Math.random() < .5 ? 0 : 1; if (b.r >= R) { s.h[b.k]++; return false; } }
          g.circ(lerp(X(b.r, b.k), X(b.r + 1, b.k + b.d), b.f), 15 + (b.r + b.f) * dy, 4.5, g.a); return true; });
        const C = [1, 10, 45, 120, 210, 252, 210, 120, 45, 10, 1], N = s.h.reduce((a, b) => a + b, 0);
        s.h.forEach((h, i) => g.rect(X(R, i) - 11, 252 - h * 1.5, 22, h * 1.5, g.a));
        if (N > 30) { const q = []; for (let i = 0; i <= 10; i += .25) { const a = C[Math.floor(i)], b = C[Math.min(10, Math.ceil(i))]; q.push([X(R, i), 252 - lerp(a, b, ease(i % 1)) / 1024 * N * 1.5]); } g.path(q, g.ink, 3); }
        g.line(30, 253, 330, 253, g.ink, 2); g.text(`${N} balls`, 20, 20, { al: 'left', size: 15 });
      }, ctl: [{ btn: 'Start again', fn: s => { s.b = []; s.h.fill(0); } }] } }],
  q: { q: 'You flip two fair coins. What’s the chance both land heads?', o: ['1 in 4', '1 in 2', '1 in 3', '1 in 8'], why: 'Half times half is a quarter. The four equally likely results are HH, HT, TH and TT.' } },

{ id: 'statistics', name: 'Statistics', cards: [
  { t: 'Statistics', p: 'Three ways to say “typical”. The mean adds everything and shares it out equally. The median is the middle one in order. The mode is the most common. One extreme value drags the mean, not the median.',
    f: 'mean = ' + fr('total', 'how many'), eg: '<b>Example:</b> news reports use median pay, because a few huge salaries would make the mean look rosy.',
    v: { alt: 'Salaries on a number line. Raising the boss’s pay drags the mean but not the median.',
      draw(g, s) {
        const P = [22, 25, 25, 28, 30, 34, 38, 41, s.b], mean = P.reduce((a, b) => a + b) / 9, med = [...P].sort((a, b) => a - b)[4], X = v => 24 + v / 300 * 312, n = {};
        g.line(20, 140, 340, 140, g.ink, 3); [0, 100, 200, 300].forEach(v => { g.line(X(v), 140, X(v), 147, g.ink, 2); g.text(v ? `£${v}k` : '£0', X(v), 158, { size: 13 }); });
        P.forEach((v, i) => { const k = Math.round(v / 9); n[k] = (n[k] || 0) + 1; g.circ(X(v), 142 - n[k] * 15, 6.5, i === 8 ? g.b : g.ink); }); g.text('boss', X(s.b), 142 - n[Math.round(s.b / 9)] * 15 - 16, { size: 14 });
        const flag = (v, y, l, c) => { g.line(X(v), 138, X(v), y + 10, c, 3); g.text(`${l} £${Math.round(v)}k`, X(v) + 6, y, { al: 'left', size: 18, w: 700, col: c }); }; flag(mean, 52, 'Mean', g.a); flag(med, 26, 'Median', g.ink);
        g.text(mean - med > 12 ? `${P.filter(v => v < mean).length} of the 9 earn less than the “average”` : 'Mean and median roughly agree', 180, 204, { size: 16 });
        g.text('Mode: £25k (two people)', 180, 232, { size: 15 });
      }, ctl: [{ k: 'b', label: 'The boss’s pay', min: 45, max: 300, step: 5, val: 200, fmt: v => `£${v}k` }] } },
  { t: 'Correlation', p: 'When two things rise and fall together, they’re correlated. <i>r</i> runs from −1 to 1: near 0 means no pattern. But correlation never proves that one causes the other.',
    f: '−1 ≤ <i>r</i> ≤ 1', eg: '<b>Example:</b> ice cream sales and drownings rise together. Ice cream isn’t dangerous: hot weather causes both.',
    v: { alt: 'A scatter plot whose points tighten around a line as the correlation gets stronger.',
      init(s) { const N = 70, z = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(TAU * Math.random()), st = a => { const m = a.reduce((p, q) => p + q) / N, d = Math.sqrt(a.reduce((p, q) => p + (q - m) ** 2, 0) / N); return a.map(v => (v - m) / d); };
        s.x = st(range(N).map(z)); const e = range(N).map(z), c = s.x.reduce((p, v, i) => p + v * e[i], 0) / N; s.e = st(e.map((v, i) => v - c * s.x[i])); },
      draw(g, s) {
        const r = s.r, A = g.axes([30, 16, 332, 206], [-3, 3, -3, 3], { grid: [1, 1] }); g.clip(30, 16, 302, 190, () => { s.x.forEach((x, i) => g.circ(A.X(x), A.Y(r * x + Math.sqrt(1 - r * r) * s.e[i]), 5, g.ink)); });
        if (Math.abs(r) > .15) A.plot(x => r * x, g.a, 4); const a = Math.abs(r); g.text(`r = ${fx(r)}: ${a < .15 ? 'no pattern' : (a < .5 ? 'weak' : a < .8 ? 'moderate' : a < 1 ? 'strong' : 'perfect') + (r > 0 ? ', rising together' : ', one rises as one falls')}`, 180, 236, { size: 17, w: 700, col: g.a });
      }, ctl: [{ k: 'r', label: 'Correlation', min: -1, max: 1, step: .1, val: .8 }] } },
  { t: 'How good is a poll?', p: 'Ask a random sample and you’ll be close to the truth, but not exact. Bigger samples miss by less. The catch: to halve the error, you need four times as many people.',
    f: 'margin of error ≈ ' + fr('1', '√<i>n</i>'), eg: '<b>Example:</b> most polls ask about 1,000 people, so ±3%. A 51–49 lead is basically a coin toss.',
    v: { alt: 'Twenty polls with error bars, compared with the true value of 52 per cent.',
      init(s) { s.run = () => { s.t = 0; s.q = range(20).map(() => { let k = 0; for (let i = 0; i < s.n; i++) k += Math.random() < .52; return k / s.n * 100; }); }; s.run(); },
      draw(g, s, dt) {
        s.t += dt || 9; const X = v => 180 + (v - 52) * 7.4, m = 196 * Math.sqrt(.25 / s.n); let miss = 0; g.c.beginPath(); g.line(X(52), 26, X(52), 212, g.b, 4); g.text('truth: 52%', X(52), 14, { size: 14 });
        g.clip(4, 20, 352, 196, () => s.q.forEach((v, i) => { if (s.t < i * .04) return; const bad = Math.abs(v - 52) > m, y = 33 + i * 9.2; miss += bad; g.line(X(v - m), y, X(v + m), y, bad ? g.a : g.ink, 2.5); g.circ(X(v), y, 3.5, bad ? g.a : g.ink); }));
        [40, 50, 60].forEach(v => g.text(v + '%', X(v), 222, { size: 13 })); g.text(`±${fx(m)}%. ${miss} of 20 polls missed the truth`, 180, 247, { size: 16, w: 700, col: g.a });
      }, ctl: [{ k: 'n', label: 'People asked', min: 50, max: 2000, step: 50, val: 200, on: s => s.run() }, { btn: 'Run 20 polls', fn: s => s.run() }] } }],
  q: { q: 'Nine people earn £30,000 and one earns £1 million. What best describes typical pay?', o: ['The median', 'The mean', 'The highest', 'The range'], why: 'The median is £30,000. The mean is £127,000, which describes nobody.' } },
] });
