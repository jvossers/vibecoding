'use strict';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const calm = matchMedia('(prefers-reduced-motion:reduce)'), small = matchMedia('(max-width:1099px)');
const SAFE = 120; // seconds the agent waits for reply.txt

/* ---------- state: S is live; hist holds a snapshot per beat so the past can be replayed ---------- */
let S, lines, hist, pos, t, gen, parked, playing = true, speed = 1, src, done, flags;
const fresh = () => ({
  cap: '', phase: '', on: [], pk: null, ag: { m: 'idle' }, agst: '', build: { n: 0, st: 'idle' }, ex: {}, clock: 0,
  app: { s: 'launch', ...BASE }, apk: null, runs: [], ask: null, tool: {}, env: { helper: true, emu: true }, pane: 'term',
});
const say = (k, x) => lines.push({ k, x });
// One beat: apply a patch, then hold for d milliseconds.
function* beat(d, patch = {}) {
  Object.assign(S, { pk: null, tool: {}, on: [] }, patch);
  yield { d };
}
// Stop and wait for the developer. Returns the chosen option's id.
function* ask(opts, patch = {}) {
  Object.assign(S, { pk: null, tool: {}, on: ['term'], pane: 'term', agst: 'Waiting for you', ask: opts.map(o => ({ id: o.id, x: o.x, n: o.n })) }, patch);
  const id = yield { d: 0, wait: true };
  const o = opts.find(o => o.id === id);
  S.ask = null; say('u', '> ' + o.x);
  yield* beat(900, { on: ['term', 'agent'], pk: { w: ['you'], x: 'message' }, agst: 'Reading your message', cap: 'Your message goes through the terminal into the sandbox, where the agent runs.' });
  return id;
}

/* ---------- the story ---------- */
function* main() {
  say('p', 'PS C:\\dev\\jotter> sbx run claude --name phone-lab --static-mcp maestro');
  yield* beat(2600, { on: ['term'], cap: 'You start the agent from PowerShell on Windows. It runs in a Docker Sandbox, sealed off from the rest of your PC.' });
  say('o', 'Sandbox phone-lab is ready'); say('o', 'Workspace: C:\\dev\\jotter'); say('o', 'MCP server: maestro (on the Windows host)');
  yield* beat(1500, { on: ['agent'], pk: { w: ['you'], x: 'sbx run' } });
  say('a', '● Hi. What should I work on?');
  yield* taskLoop();
}
function* taskLoop() {
  for (;;) {
    const id = yield* ask(Object.entries(TASKS).map(([id, k]) => ({ id, x: k.chip, n: done[id] ? 'done, run again' : '' })),
      { phase: '', cap: S.runs.length ? 'Give the agent another task, or scrub back through what it did. The switches let you break things on purpose.' : 'Pick a task for the agent. The switches on the machine let you break things on purpose, now or while it works.' });
    yield* doTask(id);
  }
}

function* doTask(id) {
  const T = TASKS[id];
  if (done[id] || Object.keys(T.reset).some(k => src[k] !== T.reset[k])) {
    say('s', 'Simulation: the app has been put back to how it was before this task.'); delete done[id];
  }
  Object.assign(src, T.reset); Object.assign(S.app, T.reset, { s: 'launch', dark: false, saved: false, text: '', kb: false });
  S.runs = []; S.clock = 0; S.ex = {}; S.build = { n: S.build.n, st: 'idle' };
  say('a', '● ' + T.plan); say('o', 'This flow decides whether I\'m done:');
  T.flow.forEach(f => say('o', '- ' + f.c)); say('o', '- takeScreenshot');
  yield* beat(3000, { on: ['agent'], agst: 'Planning', ag: { m: 'flow', f: T.flow.map(f => ({ c: f.c, st: 'todo' })) }, cap: 'The agent writes down a pass condition before it changes anything, and keeps the same test for every attempt.' });
  say('a', '● May I use Maestro to run this on the emulator, without asking each time?');
  const go = yield* ask([{ id: 'yes', x: 'Yes, keep going until it passes' }, { id: 'no', x: 'No, leave it for now' }],
    { cap: 'You approve the test and the tools. After this the agent works on its own, and stops after three failed attempts.' });
  if (go === 'no') { say('a', '● OK. I haven\'t changed anything.'); return yield* beat(1200, { ag: { m: 'idle' } }); }

  let n = T.repro ? 0 : 1, verdict = null;
  for (;; n++) {
    if (n) yield* edit(T, n, verdict);
    yield* build(n);
    yield* install();
    verdict = yield* test(T, n);
    if (verdict.ok) break;
    if (n >= 3) {
      say('a', '● I\'m stopping after three failed attempts.'); say('o', verdict.see); say('o', T.stuck); say('o', 'The test is unchanged, and I didn\'t clear the app\'s data.');
      return yield* beat(5200, { phase: '', on: ['agent', 'term'], pane: 'term', agst: 'Stopped', pk: { w: ['youR'], x: 'report', r: 1 }, cap: 'Three attempts is the limit. The agent reports what it tried instead of weakening the test to get a pass.' });
    }
  }
  done[id] = true;
  say('g', '● Done. ' + T.done);
  say('o', `${S.runs.length} test runs, ${n} ${n === 1 ? 'attempt' : 'attempts'}, build ${S.build.n}`);
  say('o', `Tested on emulator-5554. Simulated time: ${Math.floor(S.clock / 60)} min ${S.clock % 60} s`);
  yield* beat(4500, { phase: '', on: ['agent', 'term'], pane: 'term', agst: 'Done', pk: { w: ['youR'], x: 'report', r: 1 }, cap: 'The same flow now passes and the screenshot looks right, so the agent reports back to you with evidence.' });
}

