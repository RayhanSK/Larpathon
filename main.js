const $ = id => document.getElementById(id), DAY = 360, REST = 60; // one real second is one minute of your day
let lastPlan = [], D = null, mode = 'menu', acc = 0, last = 0, pressed = false, history = {};
const save = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch { return null; } };
const span = s => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 60), x = s % 60; return h ? `${h} h${x ? ` ${x} min` : ''}` : `${x} min`; };
const isGym = s => /gym|leg day|workout|work out|squat/i.test(s);
async function ask(body, ms = 22000) {
  if (!location.protocol.startsWith('http')) return null;
  try { const r = await fetch('/api/ai', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(ms) }); return r.ok ? await r.json() : null; } catch { return null; }
}

// ---------- AI levels ----------
const recipes = {}, making = {}, tuned = {}; // recipes: finished levels, by goal and idea. tuned: what tomorrow changed.
// Some words should never become a game. Anyone who types them might mean them.
const CARE = /\bkill(ing)? (my ?self|me)\b|suicid|\bend (my life|it all)\b|\b(want|going|have) to die\b|\bhurt(ing)? my ?self\b|\bself.?harm|\bcut(ting)? my ?self\b|\bmarna (hai|chahta|chahti)|khudkushi|aatmahatya|atmahatya/i, careFor = new Set(), needsCare = t => CARE.test(t) || careFor.has(t.trim().toLowerCase());
const PRIVATE = /\bsex(y|ual)?\b|\bporn|\bnudes?\b|\bnaked\b|masturbat|\borgasm|\bhook ?up with\b|\bfuck|\b(do|doing|take|taking|try|buy|sell|smoke|get|snort) (some |hard )?(drugs|weed|ganja|cocaine|coke|heroin|meth|mdma|charas|a joint)\b|\bcocaine\b|\bheroin\b|\bget high\b/i, privateFor = new Set(), isPrivate = t => PRIVATE.test(t) || privateFor.has(t.trim().toLowerCase()), noLevel = t => needsCare(t) || isPrivate(t);
const keyOf = r => r.t.trim().toLowerCase() + '|' + (r.idea || '').trim().toLowerCase();
const THINGS = { falls: 'barbell', slides: 'sled', bounces: 'ball' };
function make(r) { // ask once per goal and idea; the bot checks anything it can get stuck in
  const key = keyOf(r), goal = r.t.trim(); if (!goal || noLevel(goal) || PRIVATE.test(r.idea || '') || CARE.test(r.idea || '')) return null; if (making[key]) return making[key];
  return making[key] = (async () => {
    const a = await ask({ type: 'goal', goal: FAMOUS.test(goal) ? 'be a superhero' : goal, idea: (r.idea || '').trim() }); if (a && a.world === 'private') { privateFor.add(goal.toLowerCase()); delete making[key]; return null; } if (a && a.world === 'care') { careFor.add(goal.toLowerCase()); delete making[key]; return null; } let q = cleanAny(isGym(goal) && a ? { ...a, world: 'building' } : a && a.world === 'building' ? null : a); if (!q) { delete making[key]; return null; }
    if (!q.colours) q.name = cap(goal).slice(0, 34); q.line = String(a.line || '').slice(0, 110);
    const wear = wearFor(goal.toLowerCase()); if (wear && !q.colours) [q, ...(q.chapters || [])].forEach(c => { c.outfit = c.outfit || wear; }); // if the AI forgot to dress you
    if (isGym(goal)) q = { ...GYM, world: 'building', name: q.name, line: q.line, entry: q.entry, exit: q.exit, sign: q.sign, stations: GYM.stations.map((s, i) => { const trap = q.stations[i] ? q.stations[i].trap : s.trap; return { ...s, trap, thing: THINGS[trap] }; }) }; // the gym keeps its own machines
    if (q.world === 'story') for (let i = 0; i < q.chapters.length; i++) if (q.chapters[i].world === 'trail') { const ok = await proveTrail(q.chapters[i]); if (!ok) return null; q.chapters[i] = ok; }
    if (q.world === 'story') for (let i = 0; i < q.chapters.length; i++) if (q.chapters[i].world === 'mix') { const ok = proveMix(q.chapters[i]); if (!ok) return null; q.chapters[i] = ok; }
    if (q.world === 'mix') { const ok = proveMix(q); if (!ok) { delete making[key]; return null; } q = ok; }
    if (q.world === 'trail') { const ok = await proveTrail(q); if (!ok) return null; q = ok; }
    if (q.world === 'building') { const ok = await prove(q); if (!ok) return null; q = { ...ok, world: 'building', line: q.line }; }
    return recipes[key] = q;
  })();
}

