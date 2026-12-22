// Three experiences with their own rules: a shop, a road and a desk. Each returns a world with step() and draw().
const rng = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const seedOf = s => [...s].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
const mix2 = (a, r) => a.map(v => [r(), v]).sort((x, y) => x[0] - y[0]).map(v => v[1]);
const blank = level => ({ level, t: 0, got: [], stations: [], lands: [], waits: [], haz: [], props: [], solids: [], p: { x: 0, y: 0 }, w: VW, goal: { x: 0, y: 0 }, dead: 0, won: 0, shake: 0, toast: null, cost: 0 });
const say = (t, s = 2.6) => { W.toast = { t, life: s }; };
const wrap = (w, step, draw) => { w.step = inp => { w.t += DT; w.shake = Math.max(0, w.shake - DT); if (w.toast && (w.toast.life -= DT) <= 0) w.toast = null; if (w.dead) { w.dead += DT; return; } if (w.won) { w.won += DT; return; } step(inp); }; w.draw = () => { g.setTransform(2, 0, 0, 2, 0, 0); draw(); if (w.toast) { g.font = '600 24px "Barlow Condensed","Arial Narrow",Arial,sans-serif'; const m = g.measureText(w.toast.t).width / 2 + 20; R(480 - m, 484, m * 2, 40, '#fffdf5', 4); TX(w.toast.t, 480, 505, 24, '#2b2233'); } }; return w; };
const bubble = (x, y, ic, k, on) => { C(x, y, 21, k.ink); C(x, y, 18, on ? k.hot : '#fffdf5'); stamp(ic, k.ink, x - 13, y - 13, 26, 26); };
function edgeArrow(x, y, k) { if (x > 0 && x < VW && y > 0 && y < VH) return; const cx = Math.max(26, Math.min(VW - 26, x)), cy = Math.max(26, Math.min(VH - 26, y)); C(cx, cy, 15, k.ink); g.save(); g.translate(cx, cy); g.rotate(Math.atan2(y - cy, x - cx)); L([[-4, -6], [4, 0], [-4, 6]], 3.5, k.hot); g.restore(); }

