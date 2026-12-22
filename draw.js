const cv = document.getElementById('c'), g = cv.getContext('2d'); cv.width = VW * 2; cv.height = VH * 2;
let camX = 0, camY = 0;
const R = (x, y, w, h, c, r = 0) => { g.fillStyle = c; g.beginPath(); r ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); g.fill(); };
const C = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const L = (pts, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); pts.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.stroke(); };
const TX = (t, x, y, s, c, a = 'center') => { g.font = `600 ${s}px "Barlow Condensed","Arial Narrow",Arial,sans-serif`; g.textAlign = a; g.textBaseline = 'middle'; g.fillStyle = c; g.fillText(t, x, y); };
// Emoji drawn as flat silhouettes, so anything the AI picks matches the art.
const SHAPES = new Map();
function shape(ch, col) {
  const key = ch + col; if (SHAPES.has(key)) return SHAPES.get(key);
  const c = document.createElement('canvas'); c.width = c.height = 160; const x = c.getContext('2d', { willReadFrequently: true }); x.font = '120px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(ch, 80, 86);
  const d = x.getImageData(0, 0, 160, 160), n = [1, 3, 5].map(i => parseInt(col.slice(i, i + 2), 16)); let a = 160, b = 0, l = 160, r = 0;
  for (let i = 0; i < d.data.length; i += 4) if (d.data[i + 3] > 40) { const lum = (d.data[i] + d.data[i + 1] + d.data[i + 2]) / 765, k = lum * .3, px = i / 4 % 160, py = i / 640 | 0; for (let j = 0; j < 3; j++) d.data[i + j] = n[j] + (255 - n[j]) * k; a = Math.min(a, py); b = Math.max(b, py); l = Math.min(l, px); r = Math.max(r, px); }
  x.putImageData(d, 0, 0); const o = { c, x: l, y: a, w: Math.max(1, r - l), h: Math.max(1, b - a) }; SHAPES.set(key, o); return o;
}
function stamp(ch, col, x, y, w, h, flip) { const s = shape(ch, col), z = Math.min(w / s.w, h / s.h), W2 = s.w * z, H2 = s.h * z; g.save(); g.translate(x + w / 2, y + h - H2 / 2); if (flip) g.scale(-1, 1); g.drawImage(s.c, s.x, s.y, s.w, s.h, -W2 / 2, -H2 / 2, W2, H2); g.restore(); }
const PROP = {
  scene(o, k) { stamp(o.icon, k.far, o.x, o.y, 96, 96); },
  window(o, k) { R(o.x, o.y, 120, 130, k.far, 4); R(o.x + 8, o.y + 8, 104, 114, o.night ? '#1d2350' : '#fff0d6'); if (o.night) C(o.x + 82, o.y + 36, 12, '#f6edc8'); else C(o.x + 60, o.y + 122, 34, '#ffb45c'); R(o.x + 56, o.y + 8, 8, 114, k.far); R(o.x + 8, o.y + 122, 104, 40, k.sky); R(o.x - 8, o.y + 126, 136, 10, k.far); },
  poster(o, k) { R(o.x, o.y, 74, 100, k.far, 3); C(o.x + 37, o.y + 42, 20, k.sky); R(o.x + 14, o.y + 76, 46, 6, k.sky); },
  building(o, k) { R(o.x, o.y - o.h, 200, o.h, k.far); for (let y = 0; y < (o.h - 40) / 38; y++) for (let x = 0; x < 4; x++) R(o.x + 22 + x * 42, o.y - o.h + 20 + y * 38, 22, 20, k.sky); },
  pole(o, k) { R(o.x, o.y - 230, 7, 230, k.far); L([[o.x - 340, o.y - 200], [o.x - 160, o.y - 180], [o.x, o.y - 218], [o.x + 200, o.y - 186], [o.x + 420, o.y - 210]], 2, k.far); },
  note(o, k) { R(o.x - 52, o.y - 92, 104, 28, '#fffdf5', 3); TX(o.t, o.x, o.y - 77, 18, k.ink); L([[o.x, o.y - 64], [o.x, o.y]], 3, k.ink); },
  board(o, k) { R(o.x, o.y, 120, 76, k.far, 4); TX('LEG DAY', o.x + 60, o.y + 26, 26, k.sky); R(o.x + 18, o.y + 46, 84, 5, k.sky); R(o.x + 30, o.y + 58, 60, 5, k.sky); },
  mirror(o, k) { R(o.x, o.y, 170, 150, k.far, 3); L([[o.x + 30, o.y + 110], [o.x + 100, o.y + 30]], 5, k.sky); L([[o.x + 62, o.y + 120], [o.x + 120, o.y + 54]], 5, k.sky); },
  rack(o, k) { for (let i = 0; i < 3; i++) R(o.x - 160, o.y - 110 + i * 34, 90, 6, k.far); },
  lift(o, k) { R(o.x, o.y - 100, 90, 100, k.ink, 3); R(o.x + 8, o.y - 90, 74, 90, '#fff6d6'); g.fillStyle = k.hot; g.beginPath(); g.moveTo(o.x + 45, o.y - 124); g.lineTo(o.x + 56, o.y - 108); g.lineTo(o.x + 34, o.y - 108); g.fill(); },
  wet(o, k) { g.fillStyle = '#f2b705'; g.beginPath(); g.moveTo(o.x - 9, o.y); g.lineTo(o.x, o.y - 32); g.lineTo(o.x + 9, o.y); g.fill(); L([[o.x, o.y - 21], [o.x, o.y - 13]], 3, k.ink); C(o.x, o.y - 7, 1.8, k.ink); },
  shut(o, k) { R(o.x, o.y, 38, 74, k.far); L([[o.x + 8, o.y + 22], [o.x + 30, o.y + 52]], 4, k.ink); L([[o.x + 30, o.y + 22], [o.x + 8, o.y + 52]], 4, k.ink); },
  doorway(o, k) { R(o.x - 5, o.y - 5, 50, 89, k.ink); R(o.x, o.y, 40, 84, '#ffd98a'); },
  cupboard(o, k) { g.save(); g.translate(o.x, o.y); g.rotate(o.rot); R(0, -128, 56, 128, k.ink, 3); R(5, -122, 21, 114, k.far); R(30, -122, 21, 114, k.far); C(24, -64, 2.4, k.ink); C(33, -64, 2.4, k.ink); g.restore(); },
};
// Gym machines, drawn to stand on their station
const ART = {
  squat(k) { for (const x of [-46, 46]) { L([[x, 0], [x, -104]], 6, k.ink); L([[x - 12, 0], [x + 12, 0]], 6, k.ink); } L([[-46, -104], [46, -104]], 6, k.ink); },
  extension(k) { L([[-30, 0], [-30, -30], [6, -30], [6, 0]], 6, k.ink); L([[-32, -34], [-42, -78]], 9, k.ink); L([[-32, -34], [8, -34]], 9, k.hot); L([[8, -30], [26, -8]], 6, k.ink); C(28, -8, 8, k.ink); },
  curl(k) { L([[-44, 0], [-44, -30], [30, -38], [30, 0]], 6, k.ink); L([[-50, -34], [34, -43]], 9, k.hot); L([[30, -38], [48, -62]], 6, k.ink); C(48, -64, 8, k.ink); },
  press(k) { L([[-50, 0], [44, -86]], 7, k.ink); L([[-50, 0], [54, 0]], 6, k.ink); L([[44, -86], [44, 0]], 6, k.ink); L([[-44, -14], [-60, -54]], 10, k.hot); for (const y of [0, 9, 18]) L([[14 + y, -78 - y / 2], [30 + y, -58 - y / 2]], 5, k.ink); },
  calf(k) { R(-30, -12, 60, 12, k.ink, 2); L([[34, 0], [34, -92], [-8, -92]], 6, k.ink); L([[-18, -86], [6, -86]], 11, k.hot); R(26, -52, 18, 40, k.ink, 2); },
};
const HAZ = {
  sled(h, k) { R(h.x, h.y + 22, 40, 7, k.ink, 2); for (const x of [6, 16, 26]) R(h.x + x, h.y - 6, 7, 28, x === 16 ? k.hot : k.ink, 2); },
  ball(h, k) { C(h.x + 20, h.y + 14, 20, k.hot); g.save(); g.translate(h.x + 20, h.y + 14); g.rotate(h.x * .05); L([[-19, 0], [19, 0]], 2.5, k.ink); g.restore(); g.strokeStyle = k.ink; g.lineWidth = 3; g.beginPath(); g.arc(h.x + 20, h.y + 14, 20, 0, 7); g.stroke(); },
  guy(h, k) { const d = Math.sign(h.v), s = Math.sin(W.t * 7) * 8; g.save(); g.translate(h.x + 13, h.y + 44); g.scale(d, 1); L([[-2, -16], [-2 - s, -2]], 6, k.ink); L([[2, -16], [2 + s, -2]], 6, k.ink); R(-9, -36, 18, 22, k.hot, 5); C(2, -42, 8, '#8a5232'); L([[4, -30], [15, -32]], 5, '#8a5232'); R(14, -40, 4, 9, k.ink, 1); C(0, -45, 7.5, k.ink); g.restore(); },
  icon(h, k) { const big = Math.max(h.w, 44), x = h.x + h.w / 2 - big / 2; if (h.cord) L([[h.x + h.w / 2, h.hung ? h.hung - 14 : 0], [h.x + h.w / 2, h.y]], 2.5, k.ink); if (h.roll) { g.save(); g.translate(h.x + 14, h.y + 13); g.rotate(h.x * .08); stamp(h.icon, k.ink, -16, -16, 32, 32); g.restore(); } else stamp(h.icon, k.ink, x, h.y + h.h - Math.min(big, 64), big, Math.min(big, 64), h.flip); },
  plug(h, k) { L([[h.x - 26, h.y + 11], [h.x - 12, h.y + 6], [h.x + 2, h.y + 11]], 3, k.ink); R(h.x + 1, h.y + 6, 20, 7, k.ink, 2); for (const i of [4, 10, 16]) R(h.x + i, h.y - (i === 10 ? 3 : 0), 2.6, 8, k.hot); },
  fan(h, k) { const c = h.x + h.w / 2; if (h.rod) { R(c - 3, 0, 6, h.y + 4, k.ink); } const s = h.dead ? 0 : Math.cos(W.t * (h.rod ? 9 : 22)); L([[c - 62 * (h.dead ? 1 : Math.abs(s) + .15), h.y + (h.dead ? 16 : 10)], [c + 62 * (h.dead ? 1 : Math.abs(s) + .15), h.y + (h.dead ? 8 : 10)]], 8, k.ink); C(c, h.y + 11, 12, k.ink); },
  scooter(h, k) { const f = Math.sign(h.v); g.save(); g.translate(h.x + 31, h.y + 36); g.scale(f, 1); C(-20, -8, 8, k.ink); C(20, -8, 8, k.ink); C(-20, -8, 3, k.sky); C(20, -8, 3, k.sky); L([[-20, -14], [-6, -12], [10, -12], [18, -32]], 7, k.hot); L([[14, -34], [22, -36]], 4, k.ink); R(-24, -24, 22, 7, k.ink, 3); L([[-12, -26], [-8, -44], [12, -34]], 7, k.ink); C(-6, -54, 8, k.ink); g.restore(); },
  dumbbell(h, k) { const a = h.x * .09; g.save(); g.translate(h.x + 17, h.y + 12); C(0, 0, 12, k.ink); g.rotate(a); R(-2.5, -9, 5, 18, k.hot); g.restore(); },
  barbell(h, k) {  R(h.x, h.y + 14, h.w, 6, k.ink); for (const x of [6, 18, h.w - 28, h.w - 16]) R(h.x + x, h.y, 10, 34, x % 4 ? k.ink : k.hot, 2); },
  cat(h, k) { R(h.x + 4, h.y + 6, 30, 12, '#05060f', 6); C(h.x + 34, h.y + 6, 8, '#05060f'); L([[h.x + 5, h.y + 9], [h.x - 8, h.y - 4]], 4, '#05060f'); const s = Math.sin(W.t * 30) * 4; L([[h.x + 10, h.y + 16], [h.x + 10 + s, h.y + 22]], 3, '#05060f'); L([[h.x + 28, h.y + 16], [h.x + 28 - s, h.y + 22]], 3, '#05060f'); },
  cupboard() {},
};
function person(p, k) {
  const d = W.dead, c = p.x + PW / 2; g.save(); g.translate(c, p.y + PH); if (d) { g.rotate(Math.min(1, d * 5) * -1.5 * p.face); }
  g.scale(p.face * (1 + p.squash * 1.6), 1 - p.squash * 1.6);
  const O = outfit(), run = p.on && Math.abs(p.vx) > 20, s = run ? Math.sin(p.step) * 9 : p.on ? 0 : 6, skin = '#a9673f', leg = O.legs || k.ink;
  L([[-2, -14], [-2 - s, -2]], 5.5, leg); L([[2, -14], [2 + s, -2]], 5.5, leg); if (O.bag) R(-13, -28, 8, 14, k.ink, 3); torso(-8, -29, 16, 17, O);
  L([[1, -25], [run || !p.on ? 9 : 3, p.on ? -17 : -29]], 4.5, O.collar ? O.shirt : skin); if (O.caseBag) R(run || !p.on ? 5 : -1, p.on ? -17 : -29, 11, 8, '#7a4a2b', 2); C(1, -34, 8, skin);
  g.fillStyle = '#2b1d2e'; g.beginPath(); g.arc(0, -36, 8.5, Math.PI * .95, Math.PI * 1.95); g.fill(); headwear(1, -34, 8, O); C(5, -34, 1.5, '#1a1020'); g.restore();
}
function draw() {
  if (!W) return; if (W.draw) return W.draw(); const k = W.level.look, p = W.p; g.setTransform(2, 0, 0, 2, 0, 0);
  const want = Math.max(0, Math.min(W.w - VW, p.x - VW * .42)); camX += (want - camX) * .14; const wy = Math.max(W.top, Math.min(0, p.y - 300)); camY += (wy - camY) * .1; if (W.t < .05) { camX = want; camY = wy; }
  R(0, 0, VW, VH, k.sky); g.save(); g.translate(-camX + (W.shake ? Math.sin(W.t * 90) * W.shake * 22 : 0), -camY);
  for (const o of W.props) if (o.kind !== 'cupboard') PROP[o.kind](o, k);
  const G = W.goal;
  if (G && G.kind === 'door') { R(G.x - 5, G.y - 5, G.w + 10, G.h + 5, k.ink); R(G.x, G.y, G.w, G.h, '#fff8e4'); if (!G.open) { R(G.x, G.y, G.w, G.h, k.hot); C(G.x + 7, G.y + G.h / 2, 3, '#fff'); } else R(G.x - 24, G.y, 24, G.h, k.hot); if (!W.stations.length || !G.wait) ; else { L([[G.x + 8, G.y + 30], [G.x + 32, G.y + 54]], 4, k.ink); L([[G.x + 32, G.y + 30], [G.x + 8, G.y + 54]], 4, k.ink); } if (G.no) TX(G.no, G.x + G.w / 2, G.y + 18, 15, '#fff'); }
  if (G && G.kind === 'bus') { R(G.x, G.y, G.w, G.h - 14, k.hot, 10); for (let i = 0; i < 4; i++) R(G.x + 44 + i * 35, G.y + 16, 28, 26, '#e9f8fc', 3); R(G.x + 8, G.y + 14, 28, 76, G.off ? k.ink : '#fff8e4'); C(G.x + 58, G.y + G.h - 13, 13, k.ink); C(G.x + 152, G.y + G.h - 13, 13, k.ink); R(G.x, G.y + 52, G.w, 5, k.ink); }
  for (const o of W.props) if (o.kind === 'cupboard') PROP.cupboard(o, k);
  for (const s of W.solids) {
    if (s.kind === 'none') continue;
    if (s.kind === 'bed') { R(s.x, s.y + 12, s.w, 22, k.ink, 4); R(s.x + 6, s.y + 30, 8, 12, k.ink); R(s.x + s.w - 14, s.y + 30, 8, 12, k.ink); R(s.x - 6, s.y - 26, 10, 60, k.ink, 3); R(s.x + 4, s.y, s.w - 6, 15, '#fffdf5', 6); R(s.x + 56, s.y - 1, s.w - 58, 20, k.hot === '#ffd166' ? '#7683d6' : k.hot, 6); continue; }
    if (s.kind === 'mill') { R(s.x, s.y, s.w, s.h, k.ink, 7); for (let x = 0; x < 9; x++) { const o = (((x * 26 + W.t * s.belt) % 234) + 234) % 234; if (o < s.w - 14) R(s.x + 4 + o, s.y + 3, 11, 3, k.hot); } if (!s.plain) L([[s.x + s.w - 6, s.y], [s.x + s.w + 6, s.y - 62], [s.x + s.w - 16, s.y - 66]], 6, k.ink); continue; }
    if (s.kind === 'icon') { R(s.x, s.y, s.w, s.h, k.far, 3); stamp(s.icon, k.ink, s.x, s.y - 2, s.w, s.h + 2); R(s.x, s.y, s.w, 4, k.ink, 2); continue; }
    if (s.kind === 'lid') { R(s.x, s.y, s.w, 7, k.ink, 2); R(s.x + 14, s.y - 2, 10, 3, k.ink); R(s.x + 40, s.y - 2, 10, 3, k.ink); continue; }
    R(s.x, s.y, s.w, s.h, k.ink); if (s.ice) for (let i = 0; i < 4; i++) R(s.x + 12 + i * 32, s.y + 3, 18, 2.5, k.sky);
  }
  for (const s of W.stations) {
    g.save(); g.translate(s.x, s.y); g.globalAlpha = s.done ? .4 : 1; if (s.art) ART[s.art](k); else stamp(s.icon, k.ink, -32, -66, 64, 64); g.restore(); g.globalAlpha = 1;
    const y = s.y - 128 + (s.done ? 0 : Math.sin(W.t * 3 + s.x) * 3); C(s.x, y, 15, k.ink); if (s.done) L([[s.x - 6, y], [s.x - 1, y + 5], [s.x + 7, y - 6]], 3.5, '#7ee0b8'); else { C(s.x, y, 11, k.hot); if (s.p) { g.strokeStyle = '#fff'; g.lineWidth = 5; g.beginPath(); g.arc(s.x, y, 15, -1.57, -1.57 + s.p * 6.28); g.stroke(); } }
    g.font = '600 18px "Barlow Condensed","Arial Narrow",Arial,sans-serif'; TX(s.name, s.x, y - 27, 18, k.ink);
  }
  for (const h of W.haz) HAZ[h.kind](h, k);
  if (W.sign) { R(W.sign.x - 62, W.sign.y - 15, 124, 30, '#fffdf5', 3); TX(W.sign.t, W.sign.x, W.sign.y + 1, 20, k.ink); }
  person(p, k);
  if (W.dark) { g.fillStyle = 'rgba(5,6,18,.95)'; g.beginPath(); g.rect(-20, W.top - 20, W.w + 40, VH + 40 - W.top); g.moveTo(p.x + 69, p.y + 14); g.arc(p.x + 11, p.y + 14, 58, 0, 7, true); g.fill(); for (const h of W.haz) if (h.kind === 'cat') { C(h.x + 33, h.y + 4, 2.4, '#d9f266'); C(h.x + 39, h.y + 4, 2.4, '#d9f266'); } }
  g.restore();
  // arrows to whatever is off screen
  const left = W.stations.filter(s => !s.done), to = W.stations.length ? (left.length ? left : [{ x: W.goal.x + 20, y: W.goal.y + 40, exit: 1 }]) : [];
  for (const s of to) { const x = s.x - camX, y = s.y - 60 - camY; if (x > 10 && x < VW - 10 && y > 0 && y < VH) continue; const cx = Math.max(26, Math.min(VW - 26, x)), cy = Math.max(26, Math.min(VH - 26, y)), a = Math.atan2(y - cy, x - cx); C(cx, cy, 15, W.dark ? '#fffdf5' : k.ink); g.save(); g.translate(cx, cy); g.rotate(a); L([[-4, -6], [4, 0], [-4, 6]], 3.5, W.dark ? '#12142c' : k.hot); g.restore(); }
}