function* edit(T, n, v) {
  const e = T.edits[n - 1];
  say('a', '● ' + e.why);
  yield* beat(2300, { phase: 'edit', pane: 'map', on: ['agent'], agst: `Attempt ${n} of 3`, cap: v ? `Attempt ${n}. The agent uses what it saw on the screen to decide what to change.` : `Attempt ${n}. The agent works on the code inside the sandbox.` });
  say('t', `● ${e.file === 'shell' ? 'Run(rm -rf bin obj)' : `Update(${e.file})`}`);
  if (!(flags.stub && e.key)) e.go(src);
  S.clock += 25;
  yield* beat(3200, { on: ['agent'], ag: { m: 'diff', file: e.file, d: e.d }, cap: 'The change is small and aimed at one cause. The phone still has the old app until the agent builds and installs again.' });
}

function* build(n) {
  for (;;) {
    const num = S.build.n + 1;
    say('t', '● Run(dotnet build -f net10.0-android -t:SignAndroidPackage)');
    yield* beat(1100, { phase: 'build', pane: 'map', on: ['agent', 'build'], agst: 'Building', pk: { w: ['ab'], x: 'dotnet build' }, build: { n: num, st: 'run', a: 0, b: .15 }, cap: 'The build runs in the same Linux sandbox as the agent.' });
    const bad = flags.build;
    yield* beat(bad ? 1200 : 2200, { on: ['build'], build: { n: num, st: 'run', a: .15, b: bad ? .55 : 1 } });
    S.clock += bad ? 19 : 48;
    if (!bad) {
      S.apk = { ...src, n: num }; say('o', `Build ${num} succeeded, APK signed`);
      return yield* beat(1000, { on: ['agent'], build: { n: num, st: 'ok' }, pk: { w: ['abR'], x: 'succeeded', r: 1 } });
    }
    flags.build = false; say('e', 'error CS1002: ; expected');
    yield* beat(1400, { on: ['agent'], build: { n: num, st: 'bad' }, pk: { w: ['abR'], x: 'error CS1002', r: 1, e: 1 }, cap: 'The build failed, so there is no new APK. Testing now would only test the old app.' });
    say('a', '● The build failed, so I stopped before installing anything.');
    yield* ask([{ id: 'fix', x: 'Fix the error and carry on' }], { cap: 'The agent stops and tells you. Its instructions say never to test a stale APK.' });
    say('t', '● Update(Services/NoteStore.cs)'); S.clock += 12;
    yield* beat(2200, { phase: 'edit', pane: 'map', on: ['agent'], agst: 'Fixing the build', ag: { m: 'diff', file: 'Services/NoteStore.cs', d: [' public void Save(Note n) {', '-  notes.Add(n)', '+  notes.Add(n);', ' }'] }, cap: 'It fixes the compile error, then starts the build again.' });
  }
}