// ---------- the shop ----------
const SHOP = { w: 1440, h: 900, shelves: [0, 1, 2, 3, 4].flatMap(i => [[250 + i * 220, 170, 64, 190], [250 + i * 220, 480, 64, 180]]) };
const SHOP_TROUBLE = ['soldout', 'wheel', 'cans', 'wet', 'restock', 'kid', 'machine', 'text', 'queue'];
function shopLevel(r) {
  return { name: r.name, miss: r.miss, look: LOOKS[r.look], recipe: r, play(from) {
    const w = blank(this), k = this.look, rand = rng(seedOf(r.name) + (D ? D.day * 77 : 0)), has = t => r.trouble.includes(t); w.w = SHOP.w;
    const spots = mix2([...SHOP.shelves.flatMap(([x, y, a, h]) => [[x - 32, y + h / 2], [x + a + 32, y + h / 2]]), [340, 104], [640, 104], [980, 104], [1230, 104], [92, 300], [92, 560]].filter(s => s[0] < 1400), rand);
    const add = (it, i) => ({ ...it, x: spots[i][0], y: spots[i][1], done: false });
    w.stations = r.items.map(add); (from ? from.got : []).forEach(i => { if (w.stations[i]) { w.stations[i].done = true; w.got.push(i); } });
    const p = w.p = { x: 90, y: 790, vx: 0, vy: 0, a: -1.57, stun: 0, safe: 0 }, tills = [[720, 1], [900, 3], [1080, 2]].map(([x, q]) => ({ x, q: q + (has('queue') ? 2 : 0), t: 0, shut: false }));
    const walls = SHOP.shelves.map(s => s.slice()); tills.forEach(t => walls.push([t.x - 60, 770, 34, 90])); walls.push([0, 0, 1440, 72], [0, 0, 60, 640], [1390, 0, 50, 900], [0, 850, 1440, 50]);
    const folk = [0, 1, 2, 3].map(i => ({ x: 392 + i * 220 + (i % 2 ? 24 : -24), y: 200 + rand() * 380, vx: 0, vy: (i % 2 ? 1 : -1) * (52 + rand() * 40), lo: 120, hi: 700, c: i })); folk.push({ x: 500, y: 122, vx: 62, vy: 0, lo: 150, hi: 1340, c: 4 }, { x: 900, y: 712, vx: -58, vy: 0, lo: 260, hi: 1340, c: 5 });
    const cans = has('cans') ? { x: 722, y: 432, r: 24, up: true } : null, wet = has('wet') ? [612 - 78 + 220 * (rand() * 2 | 0), 520, 156, 130] : null, closed = 1 + (rand() * 3 | 0); let kid = null, kidT = 3, sold = has('soldout') ? 1 + (rand() * 3 | 0) : -1, texted = !has('text'), broke = has('machine'), camx = 0, camy = 400;
    const crash = (nx, ny) => { if (p.safe > 0) return; p.stun = .35; p.safe = 1.3; p.vx = nx * 210; p.vy = ny * 210; w.shake = .2; sound('thud'); const held = w.got.map(i => w.stations[i]); if (!held.length) return; const s = held.find(q => q.fragile) || held[held.length - 1], i = w.stations.indexOf(s); w.got = w.got.filter(q => q !== i); s.done = false; if (s.fragile) { say(`${s.name}: broken. Get another one.`); } else { s.x = Math.max(90, Math.min(1360, p.x - nx * 70)); s.y = Math.max(110, Math.min(700, p.y - ny * 70)); for (const [x, y, a, h] of walls) if (s.x > x - 20 && s.x < x + a + 20 && s.y > y - 20 && s.y < y + h + 20) s.x = x - 32; say(`${s.name} fell out of the trolley.`); } };
    w.toast = { t: 'Push the trolley with the arrow keys. Mind other people.', life: 3.5 };
    return wrap(w, inp => {
      p.stun = Math.max(0, p.stun - DT); p.safe = Math.max(0, p.safe - DT);
      let dx = p.stun ? 0 : (inp.r ? 1 : 0) - (inp.l ? 1 : 0), dy = p.stun ? 0 : (inp.dn ? 1 : 0) - (inp.u ? 1 : 0); const n = Math.hypot(dx, dy) || 1, slip = wet && p.x > wet[0] && p.x < wet[0] + wet[2] && p.y > wet[1] && p.y < wet[1] + wet[3];
      const acc = slip ? 160 : 1050, drag = slip ? .3 : dx || dy ? 2.2 : 3.4; p.vx += (dx / n * acc - p.vx * drag) * DT; p.vy += (dy / n * acc - p.vy * drag) * DT; let v = Math.hypot(p.vx, p.vy); const top = 265; if (v > top) { p.vx *= top / v; p.vy *= top / v; v = top; }
      if (has('wheel') && w.got.length >= 2 && v > 70) { const c = p.vx / v, s = p.vy / v; p.vx += s * 210 * DT; p.vy -= c * 210 * DT; }
      if (v > 25) p.a = Math.atan2(p.vy, p.vx);
      p.x += p.vx * DT; p.y += p.vy * DT;
      const list = has('restock') && w.got.length > 0 ? walls.concat([[314 + closed * 220, 230, 156, 44]]) : walls;
      for (const [x, y, a, h] of list) { const cx = Math.max(x, Math.min(x + a, p.x)), cy = Math.max(y, Math.min(y + h, p.y)), d = Math.hypot(p.x - cx, p.y - cy); if (d < 20) { if (!d) { p.y = y + h + 20; continue; } const ux = (p.x - cx) / d, uy = (p.y - cy) / d, into = p.vx * ux + p.vy * uy; p.x = cx + ux * 20; p.y = cy + uy * 20; if (into < 0) { p.vx -= ux * into * 1.2; p.vy -= uy * into * 1.2; } } }
      p.x = Math.max(20, p.x);
      for (const f of folk) { f.x += f.vx * DT; f.y += f.vy * DT; const q = f.vx ? f.x : f.y; if (q < f.lo && (f.vx || f.vy) < 0 || q > f.hi && (f.vx || f.vy) > 0) { f.vx = -f.vx; f.vy = -f.vy; } const d = dist2(f, p); if (d < 38) crash((p.x - f.x) / d, (p.y - f.y) / d); }
      if (cans && cans.up && Math.hypot(cans.x - p.x, cans.y - p.y) < cans.r + 18) { cans.up = false; crash(Math.sign(p.x - cans.x) || 1, 0); }
      if (has('kid') && w.got.length >= 1) { if (!kid && (kidT -= DT) < 0) { const l = rand() < .5; kid = { x: l ? 80 : 1370, y: 400, vx: l ? 300 : -300 }; } if (kid) { kid.x += kid.vx * DT; const d = dist2(kid, p); if (d < 32) { crash((p.x - kid.x) / d, (p.y - kid.y) / d); } if (kid.x < 60 || kid.x > 1390) { kid = null; kidT = 5; } } }
      w.stations.forEach((s, i) => { if (s.done) return; const d = dist2(s, p); if (i === sold && d < 95) { sold = -1; s.old = [s.x, s.y]; const f = spots.slice(w.stations.length + 1).sort((a, b) => Math.hypot(b[0] - p.x, b[1] - p.y) - Math.hypot(a[0] - p.x, a[1] - p.y))[0]; s.x = f[0]; s.y = f[1]; say(`${s.name}: shelf empty. There's more on the other side.`); sound('ding'); return; } if (d < 36 && !p.stun) { s.done = true; w.got.push(i); sound('win'); if (!texted && w.got.length >= w.stations.length - 1) { texted = true; w.stations.push(add(r.late, w.stations.length)); say(`${r.from}: "get ${r.late.name.toLowerCase()} also"`, 4); sound('buzz'); } } });
      w.bill = w.got.length === w.stations.length;
      if (w.bill) for (const t of tills) { const tail = [t.x, 750 - t.q * 46], here = Math.hypot(p.x - tail[0], p.y - tail[1]) < 40 && !t.shut; t.t += DT; if (t.q > 0 && t.t > 3.2) { t.q--; t.t = 0; } if (!t.q && here) { if (broke) { broke = false; t.shut = true; say('Card machine is down. Try another counter.'); sound('buzz'); } else { t.pay = (t.pay || 0) + DT; if (t.pay > 1) { w.won = 1e-6; sound('win'); } } } }
    }, () => {
      const wx = Math.max(0, Math.min(SHOP.w - VW, p.x - 480)), wy = Math.max(0, Math.min(SHOP.h - VH, p.y - 270)); if (w.t < .05) { camx = wx; camy = wy; } camx += (wx - camx) * .12; camy += (wy - camy) * .12;
      R(0, 0, VW, VH, '#fffdf5'); g.save(); g.translate(-camx + (w.shake ? Math.sin(w.t * 90) * w.shake * 26 : 0), -camy);
      for (let y = 0; y < 15; y++) for (let x = y % 2; x < 24; x += 2) R(x * 60, y * 60, 60, 60, k.sky + '88'); R(0, 0, 1440, 72, k.ink); R(0, 0, 60, 640, k.ink); R(1390, 0, 50, 900, k.ink); R(0, 850, 1440, 50, k.ink); R(200, 40, 1140, 32, k.far); for (let i = 0; i < 28; i++) R(208 + i * 40, 46, 30, 20, i % 3 ? '#fffdf5' : k.hot, 3);
      if (wet) { R(...wet, 'rgba(110,170,210,.4)', 30); PROP.wet({ x: wet[0] + wet[2] - 20, y: wet[1] + 34 }, k); }
      const cols = [k.hot, k.far, '#fffdf5', k.ink]; SHOP.shelves.forEach(([x, y, a, h], i) => { R(x + 5, y + 8, a, h, k.ink + '33', 4); R(x, y, a, h, k.ink, 4); for (let j = 0; j < h / 19 - 1; j++) for (const o of [5, 35]) R(x + o, y + 6 + j * 19, 24, 14, cols[(j * 3 + i + (o > 5 ? 1 : 0)) % 3], 2); if (i % 2 === 0) { R(x - 8, y - 32, a + 16, 24, '#fffdf5', 3); TX('Aisle ' + (i / 2 + 1), x + a / 2, y - 19, 18, k.ink); } });
      if (has('restock') && w.got.length > 0) { const x = 314 + closed * 220; for (let i = 0; i < 3; i++) { R(x + 4 + i * 51, 232, 46, 40, k.far, 3); L([[x + 4 + i * 51, 252], [x + 50 + i * 51, 252]], 3, k.ink); } }
      if (cans) { if (cans.up) for (const [a, b, z] of [[0, 0, 24], [0, 0, 16], [0, 0, 8]]) { C(cans.x + a, cans.y + b, z, z === 16 ? '#fffdf5' : k.hot); } else for (let i = 0; i < 11; i++) R(cans.x + Math.cos(i * 2.4) * (14 + i * 5), cans.y + Math.sin(i * 2.4) * (12 + i * 4), 13, 9, i % 2 ? k.hot : k.ink, 3); }
      tills.forEach((t, i) => { R(t.x - 60, 770, 34, 90, t.shut ? '#8b8492' : k.ink, 4); R(t.x - 54, 780, 22, 24, k.hot, 2); if (t.shut) { R(t.x - 30, 740, 70, 24, '#fffdf5', 3); TX('Closed', t.x + 5, 753, 18, '#b3261e'); } for (let j = 0; j < t.q; j++) shopper(t.x, 750 - j * 46, 1.57, ['#6c8ebf', '#b06a8c', '#7a9e6d'][(i + j) % 3], 0); if (w.bill && !t.shut) { const y = 750 - t.q * 46; g.strokeStyle = k.hot; g.lineWidth = 4; g.setLineDash([8, 7]); g.beginPath(); g.arc(t.x, y, 28 + Math.sin(w.t * 5) * 2, 0, 7); g.stroke(); g.setLineDash([]); } });
      w.stations.forEach(s => { if (s.old && !s.done) { R(s.old[0] - 34, s.old[1] - 14, 68, 28, '#fffdf5', 3); TX('Empty', s.old[0], s.old[1] + 1, 18, '#b3261e'); } if (!s.done) bubble(s.x, s.y + Math.sin(w.t * 4 + s.x) * 3, s.icon, k, true); });
      folk.forEach(f => shopper(f.x, f.y, Math.atan2(f.vy, f.vx), ['#6c8ebf', '#b06a8c', '#7a9e6d', '#c08a4a', '#8573b5', '#5f9ea0'][f.c], 1)); if (kid) { g.save(); g.translate(kid.x, kid.y); g.scale(.75, .75); shopper(0, 0, kid.vx > 0 ? 0 : Math.PI, k.hot, 0); g.restore(); }
      g.globalAlpha = p.safe > 0 && Math.sin(w.t * 40) > 0 ? .5 : 1; shopper(p.x, p.y, p.a, '#e5484d', 2, w.got.map(i => w.stations[i].icon), k); g.globalAlpha = 1; g.restore();
      w.stations.forEach(s => { if (!s.done) edgeArrow(s.x - camx, s.y - camy, k); }); if (w.bill) edgeArrow(900 - camx, 740 - camy, k);
      const h = 44 + w.stations.length * 27; R(16, 14, 184, h, '#fff6c9', 2); TX('To buy', 30, 32, 20, '#2b2233', 'left'); w.stations.forEach((s, i) => { stamp(s.icon, '#2b2233', 28, 46 + i * 27, 20, 20); g.globalAlpha = s.done ? .45 : 1; TX(s.name.slice(0, 18), 56, 57 + i * 27, 20, '#2b2233', 'left'); if (s.done) L([[54, 57 + i * 27], [58 + g.measureText(s.name.slice(0, 18)).width, 57 + i * 27]], 2, '#b3261e'); g.globalAlpha = 1; });
    });
  } };
}
const dist2 = (a, b) => Math.hypot(a.x - b.x, a.y - b.y) || .01;
function shopper(x, y, a, col, cart, items, k) { // seen from above
  const O = col === '#e5484d' ? outfit() : null; if (O) col = O.shirt; // you
  g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = 'rgba(0,0,0,.15)'; g.beginPath(); g.ellipse(2, 5, 20, 17, 0, 0, 7); g.fill();
  if (cart) { g.strokeStyle = '#4a4654'; g.lineWidth = 3; g.fillStyle = '#ffffffb0'; g.beginPath(); g.roundRect(12, -12, 32, 24, 3); g.fill(); g.stroke(); L([[20, -12], [20, 12]], 1.2, '#4a4654'); L([[32, -12], [32, 12]], 1.2, '#4a4654'); L([[4, -9], [12, -9]], 3, '#4a4654'); L([[4, 9], [12, 9]], 3, '#4a4654'); if (items) items.slice(-4).forEach((e, i) => { g.save(); g.translate(20 + (i % 2) * 14, -5 + (i >> 1) * 11); g.rotate(-a); stamp(e, k.ink, -7, -7, 14, 14); g.restore(); }); }
  g.fillStyle = col; g.beginPath(); g.ellipse(0, 0, 9, 16, 0, 0, 7); g.fill(); if (O) topWear(O); C(0, 0, 8, O && O.hat || '#2b2233'); C(4, 0, 4, '#b97a50'); g.restore();
}

