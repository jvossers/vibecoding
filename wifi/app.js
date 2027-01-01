'use strict';
/* Two halves. W is the simulated home (the truth). The app half may only learn about W by running a check,
   so every conclusion comes from readings, never from peeking at the simulation's switches. */

const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const rnd = (a, b) => a + Math.random() * (b - a);
const median = a => { const s = [...a].sort((x, y) => x - y); return s.length ? s[s.length >> 1] : null; };
const cap = s => s[0].toUpperCase() + s.slice(1);

/* ================= icons ================= */
const P = {
  call: 'M3 7h11v10H3zM14 11l6-3.5v9L14 13', play: 'M4 5h16v14H4zM10 9l5 3-5 3z', drop: 'M4 9q8-7 16 0M7.5 13q4.500-3.500 9 0M12 17.500v.01M4 20L20 4',
  blank: 'M6 3h12v18H6zM9.500 9.500l5 5M14.500 9.500l-5 5', rooms: 'M4 11l8-7 8 7v9H4zM12 20v-7M4 13h16', quick: 'M12 4a8 8 0 1 0 .01 0M12 8v4l3 2',
  next: 'M9 5l7 7-7 7', back: 'M15 5l-7 7 7 7', down: 'M5 9l7 7 7-7', check: 'M12 3a9 9 0 1 0 .01 0M8 12l3 3 5-6', tick: 'M5 12l5 5 9-10',
  saved: 'M6 4h12v16l-6-4-6 4z', lock: 'M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3', phone: 'M7 3h10v18H7zM11 18h2', router: 'M3 14h18v6H3zM7 17h.01M11 17h.01M17 14V5M14 7q3-4 6 0',
  globe: 'M12 3a9 9 0 1 0 .01 0M3 12h18M12 3c-5 5-5 13 0 18M12 3c5 5 5 13 0 18', pin: 'M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11zM12 8a2 2 0 1 0 .01 0',
  walk: 'M12 4a1.500 1.500 0 1 0 .01 0M12 9l-1 5 3 3 1 4M11 14l-2 7M8 12l4-3 3 3', q: 'M12 3a9 9 0 1 0 .01 0M9.500 9.500a2.500 2.500 0 1 1 3.500 2.500c-.7.4-1 .8-1 1.500M12 17v.01',
  info: 'M12 3a9 9 0 1 0 .01 0M12 11v6M12 7.500v.01', near: 'M8 12a4 4 0 1 0 8 0 4 4 0 0 0-8 0M5 6a9 9 0 0 0 0 12M19 6a9 9 0 0 1 0 12', load: 'M12 15V4M7 9l5-5 5 5M4 20h16', share: 'M12 15V3M8 7l4-4 4 4M5 12v8h14v-8',
  wifi: 'M3 9.500q9-8 18 0M6.500 13.500q5.500-5 11 0M10 17.500q2-1.800 4 0', x: 'M6 6l12 12M18 6L6 18', mail: 'M3 6h18v12H3zM3 7l9 7 9-7', msg: 'M4 5h16v11H10l-5 4v-4H4z', note: 'M6 3h12v18H6zM9 8h6M9 12h6M9 16h3', home: 'M4 11l8-7 8 7v9H4z', work: 'M4 8h16v11H4zM9 8V5h6v3', guest: 'M6 3h10v18H6zM13 12h.01M16 21h3'
};
const ic = (n, c = '') => `<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg>`;
const SCOPE = {
  phone: ['phone', 'Stays on this phone'], router: ['router', 'Contacts your router'], net: ['globe', 'Uses the internet']
};
const scope = s => `<span class="scope s-${s}">${ic(SCOPE[s][0])}${SCOPE[s][1]}</span>`;

/* ================= signal as lamplight ================= */
const strength = v => clamp((v + 88) / 46, .04, 1);
const word = v => v > -60 ? 'Strong' : v > -70 ? 'Good' : v > -76 ? 'Weak' : 'Very weak';
const weak = v => v <= -70;
let lampId = 0;
function lamp(v) {
  const s = strength(v), lit = v > -60 ? 4 : v > -70 ? 3 : v > -76 ? 2 : 1, id = 'lg' + (++lampId);
  return `<svg class="lamp" viewBox="0 0 160 190" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd877"/><stop offset=".55" stop-color="#ffc440" stop-opacity=".38"/><stop offset="1" stop-color="#ffc440" stop-opacity="0"/></linearGradient></defs>
  <path class="cone" d="M52 62L4 186H156L108 62Z" fill="url(#${id})" opacity="${s}"/>
  ${[0, 1, 2, 3].map(i => { const w = 15 + i * 13, y = 86 + i * 21; return `<path class="arc" d="M${80 - w} ${y}Q80 ${y + 10 + i * 5} ${80 + w} ${y}" fill="none" stroke="${i < lit ? '#ffdd85' : '#7f8fbd'}" stroke-width="${i < lit ? 4.5 : 2.5}" ${i < lit ? '' : 'stroke-dasharray="2 7"'} stroke-linecap="round"/>`; }).join('')}
  <path d="M80 0V32" stroke="#8b9ac6" stroke-width="2.500"/><ellipse cx="80" cy="62" rx="17" ry="8" fill="#fff3cf" opacity="${.25 + s * .75}"/>
  <path d="M44 62a36 32 0 0 1 72 0z" fill="#ffc440"/><path d="M73 31h14v-6H73z" fill="#ffc440"/></svg>`;
}

/* ================= the simulated home ================= */
const ROOMS = {
  bedroom: { n: 'Bedroom', x: 80, y: 190, w: 205, h: 145, px: 200, db: -80 },
  landing: { n: 'Doorway desk', x: 289, y: 190, w: 152, h: 145, px: 400, db: -65 },
  spare: { n: 'Spare room', x: 445, y: 190, w: 195, h: 145, px: 480, db: -57 },
  back: { n: 'Back room sofa', x: 80, y: 339, w: 205, h: 145, px: 245, db: -76 },
  kitchen: { n: 'Kitchen', x: 289, y: 339, w: 152, h: 145, px: 352, db: -63 },
  living: { n: 'Living room', x: 445, y: 339, w: 195, h: 145, px: 500, db: -41 }
};
const W0 = { place: 'bedroom', net: 'home', signedIn: false, upload: false, bloat: true, fault: false, mute: false, vpn: false, loc: true, morning: false };
let W = { ...W0 }, cur = ROOMS.bedroom.db, display = { big: false, dark: matchMedia('(prefers-color-scheme:dark)').matches };

const STORIES = {
  free: ['Free play', 'A weak bedroom, a strong living room and nothing else wrong. Change anything below and see whether the app notices.', {}],
  sam: ['Poor signal upstairs', 'You’re in the bedroom and the last app you tried wanted every permission. Start with “Some rooms are worse than others”, and refuse whatever you like.', { place: 'bedroom' }],
  priya: ['Calls freeze, full bars', 'You work in the spare room. Your signal is fine, but calls freeze when somebody uploads big files. Nobody is uploading right now.', { place: 'spare' }],
  alex: ['Connected, nothing loads', 'You’re staying in a holiday cottage and have joined its guest Wi-Fi. Nothing loads.', { place: 'kitchen', net: 'guest', morning: true }],
  jo: ['About to buy a mesh kit', 'Streaming buffers on the back room sofa. What you’ll notice: it buffers beside the router too. Another streaming service plays fine, and so does the same video on a tablet.', { place: 'back' }],
  morgan: ['Evening dropouts', 'It’s morning and all is well. Run a check and save it. Then switch to Evening, turn on the broadband fault, and check again to compare.', { place: 'living', morning: true }]
};
let story = 'free';

