// Small building blocks shared by hand-made and AI-made levels.
const LOOKS = {
  mint: { sky: '#c9efdf', far: '#9fdcc5', ink: '#1d3f3a', hot: '#e8583d' }, pink: { sky: '#ffd0d6', far: '#f5a9b5', ink: '#47203a', hot: '#2b8a78' },
  sand: { sky: '#f3e2bd', far: '#e2c78d', ink: '#43321f', hot: '#d1495b' }, violet: { sky: '#d9cdf7', far: '#b9a6ea', ink: '#2d2350', hot: '#f08a24' }, sky: { sky: '#c5e4fb', far: '#98c8ee', ink: '#1b3353', hot: '#e6a400' },
};
const num = (v, a, b, d) => Math.max(a, Math.min(b, Number.isFinite(+v) ? +v : d));
const icon = v => { const s = String(v || ''); return s && s.length < 12 && !/[a-z0-9<>]/i.test(s) ? s : '📦'; };
function addPart(k, q) { // parts that can also be added to a hand-made level
  if (q.type === 'sharp') return q.icon === '📦' || !q.icon ? k.haz(q.x, FLOOR - 13, 22, 13, 'plug') : k.haz(q.x, FLOOR - 24, 26, 24, 'icon', { icon: q.icon });
  if (q.type === 'faller') {
    const y = (q.y || FLOOR) - 26, h = k.haz(q.x, 74, q.w, 26, 'icon', { icon: q.icon, on: false, cord: true });
    k.when(p => p.x + PW > q.x - 12 && p.x < q.x + q.w, () => k.after(q.delay || .01, () => { h.on = true; h.cord = false; k.move(h, { y }, .34, drop); k.after(.35, () => { h.on = false; W.shake = .2; sound('thud'); k.solid(q.x + 6, y + 6, q.w - 12, 20, { kind: 'none' }); }); }));
  }
  if (q.type === 'chaser') k.when(p => p.x > q.x && p.on, p => { sound('honk'); const L = q.from === 'left'; k.haz(L ? p.x - 420 : p.x + 520, FLOOR - 32, 38, 32, 'icon', { icon: q.icon, v: L ? q.speed + 60 : -q.speed, flip: L }); });
}
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
