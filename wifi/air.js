'use strict';
/* AIR: the simulated radio environment. The app only sees what Air.scan() and Air.link() return,
   shaped like Android's ScanResult and WifiInfo. All names and addresses are made up. */
const Air = (() => {
  // plan: 30 x 20 m, six flats; yours is bottom centre. f = floors away.
  const R = (band, ch, width, std, x = {}) => ({ band, ch, width, std, ...x });
  const aps = [
    { id: 'me', ssid: 'Halcyon', x: 12.5, y: 17.5, f: 0, mine: 1, r: [R(2, 6, 20, 6, { util: 58, sta: 9 }), R(5, 36, 80, 6, { util: 21, sta: 5 }), R(6, 37, 160, 7, { util: 4, sta: 1 })] },
    { id: 'a', ssid: 'Flat 12', x: 22.5, y: 16, f: 0, r: [R(2, 6, 20, 6, { util: 58, sta: 11 }), R(5, 36, 80, 6, { util: 34, sta: 6 })] },
    { id: 'b', ssid: 'TheBurrow', x: 8, y: 12.5, f: 0, r: [R(2, 8, 20, 4, { util: 41, sta: 4 }), R(5, 52, 80, 5, { util: 12, sta: 3 })] },
    { id: 'c', ssid: 'hub-7C2A', x: 15, y: 5, f: 0, r: [R(2, 1, 20, 6, { util: 33, sta: 7 }), R(5, 100, 80, 6, { util: 9, sta: 4 }), R(6, 37, 80, 6, { util: 3, sta: 1 })] },
    { id: 'd', ssid: 'Nightjar', x: 4, y: 4, f: 0, r: [R(2, 11, 20, 5), R(5, 40, 40, 5, { util: 27, sta: 2 })] },
    { id: 'e', ssid: 'PRINT-4E-office', x: 24.5, y: 7, f: 0, r: [R(2, 6, 20, 4)] },
    { id: 'f', ssid: '', x: 27, y: 3.5, f: 0, r: [R(2, 11, 40, 4, { util: 47, sta: 8 }), R(5, 149, 80, 6, { util: 15, sta: 2 })] },
    { id: 'g', ssid: 'Marlowe', x: 17.5, y: 12, f: 1, r: [R(2, 11, 20, 6, { util: 29, sta: 5 }), R(5, 44, 80, 6, { util: 38, sta: 7 }), R(6, 69, 160, 7, { util: 2, sta: 1 })] },
    { id: 'h', ssid: 'otter5', x: 11, y: 14, f: -1, r: [R(2, 4, 20, 4), R(5, 116, 80, 6, { util: 6, sta: 2 })] },
    { id: 'i', ssid: 'Ivy guest', x: 20.5, y: 18.5, f: -1, r: [R(2, 1, 20, 5, { util: 31, sta: 3 }), R(5, 132, 40, 5)] }
  ];
  const sel = { me: { x: 15.4, y: 15.2 }, on: 2 };
  const C = { 2: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13], 5: [36, 40, 44, 48, 52, 56, 60, 64, 100, 104, 108, 112, 116, 120, 124, 128, 132, 136, 140, 144, 149, 153, 157, 161], 6: Array.from({ length: 24 }, (_, i) => 1 + i * 4) };
  const W = { 2: [20, 40], 5: [20, 40, 80, 160], 6: [20, 40, 80, 160] };
  const n01 = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(6.2832 * Math.random());
  function freq(band, ch) { return band === 2 ? 2407 + 5 * ch : band === 5 ? 5000 + 5 * ch : 5950 + 5 * ch; }
  function block(band, ch, w) { // [low, high] MHz of the occupied block
    const f = freq(band, ch);
    if (band === 2) return w === 20 ? [f - 10, f + 10] : ch <= 7 ? [f - 10, f + 30] : [f - 30, f + 10];
    const st = band === 6 ? 1 : ch >= 149 ? 149 : ch >= 100 ? 100 : 36, n = w / 20, i = Math.floor((ch - st) / 4 / n) * n, lo = freq(band, st + 4 * i) - 10;
    return [lo, lo + w];
  }
  aps.forEach((a, i) => { a.on = true; a.r.forEach((r, j) => { r.id = a.id + r.band; r.fade = n01() * 3; r.bssid = ['02', 'a' + i, (37 * (i + 3) % 256).toString(16).padStart(2, '0'), (91 * (i + 2) % 256).toString(16).padStart(2, '0'), (53 * (i + 5) % 256).toString(16).padStart(2, '0'), (16 * i + j).toString(16).padStart(2, '0')].join(':'); }); });
  function mean(a, r) {
    const p = sel.me, d = Math.max(1, Math.hypot(p.x - a.x, p.y - a.y, a.f * 2.8)), i = { 2: 0, 5: 1, 6: 2 }[r.band];
    const walls = Math.abs(Math.floor(p.x / 10) - Math.floor(a.x / 10)) + Math.abs(Math.floor(p.y / 10) - Math.floor(a.y / 10));
    return [-22, -25, -28][i] - 30 * Math.log10(d) - walls * [6, 9, 11][i] - Math.abs(a.f) * [13, 18, 21][i];
  }
  const level = (a, r) => Math.round(Math.min(-18, mean(a, r) + r.fade + n01() * .9));
  function scan() {
    const out = [];
    aps.forEach(a => a.on && a.r.forEach(r => {
      r.fade = r.fade * .86 + n01() * 1.25; const level_ = level(a, r);
      if (level_ < -94 || Math.random() < (level_ + 78) / -60) return; // weak beacons get missed
      const [lo, hi] = block(r.band, r.ch, r.width);
      out.push({ id: r.id, ssid: a.ssid, bssid: r.bssid, band: r.band, ch: r.ch, freq: freq(r.band, r.ch), width: r.width, lo, hi, level: level_, std: r.std, sec: a.id === 'e' ? 'WPA2' : a.id === 'i' ? 'Open' : r.std >= 6 ? 'WPA2/WPA3' : 'WPA2', util: r.util, sta: r.sta });
    }));
    return out;
  }
  function link() { // WifiInfo: available without location permission, name and BSSID redacted
    const a = aps[0], r = a.r.find(q => q.band === sel.on); if (!a.on) return null;
    const rssi = level(a, r), q = Math.max(0, Math.min(1, (rssi + 88) / 48)), top = { 2: 287, 5: 1201, 6: 2882 }[r.band] * r.width / { 2: 20, 5: 80, 6: 160 }[r.band];
    const step = k => Math.max(6, Math.round(top * Math.ceil(k * 11) / 11));
    return { id: r.id, band: r.band, ch: r.ch, freq: freq(r.band, r.ch), rssi, tx: step(q), rx: step(Math.min(1, q + n01() * .05)), std: r.std };
  }
  return { aps, sel, C, W, freq, block, scan, link };
})();