function houseSVG() {
  const r = Object.entries(ROOMS).map(([k, o]) => `<g class="room" data-a="go" data-v="${k}" role="button" tabindex="0" aria-label="Walk to: ${o.n}">
    <rect x="${o.x}" y="${o.y}" width="${o.w}" height="${o.h}" fill="#26355f"/>
    <rect class="lit" x="${o.x}" y="${o.y}" width="${o.w}" height="${o.h}" fill="url(#pool)" opacity="${strength(o.db)}"/>
    <g opacity=".9">${FURN[k]}</g>
    <text x="${o.x + 12}" y="${o.y + 22}">${o.n}</text>
    <rect class="hover" x="${o.x + 2}" y="${o.y + 2}" width="${o.w - 4}" height="${o.h - 4}" fill="none" stroke="#fff" stroke-width="3" rx="2"/></g>`).join('');
  return `<svg viewBox="30 36 660 468" role="group" aria-label="Cutaway of the house">
  <defs><radialGradient id="pool" gradientUnits="userSpaceOnUse" cx="585" cy="385" r="640"><stop offset="0" stop-color="#fff0bd"/><stop offset=".25" stop-color="#ffcf63"/><stop offset=".7" stop-color="#dd9440"/><stop offset="1" stop-color="#a8683f"/></radialGradient>
  <clipPath id="hc"><path d="M80 190H640V484H80z"/></clipPath></defs>
  <path d="M500 70h42v90h-42z" fill="#4c3a4e"/><path d="M36 190L360 48 684 190z" fill="#6b4257"/><path d="M36 190L360 48 684 190h-30L360 66 66 190z" fill="#8d566a"/>
  <circle cx="360" cy="134" r="22" fill="#26355f" stroke="#e8dfd8" stroke-width="6"/><path d="M360 114v40M340 134h40" stroke="#e8dfd8" stroke-width="3"/>
  <path d="M70 188H650V492H70z" fill="#e8dfd8"/>${r}
  <g clip-path="url(#hc)" fill="none" stroke="#fff6d8" stroke-width="2.500" pointer-events="none"><circle class="ripple" cx="585" cy="400" r="480"/><circle class="ripple" cx="585" cy="400" r="480"/><circle class="ripple" cx="585" cy="400" r="480"/></g>
  <g pointer-events="none"><path d="M585 339v34" stroke="#57432f" stroke-width="2.500"/><path d="M561 394a24 21 0 0 1 48 0z" fill="#b93e2c"/><ellipse cx="585" cy="395" rx="13" ry="5" fill="#fffbe8"/>
  <rect x="562" y="442" width="50" height="11" rx="4" fill="#172140"/><path d="M569 442v-15M605 442v-15" stroke="#172140" stroke-width="3" stroke-linecap="round"/><circle cx="572" cy="447.500" r="1.800" fill="#ffc440"/><circle cx="579" cy="447.500" r="1.800" fill="#ffc440"/>
  <g id="ups" transform="translate(582 262)" stroke="#172140" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"><path class="upl" d="M-7 0l7-7 7 7"/><path class="upl" d="M-7 0l7-7 7 7"/><path class="upl" d="M-7 0l7-7 7 7"/></g>
  <path d="M30 492H690V504H30z" fill="#2c4a46"/></g>
  <g id="person"><ellipse cx="0" cy="0" rx="17" ry="3.500" fill="#0b1226" opacity=".35"/><path d="M-5-2l1-32M6-2L4-34" stroke="#172140" stroke-width="7" stroke-linecap="round"/><path d="M-11-34q0-31 11-31t11 31z" fill="#e7f0ff"/><circle cy="-75" r="10" fill="#9a5f45"/><path d="M-10-76a10 10 0 0 1 20-2q-8-1-11-5-3 6-9 7z" fill="#2a1c20"/><path d="M6-56l11 9 5-6" stroke="#e7f0ff" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="19" y="-66" width="7" height="13" rx="1.500" fill="#172140" transform="rotate(12 22 -60)"/></g></svg>`;
}
const FURN = {
  bedroom: '<path d="M90 335v-42h8v20h72q10 0 10 10v12z" fill="#16203f"/><path d="M100 312q0-9 9-9h16q9 0 9 9z" fill="#dfe6fb"/>',
  landing: '<path d="M296 283h62v6h-62zM301 289v46M353 289v46" fill="#16203f" stroke="#16203f" stroke-width="4"/><path d="M312 283v-19h27v19z" fill="#16203f"/>',
  spare: '<path d="M540 284h86v6h-86zM547 290v45M619 290v45" fill="#16203f" stroke="#16203f" stroke-width="4"/><path d="M565 284l-5-22h40l-5 22z" fill="#16203f"/>',
  back: '<path d="M90 484v-36q0-10 10-10h94q10 0 10 10v36h-12v-8H102v8z" fill="#16203f"/><path d="M102 456h90v14h-90z" fill="#39497c"/>',
  kitchen: '<path d="M374 484v-50h60v50z" fill="#16203f"/><path d="M370 430h66v5h-66z" fill="#16203f"/><path d="M392 430v-15h18v15zM410 419h6v7h-6" fill="#16203f"/>',
  living: '<path d="M542 453h88v6h-88zM549 459v25M623 459v25" fill="#16203f" stroke="#16203f" stroke-width="4"/>'
};
const floorY = k => ROOMS[k].y + ROOMS[k].h;
function placePerson(from) {
  const p = $('#person'), to = ROOMS[W.place], t = (x, y) => `translate(${x}px,${y}px)`, end = t(to.px, floorY(W.place));
  p.style.transform = end;
  if (!from || from === W.place || matchMedia('(prefers-reduced-motion:reduce)').matches || !p.animate) return;
  const a = ROOMS[from], ya = floorY(from), yb = floorY(W.place);
  p.animate([{ transform: t(a.px, ya) }, ...(ya !== yb ? [{ transform: t(365, ya) }, { transform: t(365, yb) }] : []), { transform: end }], { duration: ya !== yb ? 1300 : 800, easing: 'ease-in-out' });
}
const TOGS = [['upload', 'Someone is uploading a big file'], ['bloat', 'Uploads slow everything else'], ['fault', 'Broadband fault'], ['mute', 'Router ignores checks'], ['vpn', 'Work VPN is on'], ['loc', 'Phone’s Location is on'], ['big', 'Large text'], ['dark', 'Dark theme']];
function renderWorld() {
  document.body.classList.toggle('morning', W.morning);
  $('#screen').classList.toggle('dark', display.dark); $('#screen').classList.toggle('big', display.big);
  $('#stories').innerHTML = Object.entries(STORIES).map(([k, s]) => `<button class="story" data-a="story" data-v="${k}" aria-pressed="${k === story}">${s[0]}</button>`).join('');
  $('#story-note').textContent = STORIES[story][1];
  const seg = (l, a, opts, v) => `<div class="seg" role="group" aria-label="${l}"><span>${l}</span><div>${opts.map(o => `<button data-a="${a}" data-v="${o[0]}" aria-pressed="${o[0] === v}">${o[1]}</button>`).join('')}</div></div>`;
  $('#controls').innerHTML = `<div class="segs">${seg('Time', 'time', [['am', 'Morning'], ['pm', 'Evening']], W.morning ? 'am' : 'pm')}${seg('Wi-Fi', 'net', [['home', 'Home'], ['guest', 'Guest'], ['', 'Off']], W.net)}</div>
  <div class="togs">${TOGS.map(([k, l]) => `<button class="tog" role="switch" data-a="tog" data-v="${k}" aria-checked="${!!(k in W ? W[k] : display[k])}"><i></i>${l}</button>`).join('')}</div>`;
  document.querySelectorAll('.room').forEach(g => {
    const k = g.dataset.v; g.setAttribute('aria-pressed', k === W.place);
    $('.lit', g).style.opacity = W.net ? strength(ROOMS[k].db) ** .68 : .04; g.classList.toggle('bright', !!W.net && ROOMS[k].db > -50);
  });
  document.querySelectorAll('.ripple').forEach(r => r.style.display = W.net ? '' : 'none');
  $('#house').classList.toggle('uploading', W.upload);
  renderStatus();
}
const clock = () => W.morning ? '09:12' : '20:47';
function bars() {
  if (!W.net) return '<svg class="i" viewBox="0 0 24 24" style="width:18px"><path d="' + P.drop + '"/></svg>';
  const n = cur > -60 ? 3 : cur > -72 ? 2 : 1;
  return `<svg viewBox="0 0 24 20" width="19" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round">${['M10.500 17q1.500-1 3 0', 'M6.500 12q5.500-4 11 0', 'M2.500 7q9.500-7 19 0'].map((d, i) => `<path d="${d}" opacity="${i < n ? 1 : .28}"/>`).join('')}</svg>`;
}
function renderStatus() {
  $('#status').innerHTML = `<span>${clock()}</span><span>${W.vpn ? '<b style="font-size:12px">VPN</b>' : ''}${bars()}<svg viewBox="0 0 26 14" width="25"><rect x="1" y="1" width="21" height="12" rx="3.500" fill="none" stroke="currentColor" stroke-width="1.600"/><path d="M3.500 3.500h12v7h-12zM24 5v4" fill="currentColor" stroke="currentColor"/></svg></span>`;
  $('#strip').innerHTML = `${ic('home')}<span>You’re here: <b>${ROOMS[W.place].n}</b></span><em>${running ? 'Move' : 'Walk around'}</em>`;
}
setInterval(() => { const t = ROOMS[W.place].db; cur += (t - cur) * .22; }, 100);
const live = () => cur + rnd(-2, 2) * (weak(cur) ? 1.9 : 1);

/* what each probe would really return */
const probeRouter = lostSet => i => W.mute ? null : lostSet.has(i) ? null : clamp(rnd(3, 7) + (weak(cur) ? rnd(4, 30) : 0), 2, 90);
function probeOnline() {
  if (!W.net || (W.net === 'guest' && !W.signedIn)) return null;
  if (W.fault && Math.random() < .55) return null;
  if (weak(cur) && Math.random() < .045) return null;
  return rnd(18, 32) + (W.vpn ? 22 : 0) + (weak(cur) ? rnd(0, 30) : 0) + (W.fault ? rnd(60, 260) : 0) + (W.upload && W.bloat ? rnd(170, 420) : 0);
}

/* ================= app state ================= */
const KEY = 'wifi-analyser-saved-v1', DAY = 864e5;
let saved = [];
try { saved = (JSON.parse(localStorage.getItem(KEY)) || []).filter(x => x.expires > Date.now()); } catch (e) { /* storage blocked: saves last for this visit */ }
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) { } };
persist();
let perm = { loc: '', lan: '' }; // '', 'yes', 'once', 'no'
let act = { access: [], ext: 0, reports: [] };
let S = null, view = { n: 'home' }, hist = [], running = null, picked = new Set(), draft = '', idle;
const fresh = sym => ({ sym, places: [], online: [], load: null, nearby: null, skip: {}, ans: {}, note: '', net: W.net, stale: false, signTried: false });

const SYM = {
  calls: ['Calls freeze or games lag', 'call', 'your frozen calls', 'freezing'],
  slow: ['Videos buffer or downloads feel slow', 'play', 'your buffering', 'buffering'],
  drop: ['Wi-Fi drops out', 'drop', 'your dropouts', 'dropping out'],
  nothing: ['I’m connected but nothing loads', 'blank', 'pages not loading', 'failing to load'],
  rooms: ['Some rooms are worse than others', 'rooms', 'the trouble in that room', 'playing up'],
  quick: ['I just want a quick check', 'quick', 'any trouble', 'playing up']
};
const T = {
  signal: { q: 'Is the signal weak here?', n: 'Signal reading', sc: 'phone', d: 6, ico: 'wifi', use: 'No data used', why: 'Stay where you are for a short reading.' },
  compare: { q: 'Is the problem confined to this room?', n: 'Compare another place', sc: 'phone', d: 6, ico: 'walk', use: 'No data used', why: 'Walk somewhere else and take the same reading there.' },
  router: { q: 'Is the connection to the router stable?', n: 'Router check', sc: 'router', d: 10, ico: 'router', use: 'No internet data used', why: 'We’ll ask the router to answer 100 times and count the replies.' },
  online: { q: 'Does the problem continue beyond the router?', n: 'Small online check', sc: 'net', d: 8, ico: 'globe', use: 'Up to 0.2 MB', why: 'We’ll see whether two outside destinations reply reliably.' },
  nearby: { q: 'Could nearby networks matter?', n: 'Nearby Wi-Fi scan', sc: 'phone', d: 5, ico: 'near', use: 'No data used', why: 'We’ll look for other networks sharing your radio channel.' },
  load: { q: 'Does a busy connection affect calls?', n: 'Busy connection test', sc: 'net', d: 12, ico: 'load', use: 'Up to 120 MB', why: 'We’ll upload test data and see whether delays rise while it runs.' }
};

