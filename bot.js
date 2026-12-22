// The bot plays a level before you do. If it can't reach the door, you never see that version.
// It explores: remember every new place reached, go back to one, try something random from there.
function botRun(level, extra, leg) { // leg: { from, to }, one trip inside a big place
  const N = 8, cells = new Map([['0', { s: [], n: 0 }]]), begin = () => start(level, extra, leg && leg.from); begin();
  const left0 = W.goal.x < W.p.x, aim = () => leg && leg.to != null ? W.stations[leg.to].x : W.goal.x;
  const there = () => leg && leg.to != null ? W.stations[leg.to].done : W.won;
  const go = a => { for (let f = 0; f < N; f++) { step({ l: a.d < 0, r: a.d > 0, hold: a.j, jump: a.j && !f }); if (W.dead) return 0; if (there()) return 2; } return 1; };
  const key = () => { const p = W.p; let k = [p.x / 24 | 0, Math.floor(p.y / 30), W.trigs.length, W.haz.length, W.later.length ? 1 : 0, W.goal.x / 40 | 0].join(); if (leg) k += W.stations.map(s => s.p * 3 | 0).join(''); return k; };
  return () => { // one attempt; true when it gets there
    const all = [...cells.values()]; let c = all[Math.random() * all.length | 0];
    for (let k = 0; k < 6; k++) { const q = all[Math.random() * all.length | 0]; if (q.n < c.n) c = q; } c.n++;
    begin(); for (const a of c.s) go(a);
    const s = c.s.slice(); let a, hold = 0;
    for (let m = 0; m < 30; m++) {
      if (hold-- <= 0) {
        const at = leg && W.stations.some(q => !q.done && Math.abs(W.p.x + 11 - q.x) < 28 && Math.abs(W.p.y + PH - q.y) < 4), main = leg ? (aim() < W.p.x ? -1 : 1) : W.goal.x < 60 || left0 ? -1 : 1, r = Math.random();
        a = at && r < .5 ? { d: 0, j: false } : { d: r < .6 ? main : r < .75 ? 0 : -main, j: Math.random() < .45 }; hold = 1 + Math.random() * 5 | 0;
      }
      s.push(a); const o = go(a); if (o === 2) return true; if (!o) return false;
      const k = key(), old = cells.get(k); if (!old || s.length < old.s.length) cells.set(k, { s: s.slice(), n: 0 });
    }
    return false;
  };
}
// Works in small slices so the game you're playing stays smooth.
async function attemptAll(level, extra, leg, budget) {
  let spent = 0, attempt = null;
  while (spent < budget) {
    await new Promise(r => setTimeout(r, 0));
    const keep = W, mute = window.MUTE, t = performance.now(), slice = mode === 'play' ? 5 : 30; window.MUTE = true; let ok = false;
    attempt = attempt || botRun(level, extra, leg);
    while (!ok && performance.now() - t < slice) ok = attempt();
    W = keep; window.MUTE = mute; spent += performance.now() - t; if (ok) return true;
  }
  return false;
}
// A big place works if every station can be reached from the entrance, and the exit from every station.
async function brokenStation(level, extra, budget) {
  if (level.trail) { for (let i = 0; i <= 3; i++) if (!await attemptAll(level, extra, { from: { got: [0, 1, 2].slice(0, i), at: i ? i - 1 : null }, to: i < 3 ? i : null }, budget)) return i; return -1; }
  const n = level.recipe.stations.length, all = [...Array(n).keys()];
  for (const i of all) { if (!await attemptAll(level, extra, { from: { got: [], at: null }, to: i }, budget)) return i; if (!await attemptAll(level, extra, { from: { got: all, at: i }, to: null }, budget)) return i; }
  return -1;
}
async function beatable(level, extra, budget = 5000) { if (level.play) return false; return level.big ? await brokenStation(level, extra, budget) < 0 : attemptAll(level, extra, null, budget); }
async function proveTrail(recipe) { // too hard? take traps out of that step until it works
  const r = { ...recipe, steps: recipe.steps.map(s => ({ ...s, parts: s.parts.slice() })) };
  for (let k = 0; k < 6; k++) { const i = await brokenStation(trailFrom(r), [], 5000); if (i < 0) return r; const s = r.steps[Math.min(i, 2)]; if (s.parts.length < 2) return null; s.parts.pop(); }
  return null;
}
async function prove(recipe) { // a station that can't be done loses its trap, then the place is checked again
  const r = { ...recipe, stations: recipe.stations.map(s => ({ ...s })) };
  for (let k = 0; k < 4; k++) { const i = await brokenStation(placeFrom(r), [], 8000); if (i < 0) return r; if (r.stations[i].trap === 'none') return null; r.stations[i].trap = 'none'; }
  return null;
}
