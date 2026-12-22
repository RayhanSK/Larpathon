// Small platformer engine: fixed time step, so every retry behaves exactly the same.
const VW = 960, VH = 540, DT = 1 / 120, FLOOR = 440;
const PW = 22, PH = 34, RUN = 260, JUMP = 690, GRAV = 2100;
const keys = {};
let W = null; // the current attempt
function start(level, extra, from) { // from: badges already earned, and where to restart
  if (level.play) { W = level.play(from); return W; }
  W = { level, got: from ? from.got.slice() : [], stations: [], top: level.top || 0, t: 0, w: level.width || VW, solids: [], haz: [], props: [], trigs: [], tweens: [], later: [], dark: 0, sign: null, dead: 0, won: 0, shake: 0, lands: [], waits: [], idle: 0,
        p: { x: 0, y: 0, vx: 0, vy: 0, on: null, face: 1, coy: 0, buf: 0, stun: 0, step: 0, squash: 0 }, goal: null };
  level.build(api);
  (extra || []).forEach(q => addPart(api, q));
  if (from && from.at != null) { const s = W.stations[from.at]; W.p.x = s.x - PW / 2; W.p.y = s.y - PH; }
  return W;
}
const api = {
  start(x, y) { W.p.x = x; W.p.y = y - PH; },
  solid(x, y, w, h, o = {}) { const s = { x, y, w, h, dx: 0, dy: 0, ...o }; W.solids.push(s); return s; },
  haz(x, y, w, h, kind, o = {}) { const s = { x, y, w, h, kind, on: true, ...o }; W.haz.push(s); return s; },
  prop(kind, x, y, o = {}) { const s = { kind, x, y, ...o }; W.props.push(s); return s; },
  goal(x, y, w, h, kind) { return W.goal = { x, y, w, h, kind }; },
  when(test, run) { W.trigs.push({ test, run }); },
  after(s, run) { W.later.push({ at: W.t + s, run }); },
  move(o, to, dur, ease = u => u) { const from = {}; for (const k in to) from[k] = o[k]; W.tweens.push({ o, from, to, dur, t: 0, ease }); },
  get p() { return W.p; }, get w() { return W; },
};
const hit = (a, x, y, w, h) => a.x < x + w && a.x + a.w > x && a.y < y + h && a.y + a.h > y;
function die(why) { if (W.dead || W.won) return; W.dead = 1e-6; W.why = why; W.shake = .25; sound('die'); }
function step(inp) {
  if (W.step) return W.step(inp);
  const p = W.p; W.t += DT; W.shake = Math.max(0, W.shake - DT);
  if (W.dead) { W.dead += DT; return; }
  if (W.won) { W.won += DT; return; }
  for (const s of W.solids) { s.dx = s.x; s.dy = s.y; }
  W.tweens = W.tweens.filter(a => { a.t = Math.min(a.dur, a.t + DT); const u = a.ease(a.t / a.dur); for (const k in a.to) a.o[k] = a.from[k] + (a.to[k] - a.from[k]) * u; return a.t < a.dur; });
  for (const s of W.solids) { s.dx = s.x - s.dx; s.dy = s.y - s.dy; if (s.v) s.x += s.v * DT; }
  for (const h of W.haz) {
    if (h.v) h.x += h.v * DT;
    if (h.patrol && (h.x < h.patrol[0] && h.v < 0 || h.x > h.patrol[1] && h.v > 0)) h.v = -h.v;
    if (h.bounce) h.y = h.base - Math.abs(Math.sin(W.t * 4.2 + h.bounce)) * 62;
  }
  // take due items out first, so anything they schedule is kept
  const due = W.later.filter(l => l.at <= W.t); W.later = W.later.filter(l => l.at > W.t); due.forEach(l => l.run());
  const fired = W.trigs.filter(q => q.test(p, W)); W.trigs = W.trigs.filter(q => !fired.includes(q)); fired.forEach(q => q.run(p, W));
  // moving ground carries you
  if (p.on) { p.x += p.on.dx + (p.on.belt || 0) * DT; p.y += p.on.dy; }
  p.stun = Math.max(0, p.stun - DT);
  const dir = p.stun ? 0 : (inp.r ? 1 : 0) - (inp.l ? 1 : 0), ice = p.on && p.on.ice;
  if (dir) p.face = dir;
  const acc = p.stun ? 500 : ice ? 420 : p.on ? 2600 : 1900, want = dir * RUN;
  p.vx += Math.max(-acc * DT, Math.min(acc * DT, want - p.vx)); p.step += Math.abs(p.vx) * DT * .06;
  if (!dir && p.on && W.t > .6) { W.idle += DT; if (W.idle > .45 && W.idle - DT <= .45) W.waits.push(Math.round(p.x)); } else W.idle = 0;
  p.coy = p.on ? .08 : p.coy - DT; p.buf = inp.jump ? .1 : p.buf - DT;
  if (p.buf > 0 && p.coy > 0 && !p.stun) { p.vy = -JUMP; p.on = null; p.coy = p.buf = 0; sound('jump'); }
  if (!inp.hold && p.vy < -260) p.vy = -260;
  p.vy = Math.min(900, p.vy + GRAV * DT);
  p.x += p.vx * DT; p.x = Math.max(0, Math.min(W.w - PW, p.x));
  for (const s of W.solids) if (!s.off && hit(s, p.x, p.y + 1, PW, PH - 3)) { if (p.x + PW / 2 < s.x + s.w / 2) p.x = s.x - PW; else p.x = s.x + s.w; p.vx = 0; }
  const was = p.on; p.on = null; const vy = p.vy; p.y += p.vy * DT;
  for (const s of W.solids) if (!s.off && hit(s, p.x, p.y, PW, PH)) {
    if (vy >= 0 && p.y + PH - s.y < 24) { p.y = s.y - PH; p.vy = 0; p.on = s; }
    else if (vy < 0) { p.y = s.y + s.h; p.vy = 0; }
  }
  if (p.on && !was) { p.squash = .12; if (vy > 200) { W.lands.push({ x: p.x + PW / 2, y: p.on.y }); sound('land'); } if (p.on.step) { const f = p.on.step; p.on.step = null; f(p.on); } }
  if (p.on && was !== p.on && p.on.step) { const f = p.on.step; p.on.step = null; f(p.on); }
  if (p.on && p.on.dy === 0) p.y = p.on.y - PH;
  p.squash = Math.max(0, p.squash - DT);
  if (p.y > VH + 30) return die('fell');
  for (const h of W.haz) if (h.on && hit(h, p.x + 4, p.y + 4, PW - 8, PH - 5)) return die(h.kind);
  for (let i = 0; i < W.stations.length; i++) { // stand still at a station to do your reps
    const s = W.stations[i]; if (s.done || !p.on || Math.abs(p.x + PW / 2 - s.x) > 30 || Math.abs(p.y + PH - s.y) > 4) continue;
    const reps = s.p * 3 | 0; s.p += DT / 1; if ((s.p * 3 | 0) > reps && s.p < 1) sound('click');
    if (s.p > .34 && s.mid) { const f = s.mid; s.mid = null; f(p); }
    if (s.p >= 1) { s.done = true; W.got.push(i); W.at = i; sound('win'); if (W.got.length === W.stations.length && W.allDone) W.allDone(p); }
  }
  const g = W.goal; if (g && !g.off && p.on && hit(g, p.x, p.y, PW, PH)) { W.won = 1e-6; sound('win'); }
}
let ac;
function sound(k) {
  if (typeof AudioContext === 'undefined' || window.MUTE) return;
  try {
    ac = ac || new AudioContext(); const o = ac.createOscillator(), v = ac.createGain(), t = ac.currentTime;
    const [ty, a, b, d, g] = { jump: ['square', 260, 480, .1, .03], land: ['sine', 130, 70, .06, .08], die: ['sawtooth', 240, 50, .25, .07], win: ['triangle', 520, 1040, .25, .09], thud: ['sine', 110, 35, .28, .25], honk: ['square', 420, 415, .28, .04], click: ['square', 1200, 600, .03, .04], ding: ['sine', 1180, 1170, .4, .07], buzz: ['sawtooth', 90, 88, .3, .04] }[k];
    o.type = ty; o.frequency.setValueAtTime(a, t); o.frequency.exponentialRampToValueAtTime(b, t + d); v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(v).connect(ac.destination); o.start(); o.stop(t + d);
  } catch {}
}
