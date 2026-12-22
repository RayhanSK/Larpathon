// Big places: several floors, five stations, one way out. The gym is made by hand; the AI follows its shape.
const MAPS = {
  hall:  { w: 1760, slabs: [[0, 1760, 440], [520, 1240, 250], [1400, 1740, 60]], steps: [[400, 345, 90], [1270, 345, 90], [1270, 155, 90]],
           spots: [[900, 440], [650, 250], [1130, 250], [1570, 60], [1640, 440]], spare: [[760, 440], [900, 250], [900, 250], [1470, 60], [1480, 440]], walk: [1010, 1240] },
  tower: { w: 1660, slabs: [[0, 1660, 440], [700, 1180, 250], [1330, 1600, 250], [180, 560, 60]], steps: [[1210, 345, 90], [595, 155, 80]],
           spots: [[860, 440], [1500, 250], [800, 250], [270, 60], [1520, 440]], spare: [[720, 440], [1400, 250], [1040, 250], [430, 60], [1380, 440]], walk: [970, 1180] },
};
const TRAPS = ['falls', 'slides', 'bounces', 'moves', 'floor', 'none'], ENTRIES = ['belts', 'wet', 'gaps', 'clutter'];
const GYM = { name: 'Leg day', miss: 'Skipped leg day', look: 'gym', map: 'hall', entry: 'belts', clutter: '🎒', walker: '🚶', scene: [], exit: 'dark', sign: 'Out of order', stations: [
  { name: 'Squats', art: 'squat', trap: 'falls', thing: 'barbell' }, { name: 'Leg extension', art: 'extension', trap: 'floor' }, { name: 'Hamstring curl', art: 'curl', trap: 'moves' },
  { name: 'Leg press', art: 'press', trap: 'slides', thing: 'sled' }, { name: 'Calf raises', art: 'calf', trap: 'bounces', thing: 'ball' } ] };