// ---------- the road ----------
const ROAD_TROUBLE = ['leaves', 'signal', 'wrongway', 'dug', 'parked', 'fast'];
const CELL = 48, VEH = { car: [86, 34], auto: [58, 32], bike: [46, 18], bus: [140, 38], truck: [116, 38] };
function roadLevel(r) {
  return { name: r.name, miss: r.miss, look: { sky: '#8a9aa3', far: '#b9c4c9', ink: '#26313a', hot: '#f0a202' }, recipe: r, play(from) {
    const w = blank(this), ease = D && D.tries > 2 ? Math.max(.5, 1.12 - D.tries * .06) : 1, rand = rng(seedOf(r.name) + (D ? D.day * 131 : 0)) /* traffic slows down the more you die */, has = t => r.trouble.includes(t), rows = [], cols = VW / CELL;
    const path = (o = {}) => rows.push({ k: 'path', blocks: [], holes: [], ...o }), road = (n, dir, sp, sig) => { for (let i = 0; i < n; i++) { const d = dir || (i % 2 ? 1 : -1), v = (sp + rand() * 45) * (has('fast') ? 1.2 : 1) * ease, cars = []; let x = rand() * 160; while (x < VW + 130) { const t = ['car', 'car', 'auto', 'bike', 'auto', 'truck', 'bus'][rand() * 7 | 0]; cars.push({ t, x, c: rand() * 5 | 0 }); x += VEH[t][0] + 155 + rand() * 130; } rows.push({ k: 'road', d, v, cars, span: x, sig, holes: [], blocks: [], first: !i, last: i === n - 1 }); } };
    path(); path(); road(3, 1, 80); path({ mid: 1 }); road(3, -1, 100); path({ shop: 1 }); if (has('dug')) { path({ dug: 1 }); path({ dug: 1 }); } road(2, 0, 120); path({ stop: 1 }); const S1 = rows.length - 1; if (has('leaves')) { road(4, 0, 105, has('signal')); path({ mid: 1 }); road(2, 0, 135); path({ stop: 1 }); } path({ back: 1 }); path({ back: 1 });
    const S2 = rows.length - 3; rows.forEach((q, i) => { if (q.shop && has('parked')) for (let c = 0; c < cols; c++) if (c % 5 !== i % 5 && rand() < .75) q.blocks.push(c); if (q.dug) for (let c = 0; c < cols; c++) if (rand() < .3) q.holes.push(c); });
    rows.forEach((q, i) => { if (q.dug) { const c = 3 + (rand() * 14 | 0); q.holes = q.holes.filter(x => x !== c && x !== c + 1); const n = rows[i - 1]; if (n.dug) n.holes = n.holes.filter(x => Math.abs(x - c) > 1); } });
    const at = (from && from.state) || { r: 0, c: 9 }, p = w.p = { r: at.r, c: at.c, x: 0, y: 0, fx: 0, fy: 0, t: 1, f: 1 }, X = c => c * CELL + 24, Y = r => -r * CELL; p.x = p.fx = X(p.c); p.y = p.fy = Y(p.r); let camy = 0, wild = null, wildT = 2, busGone = at.r > S1 || S1 === S2, bus = busGone ? { x: 640, row: S2 } : { x: 640, row: S1 }, going = 0, redT = 0;
    w.clear = (r, c) => { const q = rows[r]; if (!q || q.back || q.blocks.includes(c) || q.holes.includes(c)) return false; if (q.k !== 'road') return true; const v = q.sig && w.red ? 0 : q.v * q.d; return q.cars.every(o => { const a = o.x - X(c), b = a + v * .75, l = VEH[o.t][0] / 2 + 16; return Math.min(a, b) > l || Math.max(a, b) < -l; }); }; // for the test bot
    return wrap(w, inp => {
      if (p.t < 1) { p.t = Math.min(1, p.t + DT / .11); p.x = p.fx + (X(p.c) - p.fx) * p.t; p.y = p.fy + (Y(p.r) - p.fy) * p.t; }
      else { const dr = inp.u ? 1 : inp.dn ? -1 : 0, dc = dr ? 0 : inp.r ? 1 : inp.l ? -1 : 0; if (dr || dc) { const nr = p.r + dr, nc = p.c + dc, q = rows[nr]; if (dc) p.f = dc; if (q && !q.back && nc >= 0 && nc < cols && !q.blocks.includes(nc)) { p.fx = p.x; p.fy = p.y; p.r = nr; p.c = nc; p.t = 0; sound('land'); } } }
      redT += DT; w.red = redT % 8 > 4.6;
      const boxHit = (x, len, y, ht) => Math.abs(p.x - x) < len / 2 + 8 && Math.abs(p.y - y) < ht / 2 + 7;
      rows.forEach((q, i) => { if (q.k !== 'road') return; const v = q.sig && w.red ? 0 : q.v; for (const c of q.cars) { c.x += q.d * v * DT; const lo = -90, hi = q.span - 90; if (q.d > 0 && c.x > hi) c.x -= q.span; if (q.d < 0 && c.x < lo) c.x += q.span; if (Math.abs(p.r - i) < 2 && boxHit(c.x, VEH[c.t][0], Y(i), VEH[c.t][1])) die(c.t); } });
      if (p.t >= 1 && rows[p.r].holes.includes(p.c)) return die('hole');
      if (has('wrongway')) { if (!wild && (wildT -= DT) < 0) { const i = p.r + 1 + (rows[p.r + 1] && rows[p.r + 1].k !== 'road' ? 1 : 0), q = rows[i]; if (q && q.k === 'road') { wild = { i, d: -q.d, x: q.d > 0 ? VW + 40 : -40 }; sound('honk'); } else wildT = .5; } if (wild) { wild.x += wild.d * 330 * DT; if (boxHit(wild.x, 46, Y(wild.i), 18)) die('bike'); if (wild.x < -80 || wild.x > VW + 80) { wild = null; wildT = 3.5; } } }
      if (w.dead) return; if (rows[p.r].k === 'path' && !rows[p.r].dug && p.r > (w.state ? w.state.r : at.r)) w.state = { r: p.r, c: p.c };
      if (!busGone && p.r === S1 && p.t >= 1) { busGone = true; going = .01; sound('honk'); say(`It's leaving. Next stop is up ahead.`); } if (going) { going += DT; bus.x += going * 420 * DT; if (bus.x > VW + 200) { going = 0; bus = { x: 640, row: S2 }; } }
      if (busGone && !going && p.r === S2 && Math.abs(p.x - bus.x) < 90) { w.won = 1e-6; sound('win'); }
    }, () => {
      const k = w.level.look, want = p.y - 330; if (w.t < .05) camy = want; camy += (want - camy) * .1; R(0, 0, VW, VH, '#a9b8a0'); g.save(); g.translate(w.shake ? Math.sin(w.t * 90) * w.shake * 22 : 0, -camy);
      rows.forEach((q, i) => { const y = Y(i) - 24; if (y - camy > VH || y - camy < -CELL) return;
        if (q.k === 'road') { R(0, y, VW, CELL, '#4b525b'); if (!q.last) for (let x = 0; x < 17; x++) R(x * 60 + 8, y - 1.5, 30, 3, '#d9dde0'); if (q.sig) for (let x = 0; x < 6; x++) R(400 + x * 18, y + 6, 10, CELL - 12, '#eceff1'); }
        else { R(0, y, VW, CELL, q.dug ? '#a87d52' : q.back ? '#93a886' : '#d8cfc0'); if (!q.dug && !q.back) for (let x = 0; x < 20; x++) R(x * CELL, y, 1.5, CELL, '#c2b8a6'); if (q.dug) for (let x = 0; x < 12; x++) C(x * 85 + 30, y + 14 + x % 3 * 9, 4, '#8f6740'); if (q.back) for (let x = 0; x < 9; x++) C(x * 115 + i * 31 % 60, y + 22, 25, '#6f8c62'); if (q.mid) for (let x = 0; x < 10; x++) R(x * 98 + 10, y + 16, 60, 14, '#6f8c62', 7); if (rows[i + 1] && rows[i + 1].k === 'road') R(0, y, VW, 4, '#8f8778'); }
        q.blocks.forEach(c => { const x = X(c); g.save(); g.translate(x, y + 24); g.rotate(.5); R(-8, -20, 16, 40, ['#e5484d', '#3f6fb0', '#2f3a42'][c % 3], 6); R(-14, -15, 28, 5, '#22282e', 2); R(-6, 0, 12, 14, '#22282e', 4); g.restore(); });
        q.holes.forEach(c => { C(X(c), y + 24, 19, '#3a2716'); C(X(c), y + 27, 15, '#1d1209'); }); if (q.dug && rows[i - 1] && !rows[i - 1].dug) { R(20, y + 30, 64, 12, '#f2b705', 2); R(860, y + 30, 64, 12, '#f2b705', 2); }
        if (q.stop) { R(742, y - 6, 8, 34, k.ink); R(718, y - 26, 56, 24, k.ink, 3); TX('STOP', 746, y - 13, 17, '#fffdf5'); }
      });
      const B = (x, y, d, t, c) => { const [l, h] = VEH[t]; g.save(); g.translate(x, y); g.scale(d, 1); R(-l / 2 + 3, -h / 2 + 5, l, h, 'rgba(0,0,0,.22)', 7); const col = ['#e5484d', '#f4f1ea', '#3f6fb0', '#2f8f7a', '#3b3f46'][c];
        if (t === 'bike') { L([[-19, 0], [19, 0]], 6, '#22282e'); L([[12, -9], [12, 9]], 3, '#22282e'); R(-10, -8, 14, 16, col, 5); C(0, 0, 6.5, '#22282e'); } else if (t === 'auto') { R(-l / 2, -h / 2, l, h, '#2c3a2c', 9); R(-l / 2 + 6, -h / 2 + 3, l - 20, h - 6, '#f2c21a', 6); R(l / 2 - 13, -h / 2 + 5, 7, h - 10, '#bfe0ea', 3); }
        else if (t === 'bus') { R(-l / 2, -h / 2, l, h, c === 9 ? k.hot : '#c0392b', 6); R(-l / 2 + 12, -h / 2 + 6, l - 38, h - 12, '#ffffff40', 4); R(l / 2 - 13, -h / 2 + 4, 8, h - 8, '#bfe0ea', 2); } else if (t === 'truck') { R(-l / 2, -h / 2, l - 32, h, '#8c6239', 3); for (let i = 0; i < 4; i++) R(-l / 2 + 8 + i * 19, -h / 2 + 4, 3, h - 8, '#6d4a28'); R(l / 2 - 29, -h / 2 + 1, 29, h - 2, '#e08a1e', 5); R(l / 2 - 12, -h / 2 + 5, 7, h - 10, '#bfe0ea', 2); }
        else { R(-l / 2, -h / 2, l, h, col, 9); R(-l / 2 + 20, -h / 2 + 4, l - 44, h - 8, '#1f2a33', 6); R(-l / 2 + 28, -h / 2 + 4, l - 58, h - 8, col, 4); } g.restore(); };
      rows.forEach((q, i) => { if (q.k === 'road') q.cars.forEach(c => B(c.x, Y(i), q.d, c.t, c.c)); }); if (wild) B(wild.x, Y(wild.i), wild.d, 'bike', 0); B(bus.x, Y(bus.row) - CELL * .92, 1, 'bus', 9);
      rows.forEach((q, i) => { if (q.sig && q.first) { R(524, Y(i) + 26, 22, 46, k.ink, 5); C(535, Y(i) + 38, 7, w.red ? '#ff5a4f' : '#5a3432'); C(535, Y(i) + 58, 7, w.red ? '#33523f' : '#57d68d'); } });
      const hop = Math.sin(Math.min(1, p.t) * Math.PI) * 9; g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(p.x, p.y + 15, 12, 5, 0, 0, 7); g.fill(); g.save(); g.translate(p.x, p.y + 16 - hop); if (w.dead) g.scale(1.3, .35); g.scale(p.f, 1); const O = outfit(); L([[-4, -10], [-4, 0]], 5.5, O.legs || '#2b2233'); L([[4, -10], [4, 0]], 5.5, O.legs || '#2b2233'); if (O.bag) R(-14, -26, 8, 15, '#2b2233', 3); torso(-9, -28, 18, 19, O); if (O.caseBag) R(7, -14, 13, 9, '#7a4a2b', 2); C(0, -34, 9, '#a9673f'); g.fillStyle = '#2b2233'; g.beginPath(); g.arc(-1, -36, 9.5, Math.PI * .95, Math.PI * 1.95); g.fill(); headwear(0, -34, 9, O); g.restore(); g.restore();
      if (!going) edgeArrow(bus.x, Y(bus.row) - camy, k);
    });
  } };
}