/* ================= reasoning ================= */
const NAMES = { 'Bedroom': 'in the bedroom', 'Living room': 'in the living room', 'Back room': 'in the back room', 'Kitchen': 'in the kitchen', 'Desk': 'at the desk', 'Beside the router': 'beside the router' };
let generic = false; // saved summaries and reports never use room names
const lab = p => generic || !p.name ? 'Place ' + p.id : p.name;
const at = p => S.places.length === 1 && (generic || !p.name) ? (generic ? 'in the place tested' : 'here') : generic || !p.name ? 'in Place ' + p.id : NAMES[p.name];
const dbm = v => `\u2212${Math.abs(Math.round(v))}\u00a0dBm`;
const avg = p => Math.round(p.v.reduce((a, b) => a + b, 0) / p.v.length);
const last = a => a[a.length - 1];
function onState(o) {
  const n = o.v.length, f = o.v.filter(x => x === null).length, m = median(o.v.filter(x => x !== null));
  return { n, ok: n - f, f, m, s: f === n ? 'blocked' : f >= n * .2 ? 'failing' : m > 120 ? 'slow' : 'ok' };
}
const rState = r => ({ n: r.v.length, ok: r.v.filter(x => x !== null).length, m: median(r.v.filter(x => x !== null)) });
function loadState(l) { const g = k => median(l.v.filter(x => x.p === k && x.d !== null).map(x => x.d)) || 0; const b = g(0), d = g(1), a = g(2); return { b, d, a, rise: d > b * 1.8 && d - b > 60, pre: b > 120 }; }

function finding() {
  const s = S, [, , thing, ing] = SYM[s.sym], ps = s.places, here = last(ps);
  const worst = ps.reduce((a, b) => avg(a) <= avg(b) ? a : b), best = ps.reduce((a, b) => avg(a) >= avg(b) ? a : b);
  const gap = avg(best) - avg(worst), on = s.online.length ? onState(last(s.online)) : null, wk = weak(avg(worst));
  const rs = ps.filter(p => p.router).map(p => [p, rState(p.router)]), rt = rs.length ? last(rs)[1] : null;
  const rOK = rt && rt.ok / rt.n >= .97, F = (lv, t, b, adv, chg) => ({ lv, t, b, adv, chg });
  const another = { a: 'test', v: 'compare', l: 'Check another place' }, again = { a: 'repeat', l: 'Repeat here' };

  if (s.signTried && on && (on.s === 'ok' || on.s === 'slow')) return F('Likely', 'Internet access is working now. Signing in appears to have helped.', 'Guest networks may ask you to sign in again after a while.', { h: 'You’re connected', t: 'If pages stop loading later, look for the sign-in page again before changing anything else.', b: { a: 'finish', l: 'Finish' } }, 'If pages still fail in your browser, the problem may be with a particular site or app.');
  if (s.load && loadState(s.load).rise) return F('Likely', s.sym === 'calls' ? 'Uploads may be making your calls wait.' : `Busy uploads may be adding to ${thing}.`, 'Delays rose sharply while we uploaded, then fell again. That pattern can freeze a call even when Wi-Fi looks strong. We don’t know where the queue forms.', { h: 'Try this first', t: 'Schedule large backups and uploads outside call times, then repeat a call under similar conditions. It’s free and you can undo it at any time.', b: { a: 'finish', l: 'Finish' } }, 'A call that still freezes with nothing uploading would point to something else.');
  if (on && on.s === 'blocked') {
    if (s.ans.netType === 'guest') return F('Possible', s.signTried ? 'The internet still isn’t reachable on this guest network.' : 'This guest network may be waiting for you to sign in.', 'Your phone is connected to Wi-Fi, but nothing beyond it answered.', s.signTried ? { h: 'Ask the venue', t: '“Is the guest Wi-Fi reaching the internet, and do I need a code or to accept any terms?” There’s no need to restart their equipment.', b: { a: 'test', v: 'online', l: 'Check again' } } : null, 'A successful check after signing in.');
    return F('Still unclear', 'You’re connected to Wi-Fi, but the internet isn’t answering.', rOK ? 'The router replied normally, so the trouble appears to be beyond it.' : 'None of our online checks came back.', { h: 'Try this first', t: 'Look for a sign-in page, which some networks need. If there isn’t one, see whether another device can load a page on the same Wi-Fi.', b: { a: 'signin', l: 'Look for a sign-in page' } }, 'Knowing whether another device has the same trouble.');
  }
  if (on && on.s === 'failing') return F('Still unclear', rOK ? 'Your router answered, but checks beyond it kept failing.' : 'Online checks kept failing.', rOK ? `This may be related to ${thing}. One phone can’t show whether the cause is your router’s broadband link or something further away.` : 'We can’t yet say whether the trouble is in your home or beyond it.', { h: 'Try this first', t: 'See whether another device is affected right now. If it is, a support summary gives your provider something specific to look into.', b: { a: 'report', l: 'Prepare a support summary' } }, 'The same failures on a second device, or a normal check at another time.');
  if (on && on.s === 'slow') return F('Possible', `Long delays beyond this phone may be behind ${thing}.`, `Replies took about ${Math.round(on.m)} ms. ${rOK ? 'The router itself answered quickly.' : ''} A busy connection can do this.`, { h: 'Try this first', t: 'Ask whether anyone is uploading or backing up. Pause it for a few minutes, then repeat this check.', b: { a: 'test', v: 'online', l: 'Repeat the online check' } }, 'Normal delays once uploads are paused would suggest a busy connection.');

  if (ps.length > 1 && gap >= 9 && wk) {
    if (s.sym === 'slow' && s.ans.both === 'yes') {
      if (s.ans.svc === 'fine' && s.ans.dev === 'fine') return F('Likely', 'The buffering seems to follow one app on this phone.', `Another service played normally here, and so did the same video on another device. Separately, the signal is weaker ${at(worst)}.`, { h: 'Try this first', t: 'Check that app’s playback quality setting, then repeat the same video. You can set it back afterwards. These results give you no reason to buy mesh equipment.', b: { a: 'finish', l: 'Finish' } }, 'Buffering in a second app, or on a second device.');
      return F('Still unclear', 'The stronger signal didn’t fix the buffering.', `The signal is weaker ${at(worst)}, but the buffering continued ${at(best)} too. We don’t yet know whether extra Wi-Fi equipment would help.`, s.ans.dev ? { h: 'Before you buy anything', t: 'The trouble isn’t confined to one app or device, so look beyond the router next.', b: on ? { a: 'report', l: 'Prepare a support summary' } : { a: 'test', v: 'online', l: 'Run the small online check' } } : null, 'Whether another service or device has the same trouble.');
    }
    if (here !== worst && !weak(avg(here)) && ps.length > 2) return F('Observed', `The signal is stronger ${at(here)} than ${at(worst)}.`, 'You may not need new equipment if this spot works for you.', { h: 'Try this first', t: `Use this spot for things that need a steady connection. If you move furniture, repeat the check here afterwards.`, b: again }, 'The same trouble returning in this spot.');
    const near = 'Try just outside the weaker room, such as by its doorway. Check there before moving any equipment.';
    if (s.sym === 'rooms' || s.sym === 'quick') return F('Observed', `The signal is weaker ${at(worst)} than ${at(best)}.`, s.skip.nearby ? 'We haven’t checked nearby networks. This comparison still stands without them.' : 'Distance and walls commonly cause this.', { h: 'Try this first', t: near, b: another }, 'A repeat reading that shows no real difference.');
    const w = worst.router && rState(worst.router), b = best.router && rState(best.router), loss = w && b && w.ok < b.ok - 2 && w.ok > 0;
    return F(loss || s.ans.both === 'no' ? 'Likely' : 'Possible', `Weak Wi-Fi ${at(worst)} ${loss || s.ans.both === 'no' ? 'is likely' : 'may be'} contributing to ${thing}.`, `The signal was much stronger ${at(best)}.` + (on ? '' : ' We haven’t tested your broadband. These results alone give you no reason to upgrade your package.'), { h: 'Try this first', t: near, b: another }, `The same trouble happening ${at(best)}.`);
  }
  if (s.load && !loadState(s.load).rise) return F('Still unclear', 'A busy upload made no meaningful difference to delays.', 'That makes uploads a less likely cause, at least during this test.', { h: 'Next time it happens', t: 'Run a check while the trouble is going on. That tells us far more than a check when all is well.', b: { a: 'save', l: 'Save this to compare' } }, 'A check run during the trouble.');
  if (wk && ps.length === 1) return F(s.sym === 'quick' ? 'Observed' : 'Possible', s.sym === 'quick' ? `The signal is weak ${at(here)}.` : `Weak Wi-Fi ${at(here)} may be contributing to ${thing}.`, rt && rt.ok && !rOK ? 'Some checks to your router went unanswered too. Comparing another place would show whether it’s this spot.' : 'One reading can’t show whether it’s better elsewhere.', null, 'A similar reading beside the router.');
  if (ps.length > 1 && gap < 9) return F('Observed', 'There’s no meaningful difference between these places.', `Both readings were ${word(avg(here)).toLowerCase()}. Small changes are normal from moment to moment.`, on || s.skip.online ? { h: 'Try this next', t: 'Take a reading beside the router, so there’s something to compare against.', b: another } : null, 'A clearly different reading in another place.');
  if (on) {
    if (s.ans.svc === 'fine' && s.ans.dev === 'fine') return F('Likely', 'The buffering seems to follow one app on this phone.', 'Another service and another device both played normally.', { h: 'Try this first', t: 'Check that app’s playback quality setting, then repeat the same video. You can set it back afterwards.', b: { a: 'finish', l: 'Finish' } }, 'Buffering in a second app.');
    if (s.ans.during === 'no') return F('Still unclear', 'We didn’t catch the interruption.', 'Everything we checked looked normal, but the trouble wasn’t happening at the time.', { h: 'Next time it happens', t: 'Save this normal result now. Then run another check during the trouble and compare the two.', b: { a: 'save', l: 'Save this to compare' } }, 'A check run while the trouble is going on.');
    if (s.ans.during === 'yes') return F('Still unclear', `It was ${ing} while our checks looked normal.`, 'That suggests something we didn’t measure, such as the app, the service or the other person’s connection.', { h: 'Try this first', t: 'Try the same thing in a different app, or on another device using the same Wi-Fi.', b: { a: 'finish', l: 'Finish' } }, 'The same trouble in a second app.');
    return F(s.sym === 'quick' ? 'Observed' : 'Still unclear', 'Nothing stood out in this check.', 'This describes one phone, in one place, for a few minutes.', { h: 'You’re done, if you like', t: 'If trouble appears later, run a check while it’s happening.', b: { a: 'finish', l: 'Finish' } }, 'A check run during any trouble.');
  }
  return F(s.sym === 'rooms' || s.sym === 'quick' ? 'Observed' : 'Still unclear', `The signal looks ${word(avg(here)).toLowerCase()} ${at(here)}.`, s.sym === 'rooms' ? 'One more reading somewhere else will show the difference.' : s.sym === 'quick' ? 'We haven’t looked any further yet.' : `So weak Wi-Fi is less likely to explain ${thing}. We haven’t looked any further yet.`, null, 'What the next check shows.');
}

