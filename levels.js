// One day. Every trap is an ordinary thing that happens. Nothing on screen explains it.
const drop = u => u * u, soft = u => 1 - (1 - u) * (1 - u);
const LEVELS = [
{ name: 'Get out of bed', miss: 'Overslept', from: 420, to: 480, look: { sky: '#ffd3a8', far: '#f7b98b', ink: '#3b2947', hot: '#e5484d' },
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
{ old: true, name: 'Catch the bus', miss: 'Missed the bus', from: 480, to: 540, width: 1560, look: { sky: '#b5e3f2', far: '#8fcbe0', ink: '#1f3a4d', hot: '#f0a202' },
  build(k) {
    k.solid(-20, FLOOR, 310, 100); k.solid(385, FLOOR, 95, 100); k.solid(545, FLOOR, 155, 100); k.solid(800, FLOOR, 250, 100); k.solid(1160, FLOOR, 420, 100);
    k.start(50, FLOOR); [60, 420, 900, 1250].forEach((x, i) => k.prop('building', x, FLOOR, { h: 170 + i * 37 % 110 })); k.prop('pole', 620, FLOOR);
    const lid = k.solid(480, FLOOR, 65, 12, { kind: 'lid' });
    lid.step = () => k.after(.07, () => { k.move(lid, { y: 640 }, .4, drop); sound('click'); });
    const bus = k.goal(850, FLOOR - 104, 190, 104, 'bus'); bus.door = 1;
    k.when(p => p.x > 800, () => { bus.off = true; sound('honk'); k.move(bus, { x: 1350 }, 1.5, u => u * u * (3 - 2 * u)); k.after(1.5, () => bus.off = false); });
    k.when(p => p.x > 850 && p.on, () => { sound('honk'); const s = k.haz(380, FLOOR - 36, 62, 36, 'scooter', { v: 470 }); k.when(() => s.x > 1062, () => { k.move(s, { y: 640 }, .5, drop); }); });
    k.when(p => p.x > 1175 && p.on, () => { sound('honk'); k.haz(1175 + 520, FLOOR - 36, 62, 36, 'scooter', { v: -330 }); });
  } },
{ name: 'Find the right room', miss: 'Never found the room', from: 570, to: 630, look: { sky: '#fbe9a9', far: '#eed27d', ink: '#4a3222', hot: '#1f8a70' },
  build(k) {
    k.solid(0, FLOOR, 800, 100); k.solid(890, FLOOR, 70, 100); k.start(120, FLOOR);
    const lift = k.solid(800, FLOOR, 90, 14, { kind: 'lift' }); k.prop('lift', 800, FLOOR);
    k.when(p => p.x > 812 && p.x < 858 && p.on === lift, () => { sound('ding'); k.after(.16, () => { k.move(lift, { y: 700 }, .45, drop); }); });
    k.solid(215, 368, 95, 16, { kind: 'step' }); k.solid(355, 298, 95, 16, { kind: 'step' });
    const loose = k.solid(495, 232, 80, 16, { kind: 'step' });
    const fall = () => { k.after(.2, () => { sound('click'); k.move(loose, { y: 640 }, .5, drop); k.after(1.6, () => { k.move(loose, { y: 232 }, .01); k.after(.05, () => loose.step = fall); }); }); }; loose.step = fall;
    k.solid(625, 172, 140, 16, { kind: 'step', ice: true }); k.prop('wet', 745, 172); k.solid(840, 172, 120, 16, { kind: 'step' });
    const g = k.goal(900, 172 - 74, 38, 74, 'door'); g.no = '204';
    k.when(p => p.x > 822 && p.y < 172, () => { sound('ding'); g.off = true; W.sign = { x: 868, y: 62, t: 'Moved to 004' }; k.prop('shut', g.x, g.y); k.after(.1, () => { Object.assign(g, { x: 40, y: FLOOR - 74, no: '004', off: false }); }); });
  } },
{ name: 'Get some sleep', miss: 'Up till 3', from: 1350, to: 1410, look: { sky: '#39427a', far: '#2f3768', ink: '#12142c', hot: '#ffd166' },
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