function* install() {
  for (;;) {
    const b = S.apk.n;
    say('t', '● Run(copy the APK to exchange/, then touch exchange/ready)');
    yield* beat(1500, { phase: 'install', pane: 'map', on: ['build', 'folder'], agst: 'Requesting an install', ex: {}, pk: { w: ['bx'], x: 'app.apk', f: 1 }, ag: { m: 'cmd', d: ['rm -f exchange/reply.txt', 'cp "$APK" exchange/app.tmp', 'mv exchange/app.tmp exchange/app.apk', 'touch exchange/ready'] }, cap: 'The agent can\'t reach the phone directly. It leaves the APK in a folder that both sides can see.' });
    S.ex = { apk: b, ready: true };
    yield* beat(900, { on: ['folder'], cap: 'The ready file is the signal. It appears only after the APK has been copied in full.' });
    let w = 0;
    while (!S.env.helper && w < SAFE) {
      w += 20; S.clock += 20;
      yield* beat(900, { on: ['agent'], agst: 'Waiting', ag: { m: 'wait', w }, cap: 'Nobody is watching the folder, because the PowerShell helper is stopped. Switch it back on, or let the wait run out.' });
    }
    if (!S.env.helper) {
      say('e', `No reply.txt after ${SAFE} seconds`); say('a', '● The install timed out, so I stopped. Is the PowerShell helper running on Windows?');
      yield* ask([{ id: 'go', x: 'The helper is running again. Try once more.' }], { cap: 'The agent can\'t start the helper itself, because it runs on Windows. It has to ask you.' });
      S.env.helper = true; continue;
    }
    S.ex = { apk: b };
    yield* beat(1200, { on: ['folder', 'helper'], agst: 'Waiting for reply.txt', ag: { m: 'wait', w }, pk: { w: ['xh'], x: 'ready' }, tool: { helper: 'Found ready. Checking app.apk' }, cap: 'The helper on Windows notices the request. It can do only one thing: install this file on this emulator.' });
    yield* beat(1000, { on: ['helper', 'adb'], pk: { w: ['ha'], x: 'install -r' }, tool: { adb: 'adb -s emulator-5554 install -r app.apk' } });
    S.clock += 9;
    const ok = S.env.emu;
    if (ok) {
      yield* beat(1300, { on: ['adb', 'phone'], pane: 'phone', pk: { w: ['ap'], x: 'app.apk', f: 1 }, tool: { adb: 'Installing on emulator-5554' }, cap: 'ADB puts the new build on the emulator. The app\'s saved data stays.' });
      const { n, ...v } = S.apk; S.app = { ...S.app, ...v, s: 'launch', dark: false, kb: false, text: '', saved: false, inst: n };
    }
    S.ex = { apk: b, reply: ok ? 'OK' : 'ERROR' };
    say(ok ? 'o' : 'e', ok ? 'reply.txt: OK' : "reply.txt: ERROR Install failed: device 'emulator-5554' not found");
    yield* beat(1500, { on: ['folder', 'agent'], pane: 'map', pk: { w: ['hxR', 'xaR'], x: ok ? 'OK' : 'ERROR', r: 1, e: !ok }, cap: ok ? 'The answer comes back through the same folder. The agent tests only after it reads OK.' : 'ADB can\'t find the emulator, and the error comes back through the folder.' });
    if (ok) return;
    say('a', '● The emulator isn\'t there, so I stopped. This is a connection problem. The app isn\'t at fault.');
    yield* ask([{ id: 'go', x: 'The emulator is back on. Try again.' }], { cap: 'The emulator runs on Windows, so only you can start it. The agent doesn\'t count this as a failed attempt.' });
    S.env.emu = true;
  }
}