const QS = {
  netType: ['What kind of network is this?', [['home', 'Home', 'home'], ['work', 'Work', 'work'], ['guest', 'Guest, such as a café or hotel', 'guest']]],
  during: ['', [['yes', 'Yes'], ['no', 'No'], ['unsure', 'I’m not sure']]],
  when: ['When does it tend to happen?', [['busy', 'It happens when the connection is busy'], ['rooms', 'Only in certain rooms'], ['none', 'No pattern I’ve noticed']]],
  both: ['Did the buffering continue in both places?', [['yes', 'Yes, in both'], ['no', 'No, only where the signal is weak'], ['unsure', 'I haven’t tried']]],
  svc: ['Try another streaming service on this phone. How does it play?', [['fine', 'It plays fine'], ['bad', 'It buffers too'], ['unsure', 'I can’t try that now']]],
  dev: ['Try the original service on another device. How does it play?', [['fine', 'It plays fine'], ['bad', 'It buffers too'], ['unsure', 'I can’t try that now']]]
};
const done = id => id === 'signal' ? S.places.length > 0 : id === 'compare' ? S.places.length > 1 : id === 'router' ? S.places.some(p => p.router) : id === 'online' ? S.online.length > 0 : !!S[id];
/* one next step: a question, a piece of advice or the smallest useful check */
function nextStep(f) {
  const s = S, a = s.ans, on = s.online.length ? onState(last(s.online)) : null, normal = on && on.s === 'ok';
  const wk = s.places.some(p => weak(avg(p))), two = s.places.length > 1;
  const open = id => !done(id) && !s.skip[id];
  if (s.sym === 'nothing' && !a.netType) return { ask: 'netType' };
  if (a.netType === 'guest' && s.sym === 'nothing' && !s.signTried && !normal) return { sign: 1 };
  if (a.netType === 'guest' && s.signTried && !s.online.length && !s.skip.online) return { test: 'online' };
  if (s.sym === 'slow' && two && f.lv === 'Possible' && !a.both && !(on && !normal)) return { ask: 'both' };
  if (s.sym === 'slow' && (a.both === 'yes' || (normal && !wk)) && !(on && !normal)) { if (!a.svc) return { ask: 'svc' }; if (!a.dev) return { ask: 'dev' }; }
  if (['calls', 'drop'].includes(s.sym) && normal && !wk && !s.load) {
    if (!a.during) return { ask: 'during' };
    if (a.during !== 'yes' && !a.when) return { ask: 'when' };
    if (a.when === 'busy' && open('load')) return { test: 'load' };
    if (a.when === 'busy' && s.skip.load) return { adv: { h: 'Before your next call', t: 'Pause non-essential uploads and backups. You can run the busy connection test afterwards, when nobody is on a call.', b: { a: 'finish', l: 'Finish' } } };
    if (a.when === 'rooms' && open('compare')) return { test: 'compare' };
  }
  if (f.adv) return { adv: f.adv };
  const order = { calls: wk ? ['router', 'compare', 'online'] : ['router', 'online'], slow: ['compare', 'router', 'online'], drop: ['router', 'online', 'compare'], nothing: ['router', 'online'], rooms: ['compare', 'online'], quick: ['router', 'online'] }[s.sym];
  const t = order.find(open);
  return t ? { test: t } : { adv: { h: 'That’s as far as we can go for now', t: 'You skipped the remaining checks, and that’s fine. What you’ve measured still stands.', b: { a: 'finish', l: 'Finish' } } };
}
function facts() {
  const s = S, out = [];
  s.places.forEach(p => {
    const a = avg(p); out.push(['wifi', `${cap(at(p))}, the signal was ${word(a).toLowerCase()} (${dbm(a)}).`]);
    if (p.before !== undefined) { const d = a - p.before; out.push(['wifi', Math.abs(d) < 6 ? `Repeating it ${at(p)} showed no meaningful difference.` : `Repeating it ${at(p)} showed ${d > 0 ? 'an improvement' : 'a weaker signal'} (${dbm(p.before)} to ${dbm(a)}).`]); }
    if (p.router) { const r = rState(p.router); out.push(['router', r.ok === 0 ? 'Your router didn’t answer this type of check, so its reliability is unknown.' : r.ok === r.n ? `${cap(at(p))}, the router replied to all ${r.n} checks.` : `${cap(at(p))}, ${r.n - r.ok} of ${r.n} checks to the router went unanswered.`]); }
  });
  if (s.online.length) {
    const o = onState(last(s.online)); out.push(['globe', o.s === 'blocked' ? `None of ${o.n} online checks came back.` : `${o.ok} of ${o.n} online checks came back. A typical reply took ${Math.round(o.m)} ms.`]);
    if (s.online.length > 1) { const b = onState(s.online[s.online.length - 2]); const better = o.f < b.f - 4 || (b.m && o.m < b.m * .6), worse = o.f > b.f + 4 || (b.m && o.m > b.m * 1.7); out.push(['globe', `Compared with the online check before it: ${better ? 'better' : worse ? 'worse' : 'no meaningful difference'}.`]); }
  }
  if (s.load) { const l = loadState(s.load); out.push(['load', `Typical delay: ${Math.round(l.b)} ms before the upload, ${Math.round(l.d)} ms during it and ${Math.round(l.a)} ms afterwards.`]); }
  if (s.nearby) out.push(['near', `${s.nearby.n} nearby networks overlap your channel. That alone can’t show how busy it is.`]);
  return out;
}
const withGeneric = fn => { generic = true; try { return fn(); } finally { generic = false; } };

/* ================= screens ================= */
const bar = (t, a = 'back') => `<div class="bar"><button data-a="${a}" aria-label="Back">${ic('back')}</button><span>${t}</span></div>`;
const H = (t, c = 'h1') => `<h2 class="${c}" tabindex="-1" data-f>${t}</h2>`;
const btn = (c, a, l, v = '') => `<button class="btn ${c}" data-a="${a}" data-v="${v}">${l}</button>`;
const fold = (t, b) => `<details><summary>${t}${ic('down')}</summary><div class="body">${b}</div></details>`;

