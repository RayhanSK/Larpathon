// Two more experiences: a football pitch, and a waiting room with counters.
const PITCH_TROUBLE = ['wall', 'dog', 'mud', 'lace', 'rain', 'dusk'];
function pitchLevel(r) {
  return { name: r.name, miss: r.miss, look: { sky: '#7fb069', far: '#a5c98b', ink: '#22352a', hot: '#f4d35e' }, recipe: r, play(from) {
    const w = blank(this), k = this.look, rand = rng(seedOf(r.name) + (D ? D.day * 53 : 0)), has = t => r.trouble.includes(t), GX = 890, TOPY = 185, BOT = 355; w.stations = ['First goal', 'Second goal'].map(name => ({ name })); w.got = from ? from.got.slice() : [];
    const p = w.p = { x: 230, y: 270, vx: 0, vy: 0, a: 0, stun: 0, step: 0 }, ball = { x: 300, y: 270, vx: 0, vy: 0, spin: 0, free: 0 }, foes = r.friends.map((n, i) => ({ n, x: 480 + i * 120, y: 170 + i * 100, hx: 460 + i * 130, hy: 160 + i * 110, cool: 0, a: Math.PI, step: i })), keep = { x: 862, y: 270 };
    const mud = has('mud') ? [[430, 330, 120, 74], [640, 130, 130, 80]] : []; let done = {}, dog = null, over = null, lost = 0, pause = 0, dusk = 0, ran = 0;
    const reset = () => { Object.assign(ball, { x: 300, y: 270, vx: 0, vy: 0 }); Object.assign(p, { x: 230, y: 270, vx: 0, vy: 0 }); foes.forEach(f => { f.x = f.hx; f.y = f.hy; f.cool = .4; }); }, wet = () => has('rain') && w.got.length >= 1;
    w.hint = () => over ? { x: over.x, y: over.y } : ball; w.ball = ball; w.keep = keep; w.toast = { t: 'Arrow keys to run. Space to shoot. It goes for the open corner.', life: 4.5 };
    return wrap(w, inp => {
      if (pause > 0) { if ((pause -= DT) <= 0) { if (w.got.length === 2) { w.won = 1e-6; return; } reset(); } return; }
      p.stun = Math.max(0, p.stun - DT); const dx = p.stun ? 0 : (inp.r ? 1 : 0) - (inp.l ? 1 : 0), dy = p.stun ? 0 : (inp.dn ? 1 : 0) - (inp.u ? 1 : 0), n = Math.hypot(dx, dy) || 1, inMud = o => mud.some(m => o.x > m[0] && o.x < m[0] + m[2] && o.y > m[1] && o.y < m[1] + m[3]);
      const near = !dog && !over && Math.hypot(ball.x - p.x, ball.y - p.y) < 36 && !p.stun, v = (inMud(p) ? 110 : near ? 195 : 225), grip = wet() ? 5.5 : 12; p.vx += (dx / n * v - p.vx) * Math.min(1, DT * grip); p.vy += (dy / n * v - p.vy) * Math.min(1, DT * grip); p.x = Math.max(24, Math.min(936, p.x + p.vx * DT)); p.y = Math.max(over ? 14 : 74, Math.min(500, p.y + p.vy * DT)); if (dx || dy) { p.a = Math.atan2(dy, dx); ran += DT; } p.step += Math.hypot(p.vx, p.vy) * DT * .05;
      if (has('lace') && !done.lace && w.got.length === 1 && ran > 1.2 && near && p.x > 480) { done.lace = 1; p.stun = .9; w.shake = .15; ball.vx = 130; say('Your lace came undone.'); sound('thud'); }
      ball.free = Math.max(0, ball.free - DT);
      if (over) { if (Math.hypot(p.x - over.x, p.y - over.y) < 30) { over = null; Object.assign(ball, { x: p.x, y: 96, vx: 0, vy: 40 }); sound('land'); } }
      else if (dog) { const d = Math.hypot(p.x - dog.x, p.y - dog.y); dog.t += DT; if (!dog.has) { const a = Math.atan2(ball.y - dog.y, ball.x - dog.x); dog.x += Math.cos(a) * 330 * DT; dog.y += Math.sin(a) * 330 * DT; dog.a = a; if (Math.hypot(ball.x - dog.x, ball.y - dog.y) < 16) { dog.has = true; dog.t = 0; say('The dog has the ball. Catch it.'); sound('honk'); } } else { let a = Math.atan2(dog.y - p.y, dog.x - p.x) + Math.sin(dog.t * 3) * .9; if (dog.x < 90 || dog.x > 860 || dog.y < 110 || dog.y > 460) a = Math.atan2(270 - dog.y, 480 - dog.x) + .8; dog.a = a; const s = Math.max(80, 170 - dog.t * 22); dog.x = Math.max(40, Math.min(900, dog.x + Math.cos(a) * s * DT)); dog.y = Math.max(84, Math.min(490, dog.y + Math.sin(a) * s * DT)); ball.x = dog.x + Math.cos(a) * 16; ball.y = dog.y + Math.sin(a) * 16; if (d < 38) { dog = null; ball.vx = ball.vy = 0; sound('land'); } } }
      else {
        if (near && ball.free <= 0) { const tx = p.x + Math.cos(p.a) * 22, ty = p.y + Math.sin(p.a) * 22; ball.vx = (tx - ball.x) * 11 + p.vx; ball.vy = (ty - ball.y) * 11 + p.vy; if (inp.jump) { const ay = p.x > 400 && Math.cos(p.a) > -.3 ? 270 + (dy || (keep.y > 270 ? -1 : 1)) * 66 : p.y + Math.sin(p.a) * 300, ax = p.x > 400 && Math.cos(p.a) > -.3 ? GX + 10 : p.x + Math.cos(p.a) * 300, a = Math.atan2(ay - ball.y, ax - ball.x); ball.vx = Math.cos(a) * 640; ball.vy = Math.sin(a) * 640; ball.free = .35; sound('thud'); w.shots = (w.shots || 0) + 1; if (has('wall') && !done.wall && w.shots === 2) { done.wall = 1; over = { x: 600, y: 26, fly: .5 }; say('Over the wall. Go and get it.'); return; } } }
        const f = inMud(ball) ? 4.5 : wet() ? .8 : 1.3; ball.vx -= ball.vx * f * DT; ball.vy -= ball.vy * f * DT; ball.x += ball.vx * DT; ball.y += ball.vy * DT; ball.spin += ball.vx * DT * .08;
        if (ball.y < 82) { ball.y = 82; ball.vy = Math.abs(ball.vy) * .7; } if (ball.y > 498) { ball.y = 498; ball.vy = -Math.abs(ball.vy) * .7; } if (ball.x < 34) { ball.x = 34; ball.vx = Math.abs(ball.vx) * .7; }
        const mouth = ball.y > TOPY && ball.y < BOT; if (ball.x > GX - 6 && !mouth) { ball.x = GX - 6; ball.vx = -Math.abs(ball.vx) * .6; }
        if (ball.x > GX + 8 && mouth) { w.got.push(w.got.length); sound('win'); pause = 1.1; ball.vx = ball.vy = 0; say(['One. One more.', 'Two. Go home.'][w.got.length - 1], 1.2); return; }
        const kv = 62 + w.got.length * 12; keep.y += Math.max(-kv * DT, Math.min(kv * DT, Math.max(228, Math.min(312, ball.y)) - keep.y)); if (Math.abs(ball.x - keep.x) < 14 && Math.abs(ball.y - keep.y) < 20 && ball.vx > 0) { ball.vx = -330; ball.vy = (ball.y - keep.y) * 9; ball.free = .2; sound('land'); }
        if (has('dog') && !done.dog && w.got.length === (has('lace') ? 2 : 1) && ball.x > 420) { done.dog = 1; dog = { x: 480, y: 505, a: -1.5, t: 0 }; }
      }
      let chase = foes.slice().sort((a, b) => Math.hypot(a.x - ball.x, a.y - ball.y) - Math.hypot(b.x - ball.x, b.y - ball.y))[0];
      foes.forEach(f => { f.cool = Math.max(0, f.cool - DT); const t = f === chase && !over && !dog && ball.x > 330 ? ball : { x: f.hx, y: f.hy + Math.sin(w.t + f.hx) * 40 }, a = Math.atan2(t.y - f.y, t.x - f.x), d = Math.hypot(t.x - f.x, t.y - f.y), s = f.cool ? 30 : f === chase ? (84 + w.got.length * 8) * Math.max(.45, 1 - lost * .15) : 55; if (d > 6) { f.x += Math.cos(a) * s * DT; f.y += Math.sin(a) * s * DT; f.a = a; f.step += s * DT * .05; } f.hold = !over && !dog && !f.cool && Math.hypot(f.x - ball.x, f.y - ball.y) < 18 ? (f.hold || 0) + DT : 0; if (f.hold > .16) { f.hold = 0; lost++; f.cool = 2.6; ball.vx = -170; ball.vy = (rand() - .5) * 180; ball.free = .4; sound('land'); } });
      if (has('dusk')) dusk = Math.min(.62, w.t * .011);
    }, () => {
      R(0, 0, VW, VH, '#8d8a83'); R(0, 0, VW, 52, '#b9b3a6'); for (let i = 0; i < 9; i++) R(i * 118 + 10, 6, 84, 30, ['#c96f4a', '#8aa29e', '#d8b26e'][i % 3], 3); R(0, 44, VW, 16, '#7a5c43'); for (let i = 0; i < 24; i++) R(i * 42, 44, 2, 16, '#5f4632'); R(570, 44, 60, 16, '#b9b3a6');
      g.save(); g.translate(w.shake ? Math.sin(w.t * 90) * w.shake * 20 : 0, 0); for (let i = 0; i < 12; i++) R(i * 80, 60, 80, 480, i % 2 ? '#79a863' : '#83b16c');
      g.strokeStyle = '#eef4e6'; g.lineWidth = 3; g.strokeRect(24, 74, GX - 24, 432); g.beginPath(); g.moveTo(457, 74); g.lineTo(457, 506); g.stroke(); g.beginPath(); g.arc(457, 290, 62, 0, 7); g.stroke(); g.strokeRect(GX - 120, 170, 120, 200); mud.forEach(m => { g.fillStyle = '#8a6a45'; g.beginPath(); g.ellipse(m[0] + m[2] / 2, m[1] + m[3] / 2, m[2] / 2, m[3] / 2, 0, 0, 7); g.fill(); });
      R(GX, TOPY, 42, BOT - TOPY, '#ffffff55'); for (let i = 0; i < 11; i++) R(GX, TOPY + i * 16, 42, 1.5, '#fff'); for (let i = 0; i < 3; i++) R(GX + 10 + i * 13, TOPY, 1.5, BOT - TOPY, '#fff'); R(GX - 3, TOPY - 5, 48, 6, '#fff'); R(GX - 3, BOT - 1, 48, 6, '#fff');
      const man = (x, y, a, c, step, down) => { g.save(); g.translate(x, y); g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.ellipse(3, 6, 17, 13, 0, 0, 7); g.fill(); g.rotate(a); if (down) g.scale(1.3, .8); const s = Math.sin(step * 3) * 9; R(-3 + s, -9, 13, 6, '#2b2233', 3); R(-3 - s, 3, 13, 6, '#2b2233', 3); g.fillStyle = c; g.beginPath(); g.ellipse(0, 0, 9, 15, 0, 0, 7); g.fill(); C(0, 0, 7.5, '#2b2233'); C(4, 0, 4, '#b97a50'); g.restore(); };
      foes.forEach(f => { man(f.x, f.y, f.a, '#3f6fb0', f.step); TX(f.n, f.x, f.y - 27, 17, '#1d2c22'); }); man(keep.x, keep.y, Math.PI, '#f08a24', w.t); man(p.x, p.y, p.a, outfit().shirt, p.step, p.stun);
      if (dog) { g.save(); g.translate(dog.x, dog.y); g.rotate(dog.a); R(-16, -6, 26, 12, '#8b5a2b', 6); C(13, 0, 7, '#8b5a2b'); C(12, -6, 3, '#5f3c1c'); C(12, 6, 3, '#5f3c1c'); L([[-16, 0], [-25, Math.sin(w.t * 25) * 6]], 4, '#8b5a2b'); g.restore(); }
      const bx = over ? over.x : ball.x, by = over ? over.y : ball.y; C(bx + 2, by + 4, 8, 'rgba(0,0,0,.2)'); C(bx, by, 8.5, '#fff'); for (let i = 0; i < 3; i++) C(bx + Math.cos(ball.spin + i * 2.1) * 4.5, by + Math.sin(ball.spin + i * 2.1) * 4.5, 2.1, '#22252a'); if (over) { g.strokeStyle = k.hot; g.lineWidth = 3; g.beginPath(); g.arc(bx, by, 17 + Math.sin(w.t * 6) * 3, 0, 7); g.stroke(); }
      if (wet()) for (let i = 0; i < 70; i++) { const x = (i * 137 + w.t * 90) % 980, y = (i * 89 + w.t * 620) % 560; L([[x, y], [x - 3, y + 13]], 1.4, '#dbe9f088'); } if (dusk) { g.fillStyle = `rgba(18,20,52,${dusk})`; g.fillRect(-20, 0, VW + 40, VH); } g.restore();
      R(16, 10, 200, 32, '#fffdf5', 3); TX(r.place, 116, 27, 21, '#2b2233');
    });
  } };
}

