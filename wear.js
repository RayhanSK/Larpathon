// The wardrobe. The AI picks an outfit for each level, and every view draws it.
const OUTFITS = {
  casual: { shirt: '#e5484d', bag: 1 }, suit: { shirt: '#27324d', legs: '#1a2136', tie: '#d1383d', collar: 1, caseBag: 1 }, sporty: { shirt: '#22a06b', legs: '#1d3b30', band: '#ffd23f' },
  kurta: { shirt: '#e39a2d', legs: '#fff3d6', long: 1, trim: '#8c2f39' }, coat: { shirt: '#ffffff', legs: '#3f6f8a', long: 1, trim: '#6fb0c9' }, apron: { shirt: '#5b8fb0', apron: '#fffdf5' },
  school: { shirt: '#fffdf5', legs: '#2c4a7c', tie: '#2c4a7c', bag: 1 }, worker: { shirt: '#f08a24', legs: '#3b4252', hat: '#ffd23f', trim: '#fff3b0' }, pyjamas: { shirt: '#8fa8e0', legs: '#8fa8e0', stripes: '#dfe7ff' }, hero: { shirt: '#128277', legs: '#1d2b3a', scarf: '#ffd23f', mask: '#ffd23f' },
};
const WORLD_WEAR = { swing: 'hero', pitch: 'sporty', hoop: 'sporty', bat: 'sporty' };
function outfit() { const l = W && W.level, r = l && l.recipe; if (r && r.colours) return heroWear(r.colours); return OUTFITS[r && OUTFITS[r.outfit] ? r.outfit : r && r.look === 'gym' ? 'sporty' : l && l.wear || WORLD_WEAR[r && r.world] || 'casual']; }
function wearFor(t) { // by keyword, when there's no AI
  return /wedding|puja|pooja|diwali|eid|mehendi|sangeet|temple|festival/.test(t) ? 'kurta' : /office|meeting|manager|interview|present|client|boss|propose|date\b|work\b/.test(t) ? 'suit' : /be a doctor|surgeon|nurse/.test(t) ? 'coat' : /cook|bake|chef|kitchen/.test(t) ? 'apron' : /school|class|exam/.test(t) ? 'school' : /build|repair|paint|plumb|engineer|construction/.test(t) ? 'worker' : /run|jog|yoga|swim|train|workout/.test(t) ? 'sporty' : null;
}
function torso(x, y, w, h, O) { // seen from the side, facing right
  if (O.long) { R(x, y + h * .6, w, h * .85, O.shirt, 3); if (O.trim) R(x, y + h * 1.35, w, h * .1, O.trim); } R(x, y, w, h, O.shirt, Math.min(7, w * .32));
  if (O.stripes) for (let i = 0; i < 3; i++) R(x + w * (.18 + i * .28), y + 1, w * .09, h - 2, O.stripes); if (O.collar) { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x + w * .5, y); g.lineTo(x + w, y); g.lineTo(x + w * .82, y + h * .6); g.fill(); } if (O.tie) { L([[x + w * .8, y + h * .08], [x + w * .8, y + h * .55]], w * .13, O.tie); }
  if (O.apron) R(x + w * .42, y + h * .25, w * .58, h * .95, O.apron, 2); if (O.trim && !O.long) R(x, y + h * .45, w, h * .16, O.trim); if (O.trim && O.long) L([[x + w * .8, y + 1], [x + w * .8, y + h * .9]], w * .09, O.trim);
}
function headwear(x, y, r, O, f = 1) { if (O.band) R(x - r, y - r * .62, r * 2, r * .36, O.band, 1); if (O.hat) { g.fillStyle = O.hat; g.beginPath(); g.arc(x, y - r * .25, r * 1.12, Math.PI, 0); g.fill(); R(x - r * .4, y - r * .4, r * 1.9, r * .3, O.hat, 2); } if (O.mask) R(x + r * .05, y - r * .42, r * 1.0, r * .52, O.mask, 2); if (O.scarf) L([[x - r * .2, y + r * 1.0], [x - r * 1.7, y + r * .9 + Math.sin(W.t * 11) * r * .3], [x - r * 2.9, y + r * 1.3 + Math.sin(W.t * 11 + 1) * r * .5]], r * .5, O.scarf); }
function topWear(O) { // seen from above, facing right, on top of the shoulders
  if (O.collar) { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(9, 0); g.lineTo(2, -6); g.lineTo(2, 6); g.fill(); } if (O.tie) L([[7, 0], [11, 0]], 4, O.tie); if (O.stripes) for (const y of [-11, 11]) L([[-6, y], [6, y]], 2, O.stripes); if (O.apron) R(4, -9, 6, 18, O.apron, 2); if (O.trim) for (const y of [-12, 12]) L([[-6, y], [6, y]], 2.5, O.trim); if (O.scarf) L([[-4, 2], [-17, 4 + Math.sin(W.t * 11) * 3], [-28, 1 + Math.sin(W.t * 11 + 1) * 5]], 5, O.scarf);
}