const V = {
  home() {
    return `<div class="view">${H('What’s happening with your Wi-Fi?')}
    ${W.net ? '' : `<div class="card" style="margin-bottom:12px"><h3 class="h3">You’re not on Wi-Fi</h3><p class="soft sm" style="margin-bottom:13px">Checks only run over Wi-Fi. We never use mobile data to finish one.</p>${btn('pri', 'reconnect', 'Help me reconnect')}</div>`}
    ${S ? `<div class="card" style="margin-bottom:12px"><h3 class="h3">You have an unfinished check</h3><p class="soft sm" style="margin-bottom:13px">It’s discarded after 15 minutes of inactivity.</p><div class="row">${btn('pri', 'resume', 'Carry on')}${btn('sec', 'discard', 'Discard')}</div></div>` : ''}
    <div class="sym">${Object.entries(SYM).map(([k, s]) => `<button data-a="sym" data-v="${k}">${ic(s[1])}<span>${s[0]}</span>${ic('next')}</button>`).join('')}</div>
    <p class="soft sm mt">No account needed. Start with a check on this phone. You choose whether to run any online tests.</p>
    <div class="stack push">${btn('pri', 'sym', 'Check my connection', 'quick')}${btn('txt', 'tab', 'How privacy works', 'privacy')}</div></div>`;
  },
  reconnect() {
    return `<div class="view">${bar('Help me reconnect')}${H('Get back on Wi-Fi', 'h2')}<p class="soft" style="margin-bottom:20px">These steps work without the internet.</p>
    <ol class="steps"><li><div><b>Turn Wi-Fi on.</b> Open your phone’s Wi-Fi panel and check the switch.</div></li><li><div><b>Choose your network.</b> If it isn’t listed, move nearer the router and wait a few seconds.</div></li><li><div><b>Can’t see it anywhere?</b> Check the router has power. Ask whoever looks after it before restarting it, because that disconnects everyone.</div></li><li><div><b>On a guest network?</b> You may need to accept terms on a sign-in page.</div></li></ol>
    <div class="push stack">${W.net ? `<p class="note">${ic('check')}<span>You’re connected to Wi-Fi now.</span></p>` + btn('pri', 'tab', 'Start a check', 'home') : btn('pri', 'panel', 'Open Wi-Fi settings')}</div></div>`;
  },
  run() {
    const t = T[view.id], r = running;
    return `<div class="run">${H(t.q, 'h2')}${scope(t.sc)}<div class="viz" id="viz">${r.kind === 'signal' ? `<div id="lv" style="width:190px"></div><div class="bignum" id="bn"></div><svg id="trace" viewBox="0 0 300 60" width="290" height="58" class="mt" aria-hidden="true"></svg>` : r.kind === 'router' ? `<div class="dots" id="dots">${'<i></i>'.repeat(100)}</div>` : r.kind === 'online' ? `<div class="lanes">${[0, 1].map(k => `<div><b>Destination ${k + 1}</b><div class="lane" id="ln${k}">${'<i class="p"></i>'.repeat(20)}</div></div>`).join('')}<p class="sm soft">Taller bars mean longer delays. A cross means no reply.</p></div>` : r.kind === 'load' ? '<div id="ld"></div>' : `<div id="sc">${lamp(-50)}</div>`}</div>
    <p class="now" id="now" aria-live="polite"></p><div class="prog"><i id="pg"></i></div><p class="soft sm" id="left"></p>
    <div class="mt">${btn('sec', 'stop', 'Stop')}</div></div>`;
  },
  hub() {
    const s = S, f = finding(), n = nextStep(f), show = s.places.length > 3 ? [s.places[0], ...s.places.slice(-2)] : s.places;
    const lit = { Observed: 'check', Likely: 'info', Possible: 'info', 'Still unclear': 'q' }[f.lv];
    let card = '';
    if (s.stale || !W.net) card = `<div class="card"><h3 class="h3">${W.net ? 'Your phone changed networks' : 'Wi-Fi is disconnected'}</h3><p class="soft">${W.net ? 'We’ve paused. Readings from two networks shouldn’t be mixed, so start fresh for this one.' : 'We’ve paused and won’t switch to mobile data. Your readings so far are still here.'}</p><div class="stack mt">${W.net ? btn('pri', 'restart', 'Start a fresh check') : btn('pri', 'reconnect', 'Help me reconnect')}</div></div>`;
    else if (n.ask) { const q = QS[n.ask]; card = `<div class="card"><h3 class="h3">${n.ask === 'during' ? (s.sym === 'calls' ? 'Was the call freezing during this check?' : 'Was it dropping out during this check?') : q[0]}</h3><div class="opts">${q[1].map(o => `<button class="opt" data-a="ans" data-q="${n.ask}" data-v="${o[0]}">${o[1]}</button>`).join('')}</div></div>`; }
    else if (n.sign) card = `<div class="card"><h3 class="h3">Look for a sign-in page</h3><p class="soft">Some guest networks don’t work until you accept their terms. Your phone shows that page itself. We never ask for or see what you type.</p><div class="stack mt">${btn('pri', 'signin', 'Find the sign-in page')}${btn('sec', 'signdone', 'I’ve already signed in')}</div></div>`;
    else if (n.adv) card = `<div class="card"><h3 class="h3">${n.adv.h}</h3><p>${n.adv.t}</p><div class="mt">${btn('pri', n.adv.b.a, n.adv.b.l, n.adv.b.v)}</div></div>`;
    else { const t = T[n.test]; card = `<div class="card"><h3 class="h3">${t.q}</h3><p class="soft">${t.why}</p><p class="meta">${scope(t.sc)}<span>About ${t.d} seconds</span><span>${t.use}</span></p><div class="row">${btn('pri', 'test', t.n, n.test)}${btn('sec', 'skip', 'Skip', n.test)}</div></div>`; }
    const fs = facts(), miss = ['router', 'online', 'nearby', 'load'].filter(i => !done(i));
    const o = s.online.length && onState(last(s.online)), conf = [];
    if (s.places.some(p => weak(avg(p))) && o && o.s === 'ok') conf.push('The signal was weak in at least one place, yet the online checks came back normally.');
    if (s.places.some(p => p.router && !rState(p.router).ok) && o && o.ok) conf.push('The router stayed silent, but traffic clearly passed through it.');
    return `<div class="view">${bar('Your check', 'leave')}<p class="soft sm" style="margin:-4px 0 12px">“${SYM[s.sym][0]}”</p>
    <section class="nightcard"><div class="lamps">${show.map(p => `<figure>${lamp(avg(p))}<figcaption><b>${word(avg(p))}</b>${lab(p)}<br><button data-a="name" data-v="${p.id}" aria-label="${p.name ? 'Rename' : 'Name'} ${lab(p)}">${p.name ? 'Rename' : 'Name it'}</button></figcaption></figure>`).join('')}</div>
    <div class="in"><p class="lvl">${ic(lit)}${f.lv}</p>${H(f.t, 'find')}<p>${f.b}</p>${fs.length > s.places.length ? `<ul class="facts mt">${fs.filter(x => x[0] !== 'wifi' || x[1].startsWith('Repeating')).map(x => `<li>${ic(x[0])}<span>${x[1]}</span></li>`).join('')}</ul>` : ''}</div></section>
    ${s.note ? `<p class="note">${ic('info')}<span>${s.note}</span></p>` : ''}${W.vpn && s.online.length ? `<p class="note">${ic('lock')}<span>A VPN is active, so online results may describe its route. Leave it on if your work needs it.</span></p>` : ''}
    <div style="margin-top:12px">${card}</div>
    <div class="fold">${fold('Why we think this', `<h4>What we observed</h4><ul class="pl">${fs.map(x => `<li>${x[1]}</li>`).join('')}</ul><h4>Conflicting evidence</h4><p>${conf.join(' ') || 'None in these readings.'}</p><h4>What we didn’t test</h4><p>${miss.map(i => T[i].n + (s.skip[i] ? ' (skipped)' : '')).join(', ') || 'You’ve run every check.'}</p><h4>What would change this</h4><p>${f.chg}</p>`)}
    ${fold('Technical details', tech())}
    ${s.stale || !W.net ? '' : fold('Other checks', `<div class="other">${['compare', 'router', 'online', 'nearby', 'load'].map(i => `<button data-a="test" data-v="${i}">${ic(T[i].ico)}<span>${T[i].n}<small>${SCOPE[T[i].sc][1]}. ${done(i) ? 'Done, can repeat' : i === 'router' && s.skip.router ? 'Router connection: not tested' : s.skip[i] ? 'Skipped' : 'Not tested'}</small></span>${ic('next')}</button>`).join('')}</div>`)}</div>
    <div class="stack push">${btn('sec', 'finish', 'Finish')}${btn('txt', 'report', `${ic('share')}Prepare a support summary`)}</div></div>`;
  },
  walk() {
    return `<div class="view">${bar('Compare places')}${H('Walk to another place', 'h2')}<p>Pick somewhere that usually works better, or right beside the router. ${S.places.length > 1 ? 'To test a doorway or desk, stand exactly where you’d use your phone.' : ''}</p>
    <div class="nightcard mt" style="margin-top:20px"><div class="lamps"><figure>${lamp(avg(last(S.places)))}<figcaption><b>${word(avg(last(S.places)))}</b>${lab(last(S.places))}</figcaption></figure><figure style="opacity:.55">${lamp(-95)}<figcaption><b>Next</b>Place ${String.fromCharCode(65 + S.places.length)}</figcaption></figure></div></div>
    <p class="soft sm mt">${last(S.places).router ? 'We’ll repeat the router check there too, so the comparison is fair.' : 'This reading stays on your phone.'} An unfinished check is discarded after 15 minutes of inactivity.</p>
    <p class="note">${ic('info')}<span>Can’t walk there? Repeat the check where you are, or try the same thing on another device. We’ll say what stays uncertain.</span></p>
    <div class="stack push">${btn('pri', 'there', 'I’m there. Take a reading')}${btn('sec', 'repeat', 'Repeat where I am')}</div></div>`;
  },
  explain() {
    const X = {
      router: ['Check the router connection', '<p>We’d like to check how reliably this phone can reach your router. Android may ask for access to devices on your local network.</p><p>We’ll contact the router for this check. We won’t list other devices or open your router settings.</p>', 'If you skip this, the rest of your results still stand. We’ll show “Router connection: not tested”.'],
      online: ['Check beyond the router', '<p>This sends a small amount of test traffic over Wi-Fi. The test service can see your public internet address and when you connect.</p><p>We don’t send your Wi-Fi name, nearby networks or saved results. You can continue offline.</p>', '', [['Test service', 'Example Test Service (made up for this simulation)'], ['What it keeps', 'Your internet address and connection time, for 24 hours'], ['Takes', 'About 8 seconds'], ['Uses at most', '0.2 MB, over Wi-Fi only']]],
      nearby: ['Look for nearby networks', '<p>Android asks for precise location because the Wi-Fi networks around you can reveal where you are. This check looks for networks sharing your channel.</p><p>We don’t request GPS coordinates, build a location history or send nearby network names anywhere.</p>', 'If you skip this, you can still compare signal strength in different rooms.'],
      load: ['Test a busy connection', '<p>This uploads test data as fast as it can for a few seconds. <b>It may briefly disrupt other people’s calls</b>, so check with them first.</p>', 'Prefer to wait? Pausing uploads before a call is a good start.', [['Test service', 'Example Test Service (made up for this simulation)'], ['What it keeps', 'Your internet address and connection time, for 24 hours'], ['Takes', 'About 12 seconds'], ['Uses at most', '120 MB, over Wi-Fi only']]]
    }[view.id];
    return `<div class="view">${bar(T[view.id].n)}${H(X[0], 'h2')}<div class="stack" style="margin:0 0 16px">${X[1]}</div>${scope(T[view.id].sc)}
    ${X[3] ? `<div class="card mt"><dl class="tech">${X[3].map(r => `<div><dt>${r[0]}</dt><dd>${r[1]}</dd></div>`).join('')}</dl></div>` : ''}${X[2] ? `<p class="note mt">${ic('info')}<span>${X[2]}</span></p>` : ''}
    <div class="row push"><button class="btn sec" data-a="skip" data-v="${view.id}">${view.id === 'load' ? 'Try later' : 'Skip this check'}</button><button class="btn sec" data-a="agree" data-v="${view.id}">Continue</button></div></div>`;
  },
  locoff() {
    return `<div class="view">${bar('Nearby Wi-Fi scan')}${H('Location is switched off', 'h2')}<p>Android only allows this scan when Location is on. That’s a setting for the whole phone, so turning it on may affect other apps that already have location permission.</p><p class="mt">You can skip this. Comparing rooms works without it.</p>
    <div class="stack push">${btn('sec', 'locon', 'Turn on Location for this phone')}${btn('sec', 'skip', 'Skip this check', 'nearby')}</div></div>`;
  },
  paused() {
    return `<div class="view">${H('Check paused', 'h2')}<p>${view.why}</p><p class="soft mt">Nothing from the interrupted check was kept. Testing never continues in the background.</p><div class="stack push">${btn('pri', S && S.places.length ? 'hub' : 'restart', S && S.places.length ? 'See what we have' : 'Start again')}${btn('sec', 'discard', 'Discard and go home')}</div></div>`;
  },
  closing() {
    const g = { yes: ['Glad it helped.', 'If you changed something, it’s worth repeating the check in a few days.'], partly: ['That’s a start.', 'A check run while the trouble is happening usually tells us the most.'], no: ['Sorry we didn’t get there.', 'You could run another check, or give a support summary to whoever looks after your network.'], unsure: ['That’s fair.', 'Save this summary and compare it with another check when you know more.'] }[view.ans];
    return `<div class="view">${bar('Finish', 'hub')}${H('Did this help with the problem you came here to solve?', 'h2')}
    <div class="opts">${[['yes', 'Yes'], ['partly', 'Partly'], ['no', 'No'], ['unsure', 'I can’t tell yet']].map(o => `<button class="opt" data-a="closing" data-v="${o[0]}" aria-pressed="${view.ans === o[0]}" ${view.ans === o[0] ? 'style="background:var(--lamp);color:#131d38;box-shadow:none"' : ''}>${o[1]}</button>`).join('')}</div>
    <div role="status">${g ? `<p class="mt"><b>${g[0]}</b> ${g[1]}</p>${view.ans === 'no' || view.ans === 'partly' ? `<div class="row mt">${btn('sec', 'hub', 'More checks')}${btn('sec', 'report', 'Support summary')}</div>` : ''}` : '<p class="soft sm mt">Your answer isn’t stored or sent. You can skip it.</p>'}</div>
    <div class="stack push">${btn('pri', 'discard', 'Finish and discard')}${btn('sec', 'save', 'Save summary')}</div></div>`;
  },
  save() {
    const r = record();
    return `<div class="view">${bar('Save summary')}${H('This is everything we’ll keep', 'h2')}<div class="card"><p class="soft sm">${r.when}</p><h3 class="h3" style="margin-top:4px">${r.t}</h3><ul class="pl" style="padding-left:19px;margin-top:8px">${r.facts.map(x => `<li>${x}</li>`).join('')}</ul></div>
    <p class="note">${ic('lock')}<span>Kept on this phone only and left out of cloud backup. Network names and room names aren’t included.</span></p><p class="mt"><b>Deleted automatically on ${day(r.expires)}.</b> You can delete it sooner.</p>
    <div class="stack push">${btn('pri', 'dosave', 'Save summary')}${btn('sec', 'back', 'Cancel')}</div></div>`;
  },
  saved() {
    if (!saved.length) return `<div class="view"><div class="empty"><div class="nightcard" style="padding-bottom:10px;margin-bottom:20px">${lamp(-95)}</div>${H('Nothing saved', 'h2')}<p class="soft">Results are discarded unless you choose Save summary at the end of a check.</p><div class="mtl">${btn('pri', 'tab', 'Start a check', 'home')}</div></div></div>`;
    return `<div class="view">${H('Saved checks')}<p class="soft sm" style="margin:-8px 0 14px">On this phone only. ${saved.length > 1 ? 'Tick two to compare them.' : 'Save another to compare them.'}</p>
    ${saved.map(r => `<article class="card saved"><p class="soft sm">${r.when}, “${SYM[r.sym][0]}”</p><h3 class="h3 mt" style="margin-top:5px">${r.t}</h3><details class="mt" style="border:0;margin-top:0"><summary>${r.lv}. See details${ic('down')}</summary><ul class="pl" style="padding-left:19px;padding-bottom:8px">${r.facts.map(x => `<li>${x}</li>`).join('')}</ul></details><p class="sm soft">Deletes on ${day(r.expires)}</p>
    <div class="top" style="align-items:center;margin-top:4px">${saved.length > 1 ? `<button class="cb" role="checkbox" aria-checked="${picked.has(r.id)}" data-a="pick" data-v="${r.id}"><i>${ic('tick')}</i>Compare</button>` : '<span></span>'}<button class="link" data-a="del" data-v="${r.id}">Delete</button></div></article>`).join('')}
    <div class="stack push">${saved.length > 1 ? `<button class="btn pri" data-a="cmp" ${picked.size === 2 ? '' : 'disabled'}>Compare saved checks</button>` : ''}${btn('danger', 'delall', saved.length > 1 ? `Delete all ${saved.length}` : 'Delete all')}</div></div>`;
  },
  cmp() {
    const [a, b] = saved.filter(r => picked.has(r.id)).sort((x, y) => x.date - y.date);
    if (!b) return V.saved();
    const rows = [['Signal', 'signal'], ['Router', 'router'], ['Online', 'online'], ['Busy test', 'load']], diff = rows.filter(r => a.m[r[1]][0] !== 'Not tested' && b.m[r[1]][0] !== 'Not tested' && a.m[r[1]][0] !== b.m[r[1]][0]);
    return `<div class="view">${bar('Compare saved checks')}${H(diff.length ? `The ${diff.map(d => d[0].toLowerCase()).join(' and ')} results differ.` : 'No meaningful difference.', 'h2')}
    <div class="card"><table><thead><tr><th></th><th>${a.when}</th><th>${b.when}</th></tr></thead><tbody>${rows.map(r => `<tr><th>${r[0]}</th>${[a, b].map(x => `<td><b>${x.m[r[1]][0]}</b><br><span class="soft sm">${x.m[r[1]][1]}</span></td>`).join('')}</tr>`).join('')}</tbody></table></div>
    <div class="card"><p class="lvl" style="color:inherit">${ic('q')}Still unclear</p><p>${diff.length ? 'Something changed between these checks, but they can’t show what caused it. Next time, see whether another device is affected at the same moment.' : 'Both checks looked alike. A check during the trouble would be more useful than another normal one.'}</p></div>
    <div class="stack push">${btn('pri', 'cmpreport', 'Prepare a support summary')}</div></div>`;
  },
  privacy() {
    const p = (k, n, d) => `<div class="acc"><div><b>${n}</b><br><span class="soft sm">${{ '': 'Not asked', yes: 'Allowed while using the app', once: 'Allowed for this check only', no: 'Not allowed' }[perm[k]]}. ${d}</span></div>${perm[k] === 'yes' || perm[k] === 'once' ? `<button class="link" data-a="revoke" data-v="${k}">Remove</button>` : ''}</div>`;
    return `<div class="view">${H('Privacy')}
    <section class="card"><h3 class="h3">What can the app access?</h3><div class="mt">${p('lan', 'Your router', 'Used only for router checks.')}${p('loc', 'Precise location', 'Used only to scan for nearby Wi-Fi.')}</div><p class="sm soft" style="border-top:1px solid var(--line);padding-top:12px">${act.access.length ? 'Used this session: ' + [...new Set(act.access)].join(', ') + '.' : 'Nothing has been used this session.'}</p></section>
    <section class="card"><h3 class="h3">What is saved here?</h3><p>${saved.length ? `${saved.length} saved ${saved.length > 1 ? 'summaries' : 'summary'}, each deleted after 30 days.` : 'Nothing.'}</p>${saved.length ? `<div class="mt">${btn('sec', 'tab', 'See or delete', 'saved')}</div>` : ''}</section>
    <section class="card"><h3 class="h3">Who has received data?</h3><p>${act.ext ? `Example Test Service was contacted in ${act.ext} ${act.ext > 1 ? 'checks' : 'check'}. It may keep your internet address and connection time for 24 hours.` : 'No outside service has been contacted.'}</p><p class="mt">${act.reports.length ? `You handed a report to ${act.reports.join(', ')}. We can’t confirm whether it was delivered.` : 'You haven’t shared any reports.'}</p></section>
    <p class="soft sm mt">This activity list disappears when you close the app. There’s no account, advertising, behaviour tracking or automatic upload. We never ask for passwords, browsing history or your address, and nobody can pay to be recommended.</p></div>`;
  },
  report() {
    return `<div class="view">${bar('Support summary')}${H('Check what you’ll share', 'h2')}<p class="soft" style="margin-bottom:13px">This is the whole report. Edit anything you like. Nothing has been sent.</p>
    <textarea id="rep" aria-label="Report text">${esc(draft)}</textarea>
    <div class="chips mt"><button class="chip" data-a="addtime">Add roughly when it happened</button></div>
    <p class="sm soft mt">We left out network names, room names, device details, internet addresses and exact times. Whoever you send this to may keep a copy, even if you delete yours. Copying puts the text on your phone’s clipboard.</p>
    <div class="stack push">${btn('pri', 'share', 'Choose where to share')}<div class="row">${btn('sec', 'copy', 'Copy text')}${btn('sec', 'back', 'Cancel')}</div></div></div>`;
  }
};
function tech() {
  const s = S, d = [];
  s.places.forEach(p => { d.push([`Signal, ${lab(p)}`, `Average ${dbm(avg(p))}, from ${dbm(Math.min(...p.v))} to ${dbm(Math.max(...p.v))}. ${p.v.length} samples. dBm measures received power: closer to zero is stronger.`]); if (p.router) { const r = rState(p.router); d.push([`Router, ${lab(p)}`, `${r.ok} of ${r.n} answered${r.m ? `, typical reply ${Math.round(r.m)} ms` : ''}. A ms is a thousandth of a second.`]); } });
  s.online.forEach((o, i) => { const x = onState(o); d.push([`Online check ${s.online.length > 1 ? i + 1 : ''}`, `2 destinations, ${x.ok} of ${x.n} replies${x.m ? `, typical delay ${Math.round(x.m)} ms` : ''}.`]); });
  if (s.load) d.push(['Busy connection test', `${s.load.v.length} delay samples across 12 seconds.`]);
  if (s.nearby) d.push(['Nearby networks', `Your channel: 6. ${channels()} Collected during this session.`]);
  return `<dl class="tech">${d.map(x => `<div><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`).join('')}</dl><p class="soft sm mt">All readings are from this session, on this phone only.</p>`;
}
const AP = [[6, -66], [5, -74], [7, -79], [1, -62], [11, -70], [11, -83]];
const channels = () => AP.map((a, i) => `Access point ${'ABCDEF'[i]}: channel ${a[0]}`).join('. ') + '.';
const day = t => new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
function record() {
  return withGeneric(() => {
    const f = finding(), here = last(S.places), rp = [...S.places].reverse().find(p => p.router), r = rp && rState(rp.router), o = S.online.length ? onState(last(S.online)) : null, l = S.load && loadState(S.load), NT = ['Not tested', ''];
    return {
      id: 'r' + Date.now(), sym: S.sym, lv: f.lv, t: f.t, facts: facts().map(x => x[1]), date: Date.now(), expires: Date.now() + 30 * DAY,
      when: new Date().toLocaleDateString('en-GB', { weekday: 'long' }) + (W.morning ? ' morning' : ' evening'),
      m: {
        signal: [word(avg(here)), dbm(avg(here))], router: !r ? NT : !r.ok ? ['No answer', 'Reliability unknown'] : [r.ok / r.n >= .97 ? 'Consistent' : 'Some missed', `${r.ok} of ${r.n} answered`],
        online: o ? [{ ok: 'Normal', slow: 'Long delays', failing: 'Kept failing', blocked: 'No replies' }[o.s], `${o.ok} of ${o.n} came back`] : NT, load: l ? [l.rise ? 'Delays rose' : 'No real change', `${Math.round(l.d)} ms during upload`] : NT
      }
    };
  });
}
function makeDraft(r, r2) {
  const fs = r.facts.slice(0, 7);
  return `Issue: ${SYM[r.sym][0] === SYM.quick[0] ? 'General Wi-Fi check' : SYM[r.sym][0].replace('I’m connected', 'Connected')}.\n\nObserved: ${fs.join(' ')}${r2 ? `\n\nEarlier check, for comparison: ${r2.facts.slice(0, 7).join(' ')}` : ''}\n\nLimits: Only one phone was tested. ${r.lv === 'Still unclear' || r2 ? 'The cause is still unclear.' : `Our assessment (${r.lv.toLowerCase()}): ${r.t}`}\n\nRequest: Could you check whether there were connection issues during the affected period?`;
}