// ---------- planning the day ----------
let rows = [{ t: 'Gym', h: 1, idea: '' }, { t: 'Buy groceries', h: 1, idea: '' }, { t: '', h: 1, idea: '' }];
function drawPlan(focus) {
  const day = D ? D.day + 1 : 1; $('pt').textContent = day > 1 ? 'Plan tomorrow' : 'What do you have to do today?';
  $('plans').replaceChildren(...rows.map((r, i) => {
    const el = (t, o) => Object.assign(document.createElement(t), o), li = el('div', { className: 'plan' });
    const t = el('input', { value: r.t, maxLength: 34, placeholder: 'Something you have to do', ariaLabel: 'Thing to do' }), st = el('small', {});
    const less = el('button', { textContent: '−', ariaLabel: 'Less time', disabled: r.h <= .5 }), more = el('button', { textContent: '+', ariaLabel: 'More time', disabled: r.h >= 3 || free() < .5 }), x = el('button', { textContent: '×', ariaLabel: 'Remove', disabled: rows.length < 2 });
    const status = () => { const k = history[r.t.trim().toLowerCase()], was = k ? `Last time it took ${span(k.took)}${k.ok ? '' : ' and you didn\'t finish'}. ` : '', q = recipes[keyOf(r)]; st.className = q ? 'ai' : ''; st.textContent = !r.t.trim() ? '' : was + (q ? `AI level ready${q.chapters ? `, in ${q.chapters.length} parts` : ''}. ${q.line}` : making[keyOf(r)] ? 'AI is making this level…' : 'Ready-made level. The AI isn\'t available right now.');  if (needsCare(r.t)) { st.className = 'care'; st.textContent = 'Hey, we\'re not making a level of that. You matter. If you mean it, please talk to someone now: Tele-MANAS 14416, free, any time. In danger, call 112.'; } else if (isPrivate(r.t)) { st.className = ''; st.textContent = /\bsex|porn|nudes?|naked|masturbat|orgasm|hook ?up/i.test(r.t) ? 'How bout u go touch some grass.' : /drugs|weed|ganja|cocaine|coke|heroin|meth|mdma|charas|joint|get high/i.test(r.t) ? 'Sybau.' : 'Nah, not in this game.'; } else if (r.t.trim() && !recipes[keyOf(r)] && !making[keyOf(r)] && !isGym(r.t) && !FAMOUS.test(r.t) && !guess(r.t)) { st.className = ''; st.textContent = 'AI couldn\'t make this one. Try saying it another way.'; } else if (FAMOUS.test(r.t)) { // someone else's character: the player gives our own hero a power instead
      st.className = ''; st.textContent = 'Larpman is on duty today. Pick his power: '; [['Fly', 'Larpman, who can fly'], ['Swing', 'Larpman, who swings on a rope'], ['Super strength', 'Larpman, with super strength']].forEach(([n, v]) => st.append(el('button', { textContent: n, className: 'pick', onclick: () => { r.t = v; r.idea = ''; drawPlan(); } }), ' ')); } };
    const ask1 = () => { const p = make(r); status(); if (p) p.then(status); };
    t.oninput = () => { r.t = t.value; r.idea = ''; }; t.onchange = ask1; // idea is what they asked to change on the results screen
    less.onclick = () => { r.h -= .5; drawPlan(); }; more.onclick = () => { r.h += .5; drawPlan(); }; x.onclick = () => { rows.splice(i, 1); drawPlan(); };
    li.append(t, less, el('b', { textContent: span(r.h * 60) }), more, x, st); ask1(); return li;
  }));
  $('add').disabled = rows.length >= 4 || free() < .5; $('spare').textContent = free() > 0 ? `${span(free() * 60)} left over for anything you forgot.` : 'Nothing left over. Hope it all goes to plan.';
  if (focus) $('plans').lastChild.firstChild.focus();
}
const free = () => DAY / 60 - rows.reduce((a, r) => a + r.h, 0);
function openPlan() { mode = 'menu'; drawPlan(); show('planner'); }