const DESK2 = ['long', 'cutters', 'slow', 'copy', 'lunch', 'server'];
function counterLevel(r) {
  return { name: r.name, miss: r.miss, look: LOOKS[r.look], recipe: r, play(from) {
    const w = blank(this), k = this.look, rand = rng(seedOf(r.name) + (D ? D.day * 91 : 0)), has = t => r.trouble.includes(t), CX = [170, 380, 590, 800], FRONT = 138, STEP = 42; w.stations = r.steps.map(name => ({ name })); w.got = from ? from.got.slice() : [];
    const cols = ['#6c8ebf', '#b06a8c', '#7a9e6d', '#c08a4a', '#8573b5'], order = mix2([0, 1, 2, 3], rand), p = w.p = { x: 480, y: 500, vx: 0, vy: 0, a: -1.57 }; let c = 0;
    const lines = CX.map((x, i) => ({ x, shut: false, t: rand(), q: Array.from({ length: 1 + (rand() * 2 | 0) + (has('long') ? 1 : 0) }, (_, j) => ({ y: FRONT + j * STEP, x, c: (i + j) % 5, slow: 0 })) }));
    let step = w.got.length, mine = null, idx = -1, gap = 0, served = 0, used = {}, copy = 0, copying = 0, freeze = 0; const at = i => order[i % 4]; let counter = at(step);
    const slot = i => FRONT + i * STEP, line = () => lines[counter]; const COPY = { x: 74, y: 420 };
    w.hint = () => copy === 1 ? COPY : { x: line().x, y: slot(mine === counter ? idx : line().q.length) }; w.toast = { t: 'Find your counter and join the line. Keep up, or someone steps in.', life: 4.5 };
    return wrap(w, inp => {
      const dx = (inp.r ? 1 : 0) - (inp.l ? 1 : 0), dy = (inp.dn ? 1 : 0) - (inp.u ? 1 : 0), n = Math.hypot(dx, dy) || 1; p.vx += (dx / n * 215 - p.vx) * Math.min(1, DT * 12); p.vy += (dy / n * 215 - p.vy) * Math.min(1, DT * 12); p.x = Math.max(30, Math.min(930, p.x + p.vx * DT)); p.y = Math.max(FRONT - 4, Math.min(512, p.y + p.vy * DT)); if (dx || dy) p.a = Math.atan2(dy, dx);
      freeze = Math.max(0, freeze - DT);
      lines.forEach((l, i) => { // people ahead get served, unevenly, as in life
        l.q.forEach((q, j) => { const ty = slot(j + (mine === i && j >= idx ? 1 : 0)); q.y += (ty - q.y) * Math.min(1, DT * 5); q.x += (l.x - q.x) * Math.min(1, DT * 6); }); const ahead = mine === i ? idx : l.q.length; if (freeze || l.shut || !ahead) return; l.t += DT; const need = l.q[0].slow ? 4 : 1.1 + (i * 7 % 3) * .2; if (l.t > need) { l.t = 0; l.q.shift(); if (mine === i) { idx--; sound('land'); } if (l.q.length < 2 && i !== counter) l.q.push({ x: l.x + 60, y: 520, c: rand() * 5 | 0, slow: 0 }); }
      });
      if (copy === 1) { if (Math.hypot(p.x - COPY.x, p.y - COPY.y) < 44) { copying += DT; if (copying > 1.3) { copy = 2; sound('ding'); say(`Got it. Back to counter ${counter + 1}.`); } } return; }
      const l = line();
      if (mine === null) { if (Math.abs(p.x - l.x) < 34 && Math.abs(p.y - slot(l.q.length)) < 40) { mine = counter; idx = l.q.length; gap = 0; if (has('slow') && !used.slow && idx > 0 && step >= 1) { used.slow = 1; l.q[Math.min(idx - 1, 1)].slow = 1; } } return; }
      const d = Math.hypot(p.x - l.x, p.y - slot(idx)); if (d > 150) { mine = null; idx = -1; say('You left the line.'); return; }
      if (d > 48) { gap += DT; if (gap > (has('cutters') ? .9 : 1.5)) { gap = -.5; l.q.splice(idx, 0, { x: l.x + (rand() < .5 ? -90 : 90), y: slot(idx), c: rand() * 5 | 0, slow: 0 }); idx++; say('Someone stepped in front of you.'); sound('buzz'); } } else gap = Math.min(0, gap + DT);
      if (idx === 0 && d < 48 && !freeze) { served += DT;
        if (served > .35 && has('server') && !used.server && step >= 1) { used.server = 1; freeze = 4.5; say('Server is down. Please wait.'); sound('buzz'); }
        else if (served > .5 && has('copy') && !used.copy && step >= 1) { used.copy = 1; copy = 1; copying = 0; served = 0; say(`"Where is the photocopy?"`); sound('buzz'); mine = null; idx = -1; l.q.unshift({ x: l.x + 60, y: FRONT, c: 1, slow: 0 }); }
        else if (served > .6 && has('lunch') && !used.lunch && step >= 2) { used.lunch = 1; l.shut = true; counter = CX.map((_, i) => i).filter(i => i !== counter && !lines[i].shut).sort((a, b) => lines[b].q.length - lines[a].q.length)[0]; served = 0; mine = null; idx = -1; say(`Lunch break. Go to counter ${counter + 1}.`); sound('buzz'); }
        else if (served > .9) { w.got.push(step); step++; served = 0; mine = null; idx = -1; copy = 0; sound('win'); if (step >= r.steps.length) { w.won = 1e-6; return; } counter = at(step); if (lines[counter].shut) counter = (counter + 1) % 4; say(`Next: ${r.steps[step]}, counter ${counter + 1}.`); }
      } else served = Math.max(0, served - DT);
    }, () => {
      R(0, 0, VW, VH, '#fffdf5'); for (let y = 0; y < 9; y++) for (let x = y % 2; x < 16; x += 2) R(x * 60, y * 60, 60, 60, k.sky + '88'); g.save(); g.translate(w.shake ? Math.sin(w.t * 90) * w.shake * 20 : 0, 0); R(0, 0, VW, 62, k.ink);
      lines.forEach((l, i) => { const on = i === counter && copy !== 1; R(l.x - 74, 62, 148, 40, l.shut ? '#8b8492' : on ? k.hot : k.far, 4); R(l.x - 74, 96, 148, 8, k.ink, 2); R(l.x - 66, 12, 132, 38, l.shut ? '#e9e2d6' : '#fffdf5', 3); TX(l.shut ? 'Lunch' : freeze ? 'Server down' : on && step < r.steps.length ? r.steps[step].slice(0, 17) : `Counter ${i + 1}`, l.x, 32, 19, l.shut || freeze ? '#b3261e' : '#2b2233'); if (!l.shut) shopper(l.x, 76, 1.57, '#4a4654', 0); for (const o of [-34, 34]) for (let j = 0; j < 4; j++) { C(l.x + o, 136 + j * 66, 4, k.ink); if (j < 3) L([[l.x + o, 136 + j * 66], [l.x + o, 202 + j * 66]], 1.5, k.ink); } l.q.forEach(q => { shopper(q.x, q.y, -1.57, cols[q.c], 0); if (q.slow) for (let j = 0; j < 4; j++) R(q.x + 14 + j * 3, q.y - 12 + j * 5, 15, 11, '#fffdf5', 1); }); });
      R(36, 392, 76, 56, k.ink, 4); R(44, 398, 60, 24, k.far, 2); R(50, 428, 48, 6, '#fffdf5'); TX('Photocopy', 74, 464, 18, '#2b2233'); for (let i = 0; i < 6; i++) R(300 + i * 62, 478, 44, 34, k.far, 6);
      const t = w.hint(); g.strokeStyle = k.hot; g.lineWidth = 4; g.setLineDash([8, 7]); g.beginPath(); g.arc(t.x, t.y, 23 + Math.sin(w.t * 5) * 2, 0, 7); g.stroke(); g.setLineDash([]); if (served > 0) { g.strokeStyle = '#1f8a63'; g.lineWidth = 5; g.beginPath(); g.arc(p.x, p.y, 26, -1.57, -1.57 + served * 7); g.stroke(); } if (copy === 1 && copying) { g.strokeStyle = '#1f8a63'; g.lineWidth = 5; g.beginPath(); g.arc(p.x, p.y, 26, -1.57, -1.57 + copying * 4.8); g.stroke(); }
      shopper(p.x, p.y, p.a, '#e5484d', 0); if (copy === 2) R(p.x + 9, p.y - 18, 13, 16, '#fff', 1); g.restore(); R(700, 416, 244, 40, k.ink, 3); TX(r.place, 822, 437, 22, '#fffdf5');
    });
  } };
}