function* test(T, n) {
  retry: for (;;) {
    const f = T.flow.map(f => ({ c: f.c, st: 'todo' })), F = () => ({ m: 'flow', f: f.map(x => ({ ...x })) });
    say('t', '● maestro: run_flow (inline YAML)');
    yield* beat(1500, { phase: 'test', pane: 'map', on: ['agent', 'gate', 'maestro'], agst: 'Testing', ag: F(), pk: { w: ['ag', 'gm'], x: 'run_flow' }, tool: { gate: 'Passing run_flow to maestro' }, cap: 'The agent sends the test through the MCP gateway, its second way out of the sandbox.' });
    if (S.env.emu) yield* beat(1300, { on: ['maestro', 'adb', 'driver'], pk: { w: ['ma', 'ad'], x: 'flow' }, tool: { maestro: 'Running the flow', adb: 'Tunnel to emulator-5554' }, cap: 'Maestro connects through ADB to a small driver inside Android, which taps and types like a person would.' });
    let fail = null, lost = false;
    for (let i = 0; i < T.flow.length; i++) {
      const st = T.flow[i];
      if (!S.env.emu) { lost = true; break; }
      f[i].st = 'run';
      const bad = st.ok && !st.ok(S.app);
      S.app = { ...S.app, tap: bad ? null : st.tap };
      yield* beat(n > 1 ? 750 : 1000, { pane: 'phone', on: ['driver', 'phone'], ag: F(), pk: st.tap && !bad ? { w: ['dp'], x: 'tap' } : null, tool: { driver: st.c, maestro: `Step ${i + 1} of ${T.flow.length}` }, cap: st.c.startsWith('assert') ? 'Maestro checks the screen for what should be there.' : 'Maestro drives the real app on the emulator, one step at a time.' });
      S.clock += 2;
      if (!S.env.emu) { lost = true; break; }
      if (bad) { f[i].st = 'no'; fail = st; break; }
      f[i].st = 'ok'; S.app = { ...S.app, ...st.go, tap: null };
      yield* beat(n > 1 ? 350 : 500, { on: ['phone'], ag: F(), tool: { driver: st.c } });
    }
    if (lost) {
      say('e', 'No connected device found');
      yield* beat(1400, { on: ['maestro', 'agent'], pane: 'map', pk: { w: ['mgR', 'gaR'], x: 'no device', r: 1, e: 1 }, cap: 'Maestro has lost the emulator. That says nothing about whether the app works.' });
      say('a', '● I lost the emulator during the test, so I stopped. This is a connection problem. The app isn\'t at fault.');
      yield* ask([{ id: 'go', x: 'The emulator is back on. Run the test again.' }], { cap: 'A connection error is not an app defect, so the agent changes no code and waits for you.' });
      S.env.emu = true; continue retry;
    }
    say(fail ? 'e' : 'o', fail ? 'Failed at ' + fail.c : 'All steps passed'); if (fail) say('e', fail.err);
    const shot = { ...S.app, tap: null };
    say('t', '● maestro: take_screenshot');
    yield* beat(2800, { phase: 'look', pane: 'map', on: ['phone', 'agent'], agst: 'Fetching the screen', ag: F(), pk: { w: ['pdR', 'daR', 'amR', 'mgR', 'gaR'], shot, r: 1 }, cap: fail ? 'The check failed. The agent asks for a screenshot to find out why.' : 'Every step passed. The agent still asks for a screenshot, because passing checks can miss things.' });
    const v = T.judge(S.app, n); S.clock += 11;
    S.runs = [...S.runs, { shot, ok: !!v.ok, tag: v.tag }];
    say(v.ok ? 'g' : 'a', '● ' + v.see); say('o', v.why);
    yield* beat(5000, { on: ['agent'], agst: 'Looking at the screen', ag: { m: 'look', shot: { ...shot, mark: v.mark, good: !!v.ok }, v }, cap: v.ok ? 'The agent compares the screenshot with what you asked for. This time they match.' : 'The agent looks at the same screen you can see, and works out what kind of problem it has.' });
    return v;
  }
}

/* ---------- engine ---------- */
function snap(b) {
  const c = structuredClone(S); c.len = lines.length; c.from = hist.length ? hist.at(-1).len : 0; c.d = b.d; c.wait = !!b.wait; hist.push(c);
}
function advance(val) { // run the story on by one beat, at the live edge
  const r = gen.next(val); if (r.done) return; snap(r.value); pos = hist.length - 1; t = 0;
}
const live = () => pos === hist.length - 1, H = () => hist[pos];
function forward() { if (!live()) { pos++; t = 0; } else if (!H().wait) advance(); }
function answer(id) { toLive(); parked ? resume(id) : advance(id); setPlay(true); render(); }
function toLive() { pos = hist.length - 1; t = H().d; }
function interrupt() {
  toLive(); if (H().wait) return;
  say('s', 'You pressed Esc'); say('a', '● Stopped. Nothing is running. Tell me when to carry on.');
  parked = { gen, phase: S.phase, pane: S.pane };
  gen = (function* () { yield* ask([{ id: 'go', x: 'Carry on' }, { id: 'drop', x: 'Drop this task' }], { cap: 'You can interrupt at any moment. The agent picks up where it stopped, or drops the task.' }); })();
  advance(); render();
}
function resume(id) {
  const p = parked; parked = null;
  if (id === 'drop') {
    S.ask = null; say('u', '> Drop this task'); say('a', '● OK, I\'ve dropped it. What next?');
    S.ag = { m: 'idle' }; gen = taskLoop(); advance(); return;
  }
  const g = gen; // finish echoing the reply, then hand back to the paused story
  gen = (function* () { let r = g.next('go'); while (!r.done) { yield r.value; r = g.next(); } S.phase = p.phase; S.pane = p.pane; gen = p.gen; const q = p.gen.next(); if (!q.done) yield q.value; })();
  advance();
}
function setPlay(v) { playing = v; last = 0; }
function reset() {
  S = fresh(); lines = []; hist = []; pos = -1; t = 0; parked = null; src = { ...BASE }; done = {}; flags = { build: false, stub: $('#f-stub').checked };
  log.textContent = ''; gen = main(); advance(); setPlay(true); render();
}