/* ================= navigation ================= */
function render(keep) {
  const a = $('#app'), y = a.scrollTop;
  a.innerHTML = V[view.n](); a.scrollTop = keep ? y : 0;
  const tabs = [['home', 'check', 'Check'], ['saved', 'saved', 'Saved checks'], ['privacy', 'lock', 'Privacy']], on = { saved: 'saved', cmp: 'saved', privacy: 'privacy' }[view.n] || 'home';
  $('#nav').innerHTML = tabs.map(t => `<button data-a="tab" data-v="${t[0]}" ${t[0] === on ? 'aria-current="page"' : ''}><span>${ic(t[1])}</span>${t[2]}</button>`).join('');
  $('#nav').hidden = view.n === 'run'; $('#screen').classList.toggle('running', view.n === 'run');
  $('#strip').classList.toggle('nudge', view.n === 'walk'); renderStatus();
  if (!keep && booted) { const h = $('[data-f]', a); h && h.focus({ preventScroll: true }); }
}
let booted = false;
const go = (n, o = {}, replace) => { if (!replace && !['run', 'paused'].includes(view.n)) hist.push(view); view = { n, ...o }; render(); };
const root = n => { hist = []; view = { n }; render(); };
const hub = () => { hist = [{ n: 'home' }]; view = { n: 'hub' }; render(); };
let snackT;
function snack(t) { const s = $('#snack'); s.textContent = t; s.classList.add('on'); clearTimeout(snackT); snackT = setTimeout(() => s.classList.remove('on'), 4200); }
let back2;
function overlay(h, cls = 'dlg', label = 'Android') {
  if (!$('#overlay').innerHTML) back2 = document.activeElement;
  $('#overlay').innerHTML = `<div class="${cls}" role="dialog" aria-modal="true" aria-label="${label}" tabindex="-1">${h}</div>`;
  ['#app', '#nav'].forEach(x => $(x).inert = true); $('#overlay').firstChild.focus({ preventScroll: true });
}
function closeO() { $('#overlay').innerHTML = ''; ['#app', '#nav'].forEach(x => $(x).inert = false); if (back2 && back2.isConnected) back2.focus({ preventScroll: true }); }
function drop() { stopRun(); S = null; if (perm.loc === 'once') perm.loc = ''; clearTimeout(idle); }
function touch() { clearTimeout(idle); if (S) idle = setTimeout(() => { drop(); closeO(); root('home'); snack('Your unfinished check was discarded after 15 minutes of inactivity.'); }, 9e5); }