// ---------- the desk ----------
const DESK_TROUBLE = ['phone', 'sleepy', 'drill', 'power', 'reread'];
function deskLevel(r) {
  return { name: r.name, miss: r.miss, look: LOOKS[r.look], recipe: r, play(from) {
    const w = blank(this); w.stations = r.topics.map(name => ({ name })); w.got = from ? from.got.slice() : [];
    const X0 = 290, LEN = 380, Y0 = 200, GAP = 74, e = w.p = { x: X0, y: Y0, vx: 0, vy: 0 }; let topic = w.got.length, line = 0, at = 0, off = 0, sub = 0, phone = null, lid = 0, asleep = 0, dark = 0, drill = 0, fired = false, was = false; const plan = r.topics.map((_, i) => r.trouble[i % r.trouble.length]);
    const target = () => ({ x: X0 + at + (drill ? Math.sin(w.t * 47) * 5 : 0), y: Y0 + line * GAP + (drill ? Math.cos(w.t * 53) * 9 : 0) });
    w.toast = { t: 'Keep your eyes on the orange word as it moves. Arrow keys.', life: 4 };
    w.hint = () => phone && phone.on ? phone : target(); // where to look now
    return wrap(w, inp => {
      const tap = inp.jump, v = 340; e.vx += (((inp.r ? 1 : 0) - (inp.l ? 1 : 0)) * v - e.vx) * Math.min(1, DT * 14); e.vy += (((inp.dn ? 1 : 0) - (inp.u ? 1 : 0)) * v - e.vy) * Math.min(1, DT * 14); e.x = Math.max(60, Math.min(900, e.x + e.vx * DT)); e.y = Math.max(60, Math.min(500, e.y + e.vy * DT));
      sub += DT; const T = plan[topic];
      if (!fired && line === 1 && at > 60) { fired = true; if (T === 'phone') { phone = { x: 700, y: 560, on: true }; sound('buzz'); } if (T === 'sleepy') lid = .3; if (T === 'drill') { drill = 7; } if (T === 'power') { dark = 9; sound('click'); } if (T === 'reread') { line = 0; at = 0; say('You read that whole line and took in nothing.'); } }
      drill = Math.max(0, drill - DT); if (drill && Math.random() < .03) sound('buzz'); dark = Math.max(0, dark - DT);
      if (phone && phone.on) { phone.x += (505 - phone.x) * DT * 5; phone.y += (285 - phone.y) * DT * 5; if (Math.sin(w.t * 3) > .97) sound('buzz'); if (Math.hypot(e.x - phone.x, e.y - phone.y) < 70 && tap) { phone.on = false; sound('click'); } } else if (phone) phone.y += 900 * DT;
      if (lid > 0) { if (asleep) { if ((asleep -= DT) <= 0) { asleep = 0; lid = 0; w.cost += 12; at = 0; line = 0; say('You fell asleep. 12 minutes gone.'); } return; } lid += DT * .18; if (tap) lid -= .2; if (lid >= 1) { asleep = .9; } if (lid <= 0) { lid = 0; } }
      if (phone && phone.on) return; const t = target(), near = Math.hypot(e.x - t.x, e.y - t.y) < 72;
      if (near) { off = 0; at += 165 * DT; if (at >= LEN) { at = 0; line++; sound('land'); if (line === 3) { w.got.push(topic); topic++; line = 0; fired = false; phone = null; sound('win'); if (topic >= r.topics.length) { w.won = 1e-6; } } } } else if (at > 0 && (off += DT) > 2.2) { off = 0; at = 0; say('Lost your place. Back to the start of the line.', 1.8); sound('die'); }
    }, () => {
      const k = w.level.look; R(0, 0, VW, VH, '#b98556'); for (let i = 0; i < 7; i++) R(0, i * 82, VW, 3, '#a87547'); C(120, 100, 78, '#ffe9a833'); C(120, 100, 40, k.hot); C(120, 100, 24, '#fff3cf'); L([[120, 100], [40, 20]], 9, '#3b2f3a'); C(830, 120, 40, '#fffdf5'); C(830, 120, 32, '#6b4226'); L([[868, 108], [888, 120], [866, 134]], 8, '#fffdf5'); R(60, 330, 110, 140, k.far, 4); R(74, 322, 110, 140, k.ink, 4); g.save(); g.translate(850, 380); g.rotate(.5); R(-5, -90, 10, 150, k.hot, 2); g.restore();
      g.save(); if (drill) g.translate(Math.sin(w.t * 80) * 5, Math.cos(w.t * 71) * 5); R(236, 74, 500, 410, '#0002', 6); R(228, 64, 500, 410, '#fffdf5', 5); R(228, 64, 26, 410, '#eee6d3', 5); TX((r.topics[Math.min(topic, r.topics.length - 1)] || '').slice(0, 34), X0, 118, 32, k.ink, 'left'); TX(`${Math.min(topic + 1, r.topics.length)} of ${r.topics.length}`, 706, 118, 20, '#9b8f83', 'right');
      for (let i = 0; i < 3; i++) { let x = X0, j = 0; while (x < X0 + LEN - 10) { const n = Math.min(X0 + LEN - x, 26 + (i * 37 + j * 53 + topic * 29) % 56); for (const o of [0, 20]) R(x, Y0 + i * GAP - 16 + o, n, 9, i < line || (i === line && x - X0 < at) ? k.ink : '#d6cdbd', 4); x += n + 11; j++; } }
      const t = target(); if (!w.won) { g.fillStyle = k.hot + '77'; g.beginPath(); g.roundRect(t.x - 24, t.y - 26, 48, 44, 8); g.fill(); } g.restore();
      if (phone) { g.save(); g.translate(phone.x + (phone.on ? Math.sin(w.t * 70) * (Math.sin(w.t * 3) > 0 ? 4 : 0) : 0), phone.y); g.rotate(-.12); R(-78, -128, 156, 256, '#1b1822', 18); R(-68, -114, 136, 228, '#37517e', 8); r.chats.slice(0, 4).forEach((c, i) => { R(-64, -98 + i * 46, 128, 38, '#ffffffe8', 7); TX(c.slice(0, 18), -54, -78 + i * 46, 14, '#1b1822', 'left'); }); TX('Space to turn over', 0, 98, 16, '#fff'); g.restore(); }
      if (dark) { g.fillStyle = 'rgba(10,8,20,.95)'; g.beginPath(); g.rect(0, 0, VW, VH); g.moveTo(e.x + 72, e.y); g.arc(e.x, e.y, 72, 0, 7, true); g.fill(); }
      g.strokeStyle = dark ? '#fffdf5' : '#e5484d'; g.lineWidth = 4; g.beginPath(); g.ellipse(e.x, e.y, 46, 27, 0, 0, 7); g.stroke(); C(e.x, e.y, 6, g.strokeStyle);
      if (lid > 0) { const h = Math.min(1, lid) * 275; g.fillStyle = '#1a1420'; g.beginPath(); g.moveTo(0, 0); g.lineTo(VW, 0); g.lineTo(VW, h - 40); g.quadraticCurveTo(480, h + 50, 0, h - 40); g.fill(); g.beginPath(); g.moveTo(0, VH); g.lineTo(VW, VH); g.lineTo(VW, VH - h + 40); g.quadraticCurveTo(480, VH - h - 50, 0, VH - h + 40); g.fill(); if (!asleep) TX('Space, Space, Space', 480, Math.max(26, h - 40), 24, '#fffdf5'); }
    });
  } };
}