/* ---------- drawing ---------- */
const cache = new Map();
function html(el, h) { if (cache.get(el) !== h) { cache.set(el, h); el.innerHTML = h; return true; } }
function screen(a, emuOn = true) {
  const E = (id, cls, x) => `<div class="el ${cls} ${a.tap === id ? 'tap' : ''} ${a.mark === id ? (a.good ? 'good' : 'mark') : ''}">${x}</div>`;
  const sb = '<div class="sb"><span>9:41</span><span>5G</span></div>';
  if (!emuOn) return '<div class="scr offs"><p>Emulator is off</p></div>';
  if (a.s === 'launch') return `<div class="scr launch">${sb}<div class="clock">9:41</div><div class="ic"><div class="logo">J</div>Jotter</div></div>`;
  const cls = 'scr' + (a.dark ? ' dark' : '') + (a.ink ? ' ink' : '');
  let b = '';
  if (a.s === 'home') b = `<div class="bar2">Jotter${E('Settings', 'lnk', 'Settings')}</div>${a.saved ? E('saved', 'row', 'Buy oat milk') : ''}<div class="row">Call the dentist</div><div class="row">Book train to York</div>${E('New', 'big', 'New note')}`;
  if (a.s === 'settings') b = `<div class="bar2">Settings</div><div class="row">Notifications<span>On</span></div>${a.dsw ? `<div class="row">Appearance${E('Dark', 'tog' + (a.dark ? ' y' : ''), '')}</div>` : ''}${E('About', 'row', '<span>About</span><span>›</span>')}`;
  if (a.s === 'about') b = `<div class="bar2">About</div><div class="ver"><div class="logo">J</div><b>Jotter</b><br>${E('ver', '', 'Version ' + a.ver)}</div>`;
  if (a.s === 'note') {
    const kb = a.kb ? E('kb', 'kb' + (a.resize ? '' : ' over'), ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'].map(r => '<div>' + [...r].map(c => `<b>${c}</b>`).join('') + '</div>').join('') + '<div><b class="sp">&nbsp;</b></div>') : '';
    b = `<div class="bar2">New note</div>${E('area', 'area', a.text ? esc(a.text) : '<span class="ph">Write something</span>')}${E('Save', 'big save', 'Save')}${kb}`;
  }
  return `<div class="${cls}">${sb}${b}</div>`;
}
const shot = (a, k, on) => `<div class="shot" style="width:${252 * k}px;height:${520 * k}px">${screen(a, on).replace('<div class="', `<div style="transform:scale(${k})" class="`)}</div>`;
const code = (d, f) => `<div class="code">${f ? `<div class="f">${esc(f)}</div>` : ''}${d.map(l => `<div class="${l[0] === '+' ? 'add' : l[0] === '-' ? 'del' : ''}">${esc(l)}</div>`).join('')}</div>`;

let phoneK = 1, wires = {};
const log = $('#log');
function render() {
  const h = H(), a = h.ag;
  $('#agst').textContent = h.agst;
  html($('#agbody'), a.m === 'idle' ? '<p>Waiting for a task.</p>' : a.m === 'diff' ? code(a.d, a.file) : a.m === 'cmd' ? code(a.d)
    : a.m === 'flow' ? `<div class="code"><div class="f">Test flow</div>${a.f.map(x => `<div class="st ${x.st}">${esc(x.c)}</div>`).join('')}</div>`
    : a.m === 'wait' ? `<p>Waiting for <span class="mono">reply.txt</span></p><div class="bar"><i style="width:${a.w / SAFE * 100}%"></i></div><p>${a.w} of ${SAFE} seconds</p>`
    : `<div class="look">${shot(a.shot, Math.max(.2, Math.min(.5, ($('#agbody').clientHeight - 2) / 520, $('#agbody').clientWidth * (small.matches ? .3 : .45) / 252)))}<div><b>${esc(a.v.see)}</b><p>${esc(a.v.why)}</p><p class="v ${a.v.ok ? 'ok' : ''}">${a.v.ok ? 'Matches the request' : 'Not done yet'}</p></div></div>`);
  if (a.m === 'flow') { const c = $('#agbody .code'), r = c.querySelector('.run,.no'); if (r) c.scrollTop = r.offsetTop - c.offsetTop - c.clientHeight / 2; }
  const b = h.build;
  html($('#bbody'), b.st === 'idle' ? '<p>No build running.</p>' : `<p><b>Build ${b.n}</b> ${b.st === 'run' ? 'running' : b.st === 'ok' ? 'succeeded' : 'failed'}</p><div class="bar ${b.st === 'bad' ? 'bad' : ''}"><i style="width:${b.st === 'ok' ? 100 : b.st === 'bad' ? 55 : b.a * 100}%"></i></div>${b.st === 'bad' ? '<p class="errt">error CS1002: ; expected</p>' : b.st === 'ok' ? '<p class="mono">Jotter-Signed.apk</p>' : ''}`);
  html($('#files'), (h.ex.apk ? `<span>app.apk</span>` : '') + (h.ex.ready ? '<span>ready</span>' : '') + (h.ex.reply ? `<span class="${h.ex.reply === 'OK' ? 'ok' : 'er'}">reply.txt: ${h.ex.reply}</span>` : '') || '<em>Empty</em>');
  const tip = { gate: 'Routes the agent\'s tool calls', maestro: 'Runs the test flow', helper: h.env.helper ? 'Watches exchange for a request' : 'Not watching', adb: 'The one way onto the emulator', driver: 'Taps and types inside Android' };
  for (const k in tip) $('#t-' + k).textContent = h.tool[k] || tip[k];
  $('[data-n=helper]').classList.toggle('off', !h.env.helper); $('#f-helper').checked = h.env.helper; $('#l-helper').textContent = h.env.helper ? 'Running' : 'Stopped';
  $('#f-emu').checked = h.env.emu; $('#l-emu').textContent = h.env.emu ? 'On' : 'Off'; $('#f-build').checked = flags.build;
  html($('#screen'), shot(h.app, phoneK, h.env.emu));
  $$('[data-n]').forEach(e => e.classList.toggle('on', h.on.includes(e.dataset.n) && !h.wait));
  for (const k in wires) wires[k].el.classList.toggle('on', !!h.pk && h.pk.w.includes(k));
  html($('#packet'), !h.pk ? '' : h.pk.shot ? `<span class="pk shotp">${shot(h.pk.shot, .17)}</span>` : `<span class="pk ${h.pk.e ? 'e' : h.pk.r ? 'r' : ''}">${esc(h.pk.x)}</span>`);
  $$('#phases li').forEach(l => { const c = l.dataset.p === h.phase; l.classList.toggle('cur', c); c ? l.setAttribute('aria-current', 'step') : l.removeAttribute('aria-current'); });
  $('#cap').textContent = h.cap;
  if (html($('#film'), h.runs.map((r, i) => `<figure class="${r.ok ? 'p' : ''}">${shot(r.shot, .17)}<figcaption>Run ${i + 1}<br>${esc(r.tag)}</figcaption></figure>`).join('') || (small.matches ? '' : '<p>A screenshot from each test run will collect here.</p>'))) { $('#film').scrollLeft = 1e4; }
  if (html($('#chips'), live() && h.ask ? h.ask.map(o => `<button data-id="${o.id}">${esc(o.x)}${o.n ? `<small>${o.n}</small>` : ''}</button>`).join('') : '')) log.scrollTop = 1e6;
  $('#stop').disabled = h.wait && live();
  $('#inp').placeholder = h.ask && live() ? 'Pick a reply or type one' : 'Esc to interrupt';
  const sc = $('#scrub'); sc.max = hist.length - 1; sc.value = pos; sc.setAttribute('aria-valuetext', `Step ${pos + 1} of ${hist.length}`);
  $('#back').disabled = pos === 0; $('#next').disabled = live() && h.wait;
  const idle = !playing || (live() && h.wait);
  $('#play').setAttribute('aria-label', idle ? 'Play' : 'Pause'); $('#play').disabled = live() && h.wait;
  html($('#play'), `<svg viewBox="0 0 20 20"><path d="${idle ? 'M5 3v14l12-7z' : 'M5 3h4v14H5zM11 3h4v14h-4z'}"/></svg>`);
  if (small.matches && $('#follow').checked) view(h.pane);
  text(); frame();
}
function text() { // terminal lines, with the newest ones typed out
  const h = H(), stick = log.scrollHeight - log.scrollTop - log.clientHeight < 60;
  while (log.children.length > h.len) log.lastChild.remove();
  let total = 0; for (let i = h.from; i < h.len; i++) total += lines[i].x.length;
  let left = calm.matches || !h.d ? 1e9 : total * Math.min(1, t / Math.min(h.d * .75, 300 + total * 22));
  for (let i = 0; i < h.len; i++) {
    let e = log.children[i]; if (!e) { e = document.createElement('div'); log.append(e); }
    const l = lines[i], x = i < h.from ? l.x : l.x.slice(0, Math.max(0, Math.ceil(left)));
    if (i >= h.from) left -= l.x.length;
    if (e.className !== l.k) e.className = l.k;
    if (e.textContent !== x) e.textContent = x;
    e.hidden = !x;
  }
  if (stick) log.scrollTop = 1e6;
}
function frame() { // things that move within a beat
  const h = H(), p = h.d ? Math.min(1, t / h.d) : 1, q = calm.matches ? 1 : p;
  if (h.build.st === 'run') { const i = $('#bbody .bar i'); if (i) i.style.width = (h.build.a + (h.build.b - h.build.a) * p) * 100 + '%'; }
  const el = $('#packet'), pts = h.pk ? h.pk.w.flatMap(w => wires[w]?.pts || []) : [];
  if (pts.length < 2 || (h.wait)) { el.style.visibility = 'hidden'; return; }
  const seg = []; let L = 0;
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); L += d; }
  const e = Math.min(1, q / .88); let d = L * (e * e * (3 - 2 * e)), i = 0;
  while (i < seg.length - 1 && d > seg[i]) d -= seg[i++];
  const r = seg[i] ? d / seg[i] : 0, half = el.firstChild ? el.firstChild.offsetWidth / 2 : 0;
  const x = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * r, y = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * r;
  el.style.visibility = 'visible'; el.style.transform = `translate(${Math.max(half, Math.min($('#stage').clientWidth - half, x))}px,${y}px)`;
}