/* ================= running checks ================= */
function stopRun() { if (running) { clearInterval(running.iv); running = null; } }
function pause(why) { if (!running) return; stopRun(); view = { n: 'paused', why }; render(); }
function run(id, kind, onDone) {
  stopRun();
  const t = T[id], lost = new Set(), N = { signal: 60, router: 100, online: 40, nearby: 50, load: 120 }[kind];
  if (kind === 'router' && weak(cur)) while (lost.size < Math.round(cur < -78 ? rnd(5, 8) : rnd(4, 6))) lost.add(Math.floor(rnd(4, 98)));
  running = { kind, v: [], iv: 0 }; if (view.n !== 'run') go('run', { id }); else { view.id = id; render(); }
  const r = running, router = probeRouter(lost); let i = 0, said = '';
  const say = x => { if (x !== said) { said = x; $('#now').textContent = x; } };
  if (kind === 'online' || kind === 'load') act.ext++;
  const step = () => {
    if (kind === 'signal') {
      const x = live(); r.v.push(x); if (i % 3 === 0) { $('#lv').innerHTML = lamp(x); $('#bn').textContent = word(x); }
      $('#trace').innerHTML = `<polyline fill="none" stroke="#ffc440" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" points="${r.v.map((q, k) => `${k * 5},${clamp(56 - (q + 92) * 1.02, 3, 57).toFixed(1)}`).join(' ')}"/>`;
      say('Reading the signal where you are');
    } else if (kind === 'router') {
      const x = router(i); r.v.push(x); $('#dots').children[i].className = x === null ? 'n' : 'y'; const ok = r.v.filter(q => q !== null).length;
      if (i % 10 === 9) say(`${ok} of ${i + 1} answered`);
    } else if (kind === 'online') {
      const x = probeOnline(); r.v.push(x); const b = $('#ln' + i % 2).children[i >> 1]; b.className = x === null ? 'n' : ''; if (x !== null) b.style.height = clamp(x / 4.500, 6, 70) + 'px';
      say('Waiting for replies from two destinations');
    } else if (kind === 'load') {
      const p = i < 30 ? 0 : i < 85 ? 1 : 2, b = probeOnline(), ramp = p === 1 ? clamp((i - 30) / 10, 0, 1) : p === 2 ? clamp(1 - (i - 85) / 7, 0, 1) : 0;
      r.v.push({ p, d: b === null ? null : b + (W.bloat ? ramp * rnd(260, 390) : ramp * rnd(0, 14)) });
      if (i % 2 === 0) $('#ld').innerHTML = loadChart(r.v);
      say(['Measuring delay before the upload', 'Uploading. Calls nearby may be disrupted', 'Upload finished. Watching delays settle'][p]);
    } else { if (i % 4 === 0) $('#sc').innerHTML = apChart(Math.min(AP.length, i / 6 | 0)); say('Looking for networks on your channel'); }
    i++; $('#pg').style.width = i / N * 100 + '%'; const l = Math.ceil((N - i) / N * t.d); $('#left').textContent = l > 1 ? `About ${l} seconds left` : 'Nearly done';
    if (i >= N) { const v = r.v; stopRun(); touch(); onDone(v); }
  };
  step(); r.iv = setInterval(step, t.d * 1000 / N);
}
function loadChart(v) {
  const X = i => 8 + i * 2.45, Y = d => 136 - clamp(d / 480, 0, 1) * 112;
  return `<svg viewBox="0 0 310 170" width="310" style="max-width:100%" role="img" aria-label="Delay over time"><rect x="${X(30)}" y="14" width="${55 * 2.45}" height="122" fill="#3c4e88" opacity=".7"/><text x="${X(57)}" y="157" text-anchor="middle" fill="#dbe3ff" font-size="14">Uploading</text><text x="8" y="157" fill="#b9c4e6" font-size="14">Before</text><text x="302" y="157" text-anchor="end" fill="#b9c4e6" font-size="14">After</text><path d="M8 136H302" stroke="#8090bf"/><polyline fill="none" stroke="#ffc440" stroke-width="3" stroke-linejoin="round" points="${v.map((q, i) => q.d === null ? '' : `${X(i)},${Y(q.d).toFixed(1)}`).join(' ')}"/></svg><p class="sm soft">A higher line means longer delays.</p>`;
}
function apChart(n) {
  const X = c => 20 + c * 22, hump = (c, h, a) => `<path d="M${X(c - 2)} 130Q${X(c)} ${130 - h * 3} ${X(c + 2)} 130" ${a}/>`;
  return `<svg viewBox="0 0 310 170" width="310" style="max-width:100%" role="img" aria-label="Networks by channel">${AP.slice(0, n).map((a, i) => hump(a[0], a[1] + 95, 'fill="none" stroke="#a9b9ee" stroke-width="2.500" stroke-dasharray="5 5"') + `<text x="${X(a[0]) + (i === 5 ? 16 : 0)}" y="${124 - (a[1] + 95) * 1.5}" text-anchor="middle" font-size="13" fill="#dbe3ff">${'ABCDEF'[i]}</text>`).join('')}${hump(6, 58, 'fill="#ffc440" fill-opacity=".25" stroke="#ffc440" stroke-width="3.500"')}<text x="${X(6)}" y="35" text-anchor="middle" font-size="14" font-weight="700" fill="#ffc440">Yours</text><path d="M20 130H296" stroke="#8090bf"/>${[1, 6, 11].map(c => `<text x="${X(c)}" y="152" text-anchor="middle" font-size="14" fill="#b9c4e6">Channel ${c}</text>`).join('')}</svg>`;
}
const addPlace = v => { const p = { id: String.fromCharCode(65 + S.places.length), v, sim: W.place }; S.places.push(p); return p; };
function doSignal(repeat) {
  const withRouter = S.places.length && last(S.places).router && (perm.lan === 'yes');
  run(S.places.length && !repeat ? 'compare' : 'signal', 'signal', v => {
    let p; if (repeat) { p = last(S.places); p.before = avg(p); p.v = v; p.sim = W.place; } else p = addPlace(v);
    S.note = Math.max(...v) - Math.min(...v) > 16 ? 'The signal changed a lot during that reading. Staying still makes it more reliable.' : '';
    if (withRouter) run('router', 'router', r => { p.router = { v: r }; hub(); }); else hub();
  });
}
/* A check belongs to the place it ran in. If the signal has clearly changed since the last reading, record a new place. */
function settle() {
  const p = last(S.places); S.note = '';
  if (Math.abs(cur - avg(p)) > 8) { addPlace(Array.from({ length: 12 }, live)); S.note = 'Your signal has changed since the last reading, so we recorded this as a new place.'; }
  return last(S.places);
}
function start(id) {
  if (!W.net || S.stale) return hub();
  const fin = fn => v => { fn(v); hub(); };
  if (id === 'router') { act.access.push('your router'); const p = settle(); run('router', 'router', fin(v => p.router = { v })); }
  if (id === 'online') { settle(); run('online', 'online', fin(v => S.online.push({ v }))); }
  if (id === 'load') { settle(); run('load', 'load', fin(v => S.load = { v })); }
  if (id === 'nearby') { act.access.push('precise location'); run('nearby', 'nearby', fin(() => S.nearby = { n: AP.filter(a => Math.abs(a[0] - 6) < 4).length })); }
  delete S.skip[id];
}
function begin(sym) { if (!W.net) return go('reconnect'); drop(); S = fresh(sym); touch(); cur = ROOMS[W.place].db; doSignal(); }
function afterNet(old) {
  if (old === W.net) return;
  W.signedIn = false;
  if (S) S.stale = !!W.net && W.net !== S.net;
  const why = W.net ? 'Your phone changed Wi-Fi networks. We keep readings from different networks apart.' : 'Your phone left Wi-Fi. We won’t carry on over mobile data.';
  if (running) pause(why); else if (['explain', 'walk', 'locoff'].includes(view.n)) hub(); else if (['home', 'reconnect', 'hub'].includes(view.n)) render(true);
}
function panel() {
  overlay(`<h2 class="h2">Wi-Fi</h2><button class="sw" role="switch" aria-checked="${!!W.net}" data-a="pwifi">Use Wi-Fi<i></i></button>
  ${[['home', 'Lamplight', 'Saved'], ['guest', 'Cottage Guest', 'Open network']].map(n => `<button class="netrow" data-a="pnet" data-v="${n[0]}">${ic('wifi')}<span>${n[1]}<small>${W.net === n[0] ? 'Connected' : n[2]}</small></span></button>`).join('')}<div class="mt">${btn('pri', 'closeo', 'Done')}</div>`, 'sheet', 'Wi-Fi settings');
}
const openWorld = o => { $('#world').classList.toggle('open', o); $('#phone').inert = o; $('#strip').inert = o; (o ? $('#w-close') : $('#strip')).focus(); };
const isMobile = () => getComputedStyle($('#strip')).display !== 'none';
let nudged = false;