// ---------- the day ----------
function goalLevels(r) { // one level, or several when the goal is a whole situation
  const q = recipes[keyOf(r)]; if (isGym(r.t)) return [placeFrom(q || { ...GYM, name: cap(r.t).slice(0, 34) })]; const a = q || guess(r.t); return (a.chapters || [a]).map(c => retuned(levelOf(c)));
}
function goalItems(r, bank) { // chapters of one goal share its time
  const lv = goalLevels(r); return lv.map((level, n) => ({ level, bank, get own() { return this.bank.own; }, set own(v) { this.bank.own = v; }, planned: r.h * 60, goal: r.t, row: r, part: n, parts: lv.length, ai: !!recipes[keyOf(r)] }));
}
const retuned = l => tuned[l.name] && l.play ? levelOf({ ...l.recipe, trouble: tuned[l.name] }) : l;
const [BED, SLEEP] = LEVELS;
const surpriseItem = s => ({ level: retuned(levelOf(s.level)), own: 0, alert: s, ai: !!s.ai });
function buildDay(plan) { // the things you planned, and the things that happen to you anyway
  const goals = plan.map(r => goalItems(r, { own: r.h * 60 })), n = plan.length > 2 ? 2 : 1, extra = pickSurprises(n, goals.flat().map(q => q.level.recipe.world)).map(surpriseItem), items = [{ level: BED, own: 0 }];
  goals.forEach((g, i) => { items.push(...g); if (i === 0) items.push(extra[0]); if (i === 1 && extra[1]) items.push(extra[1]); });
  items.push({ level: SLEEP, own: REST, rest: true }); return items;
}
// Ask the AI for interruptions that would really derail this particular day.
async function orderSurprises(day, plan) {
  const slots = day.items.filter(q => q.alert), a = await ask({ type: 'surprise', count: slots.length, plan: plan.map(r => r.t), avoid: usedSurprises }); if (!a || !Array.isArray(a.surprises)) return;
  for (let n = 0; n < slots.length; n++) {
    const s = a.surprises[n]; let level = s && s.level && !['story', 'building', 'desk'].includes(s.level.world) ? cleanAny(s.level) : null; if (level && level.world === 'trail') level = await proveTrail(level); if (level && level.world === 'mix') level = proveMix(level); if (!level || D !== day) continue;
    const at = day.items.indexOf(slots[n]); if (at <= D.i) continue; const q = surpriseItem({ from: String(s.from || 'Unknown number').slice(0, 22), text: String(s.text || 'Can you come? Now.').slice(0, 110), level, ai: true }); day.items[at] = q; day.levels = day.items.map(o => o.level); usedSurprises = usedSurprises.concat(level.name).slice(-5);
  }
}
function newDay(day, items, spare, moved) {
  D = { day, items, spare, moved: moved || {}, i: 0, res: [], tries: 1, got: [], at: null, lands: {}, waits: {}, deaths: {}, keep: $('keep').checked }; D.levels = items.map(q => q.level); enter(); order(D); if (lastPlan.length) orderSurprises(D, lastPlan);
}
// Ask the AI for each goal while you play the earlier ones. The bot checks each before it goes in.
async function order(day) {
  day.items.forEach(async (q, i) => { if (!q.goal || q.ai || !q.row || q.part) return; const ok = await make(q.row); if (!ok || D !== day) return; const at = day.items.indexOf(q); if (D.i >= at) return; const old = day.items.filter(o => o.bank && o.bank === q.bank).length; day.items.splice(at, old, ...goalItems(q.row, q.bank)); D.levels = day.items.map(o => o.level); });
}
const item = () => D.items[D.i];
// Time comes from this goal, then your spare time. Things you didn't plan for eat into the next goal.
function spend(dt) {
  const q = item(); D.used += dt;
  if (q.own > 0) q.own -= dt; else if (D.spare > 0 && !q.rest) D.spare = Math.max(0, D.spare - dt);
  else { const next = !q.planned && !q.rest && D.items.slice(D.i + 1).find(n => n.planned && n.own > 25); if (next) next.own -= dt; else D.out = true; }
  if (!q.planned && !q.rest && D.used > 75) D.out = true;
}
function enter() { D.used = 0; D.out = false; D.tries = 1; D.got = []; D.at = null; D.state = null; attempt(); mode = 'play'; show(null); hud(); if (item().alert) interrupt(item().alert); }
function interrupt(s) { // the phone rings; the clock waits until you answer
  mode = 'alert'; $('af').textContent = s.from; $('at').textContent = s.text; show('alert'); sound('buzz'); setTimeout(() => sound('buzz'), 350); $('ago').focus();
}
function sync() { if (D.keep) { D.got = W.got.slice(); D.at = W.at; if (W.state) D.state = W.state; } }
function attempt() { start(D.levels[D.i], D.moved[D.levels[D.i].name], { got: D.got, at: D.at, state: D.state }); }
const note = (o, v) => (o[D.i] = o[D.i] || []).push(...v);
function finish(ok) {
  const q = item(); D.res.push({ ok, tries: D.tries, took: D.used, done: W.got.length, of: W.stations.length }); note(D.lands, W.lands); note(D.waits, W.waits);
  if (q.planned && q.part === q.parts - 1) { const mine = D.res.slice(-q.parts); history[q.goal.trim().toLowerCase()] = { took: mine.reduce((a, r) => a + r.took, 0), ok: mine.every(r => r.ok) }; if (q.own > 0) { D.spare += q.own; q.own = 0; } }
  if (++D.i < D.items.length) enter(); else dayEnd();
}
function traps(level) { start(level); return W.haz.map(h => Math.round(h.x + h.w / 2)); }
// Tomorrow. The AI reads how you played and picks changes; without it, a trap goes where you landed.
async function tomorrow(day) {
  const lv = day.levels, exists = lv.map(traps), good = {}, safe = (i, x) => exists[i].every(q => Math.abs(q - x) > 70);
  const log = lv.map((l, i) => ({ level: i, name: l.name, done: day.res[i].ok, tries: day.res[i].tries, plannedMinutes: day.items[i].planned || 0, tookMinutes: Math.round(day.res[i].took), trouble: l.play ? l.recipe.trouble : undefined, world: l.play ? l.recipe.world : 'side view', lands: (day.lands[i] || []).filter(s => s.y === FLOOR).slice(-6).map(s => Math.round(s.x)), waits: (day.waits[i] || []).slice(-6), deaths: (day.deaths[i] || []).slice(-8), exists: exists[i], width: l.width || VW, runs: i === lv.length - 1 ? 'right to left' : 'left to right' }));
  const a = await ask({ type: 'tomorrow', log }, 12000); let changes = [];
  if (a && a.changes) changes = a.changes.map(c => { const q = c && c.part, l = lv[c && c.level]; if (!l || !q || !['sharp', 'faller', 'chaser'].includes(q.type)) return null; return { i: c.level, q: { type: q.type, x: num(q.x, 170, (l.width || VW) - 190, 400), w: q.type === 'faller' ? num(q.w, 60, 110, 80) : 24, icon: icon(q.icon), delay: num(q.delay, 0, .4, 0), speed: num(q.speed, 240, 380, 300), from: q.from === 'left' ? 'left' : 'right' } }; }).filter(Boolean);
  let swaps = 0; const kinds = { shop: SHOP_TROUBLE, road: ROAD_TROUBLE, desk: DESK_TROUBLE, pitch: PITCH_TROUBLE, counter: DESK2, hoop: HOOP_TROUBLE, bat: BAT_TROUBLE, setup: SETUP_TROUBLE, swing: SWING_TROUBLE, pose: POSE_TROUBLE, fly: FLY_TROUBLE, strong: STRONG_TROUBLE, drive: DRIVE_TROUBLE, rhythm: RHYTHM_TROUBLE, kitchen: KITCHEN_TROUBLE };
  lv.forEach((l, i) => { // the shop, road and desk change which problems happen
    if (!l.play || l.recipe.world === 'mix') return; const list = kinds[l.recipe.world], c = a && a.changes && a.changes.find(c => c && c.level === i && Array.isArray(c.trouble)), fresh = list.filter(t => !l.recipe.trouble.includes(t));
    const next = c ? few(c.trouble, list, null, 6) : !a && fresh.length ? [...l.recipe.trouble.slice(1), fresh[0]] : null; if (next && next.join() !== l.recipe.trouble.join()) { tuned[l.name] = next; swaps++; }
  });
  const byAI = changes.length > 0 || (a && swaps > 0);
  if (!byAI) log.forEach((l, i) => { const x = l.lands.slice().reverse().find(x => x > 190 && x < l.width - 170 && safe(i, x)); if (x && !lv[i].play && changes.length < 3) changes.push({ i, q: { type: 'sharp', x: x - 11, w: 24, icon: '📦' } }); });
  for (const { i, q } of changes) {
    const key = lv[i].name; if (good[key] || !safe(i, q.x)) continue;
    const list = (day.moved[key] || []).slice(-1).concat(q); // yesterday's change stays, older ones go
    if (await beatable(lv[i], list, lv[i].big ? 1500 : 2500)) good[key] = list; if (D !== day) return null;
  }
  return { moved: good, n: Object.keys(good).length + swaps, note: byAI && a.note ? String(a.note) : '' };
}
// "Change it" on the results: your idea goes to the AI, which rebuilds that level for tomorrow
function feedback(q) {
  $('fb').style.display = ''; $('fbl').textContent = `${cap(q.goal)}: what should happen instead?`; $('fbt').value = ''; $('fbt').focus(); $('fbs').textContent = 'Send to AI';
  $('fbs').onclick = () => { const v = $('fbt').value.trim(), r = rows.find(r => r.t.trim().toLowerCase() === q.goal.toLowerCase()); if (!v || !r) return; r.idea = v; delete tuned[cap(q.goal).slice(0, 34)]; const p = make(r); $('fbs').textContent = 'Working…'; Promise.resolve(p).then(a => { $('fbs').textContent = a ? 'Ready for tomorrow' : 'Saved'; }); };
}
async function dayEnd() {
  mode = 'end'; const day = D, goals = []; D.items.forEach((q, i) => { const r = D.res[i], g = goals[goals.length - 1]; if (q.part) { g.r.took += r.took; g.r.done += r.ok ? 1 : 0; g.r.ok = g.r.ok && r.ok; } else goals.push({ q, l: q.parts > 1 ? { name: cap(q.goal), miss: '' } : D.levels[i], r: q.parts > 1 ? { ...r, done: r.ok ? 1 : 0, of: q.parts } : r }); });
  const mine = goals.filter(x => x.q.planned), n = mine.filter(x => x.r.ok).length;
  const planned = mine.reduce((a, x) => a + x.q.planned, 0), took = goals.filter(x => !x.q.rest).reduce((a, x) => a + x.r.took, 0);
  const b = JSON.parse(save('std-best') || 'null'); if (!b || n > b.n) save('std-best', JSON.stringify({ n, of: mine.length }));
  $('et').textContent = n === mine.length ? 'You did everything on the list.' : n ? `You did ${n} of ${mine.length}.` : 'None of it got done.';
  const tr = (c, ...v) => { const e = document.createElement('tr'); e.className = c; v.forEach(t => { const d = document.createElement('td'); d.textContent = t; e.append(d); }); return e; };
  $('rows').replaceChildren(tr('head', '', 'Planned', 'Took'), ...goals.filter(x => !x.q.rest).map(({ q, r, l }) => tr(r.ok ? 'ok' : 'no', r.ok ? l.name : r.of ? `${l.name} (${r.done} of ${r.of})` : l.miss, q.planned ? span(q.planned) : 'not planned', span(r.took)))); mine.forEach(({ q }) => { const b = document.createElement('button'), tr = $('rows').rows[1 + goals.filter(x => !x.q.rest).findIndex(x => x.q === q)], d = document.createElement('td'); b.textContent = 'Change it'; b.className = 'mini'; b.onclick = () => feedback(q); d.append(b); tr.append(d); });
  $('fb').style.display = 'none';
  $('es').textContent = `You planned ${span(planned)}. The day took ${span(took)}.`; $('en').textContent = ''; $('tomorrow').disabled = true; $('tomorrow').textContent = 'One moment…'; show('end');
  const t = await tomorrow(day); if (!t || D !== day) return; day.next = t.moved; start(SLEEP);
  $('en').textContent = [t.note, t.n ? `${t.n} thing${t.n > 1 ? 's' : ''} will be different tomorrow.` : ''].filter(Boolean).join(' '); $('tomorrow').textContent = 'Plan tomorrow'; $('tomorrow').disabled = false; $('tomorrow').focus();
}
function hud() {
  const q = item(), l = D.levels[D.i]; $('made').style.display = q.ai ? '' : 'none'; const over = q.own <= 0; $('clock').textContent = span(over ? (q.rest ? 0 : D.spare) : q.own); $('clock').classList.toggle('late', over || q.own < 15);
  $('left').textContent = over ? 'spare time left' : 'left'; $('what').textContent = l.name; $('by').textContent = q.planned ? q.parts > 1 ? `part ${q.part + 1} of ${q.parts}: ${cap(q.goal)}` : `planned ${span(q.planned)}` : q.rest ? '' : 'not on your plan';
  $('extra').textContent = over || q.rest ? '' : `spare ${span(D.spare)}`; $('tries').textContent = [W.stations.length ? `${W.got.length} of ${W.stations.length}` : '', D.tries > 1 ? `try ${D.tries}` : ''].filter(Boolean).join(', ');
  $('pips').replaceChildren(...D.levels.map((_, i) => { const s = document.createElement('i'); s.className = i < D.i ? (D.res[i].ok ? 'ok' : 'no') : i === D.i ? 'now' : ''; return s; }));
}
function show(id) { document.querySelectorAll('.screen').forEach(e => e.classList.toggle('on', e.id === id)); $('hud').style.visibility = id && id !== 'end' ? 'hidden' : 'visible'; }
const down = { arrowleft: 'l', a: 'l', arrowright: 'r', d: 'r', arrowup: 'u', w: 'u', ' ': 'j', arrowdown: 'dn', s: 'dn' };
addEventListener('keydown', e => { const k = down[e.key.toLowerCase()]; if (mode !== 'play') return; if (k) { e.preventDefault(); if ((k === 'j' || k === 'u' && !W.step) && !e.repeat) pressed = true; keys[k] = true; } if (e.key.toLowerCase() === 'r' && !W.won && !W.dead) { D.tries++; attempt(); hud(); } });
addEventListener('keyup', e => { const k = down[e.key.toLowerCase()]; if (k) keys[k] = false; });
addEventListener('blur', () => { keys.l = keys.r = keys.j = keys.u = keys.dn = false; });
document.querySelectorAll('[data-k]').forEach(b => { const k = b.dataset.k; b.onpointerdown = e => { e.preventDefault(); if (k === 'j') pressed = true; keys[k] = true; }; b.onpointerup = b.onpointerleave = b.onpointercancel = () => keys[k] = false; });
function tick(t) {
  const dt = Math.min(.05, (t - last) / 1000 || 0); last = t;
  if (mode === 'play') {
    acc += dt; if (!W.won && !W.dead) spend(dt);
    while (acc >= DT) { acc -= DT; step({ l: keys.l, r: keys.r, u: keys.u, dn: keys.dn, hold: keys.j || keys.u, jump: pressed }); pressed = false; }
    sync(); if (W.cost) { const c = W.cost; W.cost = 0; for (let i = 0; i < c; i++) spend(1); }
    if (W.dead > .42) { note(D.deaths, [{ by: W.why, x: Math.round(W.p.x) }]); note(D.waits, W.waits); D.tries++; attempt(); }
    if (W.won > .55) finish(true); else if (D.out && !W.won) finish(false);
    if (mode === 'play') hud();
  }
  draw(); requestAnimationFrame(tick);
}
$('ago').onclick = () => { mode = 'play'; acc = 0; pressed = false; show(null); };
$('play').onclick = openPlan; $('add').onclick = () => { rows.push({ t: '', idea: '', h: Math.min(1, free()) }); drawPlan(true); };
$('go').onclick = async () => {
  const plan = rows.filter(r => r.t.trim() && !noLevel(r.t)).map(r => ({ t: r.t.trim(), h: r.h, idea: r.idea })); if (!plan.length) { $('spare').textContent = 'Add at least one thing first.'; return; }
  const waiting = plan.filter(r => !isGym(r.t) && !recipes[keyOf(r)] && !guess(r.t)); // only the AI can make these, so wait for it
  if (waiting.length) { const b = $('go'); b.disabled = true; b.textContent = 'AI is inventing your levels…'; await Promise.all(waiting.map(r => make(r))); b.disabled = false; b.textContent = 'Start the day'; if (waiting.some(r => !recipes[keyOf(r)])) { drawPlan(); return; } }
  lastPlan = plan; newDay(D ? D.day + 1 : 1, buildDay(plan), DAY - plan.reduce((a, r) => a + r.h * 60, 0), D && D.next);
};
$('tomorrow').onclick = openPlan; $('sameday').onclick = () => { const d = D, its = buildDay(lastPlan); newDay(d.day, its, DAY - lastPlan.reduce((a, r) => a + r.h * 60, 0), d.moved); };
start(LEVELS[0]); W.props = W.props.filter(o => o.kind === 'cupboard'); W.haz = W.haz.filter(h => h.kind === 'plug'); show('menu');
requestAnimationFrame(tick);