/* wires: [from, to, axis, position along the edge (0-1 of `by`), by, result?] */
const W = {
  you: ['term', 'agent', 'h', .35, 'agent'], youR: ['agent', 'term', 'h', .6, 'agent', 1],
  ab: ['agent', 'build', 'h', .35, 'build'], abR: ['build', 'agent', 'h', .6, 'build', 1],
  ag: ['agent', 'gate', 'v', .25, 'gate'], gaR: ['gate', 'agent', 'v', .6, 'gate', 1],
  gm: ['gate', 'maestro', 'v', .25, 'gate'], mgR: ['maestro', 'gate', 'v', .6, 'gate', 1],
  ma: ['maestro', 'adb', 'v', .25, 'gate'], amR: ['adb', 'maestro', 'v', .6, 'gate', 1],
  bx: ['build', 'folder', 'v', .6, 'build'], xaR: ['folder', 'agent', 'v', .12, 'folder', 1],
  xh: ['folder', 'helper', 'v', .7, 'folder'], hxR: ['helper', 'folder', 'v', .3, 'folder', 1],
  ha: ['helper', 'adb', 'v', .7, 'folder'],
  ap: ['adb', 'phone', 'up', .86, 'adb'], ad: ['adb', 'driver', 'h', .4, 'driver'], daR: ['driver', 'adb', 'h', .75, 'driver', 1],
  dp: ['driver', 'phone', 'v', .4, 'driver'], pdR: ['phone', 'driver', 'v', .6, 'driver', 1],
};
function layout() {
  const bx = $('#phonebox'), film = $('#film');
  const home = small.matches ? bx : $('footer'); if (film.parentNode !== home) home.append(film);
  if (bx.clientHeight) phoneK = Math.max(.3, Math.min(1.25, (bx.clientHeight - 20) / 520, (bx.clientWidth - 20 - (small.matches ? 90 : 0)) / 252));
  html($('#screen'), shot(H().app, phoneK, H().env.emu));
  const o = $('#stage').getBoundingClientRect(), R = {}, svg = $('#wires');
  $$('[data-n]').forEach(e => { const r = e.getBoundingClientRect(); if (r.width) R[e.dataset.n] = { l: r.left - o.left, r: r.right - o.left, t: r.top - o.top, b: r.bottom - o.top }; });
  svg.textContent = ''; wires = {};
  for (const k in W) {
    const [f, g, ax, q, by, res] = W[k], A = R[f], B = R[g], C = R[by]; if (!A || !B || !C) continue;
    let pts;
    if (ax === 'v') {
      let x = C.l + (C.r - C.l) * q; const down = A.t < B.t, lo = Math.max(A.l, B.l) + 8, hi = Math.min(A.r, B.r) - 8; x = Math.max(lo, Math.min(hi, x));
      pts = [[x, down ? A.b : A.t], [x, down ? B.t : B.b]];
    } else if (ax === 'h') {
      let y = C.t + (C.b - C.t) * q; const right = A.l < B.l, lo = Math.max(A.t, B.t) + 6, hi = Math.min(A.b, B.b) - 6;
      if (lo < hi) { y = Math.max(lo, Math.min(hi, y)); pts = [[right ? A.r : A.l, y], [right ? B.l : B.r, y]]; }
      else { const ya = A.t + (A.b - A.t) * q, yb = B.t + (B.b - B.t) * q, xa = right ? A.r : A.l, xb = right ? B.l : B.r, m = (xa + xb) / 2; pts = [[xa, ya], [m, ya], [m, yb], [xb, yb]]; }
    } else { // adb: out to the gutter, up, and into the phone
      const gx = A.r + 14, y = A.t + 9, py = B.t + (B.b - B.t) * .7; pts = [[A.r, y], [gx, y], [gx, py], [B.l, py]];
    }
    const el = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    el.setAttribute('d', 'M' + pts.map(p => p.map(n => n.toFixed(1)).join(' ')).join('L')); if (res) el.classList.add('r');
    svg.append(el); wires[k] = { pts, el };
  }
}
function view(v) {
  const s = $('#stage'); if (s.dataset.view === v) return;
  s.dataset.view = v; $$('.tabs [role=tab]').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === v)); layout();
  for (const k in wires) wires[k].el.classList.toggle('on', !!H().pk && H().pk.w.includes(k));
  log.scrollTop = 1e6;
}