const A = {
  /* simulated home */
  go(v) { const f = W.place; W.place = v; placePerson(f); renderWorld(); if (isMobile()) setTimeout(() => $('#world').classList.contains('open') && openWorld(false), f === v ? 0 : 1450); },
  story(v) { story = v; W = { ...W0, ...STORIES[v][2] }; cur = ROOMS[W.place].db; drop(); closeO(); perm = { loc: '', lan: '' }; act = { access: [], ext: 0, reports: [] }; placePerson(); renderWorld(); root('home'); },
  time(v) { W.morning = v === 'am'; renderWorld(); },
  net(v) { const o = W.net; W.net = v; renderWorld(); afterNet(o); },
  tog(v) { if (v in W) W[v] = !W[v]; else display[v] = !display[v]; renderWorld(); if (v === 'vpn' && view.n === 'hub') render(true); },
  /* app */
  tab(v) { if (running) return; if (v === 'home' && S && view.n !== 'home') { root('home'); return; } root(v); if (v === 'saved' && saved.length === 2) { picked = new Set(saved.map(r => r.id)); render(true); } },
  back() { view = hist.pop() || { n: 'home' }; render(); },
  leave() { root('home'); }, resume: hub, hub,
  sym: begin, restart() { begin(S ? S.sym : 'quick'); },
  reconnect() { go('reconnect'); }, panel,
  closeo() { closeO(); render(true); },
  pwifi() { A.net(W.net ? '' : 'home'); panel(); }, pnet(v) { A.net(v); panel(); },
  stop() { stopRun(); if (S.places.length) hub(); else { drop(); root('home'); } snack('Stopped. Nothing from that check was kept.'); },
  test(v) { if (v === 'compare') { nudged = false; return go('walk'); } if (v === 'signal') return doSignal(true); if (v === 'router' && perm.lan === 'yes') return start(v); if (v === 'online' && S.online.length) return start(v); go('explain', { id: v }); },
  there() {
    if (last(S.places).sim === W.place && !nudged) { nudged = true; if (isMobile()) { openWorld(true); } snack(isMobile() ? 'Pick a room to walk to first.' : 'You haven’t moved yet. Pick a room in the house first.'); return; }
    doSignal();
  },
  repeat() { doSignal(true); },
  skip(v) { S.skip[v] = true; hub(); if (v !== 'compare') snack(v === 'router' ? 'Router connection: not tested. Everything else still stands.' : 'Skipped. Your results so far are still here.'); },
  agree(v) {
    if (v === 'nearby') { if (!W.loc) return go('locoff', {}, true); if (perm.loc === 'yes' || perm.loc === 'once') return start(v); return overlay(`<div style="text-align:center">${ic('pin')}<h2 class="h3 mt">Allow <b>Wi-Fi Analyser</b> to access this device’s precise location?</h2></div><button class="sysb" data-a="grant" data-v="loc:yes">While using the app</button><button class="sysb" data-a="grant" data-v="loc:once">Only this time</button><button class="sysb" data-a="grant" data-v="loc:no">Don’t allow</button>`); }
    if (v === 'router' && perm.lan !== 'yes') return overlay(`<div style="text-align:center">${ic('near')}<h2 class="h3 mt">Allow <b>Wi-Fi Analyser</b> to find, connect to and determine the relative position of nearby devices?</h2></div><button class="sysb" data-a="grant" data-v="lan:yes">Allow</button><button class="sysb" data-a="grant" data-v="lan:no">Don’t allow</button>`);
    start(v);
  },
  grant(v) { const [k, a] = v.split(':'); closeO(); perm[k] = a; const t = k === 'loc' ? 'nearby' : 'router'; a === 'no' ? A.skip(t) : start(t); },
  locon() { W.loc = true; renderWorld(); view = { n: 'explain', id: 'nearby' }; A.agree('nearby'); },
  revoke(k) { perm[k] = 'no'; if (S) S.skip[k === 'loc' ? 'nearby' : 'router'] = true; render(true); snack(k === 'loc' ? 'Location access removed. Room comparisons still work.' : 'Router access removed. Signal and online checks still work.'); },
  ans(v, el) { S.ans[el.dataset.q] = v; render(); },
  signin() {
    if (W.net === 'guest' && !W.signedIn) overlay(`<div class="bar" style="margin:0"><button data-a="closeo" aria-label="Close">${ic('x')}</button><span>Sign in to Cottage Guest</span></div><div class="portal"><h2 class="h2">Welcome to the cottage</h2><p>Guest Wi-Fi is free for everyone staying here. Please accept our terms to get online.</p>${btn('', 'accept', 'Accept and connect')}</div><p class="sm soft">This page belongs to the network and is shown by your phone. Wi-Fi Analyser can’t see what you do here.</p>`, 'full', 'Network sign-in');
    else overlay(`<h2 class="h3">No sign-in needed</h2><p>Your phone hasn’t found a sign-in page on this network.</p><div class="mt">${btn('pri', 'nosign', 'OK')}</div>`);
  },
  accept() { W.signedIn = true; S.signTried = true; S.ans.netType = S.ans.netType || 'guest'; S.ans.netType = 'guest'; S.online = []; closeO(); hub(); snack('Connected. Your phone says this network has internet.'); },
  nosign() { closeO(); S.signTried = S.ans.netType === 'guest'; hub(); }, signdone() { S.signTried = true; hub(); },
  name(v) { overlay(`<h2 class="h3">Name this place</h2><p class="soft sm" style="margin-bottom:14px">Optional. Names stay in this check and are never saved or shared.</p><div class="chips">${Object.keys(NAMES).filter(n => !S.places.some(p => p.name === n)).map(n => `<button class="chip" data-a="setname" data-v="${v}:${n}">${n}</button>`).join('')}<button class="chip" data-a="setname" data-v="${v}:">Place ${v}</button></div><div class="mt">${btn('txt', 'closeo', 'Cancel')}</div>`, 'dlg', 'Name this place'); },
  setname(v) { const [i, n] = v.split(':'); S.places.find(p => p.id === i).name = n; closeO(); render(true); },
  finish() { go('closing'); }, closing(v) { view.ans = v; render(true); },
  discard() { drop(); root('home'); snack('Discarded. Nothing was kept.'); },
  save() { go('save'); },
  dosave() { const r = record(); saved.unshift(r); persist(); drop(); picked = saved.length === 2 ? new Set(saved.map(x => x.id)) : new Set(); root('saved'); snack(`Saved on this phone until ${day(r.expires)}.`); },
  pick(v) { picked.has(v) ? picked.delete(v) : (picked.size > 1 && picked.delete([...picked][0]), picked.add(v)); render(true); const e = $(`[data-a=pick][data-v=${v}]`); e && e.focus(); },
  cmp() { go('cmp'); },
  cmpreport() { const [a, b] = saved.filter(r => picked.has(r.id)).sort((x, y) => y.date - x.date); draft = makeDraft(a, b); go('report'); },
  del(v) { overlay(`<h2 class="h3">Delete this summary?</h2><p class="soft">This can’t be undone. Copies you’ve shared stay with whoever has them.</p><div class="row mt">${btn('sec', 'closeo', 'Keep')}${btn('danger', 'dodel', 'Delete', v)}</div>`, 'dlg', 'Delete'); },
  delall() { overlay(`<h2 class="h3">Delete every saved summary?</h2><p class="soft">This can’t be undone. Copies you’ve shared stay with whoever has them.</p><div class="row mt">${btn('sec', 'closeo', 'Keep')}${btn('danger', 'dodel', 'Delete all', '*')}</div>`, 'dlg', 'Delete all'); },
  dodel(v) { saved = v === '*' ? [] : saved.filter(r => r.id !== v); picked.clear(); persist(); closeO(); render(); snack('Deleted from this phone.' + (act.reports.length ? ' The copy you sent stays with its recipient.' : '')); },
  report() { draft = makeDraft(record()); go('report'); },
  addtime() { const t = $('#rep'); t.value = t.value.replace(/\n\nLimits:/, `\n\nWhen: ${cap(new Date().toLocaleDateString('en-GB', { weekday: 'long' }))} ${W.morning ? 'morning, roughly 8am to 10am' : 'evening, roughly 8pm to 10pm'}.\n\nLimits:`); draft = t.value; $('[data-a=addtime]').disabled = true; snack('Added. Edit the time if it isn’t right.'); },
  async copy() { draft = $('#rep').value; try { await navigator.clipboard.writeText(draft); snack('Copied to your clipboard.'); } catch (e) { $('#rep').select(); snack('Couldn’t copy. The text is selected, so you can copy it yourself.'); } },
  share() { draft = $('#rep').value; overlay(`<h2 class="h3">Share text</h2><div class="out">${esc(draft)}</div><div class="shares">${[['Email', 'mail'], ['Messages', 'msg'], ['Notes', 'note']].map(x => `<button data-a="sent" data-v="${x[0]}"><span>${ic(x[1])}</span>${x[0]}</button>`).join('')}</div>${btn('sec', 'closeo', 'Cancel')}`, 'sheet', 'Share'); },
  sent(v) { act.reports.push(v); closeO(); A.back(); snack(`Handed to ${v}. In this simulation, nothing was really sent.`); }
};

document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; touch(); $('#snack').classList.remove('on'); A[b.dataset.a](b.dataset.v, b); });
document.addEventListener('input', e => { touch(); if (e.target.id === 'rep') draft = e.target.value; });
document.addEventListener('keydown', e => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('.room')) { e.preventDefault(); A.go(e.target.dataset.v); }
  if (e.key === 'Escape') { if ($('#world').classList.contains('open')) openWorld(false); else if ($('#overlay').innerHTML) A.closeo(); }
});
$('#strip').onclick = () => openWorld(true); $('#w-close').onclick = () => openWorld(false);
matchMedia('(max-width:960px)').addEventListener('change', () => { $('#world').classList.remove('open'); $('#phone').inert = false; $('#strip').inert = false; });
document.addEventListener('visibilitychange', () => { if (document.hidden) pause('You left the app, so we stopped testing.'); });

$('#house').innerHTML = houseSVG(); placePerson(); renderWorld(); render(); booted = true;
setInterval(renderStatusBars, 700);
function renderStatusBars() { if (!running) return; const s = $('#status'); if (s.dataset.k !== word(cur)) { s.dataset.k = word(cur); renderStatus(); } }