const WORLDS_EXTRA = {}; // filled in by worlds3.js
// ---------- recipes: from the AI, or the backups below ----------
const few = (v, list, d, n) => { const o = (Array.isArray(v) ? v : []).filter((x, i, a) => list.includes(x) && a.indexOf(x) === i).slice(0, n); return o.length >= 2 ? o : d; };
const words = (v, n, max) => (Array.isArray(v) ? v : []).map(x => String(x || '').slice(0, max)).filter(Boolean).slice(0, n);
function cleanAny(r) {
  if (!r) return null; const base = { world: r.world, name: String(r.name || 'Get it done').slice(0, 34), miss: String(r.miss || 'Did not happen').slice(0, 34), look: LOOKS[r.look] ? r.look : 'sand', outfit: OUTFITS[r.outfit] ? r.outfit : null };
  if (r.world === 'shop') { const it = q => ({ name: String(q && q.name || 'Something').slice(0, 18), icon: icon(q && q.icon), fragile: !!(q && q.fragile) }), items = (Array.isArray(r.items) ? r.items : []).slice(0, 6).map(it); return items.length < 3 ? null : { ...base, items, late: it(r.late), from: String(r.from || 'Mum').slice(0, 12), trouble: few(r.trouble, SHOP_TROUBLE, ['soldout', 'wheel', 'kid', 'text', 'machine'], 6) }; }
  if (r.world === 'road') return { ...base, trouble: few(r.trouble, ROAD_TROUBLE, ['leaves', 'signal', 'wrongway', 'dug'], 5) };
  if (r.world === 'desk') { const topics = words(r.topics, 5, 34); return topics.length < 3 ? null : { ...base, topics, chats: words(r.chats, 4, 22).length ? words(r.chats, 4, 22) : ['Group: 47 new', 'you there?', 'lol look at this'], trouble: few(r.trouble, DESK_TROUBLE, ['phone', 'sleepy', 'drill', 'power'], 5) }; }
  if (WORLDS_EXTRA[r.world]) { const q = WORLDS_EXTRA[r.world].clean(r, base); return q; }
  if (r.world === 'pitch') { const f = words(r.friends, 3, 10); return { ...base, place: String(r.place || 'The ground').slice(0, 22), friends: f.length === 3 ? f : ['Arjun', 'Zaid', 'Rohan'], trouble: few(r.trouble, PITCH_TROUBLE, ['lace', 'dog', 'wall', 'mud'], 5) }; }
  if (r.world === 'counter') { const steps = words(r.steps, 4, 20); return steps.length < 3 ? null : { ...base, place: String(r.place || 'Main branch').slice(0, 24), steps, trouble: few(r.trouble, DESK2, ['cutters', 'copy', 'lunch', 'slow'], 5) }; }
  const p = r.world === 'building' && cleanPlace(r); return p && { ...p, world: 'building' }; // only the gym uses this
}
const levelOf = r => WORLDS_EXTRA[r.world] ? WORLDS_EXTRA[r.world].level(r) : r.world === 'shop' ? shopLevel(r) : r.world === 'road' ? roadLevel(r) : r.world === 'desk' ? deskLevel(r) : r.world === 'pitch' ? pitchLevel(r) : r.world === 'counter' ? counterLevel(r) : placeFrom(r);
const I = (name, ic, fragile) => ({ name, icon: ic, fragile });
// These characters belong to other people. Whoever types one gets a hero of our own.
const FAMOUS = /spider.?man|batman|superman|iron.?man|wonder.?woman|captain america|\bhulk\b|\bthor\b|krrish|shaktimaan|deadpool|black panther|wolverine/i;
const OFFICE_STEPS = [{ name: 'Print the file', icon: '🖨', parts: [{ type: 'block', icon: '🗄' }, { type: 'faller', icon: '📚' }, { type: 'sharp', icon: '📎' }] }, { name: 'Get it signed', icon: '🖊', parts: [{ type: 'wet', icon: '☕' }, { type: 'chaser', icon: '🛒', from: 'right' }] }, { name: 'Reach the meeting', icon: '📊', parts: [{ type: 'loose', icon: '📦' }, { type: 'block', icon: '🪑' }, { type: 'faller', icon: '💡' }] }];
function guess(goal) { const r = guessLevel(goal), o = wearFor(goal.toLowerCase()); if (o && !r.colours) [r, ...(r.chapters || [])].forEach(q => { q.outfit = q.outfit || o; }); return r; }
function guessLevel(goal) { // no AI: the closest experience by keyword
  const name = cap(goal).slice(0, 34), t = goal.toLowerCase();
  if (/larp.?man|super.?hero|super.?strength|\bhero\b|\bfly|flying|rooftop|swing|save the (city|world)/.test(t) || FAMOUS.test(t)) return cleanAny({ world: /strength|strong/.test(t) ? 'strong' : /\bfly|flying/.test(t) ? 'fly' : /swing|rooftop/.test(t) ? 'swing' : ['swing', 'fly', 'strong'][Math.random() * 3 | 0], name: 'Larpman to the rescue', miss: 'The city managed without you', caller: 'Mum', tasks: [{ name: 'Get the kite down', icon: '🪁' }, { name: 'Return a lost bag', icon: '👜' }, { name: 'Fix the water tank', icon: '🔧' }], trouble: ['pigeons', 'snap', 'phone', 'kites'] });
  if (/yoga|meditat|stretch|pilates|surya|breathing/.test(t)) return cleanAny({ world: 'pose', name, miss: 'Lay on the mat instead', look: 'mint', outfit: 'sporty', caller: 'Mum', poses: /meditat|breath/.test(t) ? [{ pose: 'lotus', name: 'Settle in' }, { pose: 'tree', name: 'Stand tall' }, { pose: 'lotus', name: 'Just breathe' }] : [{ pose: 'tree', name: 'Tree' }, { pose: 'warrior', name: 'Warrior' }, { pose: 'triangle', name: 'Triangle' }, { pose: 'lotus', name: 'Lotus' }], trouble: ['cat', 'phone', 'cramp', 'doorbell'] });
  if (/picnic|date|party|birthday|anniversary|surprise|celebrat/.test(t)) { const home = /party|birthday|surprise/.test(t) && !/park|picnic/.test(t), who = /girlfriend|wife|her\b/.test(t) ? 'She' : /boyfriend|husband|him\b/.test(t) ? 'He' : 'Everyone', arrive = who === 'She' ? 'she' : who === 'He' ? 'he' : 'everyone';
    return cleanAny({ world: 'story', name, miss: 'It didn\'t quite happen', look: 'pink', chapters: [
      { world: 'shop', name: home ? 'Get the party things' : 'Get the picnic things', miss: 'Turned up with half of it', items: home ? [I('Cake', '🎂', 1), I('Candles', '🕯'), I('Balloons', '🎈'), I('Cold drinks', '🥤')] : [I('Sandwiches', '🥪'), I('Strawberries', '🍓', 1), I('Cold drinks', '🥤'), I('Flowers', '💐')], late: I('Tissues', '🧻'), from: 'Your friend', trouble: ['soldout', 'text', 'kid', 'machine'] },
      { world: 'road', name: home ? 'Carry it all home' : 'Get to the park', miss: 'Still stuck in traffic', trouble: ['wrongway', 'dug', 'parked'] },
      { world: 'setup', name: home ? 'Set up before they come' : 'Set up the picnic', miss: 'Not ready in time', place: home ? 'Your place' : 'The park', who: arrive, indoors: home, items: home ? [I('Tablecloth', '🧺'), { ...I('Cake', '🎂'), food: 1 }, I('Candles', '🕯'), I('Balloons', '🎈'), { ...I('Drinks', '🥤'), food: 1 }] : [I('Blanket', '🧺'), { ...I('Sandwiches', '🥪'), food: 1 }, { ...I('Strawberries', '🍓'), food: 1 }, I('Drinks', '🥤'), I('Flowers', '💐')], trouble: home ? ['dog', 'ball', 'forgot'] : ['crow', 'wind', 'dog', 'forgot'] } ] }); }
  if (/basketball|hoops|nba/.test(t)) return cleanAny({ world: 'hoop', name, miss: 'Never hit the rim', place: 'The court', friends: ['Arjun', 'Zaid', 'Rohan'], trouble: ['block', 'kid', 'rim', 'runs'] });
  if (/cricket|batting/.test(t)) return cleanAny({ world: 'bat', name, miss: 'All out', place: 'Our street', friends: ['Arjun', 'Zaid', 'Rohan'], trouble: ['window', 'argue', 'bouncer', 'drain', 'slower'] });
  if (/football|futsal|soccer|hockey|turf/.test(t)) return cleanAny({ world: 'pitch', name, miss: 'Went home with no goals', place: 'The ground', friends: ['Arjun', 'Zaid', 'Rohan'], trouble: ['lace', 'dog', 'wall', 'mud'] });
  if (/shop|grocer|buy|market|store|vegetable|milk|supermarket|gift|cook|dinner/.test(t)) return cleanAny({ world: 'shop', name, miss: 'Came home with half of it', look: 'sand', items: [I('Eggs', '🥚', 1), I('Milk', '🥛'), I('Rice', '🍚'), I('Tomatoes', '🍅'), I('Soap', '🧼')], late: I('Coriander', '🌿'), from: 'Mum', trouble: ['soldout', 'wheel', 'kid', 'text', 'machine', 'restock'] });
  if (/\bbus\b|metro|\btrain\b|travel|commute|walk to|cross|drive|road|station|airport|reach|go to (work|office|college)/.test(t)) return cleanAny({ world: 'road', name, miss: 'Never got there', trouble: ['leaves', 'signal', 'wrongway', 'dug', 'parked'] });
  if (/office|meeting|manager|presentation|client|boss|\bwork\b|report|email/.test(t)) return cleanAny({ world: 'trail', name, miss: 'They started without you', look: 'violet', outfit: 'suit', steps: OFFICE_STEPS });
  if (/study|exam|read|assign|homework|dsa|learn|revis|write|project|code|test/.test(t)) return cleanAny({ world: 'desk', name, miss: 'Pushed to tomorrow', look: 'violet', topics: /dsa|code/.test(t) ? ['Arrays', 'Linked lists', 'Trees', 'Graphs'] : ['Chapter 1', 'Chapter 2', 'Last year\'s paper', 'Weak topics'], chats: ['Group: 47 new', 'bro you studying?', 'reel: watch this', 'call me when free'], trouble: ['phone', 'sleepy', 'drill', 'power'] });
  if (/bank|doctor|dentist|clinic|hospital|passport|licen|aadhaar|form|fee|bill|post office|salon|haircut|admission|visa|document|check.?up/.test(t)) { const med = /doctor|dentist|clinic|hospital|check.?up/.test(t); return cleanAny({ world: 'counter', name, miss: 'Come back on Monday', look: med ? 'mint' : 'sky', place: med ? 'City Clinic' : 'Main branch', steps: med ? ['Registration', 'Pay the fee', 'See the doctor', 'Pharmacy'] : ['Get the form', 'Document check', 'Signature', 'Pay the fee'], trouble: ['cutters', 'copy', 'lunch', 'slow'] }); }
  const P = (type, icon, from) => ({ type, icon, from }), S = (name, icon, ...parts) => ({ name, icon, parts });
  if (/clean|laundry|wash|dish|tidy|sweep|mop|chore|room|iron/.test(t)) return cleanAny({ world: 'trail', name, miss: 'Shoved it all in the cupboard', look: 'mint', steps: [S('Pick up clothes', '👕', P('block', '🧺'), P('sharp', '🧦'), P('faller', '👖')), S('Mop the floor', '🧹', P('wet', '🪣'), P('chaser', '🐈', 'right'), P('faller', '🧴')), S('Take the bin out', '🗑', P('loose', '📦'), P('block', '🛍'), P('chaser', '🐈', 'left'))] });
  return cleanAny({ world: 'trail', name, miss: 'Left it for tomorrow', look: 'pink', steps: [S('Find what you need', '🔑', P('block', '📦'), P('sharp', '📎'), P('faller', '🧳')), S('Actually start', '🕰', P('gap', '📦'), P('chaser', '🐕', 'right'), P('faller', '💡')), S('Finish it', '✅', P('loose', '📦'), P('block', '🪑'), P('faller', '🧳'))] });
}