/* ---------- controls ---------- */
$('#chips').onclick = e => { const b = e.target.closest('button'); if (b) answer(b.dataset.id); };
$('#form').onsubmit = e => {
  e.preventDefault(); const v = $('#inp').value.trim(); if (!v) return; $('#inp').value = ''; toLive();
  const h = H();
  if (!h.wait) { if (/^(stop|wait|esc|pause|cancel|hold)/i.test(v)) return interrupt(); }
  else {
    const opts = h.ask, i = +v - 1;
    const hit = opts[i] || opts.find(o => o.x.toLowerCase() === v.toLowerCase()) || opts.find(o => TASKS[o.id] && TASKS[o.id].words.test(v))
      || (/^(n|no|drop|cancel|leave)\b/i.test(v) ? opts.find(o => o.id === 'no' || o.id === 'drop') : /^(y|yes|ok|okay|go|sure|carry|continue|try|retry|fix|keep|run|resume)\b/i.test(v) && !TASKS[opts[0].id] ? opts[0] : null);
    if (hit) return answer(hit.id);
  }
  say('u', '> ' + v); say('s', h.wait ? 'Simulation: this agent is scripted, so it only understands the replies listed below.' : 'Simulation: the agent is busy. Type stop or press Esc to interrupt it.');
  h.len = lines.length; render(); log.scrollTop = 1e6;
};
$('#stop').onclick = interrupt;
$('#play').onclick = () => { setPlay(!playing); render(); };
$('#back').onclick = () => { if (pos) { setPlay(false); pos--; t = H().d; render(); } };
$('#next').onclick = () => { setPlay(false); forward(); t = H().d; render(); };
$('#scrub').oninput = e => { setPlay(false); pos = +e.target.value; t = H().d; render(); };
$('#speed').onclick = e => { speed = { 1: 2, 2: 4, 4: .5, .5: 1 }[speed]; e.target.textContent = (speed === .5 ? '½' : speed) + '×'; };
$('#reset').onclick = reset;
$('#f-build').onchange = e => { flags.build = e.target.checked; };
$('#f-stub').onchange = e => { flags.stub = e.target.checked; };
for (const k of ['helper', 'emu']) $('#f-' + k).onchange = e => { // a switch changes the machine right now
  const v = e.target.checked; if (!live()) toLive();
  S.env[k] = v; H().env[k] = v;
  if (k === 'emu' && v) { S.app = { ...S.app, s: 'launch', kb: false, dark: false, tap: null }; H().app = { ...S.app }; }
  render();
};
$$('.tabs [role=tab]').forEach(b => b.onclick = () => { $('#follow').checked = false; view(b.dataset.tab); });
$('#follow').onchange = () => render();
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') return interrupt();
  if (e.target.closest('input,button,#log') || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === ' ') { e.preventDefault(); if (!$('#play').disabled) $('#play').click(); }
  if (e.key === 'ArrowLeft') $('#back').click(); if (e.key === 'ArrowRight') $('#next').click();
});
let last = 0;
function tick(now) {
  const dt = last ? Math.min(100, now - last) : 0; last = now;
  const h = H();
  if (playing && !(live() && h.wait)) {
    t += dt * speed;
    if (t >= h.d) { forward(); render(); } else { text(); frame(); }
  }
  requestAnimationFrame(tick);
}
new ResizeObserver(() => { layout(); render(); }).observe($('#stage'));
reset(); if (!$('#stage').dataset.view) view('term'); layout(); render(); document.fonts?.ready.then(() => { layout(); render(); });
requestAnimationFrame(tick);
