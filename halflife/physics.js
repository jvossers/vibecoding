SUBJECTS.push({ id: 'physics', name: 'Physics', topics: [
{ id: 'forces', name: 'Forces', cards: [
  { t: 'Forces', p: 'A force is a push or a pull. An unbalanced force makes things accelerate. Push harder and it speeds up faster; make it heavier and it speeds up slower.',
    f: '<i>F</i> = <i>ma</i>', eg: '<b>Example:</b> a 1,000 kg car pushed with 3,000 N accelerates at 3 m/s²: 3 m/s faster every second.',
    v: { alt: 'A crate pushed along a frictionless floor, speeding up according to force and mass.',
      init(s) { s.x = 30; s.v = 0; },
      draw(g, s, dt) {
        const a = s.F / s.m, z = 30 + s.m * 4.2; s.v += a * dt * 14; s.x += s.v * dt; if (s.x > 380) { s.x = -z - 30; s.v = 0; }
        g.line(0, 190, 360, 190, g.ink, 4); range(13).forEach(i => g.line(i * 30, 192, i * 30 - 10, 203, g.ink, 2));
        g.rect(s.x, 188 - z, z, z, g.b, null, 0, 4); g.text(s.m + ' kg', s.x + z / 2, 188 - z / 2, { size: 15, col: g.bg });
        g.arrow(s.x - 8 - s.F * 1.3, 188 - z / 2, s.x - 5, 188 - z / 2, g.a, 7);
        g.text(`a = ${s.F} ÷ ${s.m} = ${fx(a)} m/s²`, 180, 30, { size: 20, col: g.a }); g.text('No friction here, so it keeps speeding up', 180, 232, { size: 14 });
      }, ctl: [{ k: 'F', label: 'Push', min: 0, max: 50, step: 5, val: 20, fmt: v => v + ' N' }, { k: 'm', label: 'Mass', min: 2, max: 20, val: 8, fmt: v => v + ' kg' }] } },
  { t: 'Balanced forces', p: 'When forces cancel out, nothing changes: still things stay still, and moving things keep the same speed and direction. Steady motion needs no overall force.',
    f: 'resultant = 0 &nbsp;→&nbsp; no acceleration', eg: '<b>Example:</b> a skydiver’s air resistance grows with speed until it equals their weight. They stop speeding up at about 55 m/s.',
    v: { alt: 'A skydiver with a fixed weight arrow and an air resistance arrow that grows until they match.',
      init(s) { s.v = 0; s.y = 0; s.c = range(7).map(i => [rnd(0, 360), i * 42, rnd(16, 34)]); },
      draw(g, s, dt) {
        const k = (s.v / 55) ** 2; s.v += 9.8 * (1 - k) * dt * 1.6;
        s.c.forEach(c => { c[1] -= s.v * dt * 5; if (c[1] < -20) { c[1] = 280; c[0] = rnd(0, 360); } g.ell(c[0], c[1], c[2], c[2] * .3, g.tone); g.ell(c[0] + 8, c[1] - 6, c[2] * .6, c[2] * .3, g.tone); });
        const x = 180, y = 130; g.line(x - 26, y - 14, x - 8, y, g.ink, 8); g.line(x + 26, y - 14, x + 8, y, g.ink, 8); g.line(x - 7, y + 4, x - 18, y - 12, g.ink, 8); g.line(x + 7, y + 4, x + 18, y - 12, g.ink, 8); g.ell(x, y, 13, 10, g.b); g.circ(x, y + 6, 8, g.ink);
        g.arrow(x, y + 18, x, y + 98, g.a, 8); g.text('weight', x + 20, y + 62, { al: 'left', size: 16, col: g.a });
        g.arrow(x, y - 20, x, y - 20 - 80 * k, g.b, 8); if (k > .05) g.text('air resistance', x + 20, y - 62, { al: 'left', size: 16, col: g.b });
        g.text(Math.round(s.v) + ' m/s', 16, 30, { al: 'left', big: 1, size: 38 }); g.text(k > .97 ? 'Balanced: steady speed' : 'Unbalanced: speeding up', 16, 60, { al: 'left', size: 14 });
      }, ctl: [{ btn: 'Jump again', fn: s => { s.v = 0; } }] } },
  { t: 'Equal and opposite', p: 'You can’t push without being pushed back just as hard. Same force on both, so the lighter one flies off faster. Total momentum (mass × velocity) never changes.',
    f: '<i>m</i>₁<i>v</i>₁ = <i>m</i>₂<i>v</i>₂', eg: '<b>Example:</b> a rocket throws gas down, and the gas throws the rocket up. No air needed.',
    v: { alt: 'Two skaters push off each other and glide apart, the lighter one faster.',
      init(s) { s.d = 0; },
      draw(g, s, dt) {
        s.d += dt; if (s.d > 4.5) s.d = 0; const go = Math.max(0, s.d - 1), p = 120, v1 = p / s.m1, v2 = p / s.m2, k = 26;
        g.rect(0, 200, 360, 5, g.b);
        const man = (x, m, dir, c) => { const h = 50 + m * .6, w = 8 + m * .16; g.line(x, 198, x, 198 - h * .5, c, w * .8); g.line(x, 198 - h * .5, x, 198 - h, c, w); g.circ(x, 198 - h - 15, 11, c); g.line(x, 198 - h + 4, x + dir * (22 - Math.min(go * 30, 10)), 198 - h + 8, c, 6); g.line(x - 13, 199, x + 13, 199, g.ink, 3); };
        const x1 = 156 - go * v1 * k, x2 = 204 + go * v2 * k; man(x1, s.m1, 1, g.a); man(x2, s.m2, -1, g.ink);
        g.text(`${s.m1} kg × ${v1.toFixed(1)} m/s`, 14, 24, { al: 'left', size: 16, col: g.a }); g.text(`${s.m2} kg × ${v2.toFixed(1)} m/s`, 346, 24, { al: 'right', size: 16 }); g.text('= 120', 14, 46, { al: 'left', size: 16, col: g.a }); g.text('= 120', 346, 46, { al: 'right', size: 16 });
        g.text(go ? 'Same momentum, opposite ways' : 'Push!', 180, 234, { size: 15 });
      }, ctl: [{ k: 'm1', label: 'Left skater', min: 30, max: 120, step: 5, val: 40, fmt: v => v + ' kg', on: s => { s.d = .6; } }, { k: 'm2', label: 'Right skater', min: 30, max: 120, step: 5, val: 80, fmt: v => v + ' kg', on: s => { s.d = .6; } }] } }],
  q: { q: 'A car cruises in a straight line at a steady 70 mph. What’s the overall force on it?', o: ['Zero', 'Forwards, from the engine', 'Downwards, from gravity', 'It depends on the car’s mass'], why: 'Steady speed in a straight line means no acceleration, so every force is cancelled by another. The engine is only matching drag and friction.' } },

{ id: 'energy', name: 'Energy', cards: [
  { t: 'Energy', p: 'Energy is never made or destroyed, only moved around or changed in form. Lift something and you store energy. Let go and that store turns into movement.',
    f: '<i>mgh</i> &nbsp;⇄&nbsp; ½<i>mv</i>²', eg: '<b>Example:</b> drop something from 5 m and it lands at about 10 m/s, whatever its mass (ignoring air).',
    v: { alt: 'A swinging pendulum with bars showing height energy turning into movement energy.',
      init(s) { s.th = s.a0 * Math.PI / 180; s.w = 0; },
      draw(g, s, dt) {
        for (let i = 0; i < 4; i++) { s.w -= 9.8 * Math.sin(s.th) * dt / 4 * 1.1; s.th += s.w * dt / 4; }
        const m = s.a0 * Math.PI / 180, pe = clamp((1 - Math.cos(s.th)) / (1 - Math.cos(m)), 0, 1), L = 160, x = 140 + L * Math.sin(s.th), y = 22 + L * Math.cos(s.th);
        g.c.beginPath(); g.c.arc(140, 22, L, Math.PI / 2 - m, Math.PI / 2 + m); g.ink_(null, g.tone, 4);
        g.line(100, 20, 180, 20, g.ink, 6); g.line(140, 22, x, y, g.ink, 3); g.circ(x, y, 20, g.a);
        const B = (bx, f, c, l) => { g.rect(bx, 30, 30, 170, g.tone); g.rect(bx, 200 - 170 * f, 30, 170 * f, c); g.text(l, bx + 15, 216, { size: 13 }); };
        B(268, pe, g.b, 'height'); B(318, 1 - pe, g.a, 'speed'); g.text('The two bars always add up to the same total', 180, 246, { size: 14 });
      }, ctl: [{ k: 'a0', label: 'Release angle', min: 15, max: 70, val: 50, fmt: v => v + '°', on: s => { s.th = s.a0 * Math.PI / 180; s.w = 0; } }] } },
  { t: 'Power', p: 'Power is how fast energy gets used. One watt is one joule per second. Your electricity bill counts energy, not power: 1 kWh is a 1,000 W device left on for an hour.',
    f: '<i>P</i> = ' + fr('energy', 'time'), eg: '<b>Example:</b> a 3 kW kettle for 4 minutes uses 0.2 kWh, as much as a 10 W LED bulb over 20 hours.',
    v: { alt: 'How long different devices run on one kilowatt-hour.',
      draw(g, s, dt, t) {
        const D = [['LED bulb', 10], ['Laptop', 50], ['Fridge', 40], ['Kettle', 3000]][s.d], h = 1000 / D[1];
        g.text('On 1 kWh, it runs for', 180, 24, { size: 16 }); g.text(h >= 1 ? `${h} hours` : `${Math.round(h * 60)} minutes`, 180, 68, { big: 1, size: 62, col: g.a });
        g.rect(30, 112, 300, 44, null, g.ink, 4, 6); g.rect(332, 124, 9, 20, g.ink, null, 0, 2);
        const u = 1 - (t * (.03 + Math.log10(D[1]) * .09)) % 1; g.rect(36, 118, 288 * u, 32, g.a, null, 0, 3);
        const n = Math.round(Math.log10(D[1]) * 5); range(n).forEach(i => { const q = (t * 1.3 + i / n) % 1; g.fade(1 - q, () => g.circ(180 + (i - n / 2) * 14, 166 + q * 52, 4, g.b)); });
        g.text(`${D[0]}: ${D[1].toLocaleString('en-GB')} joules every second`, 180, 240, { size: 16 });
      }, ctl: [{ k: 'd', label: 'Device', opts: ['LED', 'Laptop', 'Fridge', 'Kettle'], val: 0 }] } },
  { t: 'Heat and temperature', p: 'Temperature measures how fast particles are jiggling on average. Heat is energy flowing from hot to cold. Hotter gas hits its container harder, so the pressure rises.',
    f: 'Δ<i>E</i> = <i>mc</i>Δ<i>T</i>', eg: '<b>Example:</b> heating 1 kg of water by 1 °C takes 4,200 J. Water’s a great heat store, hence radiators.',
    v: { alt: 'Gas particles moving faster as temperature rises, with a pressure gauge.',
      init(s) { s.p = gas(34, 20, 20, 220, 200, 6, 62); s.hit = []; },
      draw(g, s, dt) {
        const K = s.T + 273, k = Math.sqrt(K / 293) ** 2.2; g.rect(20, 20, 220, 200, g.tone, g.ink, 4, 6);
        s.p.forEach(p => { if (bounce(p, 20, 20, 220, 200, 6, dt, k)) s.hit.push([p.x, p.y, 1]); g.circ(p.x, p.y, 6, s.T > 250 ? g.a : s.T < -60 ? g.b : g.ink); });
        s.hit = s.hit.filter(h => { h[2] -= dt * 4; if (h[2] > 0) g.fade(h[2], () => g.circ(h[0], h[1], 12, null, g.a, 3)); return h[2] > 0; });
        const P = K / 293, a = lerp(-2.4, 2.4, clamp(P / 2.6, 0, 1)) - Math.PI / 2; g.circ(300, 84, 42, g.bg, g.ink, 4); g.line(300, 84, 300 + 30 * Math.cos(a), 84 + 30 * Math.sin(a), g.a, 5); g.circ(300, 84, 5, g.ink);
        g.text('pressure', 300, 142); g.text(P.toFixed(1) + ' atm', 300, 164, { size: 18, col: g.a }); g.text(`${fx(s.T, 0)} °C is ${K} kelvin`, 130, 242, { size: 15 });
      }, ctl: [{ k: 'T', label: 'Temperature', min: -200, max: 450, step: 10, val: 20, fmt: v => fx(v, 0) + ' °C' }] } }],
  q: { q: 'You double a car’s speed. What happens to its kinetic energy?', o: ['It’s 4 times bigger', 'It doubles', 'It stays the same', 'It’s 8 times bigger'], why: 'Kinetic energy depends on speed squared, and 2² = 4. That’s why stopping distances shoot up with speed.' } },

{ id: 'electricity', name: 'Electricity', cards: [
  { t: 'Electricity', p: 'Voltage is the push, current is the flow of charge, and resistance is how hard it is to get through. More push means more flow. More resistance means less.',
    f: '<i>V</i> = <i>IR</i>', eg: '<b>Example:</b> a 12 V battery across a 6 Ω bulb drives 12 ÷ 6 = 2 amps.',
    v: { alt: 'Electrons moving round a circuit with a battery, resistor and bulb that brightens with current.',
      draw(g, s, dt) {
        const I = s.V / s.R, x = 50, y = 60, w = 260, h = 140, per = 2 * (w + h); s.q = ((s.q || 0) + dt * I * 22) % 40;
        const at = d => { d = (d + per) % per; return d < w ? [x + d, y] : d < w + h ? [x + w, y + d - w] : d < 2 * w + h ? [x + w - (d - w - h), y + h] : [x, y + h - (d - 2 * w - h)]; };
        g.rect(x, y, w, h, null, g.ink, 4, 2);
        for (let d = 0; d < per - 1; d += 40) { const p = at(d - s.q); g.circ(p[0], p[1], 6.5, g.b); g.line(p[0] - 3, p[1], p[0] + 3, p[1], g.bg, 2); }
        g.rect(x - 24, 106, 48, 48, g.bg); g.line(x - 22, 120, x + 22, 120, g.ink, 4); g.line(x - 11, 138, x + 11, 138, g.ink, 9); g.line(x, 106, x, 118, g.ink, 4); g.line(x, 142, x, 154, g.ink, 4); g.text('+', x - 30, 108, { size: 20 }); g.text(s.V + ' V', x + 32, 131, { al: 'left', size: 18 });
        g.rect(140, 187, 80, 26, g.bg, g.ink, 4); g.text(s.R + ' Ω', 180, 236, { size: 18 });
        const b = clamp(I / 6, 0, 1); g.fade(b * .55, () => { g.circ(180, 60, 28 + b * 30, g.a); }); g.circ(180, 60, 21, b > .03 ? g.a : g.bg, g.ink, 4); g.line(166, 46, 194, 74, g.ink, 3); g.line(194, 46, 166, 74, g.ink, 3);
        g.text(fx(I) + ' A', 180, 128, { big: 1, size: 46, col: g.a });
      }, ctl: [{ k: 'V', label: 'Voltage', min: 0, max: 24, val: 12, fmt: v => v + ' V' }, { k: 'R', label: 'Resistance', min: 2, max: 24, val: 6, fmt: v => v + ' Ω' }] } },
  { t: 'Series and parallel', p: 'In series, there’s one path: bulbs share the voltage, and if one fails, all go out. In parallel, each bulb gets its own path and the full voltage. Your house is wired in parallel.',
    f: 'series: <i>R</i> = <i>R</i>₁ + <i>R</i>₂', eg: '<b>Example:</b> old fairy lights were in series, so one dead bulb meant checking every single one.',
    v: { alt: 'Two bulbs wired in series or in parallel, with a button to break one.',
      init(s) { s.br = false; s.q = 0; },
      draw(g, s, dt) {
        s.q += dt; const bulb = (x, y, b, dead) => { g.fade(b * .5, () => g.circ(x, y, 24 + b * 18, g.a)); g.circ(x, y, 20, b ? g.a : g.bg, g.ink, 4); if (dead) g.text('✕', x, y, { size: 22, col: g.a }); else { g.line(x - 14, y - 14, x + 14, y + 14, g.ink, 3); g.line(x + 14, y - 14, x - 14, y + 14, g.ink, 3); } };
        const run = (P, sp) => { g.path(P, g.ink, 4); if (!sp) return; let L = [], T = 0; P.slice(1).forEach((p, i) => { const d = Math.hypot(p[0] - P[i][0], p[1] - P[i][1]); L.push(d); T += d; });
          for (let d = 36 - (s.q * sp) % 36; d < T; d += 36) { let k = d, i = 0; while (k > L[i]) k -= L[i++]; const f = k / L[i]; g.circ(lerp(P[i][0], P[i + 1][0], f), lerp(P[i][1], P[i + 1][1], f), 5.5, g.b); } };
        const bat = () => { g.rect(164, 196, 32, 28, g.bg); g.line(166, 194, 166, 226, g.ink, 4); g.line(192, 202, 192, 218, g.ink, 8); g.text('12 V', 180, 240); };
        if (s.m === 0) { const on = !s.br; run([[166, 210], [40, 210], [40, 70], [320, 70], [320, 210], [192, 210]], on ? 30 : 0); bulb(120, 70, on ? .4 : 0); bulb(240, 70, 0 || (on ? .4 : 0), s.br); g.text(on ? '6 V each: both dim' : 'Circuit broken: both out', 180, 140, { size: 17, col: g.a }); }
        else { run([[166, 210], [40, 210], [40, 150], [320, 150], [320, 210], [192, 210]], 60); run([[40, 150], [40, 50], [320, 50], [320, 150]], s.br ? 0 : 60); bulb(180, 150, 1); bulb(180, 50, s.br ? 0 : 1, s.br); g.text(s.br ? 'The other one doesn’t care' : '12 V each: both bright', 180, 103, { size: 16, col: g.a }); }
        bat();
      }, ctl: [{ k: 'm', label: 'Wiring', opts: ['Series', 'Parallel'], val: 0 }, { btn: 'Break or fix a bulb', fn: s => { s.br = !s.br; } }] } },
  { t: 'Watts, amps and fuses', p: 'Electrical power is voltage times current. UK mains is 230 V, so power-hungry devices draw more amps. Current heats wires, so a fuse melts first to keep the cable safe.',
    f: '<i>P</i> = <i>VI</i>', eg: '<b>Example:</b> a 3,000 W kettle draws 3000 ÷ 230 ≈ 13 A, right at the limit of a UK plug.',
    v: { alt: 'A fuse wire that glows with current and melts when it is overloaded.',
      draw(g, s, dt, t) {
        const I = s.P / 230, lim = [3, 5, 13][s.f], over = I > lim + .1, k = I / lim;
        g.text(`${s.P} W ÷ 230 V = ${I.toFixed(1)} A`, 180, 28, { size: 20, col: g.a });
        g.line(0, 120, 70, 120, g.ink, 8); g.line(290, 120, 360, 120, g.ink, 8); g.rect(70, 84, 220, 72, g.tone, g.ink, 4, 10); g.rect(56, 78, 38, 84, g.ink, null, 0, 5); g.rect(266, 78, 38, 84, g.ink, null, 0, 5);
        if (over) { g.path([[94, 120], [120, 116], [146, 124], [158, 118]], g.a, 5); g.path([[266, 120], [240, 125], [212, 117], [204, 122]], g.a, 5); range(5).forEach(i => { const q = (t * .9 + i / 5) % 1; g.fade(1 - q, () => g.circ(181 + Math.sin(i * 9) * 20 * q, 120 - q * 46, 4 + q * 5, g.ink)); }); }
        else { g.fade(clamp(k, .05, 1) * .5, () => g.line(96, 120, 264, 120, g.a, 20 * k)); g.line(94, 120, 266, 120, k > .5 ? g.a : g.ink, 4); }
        g.text(over ? `Blown: over ${lim} A` : `Fine: under ${lim} A`, 180, 194, { big: 1, size: 32 });
        g.text(s.P < 150 ? 'like a TV' : s.P < 700 ? 'like a games PC' : s.P < 1600 ? 'like a microwave' : s.P < 2400 ? 'like a hairdryer' : 'like a kettle', 180, 232, { size: 16 });
      }, ctl: [{ k: 'f', label: 'Fuse', opts: ['3 A', '5 A', '13 A'], val: 0 }, { k: 'P', label: 'Device power', min: 50, max: 3000, step: 50, val: 400, fmt: v => v + ' W' }] } }],
  q: { q: 'You put 12 V across a 4 Ω resistor. What current flows?', o: ['3 A', '48 A', '0.33 A', '8 A'], why: 'I = V ÷ R, and 12 ÷ 4 = 3 amps.' } },

{ id: 'waves', name: 'Waves', cards: [
  { t: 'Waves', p: 'A wave carries energy without carrying stuff. Watch the one marked bead: it only bobs up and down while the wave travels past. More waves per second means shorter waves.',
    f: 'speed = frequency × wavelength', eg: '<b>Example:</b> Wi-Fi at 2.4 GHz travels at 300,000 km/s, so each wave is about 12.5 cm long.',
    v: { alt: 'A travelling wave made of beads, with one marked bead bobbing up and down.',
      draw(g, s, dt) {
        const lam = 260 / s.f; s.ph = ((s.ph || 0) + dt * s.f * .5) % 1; const Y = x => 110 - s.A * Math.sin(TAU * (x / lam - s.ph));
        g.line(0, 110, 360, 110, g.tone, 2); range(41).forEach(i => g.circ(i * 9, Y(i * 9), 5, g.b)); g.line(180, 110 - s.A, 180, 110 + s.A, g.ink, 2, [3, 5]); g.circ(180, Y(180), 10, g.a, g.ink, 3);
        const x0 = 20; g.line(x0, 206, x0 + lam, 206, g.ink, 3); g.line(x0, 199, x0, 213, g.ink, 3); g.line(x0 + lam, 199, x0 + lam, 213, g.ink, 3);
        g.text('one wavelength', x0, 232, { al: 'left', size: 15 });
      }, ctl: [{ k: 'f', label: 'Frequency', min: 1, max: 6, step: .5, val: 1.5, fmt: v => v.toFixed(1) + ' Hz' }, { k: 'A', label: 'Amplitude', min: 10, max: 80, val: 55 }] } },
  { t: 'Sound', p: 'Sound is a squash-and-stretch wave. A speaker shoves air molecules, they bump their neighbours, and the bump travels. Faster vibration is a higher pitch; bigger is louder.',
    f: 'about 340 m/s in air', eg: '<b>Example:</b> count the seconds between lightning and thunder, then divide by 3: that’s the distance in kilometres.',
    v: { alt: 'Air particles squashing and stretching as sound travels from a speaker to an ear.',
      init(s) { s.p = range(340).map(() => [rnd(58, 306), rnd(20, 180)]); },
      draw(g, s, dt) {
        s.ph = (s.ph || 0) + dt * s.f * 1.1; const k = TAU * s.f / 150, d = x => s.A * Math.sin(k * (x - 58) - s.ph * TAU) / k;
        const cone = d(58); g.rect(4, 40, 22, 120, g.ink, null, 0, 4); g.path([[26, 76], [44 + cone, 46], [44 + cone, 154], [26, 124]], null, 0, g.a, true);
        s.p.forEach((p, i) => g.circ(p[0] + d(p[0]), p[1], i ? 2.6 : 7, i ? g.b : g.a)); s.p[0][0] = 180; s.p[0][1] = 100;
        g.c.beginPath(); g.c.ellipse(330, 96, 17, 28, 0, -2.6, 1.7); g.ink_(null, g.ink, 5); g.c.beginPath(); g.c.ellipse(330, 96, 7, 14, 0, -2.6, 1.2); g.ink_(null, g.ink, 4);
        g.path(range(60).map(i => { const x = 58 + i * 4.2; return [x, 222 - s.A * 30 * -Math.cos(k * (x - 58) - s.ph * TAU)]; }), g.a, 3); g.text('pressure', 10, 222, { al: 'left', size: 12 });
      }, ctl: [{ k: 'f', label: 'Pitch', min: 1, max: 4, step: .5, val: 2, fmt: v => ['low', 'middling', 'high'][v < 2 ? 0 : v < 3 ? 1 : 2] }, { k: 'A', label: 'Loudness', min: .1, max: .8, step: .1, val: .6, fmt: v => Math.round(v * 10) }] } },
  { t: 'The light spectrum', p: 'Radio, Wi-Fi, heat, visible light and X-rays are all the same thing: electromagnetic waves at different frequencies. Our eyes catch one tiny slice. Higher frequency, more energy.',
    f: '<i>c</i> = 300,000 km/s', eg: '<b>Example:</b> a microwave oven and Wi-Fi use nearly the same frequency. The oven just uses about 10,000 times the power.',
    v: { alt: 'The electromagnetic spectrum from radio to gamma with a wave that shortens.',
      draw(g, s, dt, t) {
        const N = ['Radio', 'Microwaves', 'Infrared', 'Visible light', 'Ultraviolet', 'X-rays', 'Gamma rays'], U = ['Broadcasting, MRI scans', 'Wi-Fi, phones, ovens', 'Heat, TV remotes, night vision', 'Everything you see', 'Sunburn, sterilising', 'Seeing bones', 'Killing cancer cells'], S = ['a house', 'a finger', 'a pinprick', 'a bacterium', 'a virus', 'an atom', 'an atomic nucleus'];
        const i = Math.round(s.b), lam = 190 / 1.85 ** s.b; g.text(N[i], 180, 26, { big: 1, size: 44, col: g.a });
        const hue = ['#e8483a', '#f4903c', '#f7d846', '#58b368', '#3f86d8', '#7b55c7'];
        g.path(range(361).map(x => [x, 92 - 32 * Math.sin(TAU * (x / lam) - t * 4)]), i === 3 ? hue[Math.floor(t) % 6] : g.ink, 4);
        range(7).forEach(j => { const x = 12 + j * 48; if (j === 3) hue.forEach((h, k) => g.rect(x + k * 8, 148, 8.5, 34, h)); else g.rect(x, 148, 47, 34, g.tone); }); g.rect(12 + i * 48, 145, 48, 40, null, g.a, 5, 3);
        g.text('low energy', 12, 200, { al: 'left', size: 13 }); g.text('high energy', 348, 200, { al: 'right', size: 13 }); g.text(U[i], 180, 222, { size: 16 }); g.text('Wavelength roughly the size of ' + S[i], 180, 246, { size: 13 });
      }, ctl: [{ k: 'b', label: 'Slide along the spectrum', min: 0, max: 6, val: 3, fmt: () => '' }] } }],
  q: { q: 'A wave’s speed stays the same but its frequency doubles. What happens to the wavelength?', o: ['It halves', 'It doubles', 'It stays the same', 'It quarters'], why: 'Speed = frequency × wavelength. If one doubles and the speed is fixed, the other has to halve.' } },

{ id: 'magnetism', name: 'Electromagnetism', cards: [
  { t: 'Electro&shy;magnetism', short: 'Electromagnetism', p: 'Moving charge makes magnetism. Run a current through a coil of wire and it becomes a magnet you can switch off. Reverse the current and the poles swap ends.',
    f: 'current → magnetic field', eg: '<b>Example:</b> scrapyard cranes, door locks, loudspeakers and MRI scanners all use electromagnets.',
    v: { alt: 'Compass needles around a coil lining up when current flows.',
      draw(g, s, dt) {
        s.sm = s.sm == null ? s.I : lerp(s.sm, s.I, Math.min(1, dt * 7 || 1)); const cx = 180, cy = 122, str = Math.abs(s.sm) / 5;
        for (let i = 0; i < 11; i++) for (let j = 0; j < 7; j++) { const x = 15 + i * 33, y = 14 + j * 36; if ((Math.abs(x - cx) < 84 && Math.abs(y - cy) < 34) || (Math.abs(x - cx) < 112 && Math.abs(y - cy) < 16)) continue;
          const f = q => { const dx = x - q, dy = y - cy, r = Math.hypot(dx, dy) ** 3; return [dx / r, dy / r]; }, n = f(cx + 62), m = f(cx - 62), sg = Math.sign(s.sm) || 1;
          let bx = (n[0] - m[0]) * sg * str * 9e3, by = (n[1] - m[1]) * sg * str * 9e3; by -= .22; const a = Math.atan2(by, bx);
          g.at(x, y, a, () => { g.path([[11, 0], [0, -4], [0, 4]], null, 0, g.a, true); g.path([[-11, 0], [0, -4], [0, 4]], null, 0, g.ink, true); }); }
        g.rect(cx - 74, cy - 15, 148, 30, '#8c95a8', null, 0, 3); range(9).forEach(i => g.line(cx - 62 + i * 15, cy + 22, cx - 56 + i * 15, cy - 22, g.b, 6));
        if (s.I) { g.text(s.I > 0 ? 'S' : 'N', cx - 88, cy, { big: 1, size: 32, col: s.I > 0 ? g.ink : g.a }); g.text(s.I > 0 ? 'N' : 'S', cx + 88, cy, { big: 1, size: 32, col: s.I > 0 ? g.a : g.ink }); }
        g.text(s.I ? '' : 'Off: every compass points to Earth’s north', 180, 251, { size: 14 });
      }, ctl: [{ k: 'I', label: 'Current', min: -5, max: 5, val: 4, fmt: v => v ? fx(v, 0) + ' A' : 'off' }] } },
  { t: 'Motors', p: 'Put a wire carrying current between two magnets and it gets pushed sideways. Bend it into a loop and one side is pushed up, the other down, so it spins. Electricity in, motion out.',
    f: '<i>F</i> = <i>BIL</i>', eg: '<b>Example:</b> washing machines, electric cars, drones and the buzz in your phone all work this way.',
    v: { alt: 'An end-on view of a motor loop spinning between two magnets with forces on each side.',
      draw(g, s, dt) {
        s.th = (s.th || .4) + dt * s.I * .9; const cx = 180, cy = 122, R = 66, c = Math.cos(s.th), q = Math.sin(s.th);
        g.rect(6, 62, 66, 120, g.a, null, 0, 4); g.rect(288, 62, 66, 120, g.ink, null, 0, 4); g.text('N', 39, 122, { big: 1, size: 50, col: g.bg }); g.text('S', 321, 122, { big: 1, size: 50, col: g.bg });
        range(4).forEach(i => g.arrow(80, 76 + i * 31, 282, 76 + i * 31, g.tone, 3));
        const P = [[cx + R * c, cy - R * q], [cx - R * c, cy + R * q]]; g.line(...P[0], ...P[1], g.b, 10);
        P.forEach(p => { const up = p[0] > cx ? -1 : 1; const d = s.I ? up * Math.sign(s.I) : 0; g.circ(p[0], p[1], 14, g.bg, g.b, 4);
          if (d > 0) { g.line(p[0] - 6, p[1] - 6, p[0] + 6, p[1] + 6, g.ink, 3); g.line(p[0] + 6, p[1] - 6, p[0] - 6, p[1] + 6, g.ink, 3); } else if (d < 0) g.circ(p[0], p[1], 4, g.ink);
          if (d) g.arrow(p[0], p[1] + d * 17, p[0], p[1] + d * (20 + Math.abs(s.I) * 9), g.a, 6); });
        g.circ(cx, cy, 6, g.ink); g.text('✕ current going in    • current coming out', 180, 232, { size: 14 });
      }, ctl: [{ k: 'I', label: 'Current', min: -5, max: 5, val: 3, fmt: v => v ? fx(v, 0) + ' A' : 'off' }] } },
  { t: 'Generators', p: 'Run it backwards: move a magnet near a coil and you push current through the wire. It only works while something is changing. Hold the magnet still and the voltage drops to zero.',
    f: 'faster change → bigger voltage', eg: '<b>Example:</b> gas, nuclear and wind power all end the same way: something spins a magnet next to a coil.',
    v: { alt: 'A magnet moving in and out of a coil while a trace shows the voltage it makes.',
      init(s) { s.tr = []; s.ph = 0; },
      draw(g, s, dt) {
        s.ph += dt * s.sp; const X = p => 100 + 72 * Math.sin(p), fl = x => 1 / (1 + ((x - 235) / 42) ** 2), x = X(s.ph), v = s.sp ? (fl(X(s.ph + .01)) - fl(X(s.ph - .01))) / .02 * s.sp : 0;
        if (dt) { s.tr.push(v); if (s.tr.length > 170) s.tr.shift(); }
        g.rect(190, 42, 90, 56, g.tone); range(6).forEach(i => g.ell(196 + i * 16, 70, 8, 36, null, g.b, 5));
        g.rect(x - 50, 55, 50, 30, g.ink); g.rect(x, 55, 50, 30, g.a); g.text('S', x - 25, 71, { size: 18, col: g.bg }); g.text('N', x + 25, 71, { size: 18, col: g.bg });
        range(6).forEach(i => i > 2 && g.line(196 + i * 16 - 7, 48, 196 + i * 16 - 7, 92, g.b, 4));
        g.line(290, 70, 322, 70, g.ink, 3); const b = clamp(Math.abs(v) / 1.6, 0, 1); g.fade(b * .6, () => g.circ(336, 70, 30, g.a)); g.circ(336, 70, 15, b > .08 ? g.a : g.bg, g.ink, 3);
        g.text('voltage', 10, 138, { al: 'left' }); g.line(10, 192, 350, 192, g.ink, 1.5); g.clip(8, 145, 346, 100, () => g.path(s.tr.map((v, i) => [10 + i * 2, 192 - v * 11]), g.a, 4));
      }, ctl: [{ k: 'sp', label: 'Magnet speed', min: 0, max: 5, step: .5, val: 2 }] } }],
  q: { q: 'A magnet sits perfectly still inside a coil. What voltage do you get?', o: ['None', 'A steady voltage', 'A slowly fading voltage', 'It depends how strong the magnet is'], why: 'You only get a voltage while the magnetic field through the coil is changing. No change, no electricity.' } },

{ id: 'radioactivity', name: 'Radioactivity', cards: [
  { t: 'Radioactivity', p: 'Some nuclei are unstable and eventually fall apart, spitting out radiation. You can’t predict which one goes next, but with enough of them, half are always gone after one half-life.',
    f: 'left = start × (½)<sup><i>t</i>/<i>T</i></sup>', eg: '<b>Example:</b> carbon-14 has a half-life of 5,730 years. A bone with a quarter left is about 11,500 years old.',
    v: { alt: 'A grid of 196 atoms decaying at random, with a graph of how many are left.',
      init(s) { s.at = Array(196).fill(0); s.T = 0; s.h = [196]; },
      draw(g, s, dt) {
        const hl = 4; if (s.T < 24) { s.T += dt; const p = 1 - .5 ** (dt / hl); s.at.forEach((a, i) => { if (!a && Math.random() < p) s.at[i] = 1; else if (a) s.at[i] = a + dt * 3; }); }
        s.at.forEach((a, i) => { const x = 18 + i % 14 * 12.6, y = 22 + Math.floor(i / 14) * 14; if (!a) g.circ(x, y, 5, g.a); else { g.circ(x, y, 2, g.ink); if (a < 2) g.fade(2 - a, () => g.circ(x, y, 4 + (a - 1) * 13, null, g.b, 2.5)); } });
        const n = s.at.filter(a => !a).length, A = g.axes([216, 32, 346, 180], [0, 24, 0, 196]); while (s.h.length < s.T * 6) s.h.push(n);
        [1, 2, 3, 4, 5].forEach(i => { g.line(A.X(i * 4), 180, A.X(i * 4), A.Y(196 * .5 ** i), g.tone, 2); g.text(i, A.X(i * 4), 191, { size: 12 }); }); g.text('half-lives', 281, 209, { size: 13 });
        A.plot(x => 196 * .5 ** (x / hl), g.ink, 1.5, 0, 24, [4, 4]); g.path(s.h.map((v, i) => [A.X(i / 6), A.Y(v)]), g.a, 4); g.text(`${n} of 196 left`, 180, 240, { size: 18 });
      }, ctl: [{ btn: 'Start again', fn: s => { s.at.fill(0); s.T = 0; s.h = [196]; } }] } },
  { t: 'Alpha, beta, gamma', p: 'Three kinds of radiation. Alpha is a heavy chunk: two protons, two neutrons. Beta is a fast electron. Gamma is pure energy. The chunkier it is, the sooner it gets stopped.',
    f: '<i>α</i> paper &nbsp; <i>β</i> aluminium &nbsp; <i>γ</i> lead', eg: '<b>Example:</b> smoke alarms contain an alpha source. It’s safe on your ceiling because a few centimetres of air stops it.',
    v: { alt: 'Alpha stopped by paper, beta by aluminium, gamma mostly stopped by lead.',
      draw(g, s, dt, t) {
        [[140, 5, '#fff3df', 'paper'], [212, 12, '#a9b3c6', 'aluminium'], [292, 34, '#66708a', 'lead']].forEach(([x, w, c, l], i) => { g.rect(x - w / 2, 22, w, 184, c, null, 0, 1); g.text(l, x, i === 1 ? 242 : 224, { size: 14 }); });
        [['α', 52, 137, 90], ['β', 114, 205, 170], ['γ', 176, 400, 230]].forEach(([n, y, stop, sp], i) => { g.text(n, 20, y, { math: 1, size: 34, col: g.a });
          range(3).forEach(j => { const full = i === 2 ? (j ? 292 : 372) : stop, lp = i === 2 ? 430 : stop - 10, x = 42 + ((t * sp + j * lp / 3) % lp), rem = full - x; if (rem < -16) return;
            if (rem < 0) { g.fade(1 + rem / 16, () => g.circ(full - 4, y, 6 - rem, null, g.a, 3)); return; }
            if (i === 0) [[-5, -5], [5, -5], [-5, 5], [5, 5]].forEach((q, k) => g.circ(x + q[0], y + q[1], 6.5, k % 3 ? g.b : g.a, g.bg, 1)); else if (i === 1) g.circ(x, y, 5, g.b); else g.path(range(13).map(k => [x - 30 + k * 2.5, y + 6 * Math.sin(k * 1.55)]), g.b, 3); }); });
      } } },
  { t: 'Splitting atoms', p: 'Fission: hit a uranium nucleus with a neutron and it splits, releasing energy and more neutrons that split more nuclei. Fusion is the opposite, squeezing light nuclei together. It powers the Sun.',
    f: '<i>E</i> = <i>mc</i>²', eg: '<b>Example:</b> splitting 1 kg of uranium-235 releases as much energy as burning nearly 3,000 tonnes of coal.',
    v: { alt: 'A chain reaction spreading through uranium nuclei, limited by control rods.',
      init(s) { s.reset = () => { s.u = []; for (let j = 0; j < 5; j++) for (let i = 0; i < 8; i++) s.u.push({ x: 36 + i * 42 + (j % 2) * 10 - 5, y: 28 + j * 42, d: 0 }); s.n = []; }; s.reset(); },
      draw(g, s, dt) {
        const rods = [[], [99, 225], [57, 141, 183, 267]][s.r]; rods.forEach(x => g.rect(x - 4, 4, 8, 212, '#8c95a8', null, 0, 3));
        s.u.forEach(u => { if (!u.d) { nucleus(g, u.x, u.y, 4, 5, 4.6, g.a, g.b); return; } u.d += dt; const k = Math.min(u.d * 20, 9); g.circ(u.x - k, u.y - 2, 6, g.a); g.circ(u.x + k, u.y + 2, 5, g.b); if (u.d < .5) g.fade(1 - u.d * 2, () => g.circ(u.x, u.y, 8 + u.d * 50, g.ink)); });
        const add = []; s.n = s.n.filter(n => { const ox = n.x; n.x += n.vx * dt; n.y += n.vy * dt; if (rods.some(r => (ox - r) * (n.x - r) <= 0 && dt)) return false;
          for (const u of s.u) if (!u.d && n.o !== u && Math.hypot(u.x - n.x, u.y - n.y) < 13) { u.d = .01; const a = rnd(0, TAU); range(3).forEach(i => add.push({ x: u.x, y: u.y, vx: 105 * Math.cos(a + i * 2.1), vy: 105 * Math.sin(a + i * 2.1), o: u })); return false; }
          g.circ(n.x, n.y, 3.5, g.ink); return n.x > -9 && n.x < 369 && n.y > -9 && n.y < 222; }); s.n.push(...add);
        g.text(`${s.u.filter(u => u.d).length} of 40 split`, 180, 242, { size: 18 });
      }, ctl: [{ k: 'r', label: 'Control rods', opts: ['No rods', '2 rods', '4 rods'], val: 0, on: s => s.reset() }, { btn: 'Fire a neutron', fn: s => { if (s.u.filter(u => u.d).length > 30) s.reset(); const a = s.u.filter(u => !u.d), u = a[Math.floor(Math.random() * a.length)]; s.n.push({ x: u.x - 20, y: u.y, vx: 110, vy: 0 }); } }] } }],
  q: { q: 'You have 80 g of something with a 10-day half-life. How much is left after 30 days?', o: ['10 g', '26.7 g', '0 g', '20 g'], why: 'Thirty days is three half-lives: 80 → 40 → 20 → 10.' } },

{ id: 'pressure', name: 'Pressure', cards: [
  { t: 'Pressure', p: 'Pressure is how concentrated a force is. The same push over a smaller area digs in harder. That’s why knives are sharp and snowshoes are wide.',
    f: '<i>P</i> = ' + fr('force', 'area'), eg: '<b>Example:</b> an adult on one stiletto heel presses harder per square centimetre than a standing elephant.',
    v: { alt: 'A weight pressing into foam. It sinks further when the area is smaller.',
      draw(g, s, dt) {
        const P = s.F / s.A, to = clamp(P * 2.3, 2, 92); s.k = s.k == null ? to : s.k + (to - s.k) * Math.min(1, dt * 7 || 1); const w = 18 + s.A * 2.6, y = 130 + s.k, L = 180 - w / 2, R = 180 + w / 2;
        g.path([[20, 236], [20, 130], [L - 26, 130], [L - 6, 130 + s.k * .35], [L, y], [R, y], [R + 6, 130 + s.k * .35], [R + 26, 130], [340, 130], [340, 236]], g.b, 4, g.tone, true);
        range(Math.max(2, Math.round(w / 22))).forEach((i, _, a) => { const x = a.length > 1 ? lerp(L + 8, R - 8, i / (a.length - 1)) : 180; if (y < 216) g.arrow(x, y + 4, x, Math.min(232, y + 10 + P * .5), g.a, 4); });
        const h = 46; g.rect(L, y - h, w, h, g.ink, null, 0, 2); g.arrow(180, y - h - 10 - s.F * .22 - 12, 180, y - h - 4, g.a, 7);
        g.text(`${s.F} N ÷ ${s.A} cm²`, 16, 22, { al: 'left', size: 17 }); g.text(`${fx(P)} N/cm²`, 344, 24, { al: 'right', big: 1, size: 32, col: g.a });
      }, ctl: [{ k: 'F', label: 'Force', min: 20, max: 200, step: 10, val: 120, fmt: v => v + ' N' }, { k: 'A', label: 'Area', min: 2, max: 80, step: 2, val: 20, fmt: v => v + ' cm²' }] } },
  { t: 'Deeper means more', p: 'Water presses on you with the weight of everything above. It pushes equally in all directions, and every 10 metres down adds about one more atmosphere.',
    f: '<i>P</i> = <i>ρgh</i>', eg: '<b>Example:</b> your ears hurt at the bottom of a pool: at 3 m, the pressure is already up by nearly a third.',
    v: { alt: 'A balloon sinking in the sea, shrinking as the pressure rises.',
      draw(g, s, dt, t) {
        const Y = d => 40 + d / 50 * 148, y = Y(s.d), P = 1 + s.d / 10, r = 30 / Math.cbrt(P); range(6).forEach(i => g.fade(.25 + i * .13, () => g.rect(0, 32 + i * 32, 360, 33, g.tone))); g.path(range(37).map(i => [i * 10, 32 + Math.sin(i * .9 + t * 2) * 2]), g.b, 3);
        [0, 10, 20, 30, 40, 50].forEach(d => { g.line(0, Y(d), 8, Y(d), g.ink, 2); g.text(d + ' m', 13, Y(d), { al: 'left', size: 13 }); });
        range(8).forEach(i => { const a = i / 8 * TAU, q = 7 + P * 5; g.arrow(165 + (r + 5 + q) * Math.cos(a), y + (r + 5 + q) * Math.sin(a), 165 + (r + 3) * Math.cos(a), y + (r + 3) * Math.sin(a), g.b, 4); }); g.circ(165, y, r, g.a); g.ell(165 - r * .35, y - r * .4, r * .18, r * .26, g.ink);
        g.text(fx(P), 306, 88, { big: 1, size: 54, col: g.a }); g.text('atmospheres', 300, 120, { size: 15 }); g.text(`balloon: ${Math.round(100 / P)}%`, 294, 156, { size: 15 }); g.text('of surface volume', 294, 175, { size: 13 });
      }, ctl: [{ k: 'd', label: 'Depth', min: 0, max: 50, val: 10, fmt: v => v + ' m' }] } },
  { t: 'Why things float', p: 'Pressure is higher at the bottom of an object than the top, so water pushes up on it. That upthrust equals the weight of water pushed aside. Less dense than water? It floats.',
    f: 'upthrust = weight of water displaced', eg: '<b>Example:</b> a steel ship floats because it’s mostly air inside. Averaged out, it’s less dense than water.',
    v: { alt: 'A block floating or sinking in water depending on its density.',
      draw(g, s, dt, t) {
        const z = 74, w = 92, to = s.r < 1 ? 92 - z * (1 - s.r) : s.r === 1 ? 110 : 226 - z; s.y = s.y == null ? to : s.y + (to - s.y) * Math.min(1, dt * 3.5 || 1); const y = s.y + (s.r < 1 ? Math.sin(t * 2) * 1.5 : 0), sub = clamp((y + z - 92) / z, 0, 1);
        g.rect(20, 92, 320, 136, g.tone); g.line(20, 92, 340, 92, g.b, 3); g.rect(134, y, w, z, g.a, null, 0, 3); g.fade(.35, () => g.rect(134, Math.max(92, y), w, y + z - Math.max(92, y), g.bg)); g.path([[20, 50], [20, 228], [340, 228], [340, 50]], g.ink, 4);
        const u = 6 + 30 * sub, wt = 6 + 30 * s.r, off = v => Math.abs(v - 92) < 13 ? (v < 92 ? 78 : 107) : v; g.arrow(165, y + 8, 165, y + 8 + wt, g.ink, 6); g.arrow(195, y + z - 8, 195, y + z - 8 - u, g.b, 6); g.text('weight', 124, off(y + 16), { al: 'right', size: 14 }); g.text('upthrust', 236, off(y + z - 18), { al: 'left', size: 14, col: g.b });
        const N = [[.15, 'cork'], [.35, 'balsa or soft pine'], [.75, 'oak'], [.95, 'ice: 9/10 under water'], [1.15, 'about the same as you'], [1.6, 'a heavy plastic'], [9, 'brick']].find(n => s.r <= n[0]); g.text(s.r < 1 ? `Floats, ${Math.round(s.r * 100)}% under water` : s.r === 1 ? 'Hovers' : 'Sinks', 180, 24, { big: 1, size: 31, col: g.a }); g.text(N[1], 180, 246, { size: 15 });
      }, ctl: [{ k: 'r', label: 'Density (water is 1)', min: .1, max: 2, step: .05, val: .6, fmt: v => v.toFixed(2) }] } }],
  q: { q: 'You dive to 30 metres. Roughly what’s the total pressure on you?', o: ['4 atmospheres', '3 atmospheres', '30 atmospheres', '1 atmosphere'], why: 'Three from the water, one per 10 metres, plus the one from the air above it that you always carry.' } },

{ id: 'space', name: 'Space', cards: [
  { t: 'Space', p: 'An orbit is falling sideways. Gravity pulls a planet towards the Sun, but it’s moving so fast that it keeps missing. The further out it is, the weaker the pull and the slower it goes.',
    f: 'years² = distance³', eg: '<b>Example:</b> sunlight takes 8 minutes to reach us. From the next nearest star, it takes over 4 years.',
    v: { alt: 'A planet orbiting the Sun next to Earth, slower when it is further out.',
      init(s) { s.p = .5; s.e = 0; s.st = range(40).map(() => [rnd(0, 360), rnd(0, 260), rnd(.5, 1.4)]); },
      draw(g, s, dt) {
        const T = s.d ** 1.5, k = 112 / Math.max(s.d, 1.15), x = 134, y = 130, sp = 1.3, R = s.d * k, E = k; s.e += dt * sp; s.p += dt * sp / T; s.st.forEach(q => g.circ(q[0], q[1], q[2], g.b));
        g.circ(x, y, E, null, g.b, 1.5); g.circ(x, y, R, null, g.a, 1.5); g.circ(x, y, clamp(E * .3, 7, 17), '#ffd75e'); const e = [x + E * Math.cos(s.e), y - E * Math.sin(s.e)], p = [x + R * Math.cos(s.p), y - R * Math.sin(s.p)], n = [(x - p[0]) / R, (y - p[1]) / R];
        g.circ(e[0], e[1], 6, g.b); g.circ(p[0], p[1], 9, g.a, g.ink, 2); g.arrow(p[0] + n[0] * 11, p[1] + n[1] * 11, p[0] + n[0] * 34, p[1] + n[1] * 34, g.ink, 3); const v = 46 / Math.sqrt(s.d); g.arrow(p[0] - Math.sin(s.p) * 11, p[1] - Math.cos(s.p) * 11, p[0] - Math.sin(s.p) * (14 + v), p[1] - Math.cos(s.p) * (14 + v), g.a, 4);
        g.text(T < 1 ? Math.round(T * 365) : fx(T), 306, 74, { big: 1, size: 48, col: g.a }); g.text((T < 1 ? 'days' : T === 1 ? 'year' : 'years') + ' per lap', 306, 104, { size: 14 }); g.text(fx(29.8 / Math.sqrt(s.d), 0) + ' km/s', 306, 142, { size: 18 }); const N = [[.4, 'Mercury'], [.7, 'Venus'], [1, 'Earth'], [1.5, 'Mars'], [5.2, 'Jupiter']].find(n => Math.abs(n[0] - s.d) < .01); g.text(N ? 'like ' + N[1] : '', 306, 172, { size: 15 }); g.circ(272, 218, 5, g.b); g.text('Earth', 284, 219, { al: 'left', size: 14 });
      }, ctl: [{ k: 'd', label: 'Distance (Earth is 1)', min: .4, max: 5.2, step: .1, val: 1.5 }] } },
  { t: 'Why we have seasons', p: 'It’s the tilt, not the distance. Earth leans 23.4°. In June, the northern half leans towards the Sun: longer days and higher, stronger light. In December, it leans away.',
    f: 'tilt = 23.4°', eg: '<b>Example:</b> Earth is actually closest to the Sun in early January, in the middle of our winter.',
    v: { alt: 'Earth leaning towards or away from sunlight through the year, with UK day length.',
      draw(g, s, dt, t) {
        const dec = 23.44 * Math.sin(TAU * (s.m - 2) / 12) * Math.PI / 180, x = 196, y = 116, R = 82, ph = 52 * Math.PI / 180, day = 24 / Math.PI * Math.acos(clamp(-Math.tan(ph) * Math.tan(dec), -1, 1));
        range(5).forEach(i => { const q = (t * .5) % 1, yy = 50 + i * 33; g.line(6, yy, 96, yy, '#ffd75e', 3, [10, 10]); g.arrow(78, yy, 102, yy, '#ffd75e', 4); });
        g.circ(x, y, R, g.b); g.c.beginPath(); g.c.arc(x, y, R, -Math.PI / 2, Math.PI / 2); g.ink_('#0b1838');
        const ux = -Math.sin(dec), uy = -Math.cos(dec), px = -uy, py = ux; const P = (lat, k) => [x + ux * R * Math.sin(lat) + px * R * Math.cos(lat) * k, y + uy * R * Math.sin(lat) + py * R * Math.cos(lat) * k];
        g.line(...P(0, -1), ...P(0, 1), g.ink, 1.5, [4, 5]); const cut = clamp((Math.tan(ph) * Math.tan(dec)), -1, 1); g.line(...P(ph, -1), ...P(ph, cut), '#ffd75e', 6); g.line(...P(ph, cut), ...P(ph, 1), '#8191bd', 6);
        g.line(x + ux * (R + 24), y + uy * (R + 24), x + ux * R, y + uy * R, g.a, 5); g.line(x - ux * (R + 20), y - uy * (R + 20), x - ux * R, y - uy * R, g.a, 5); g.text('UK', P(ph, 1)[0] + 20, P(ph, 1)[1], { size: 16, w: 700 }); g.text('N', x + ux * (R + 24) + 15, 17, { size: 15 });
        g.text(fx(day), 322, 150, { big: 1, size: 44, col: '#ffd75e' }); g.text('hours of', 322, 178, { size: 13 }); g.text('UK daylight', 322, 195, { size: 13 }); g.text(['Leaning neither way', dec > 0 ? 'Leaning towards the Sun' : 'Leaning away from the Sun'][Math.abs(dec) < .02 ? 0 : 1], 180, 246, { size: 16, w: 700, col: g.a });
      }, ctl: [{ k: 'm', label: 'Around the 21st of', min: 0, max: 11, val: 5, fmt: v => ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][v] }] } },
  { t: 'The life of a star', p: 'Gravity squeezes a gas cloud until its core is hot enough for fusion. The outward push balances gravity for ages. When the fuel runs out, gravity wins, and its size decides what happens next.',
    f: 'hydrogen → helium + light', eg: '<b>Example:</b> the oxygen you breathe and the iron in your blood were made inside stars. You’re made of old ones.',
    v: { alt: 'The stages in the life of a small or a massive star.',
      init(s) { s.n = range(90).map(() => [rnd(0, TAU), Math.sqrt(Math.random()), rnd(2, 7)]); },
      draw(g, s, dt, t) {
        s.q = s.q == null ? s.i : s.q + clamp(s.i - s.q, -(dt || 9) * 2, (dt || 9) * 2); const i = s.i, B = s.b, x = 180, y = 106, pul = 1 + Math.sin(t * 2) * .02, glow = (r, c) => { [1.5, 1.28, 1.12].forEach((k, j) => g.fade(.12 + j * .1, () => g.circ(x, y, r * k * pul, c))); g.circ(x, y, r * pul, c); };
        const cloud = (lo, hi, c1, c2) => s.n.forEach((p, j) => { const a = p[0] + t * .1, r = lerp(lo, hi, p[1]); g.fade(.55, () => g.circ(x + r * 1.35 * Math.cos(a), y + r * Math.sin(a), p[2], j % 3 ? c1 : c2)); });
        g.fade(1 - Math.min(1, Math.abs(s.q - i) * 2), () => { if (i === 0) cloud(0, 88, g.b, '#b58be0'); else if (i === 1) glow(B ? 48 : 26, B ? '#bfe3ff' : '#ffd75e'); else if (i === 2) glow(B ? 72 : 62, '#ff6a3d');
          else if (i === 3) { if (B) { const k = (t * .5) % 1; cloud(20 + k * 50, 50 + k * 60, '#ffd75e', g.a); g.circ(x, y, 14 + 18 * (1 - k), g.ink); } else { cloud(56, 88, g.b, '#b58be0'); g.circ(x, y, 7, g.ink); } }
          else if (B) { g.ell(x, y, 92, 20, null, g.a, 9); g.circ(x, y, 34, '#000', g.a, 3); g.c.beginPath(); g.c.ellipse(x, y, 92, 20, 0, .1, Math.PI - .1); g.ink_(null, '#ffd75e', 9); } else glow(9, g.ink); });
        const N = B ? [['Gas cloud', 'Gravity pulls it together'], ['Massive blue star', 'Burns bright, gone in millions of years'], ['Red supergiant', 'Fusing heavier elements, up to iron'], ['Supernova', 'The core collapses, the rest explodes'], ['Black hole', 'or a neutron star, if it’s less massive']] : [['Gas cloud', 'Gravity pulls it together'], ['Star like the Sun', 'Steady for about 10 billion years'], ['Red giant', 'Swells, perhaps swallowing Earth'], ['Planetary nebula', 'The outer layers drift away'], ['White dwarf', 'An Earth-sized ember, slowly cooling']];
        g.text(N[i][0], 180, 220, { big: 1, size: 34, col: g.a }); g.text(N[i][1], 180, 247, { size: 15 });
      }, ctl: [{ k: 'b', label: 'Star', opts: ['Like the Sun', 'Massive'], val: 0 }, { k: 'i', label: 'Stage', min: 0, max: 4, val: 1, fmt: v => `${v + 1} of 5` }] } }],
  q: { q: 'Why is it warmer in the UK in June than in December?', o: ['Our half of Earth tilts towards the Sun', 'Earth is closer to the Sun', 'The Sun burns hotter in summer', 'Earth spins more slowly'], why: 'The tilt gives us longer days and higher, more direct sunlight. Earth is actually a little further from the Sun in June.' } },
] });
