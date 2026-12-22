// One day. Every trap is an ordinary thing that happens. Nothing on screen explains it.
const drop = u => u * u, soft = u => 1 - (1 - u) * (1 - u);
const LEVELS = [
{ wear: 'pyjamas', name: 'Get out of bed', miss: 'Overslept', from: 420, to: 480, look: { sky: '#ffd3a8', far: '#f7b98b', ink: '#3b2947', hot: '#e5484d' },
  build(k) {
    k.solid(0, FLOOR, 960, 100); k.solid(30, 398, 160, 42, { kind: 'bed' }); k.start(80, 398);
    k.prop('window', 250, 130); k.prop('poster', 640, 170);
    k.haz(325, FLOOR - 13, 22, 13, 'plug');
    const fan = k.haz(425, 70, 130, 22, 'fan', { on: false, rod: true });
    k.when(p => p.x > 412 && p.x < 560, () => { fan.on = true; fan.rod = false; k.move(fan, { y: 418 }, .34, drop); k.after(.35, () => { fan.on = false; fan.dead = true; W.shake = .2; sound('thud'); k.solid(425, 418, 130, 22, { kind: 'none' }); }); });
    const cup = k.prop('cupboard', 770, FLOOR, { rot: 0 });
    k.when(p => p.x > 596 && p.on, () => { k.move(cup, { rot: -Math.PI / 2 }, .42, drop); k.after(.36, () => { const h = k.haz(642, 384, 128, 56, 'cupboard', {}); k.after(.08, () => { h.on = false; W.shake = .2; sound('thud'); k.solid(642, 384, 128, 56, { kind: 'none' }); }); }); });
    const g = k.goal(890, FLOOR - 84, 40, 84, 'door');
    k.when(p => p.x > 838, p => { g.open = 1; p.vx = -430; p.vy = -230; p.on = null; p.stun = .35; sound('thud'); g.off = true; k.after(.5, () => g.off = false); });
  } },
{ wear: 'pyjamas', name: 'Get some sleep', miss: 'Up till 3', from: 1350, to: 1410, look: { sky: '#39427a', far: '#2f3768', ink: '#12142c', hot: '#ffd166' },
  build(k) { // the same room, exactly as you left it this morning
    k.solid(0, FLOOR, 960, 100); k.solid(30, 398, 160, 42, { kind: 'bed' }); k.start(892, FLOOR);
    k.prop('window', 250, 130, { night: 1 }); k.prop('poster', 640, 170); k.prop('doorway', 890, FLOOR - 84);
    k.haz(425, 418, 130, 22, 'fan', { on: false, dead: true }); k.solid(425, 418, 130, 22, { kind: 'none' });
    k.prop('cupboard', 770, FLOOR, { rot: -Math.PI / 2 }); k.solid(642, 384, 128, 56, { kind: 'none' });
    k.haz(325, FLOOR - 13, 22, 13, 'plug'); k.haz(588, FLOOR - 13, 22, 13, 'plug');
    k.when(p => p.x < 830, () => { sound('click'); W.dark = 1; });
    k.when(p => p.x < 420 && p.on, () => { k.haz(196, FLOOR - 22, 40, 22, 'cat', { v: 330 }); });
    k.goal(60, 398 - 30, 70, 30, 'none');
  } },
];