LOOKS.gym = { sky: '#f59a73', far: '#e38460', ink: '#38203f', hot: '#ffe066' };
function cleanPlace(r) { // never trust a recipe: fix every value or refuse it
  if (!r || !Array.isArray(r.stations) || r.stations.length < 4) return null;
  const one = (v, list, d) => list.includes(v) ? v : d, t = (v, n, d) => String(v || d).slice(0, n);
  return { name: t(r.name, 34, 'Get it done'), miss: t(r.miss, 34, 'Did not happen'), look: one(r.look, ['mint', 'pink', 'sand', 'violet', 'sky'], 'mint'), map: one(r.map, Object.keys(MAPS), 'hall'), entry: one(r.entry, ENTRIES, 'clutter'), clutter: icon(r.clutter), walker: icon(r.walker), scene: (Array.isArray(r.scene) ? r.scene : []).slice(0, 5).map(icon), exit: one(r.exit, ['dark', 'moves', 'plain'], 'plain'), sign: t(r.sign, 18, 'Closed'),
    stations: r.stations.slice(0, 5).map(s => ({ name: t(s && s.name, 20, 'Next thing'), icon: icon(s && s.icon), trap: one(s && s.trap, TRAPS, 'none'), thing: icon(s && s.thing) })) };
}
function placeFrom(r, from = 780) {
  const M = MAPS[r.map];
  return { name: r.name, miss: r.miss, from, to: from + 90, secs: 150, width: M.w, top: -170, look: LOOKS[r.look], recipe: r, big: true, build(k) {
    const cuts = [], cut = (y, x, w, make) => cuts.push({ y, x, w, make }), got = W.got;
    // the way in
    if (r.entry === 'belts') {
      const a = k.solid(255, 426, 130, 14, { kind: 'mill', belt: -90 }), b = k.solid(425, 426, 130, 14, { kind: 'mill', belt: 90 });
      k.when(p => p.on === a && p.x > 300, () => { a.belt = -400; sound('buzz'); k.after(1.2, () => a.belt = -140); }); k.when(p => p.on === b && p.x > 450, () => { b.belt = 420; sound('buzz'); k.after(1.2, () => b.belt = 120); });
      k.haz(596, FLOOR - 13, 22, 13, 'plug');
    }
    if (r.entry === 'gaps') { cut(440, 250, 95); cut(440, 470, 80, (x, y, w) => { const s = k.solid(x, y, w, 100, { kind: 'loose' }); s.step = () => k.after(.09, () => { sound('click'); k.move(s, { y: 660 }, .42, drop); }); }); }
    if (r.entry === 'wet') { cut(440, 230, 170, (x, y, w) => { k.solid(x, y, w, 100, { ice: true }); k.prop('wet', x + w - 12, y); }); cut(440, 430, 80); }
    if (r.entry === 'clutter') { k.solid(250, 392, 70, 48, { kind: 'icon', icon: r.clutter }); k.haz(400, FLOOR - 24, 26, 24, 'icon', { icon: r.clutter }); k.solid(490, 400, 60, 40, { kind: 'icon', icon: r.clutter }); }
    r.scene.forEach((e, i) => k.prop('scene', 210 + i * 330, [150, 300, -60][i % 3], { icon: e }));
    if (r.look === 'gym') { [[640, 80], [1010, 90], [880, 290], [1480, -110]].forEach(q => k.prop('mirror', q[0], q[1])); k.prop('rack', 830, FLOOR); k.prop('rack', 1500, FLOOR); k.prop('board', 150, 210); }
    // stations and what goes wrong at each
    r.stations.forEach((q, i) => {
      const [x, y] = M.spots[i], slab = M.slabs.find(s => s[2] === y && x > s[0] && x < s[1]), s = { x, y, name: q.name, icon: q.icon, art: q.art, p: 0, done: got.includes(i) }; W.stations.push(s);
      const kind = (q.thing || '').length > 3 ? q.thing : 'icon';
      if (q.trap === 'floor') cut(y, x - 40, 80, (a, b, w) => {
        const f = k.solid(a, b, w, y === 440 ? 100 : 16, { kind: 'loose' });
        if (!s.done) s.mid = () => { sound('click'); k.move(f, { y: y + 260 }, .4, drop); k.after(1.5, () => { k.move(f, { y }, .01); }); };
      });
      if (s.done) return;
      if (q.trap === 'falls') { const h = k.haz(x - 48, y - 206, 96, 30, kind, { icon: q.thing, on: false, cord: true, hung: y - 206 }); s.mid = () => { h.on = true; h.cord = false; k.move(h, { y: y - 30 }, .42, drop); k.after(.43, () => { h.on = false; h.dead = true; W.shake = .2; sound('thud'); k.after(.5, () => W.haz = W.haz.filter(z => z !== h)); }); }; }
      const slide = (delay, o) => k.after(delay, () => { sound('click'); const L = x - slab[0] > 330, h = k.haz(L ? x - 330 : x + 330, y - 32, 40, 32, kind, { icon: q.thing, v: L ? 330 : -330, flip: L, base: y - 32, ...o }); k.when(() => h.x > slab[1] || h.x < slab[0] - 40, () => { h.bounce = 0; k.move(h, { y: 700 }, .7, drop); }); });
      if (q.trap === 'slides') s.mid = () => slide(.01, {});
      if (q.trap === 'bounces') s.mid = () => { slide(.01, { bounce: 3.1, roll: 1 }); slide(.7, { bounce: 4.4, roll: 1 }); };
      if (q.trap === 'moves') k.when(p => p.on && Math.abs(p.x - s.x) < 74 && Math.abs(p.y + PH - s.y) < 4, () => { sound('ding'); k.prop('note', s.x, s.y, { t: r.sign }); [s.x, s.y] = M.spare[i]; });
    });
    if (r.walker) k.haz(M.walk[0] + 60, FLOOR - 44, 26, 44, r.look === 'gym' ? 'guy' : 'icon', { icon: r.walker, v: 85, patrol: M.walk });
    // floors, with the holes the traps need
    M.slabs.forEach(([a, b, y]) => { let x = a; cuts.filter(c => c.y === y && c.x >= a && c.x < b).sort((p, q) => p.x - q.x).forEach(c => { k.solid(x, y, c.x - x, y === 440 ? 100 : 16); if (c.make) c.make(c.x, y, c.w); x = c.x + c.w; }); k.solid(x, y, b - x, y === 440 ? 100 : 16); });
    M.steps.forEach(([x, y, w]) => k.solid(x, y, w, 14, { kind: 'step' }));
    k.start(110, FLOOR); const g = k.goal(30, FLOOR - 84, 40, 84, 'door'); g.off = true; g.wait = true;
    W.allDone = () => { g.off = false; g.wait = false; if (r.exit === 'dark') { sound('click'); W.dark = 1; } if (r.exit === 'moves') k.when(p => p.x < 330, () => { sound('ding'); k.prop('shut', g.x, g.y); W.sign = { x: 92, y: 320, t: 'Use the other exit' }; g.x = M.w - 60; }); };
    if (got.length === r.stations.length) W.allDone();
  } };
}
// Backups for when the AI can't answer. Each is a real place.
const BACKUPS = [
  [/doctor|dentist|hospital|clinic|medic|check.?up/i, { look: 'mint', map: 'tower', entry: 'wet', walker: '🧑‍⚕️', clutter: '🪑', scene: ['🦷', '🩺', '🪟', '💊', '🩻'], exit: 'moves', sign: 'Counter closed', miss: 'Lost the appointment', stations: [{ name: 'Registration', icon: '📋', trap: 'moves' }, { name: 'X-ray', icon: '🩻', trap: 'falls', thing: '💡' }, { name: 'Blood test', icon: '💉', trap: 'slides', thing: '🛒' }, { name: 'The doctor', icon: '🩺', trap: 'floor' }, { name: 'Pharmacy', icon: '💊', trap: 'bounces', thing: '📦' }] }],
  [/cook|eat|lunch|dinner|food|break|kitchen|shop|grocer|buy|market/i, { look: 'sand', map: 'hall', entry: 'clutter', walker: '🛒', clutter: '📦', scene: ['🧄', '🍞', '🕰', '🧀', '🍇'], exit: 'dark', sign: 'Out of stock', miss: 'Ordered in', stations: [{ name: 'Vegetables', icon: '🥕', trap: 'bounces', thing: '🍅' }, { name: 'Rice', icon: '🍚', trap: 'falls', thing: '📦' }, { name: 'Milk', icon: '🥛', trap: 'moves' }, { name: 'Eggs', icon: '🥚', trap: 'floor' }, { name: 'Billing', icon: '🧾', trap: 'slides', thing: '🛒' }] }],
  [/study|exam|assign|read|work|email|project|code|meeting|interview|class|library/i, { look: 'violet', map: 'tower', entry: 'clutter', walker: '🧑‍🏫', clutter: '📚', scene: ['📚', '🖼', '🕰', '🪟', '📐'], exit: 'dark', sign: 'Seat taken', miss: 'Pushed to tomorrow', stations: [{ name: 'Find a seat', icon: '🪑', trap: 'moves' }, { name: 'Textbook', icon: '📖', trap: 'falls', thing: '📚' }, { name: 'Notes', icon: '📝', trap: 'floor' }, { name: 'Printouts', icon: '📄', trap: 'slides', thing: '🛒' }, { name: 'Charger', icon: '🔌', trap: 'bounces', thing: '🏀' }] }],
  [/./, { look: 'sky', map: 'hall', entry: 'gaps', walker: '🐕', clutter: '📦', scene: ['🏪', '🌳', '🏦', '⛅', '🌳'], exit: 'moves', sign: 'Back in 10 min', miss: 'Left it for later', stations: [{ name: 'ID card', icon: '🪪', trap: 'slides', thing: '🛵' }, { name: 'Photocopy', icon: '📄', trap: 'moves' }, { name: 'Cash', icon: '💵', trap: 'floor' }, { name: 'Signature', icon: '🖊', trap: 'falls', thing: '🪴' }, { name: 'Post it', icon: '📮', trap: 'bounces', thing: '⚽' }] }],
];
const backup = goal => ({ ...cleanPlace({ ...BACKUPS.find(b => b[0].test(goal))[1], name: cap(goal) }) });
LEVELS.splice(3, 0, placeFrom(GYM, 1080));
