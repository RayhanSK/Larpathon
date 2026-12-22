// Yoga, stretching, meditation: hold each pose by keeping your balance and breathing with the circle.
const POSE_TROUBLE = ['cat', 'phone', 'drill', 'cramp', 'doorbell'];
// joints around the hip, in pixels: head, neck, hands (via elbows), feet (via knees). lift = hip height above the mat
const POSES = {
  tree: { lift: 104, neck: [0, -72], head: [0, -98], arms: [[[-20, -108], [0, -146]], [[20, -108], [0, -146]]], legs: [[[0, 52], [0, 104]], [[38, 26], [4, 48]]] },
  warrior: { lift: 74, neck: [0, -72], head: [4, -98], arms: [[[-46, -70], [-92, -70]], [[46, -70], [92, -70]]], legs: [[[-44, 34], [-92, 74]], [[56, 10], [60, 74]]] },
  triangle: { lift: 92, neck: [54, -36], head: [80, -46], arms: [[[56, 6], [58, 50]], [[52, -78], [50, -120]]], legs: [[[-32, 46], [-66, 92]], [[34, 46], [66, 92]]] },
  chair: { lift: 62, neck: [26, -66], head: [38, -90], arms: [[[52, -100], [76, -134]], [[58, -92], [88, -122]]], legs: [[[46, 4], [22, 62]], [[52, 8], [30, 62]]] },
  dancer: { lift: 100, neck: [38, -54], head: [60, -72], arms: [[[78, -78], [120, -92]], [[-10, -52], [-52, -46]]], legs: [[[4, 50], [0, 100]], [[-52, 4], [-54, -48]]] },
  lotus: { lift: 16, neck: [0, -72], head: [0, -98], arms: [[[-40, -34], [-52, -4]], [[40, -34], [52, -4]]], legs: [[[-58, 2], [2, 13]], [[58, 2], [-2, 13]]] },
};
function poseLevel(r) {
  return { name: r.name, miss: r.miss, look: LOOKS[r.look], recipe: r, play(from) {
    const w = blank(this), k = this.look, rand = rng(seedOf(r.name) + (D ? D.day * 23 : 0)), trouble = mix2(r.trouble, rand), CX = 480, MAT = 432; w.stations = r.poses.map(q => ({ name: q.name })); w.got = from ? from.got.slice() : []; let i = w.got.length, tilt = 0, vt = 0, hold = 0, fall = 0, ease = 1, breath = 0, drift = 0, cat = null, phone = 0, drill = 0, bell = 0, fired = false, cur = null, falls = 0;
    w.tilt = () => tilt; w.inhale = () => breath % 5 < 2.5; w.toast = { t: 'Left and Right to keep your balance. Hold Space while the circle grows, let go as it shrinks.', life: 6 };
    const still = () => r.poses[i] && r.poses[i].pose === 'lotus';
    return wrap(w, inp => {
      breath += DT; ease = Math.min(1, ease + DT * 1.7); cat && (cat.x += cat.v * DT, Math.abs(cat.x - 480) > 640 && (cat = null)); phone = Math.max(0, phone - DT); drill = Math.max(0, drill - DT); bell = Math.max(0, bell - DT);
      if (fall) { fall -= DT; if (fall <= 0) { fall = 0; tilt = vt = 0; ease = 0; } return; } if (ease < 1) return;
      drift += (rand() - .5) * DT * 26; drift *= 1 - DT * 1.4; const calm = Math.max(.45, 1 - falls * .14) * (still() ? .6 : 1), push = (inp.r ? 1 : 0) - (inp.l ? 1 : 0); vt += (tilt * 2.4 * calm + (drift * .75 + Math.sin(w.t * .9 + i * 2) * .22) * calm + push * 2.5 + (drill ? Math.sin(w.t * 9) * 1.1 : 0)) * DT; vt *= 1 - DT * 1.5; tilt += vt * DT;
      const right = !!inp.hold === w.inhale(); hold += DT * (right ? 1 : .4) / 5; w.right = right;
      if (!fired && hold > .35) { fired = true; const T = trouble[i % trouble.length], s = rand() < .5 ? -1 : 1; if (T === 'cat') { cat = { x: 480 - s * 520, v: s * 210 }; } if (T === 'phone') { phone = 3; sound('buzz'); } if (T === 'drill') { drill = 3; sound('buzz'); say('Next door has started drilling.', 1.8); } if (T === 'cramp') { vt += s * .75; sound('click'); say('Cramp!', 1.2); } if (T === 'doorbell') { bell = 2.2; vt += s * .45; sound('ding'); } }
      if (cat && !cat.hit && Math.abs(cat.x - CX) < 40) { cat.hit = 1; vt += Math.sign(cat.v) * .6; }
      if (Math.abs(tilt) > .62) { fall = .9; falls++; hold = Math.max(0, hold - .3); fired = hold > .35; w.shake = .15; sound('thud'); return; }
      if (hold >= 1) { w.got.push(i); i++; hold = 0; fired = false; sound('win'); if (i >= r.poses.length) { w.won = 1e-6; i = r.poses.length - 1; return; } ease = 0; tilt = vt = drift = 0; }
    }, () => {
      const O = outfit(), P = POSES[r.poses[i].pose], Q = POSES[(r.poses[i - 1] || { pose: 'lotus' }).pose], u = ease * ease * (3 - 2 * ease), m = (a, b) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], skin = '#a9673f'; R(0, 0, VW, VH, k.sky); g.save(); g.translate(w.shake || drill ? Math.sin(w.t * 90) * (drill ? 2.5 : w.shake * 24) : 0, 0);
      R(90, 80, 190, 210, '#fffdf5', 4); R(100, 90, 170, 190, '#bfe3ee'); C(214, 146, 27, '#ffe08a'); for (let j = 0; j < 4; j++) C(118 + j * 45, 280, 27, '#9cc68b'); R(90, 280, 190, 40, k.sky); R(82, 280, 206, 12, '#fffdf5'); R(181, 90, 7, 190, '#fffdf5'); R(0, 386, VW, 154, k.far); R(0, 386, VW, 5, k.ink + '44');
      R(806, 330, 62, 62, k.ink, 7); for (let j = -2; j < 3; j++) L([[837, 332], [837 + j * 27, 250 + Math.abs(j) * 17]], 9, '#5b9a66'); g.fillStyle = k.ink + '33'; g.beginPath(); g.ellipse(CX, MAT + 12, 218, 26, 0, 0, 7); g.fill(); g.fillStyle = k.hot; g.beginPath(); g.ellipse(CX, MAT + 6, 212, 24, 0, 0, 7); g.fill();
      const b = breath % 5, rad = w.inhale() ? 52 + b / 2.5 * 78 : 130 - (b - 2.5) / 2.5 * 78; g.globalAlpha = .34; C(CX, 246, rad + 40, w.right ? '#5fd39a' : '#ffffff'); g.globalAlpha = 1; TX(w.inhale() ? 'Breathe in: hold Space' : 'Breathe out: let go', CX, 38, 25, k.ink);
      if (cat) { g.save(); g.translate(cat.x, MAT + 18); g.scale(Math.sign(cat.v), 1); const s = Math.sin(w.t * 18) * 6; R(-24, -26, 44, 17, '#3b3440', 8); C(23, -29, 11, '#3b3440'); L([[17, -38], [18, -45], [23, -39]], 4, '#3b3440'); L([[25, -39], [30, -45], [31, -36]], 4, '#3b3440'); L([[-22, -20], [-38, -36], [-34, -50]], 5, '#3b3440'); L([[-14, -10], [-14 + s, 0]], 5, '#3b3440'); L([[12, -10], [12 - s, 0]], 5, '#3b3440'); C(27, -30, 1.8, '#ffe36e'); g.restore(); }
      const lift = Q.lift + (P.lift - Q.lift) * u, sway = still() ? .5 : 1; g.save(); g.translate(CX, MAT); g.rotate(fall ? Math.sign(tilt) * Math.min(1.35, .62 + (.9 - fall) * 2.4) : tilt * sway); g.translate(0, -lift); const n = m(Q.neck, P.neck), hd = m(Q.head, P.head), limb = (a, c, z, o, wd, col) => L([o, m(a[z][0], c[z][0]), m(a[z][1], c[z][1])], wd, col);
      limb(Q.arms, P.arms, 0, n, 11, '#96582f'); limb(Q.legs, P.legs, 0, [0, 0], 17, O.legs || k.ink); limb(Q.legs, P.legs, 1, [0, 0], 17, O.legs || k.ink); L([[0, 0], n], 31, O.shirt); limb(Q.arms, P.arms, 1, n, 11, skin); L([n, hd], 9, skin); C(hd[0], hd[1], 18, skin); g.fillStyle = '#2b1d2e'; g.beginPath(); g.arc(hd[0], hd[1] - 4, 18.5, Math.PI, 0); g.fill(); C(hd[0], hd[1] - 23, 7, '#2b1d2e'); if (O.band) R(hd[0] - 18, hd[1] - 9, 36, 6, O.band, 2); g.restore();
      R(CX - 160, 64, 320, 16, '#fffdf5', 8); R(CX - 50, 64, 100, 16, '#5fd39a', 4); C(CX + Math.max(-156, Math.min(156, tilt / .62 * 156)), 72, 13, k.ink); R(692, 24, 236, 88, '#fffdf5', 5); TX(r.poses[i].name, 810, 50, 26, k.ink); R(712, 76, 196, 14, k.far, 7); R(712, 76, Math.max(10, 196 * Math.min(1, hold)), 14, '#35b777', 7);
      if (phone) { const x = 640 + Math.sin(w.t * 70) * 3; g.save(); g.translate(x, 440); g.rotate(-.3); R(-26, -46, 52, 92, '#17131f', 9); R(-21, -38, 42, 74, '#6fa8ff', 4); TX(r.caller, 0, -2, 17, '#fff'); g.restore(); } if (bell) { R(318, 118, 116, 42, '#fffdf5', 8); TX('Ding dong', 376, 140, 23, k.ink); } g.restore();
    });
  } };
}
WORLDS_EXTRA.pose = { level: poseLevel, clean: (r, base) => { const p = (Array.isArray(r.poses) ? r.poses : []).filter(q => q && POSES[q.pose]).slice(0, 4).map(q => ({ pose: q.pose, name: String(q.name || q.pose).slice(0, 18) })); return p.length < 3 ? null : { ...base, outfit: base.outfit || 'sporty', poses: p, caller: String(r.caller || 'Mum').slice(0, 6), trouble: few(r.trouble, POSE_TROUBLE, ['cat', 'phone', 'cramp'], 4) }; } };
