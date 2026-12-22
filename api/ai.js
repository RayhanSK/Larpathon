// Runs on Vercel. Keys stay here; the browser only ever sees finished recipes.
import { SYSTEM, SURPRISE, TOMORROW } from './_prompt.js';
export const config = { maxDuration: 60 };
const cache = new Map();
// Free models, tried in this order. One without a key is skipped, so any single key is enough.
const chat = (name, url, key, model) => ({ name, key, call: async (system, user, signal) => {
  const r = await fetch(url, { method: 'POST', signal, headers: { 'content-type': 'application/json', authorization: `Bearer ${process.env[key]}` }, body: JSON.stringify({ model, temperature: 0.9, response_format: { type: 'json_object' }, messages: [{ role: 'system', content: system }, { role: 'user', content: user }] }) });
  if (!r.ok) throw new Error('returned ' + r.status); return (await r.json()).choices[0].message.content;
} });
const gemini = model => ({ name: model, key: 'GEMINI_API_KEY', call: async (system, user, signal) => {
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, { method: 'POST', signal, headers: { 'content-type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY }, body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents: [{ role: 'user', parts: [{ text: user }] }], generationConfig: { responseMimeType: 'application/json', temperature: 0.9 } }) });
  if (!r.ok) throw new Error('returned ' + r.status); return (await r.json()).candidates[0].content.parts.map(p => p.text || '').join('');
} });
const PROVIDERS = [
  gemini(process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite'), gemini('gemini-3.1-flash-lite'), // same key; the second covers for a busy moment
  chat('Groq', 'https://api.groq.com/openai/v1/chat/completions', 'GROQ_API_KEY', process.env.GROQ_MODEL || 'openai/gpt-oss-120b'),
  chat('Cerebras', 'https://api.cerebras.ai/v1/chat/completions', 'CEREBRAS_API_KEY', process.env.CEREBRAS_MODEL || 'qwen-3.8-27b'),
];
async function think(system, user, good) {
  const ready = PROVIDERS.filter(p => process.env[p.key]); if (!ready.length) throw new Error('No API key is set');
  const why = [];
  for (const p of ready) try {
    const t = await p.call(system, user, AbortSignal.timeout(7000)), a = JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1));
    if (!good(a)) throw new Error('unusable recipe, world ' + String(a.world).slice(0, 20)); console.log(p.name, 'answered'); return a;
  } catch (e) { console.error(p.name, e.message); why.push(`${p.name}: ${e.name === 'SyntaxError' ? 'broken JSON' : e.name === 'TimeoutError' ? 'too slow' : /^(returned|unusable)/.test(e.message) ? e.message : e.name}`); }
  throw Object.assign(new Error('Every model failed'), { why });
}
const CARE = /\bkill(ing)? (my ?self|me)\b|suicid|\bend (my life|it all)\b|\b(want|going|have) to die\b|\bhurt(ing)? my ?self\b|\bself.?harm|\bcut(ting)? my ?self\b|\bmarna (hai|chahta|chahti)|khudkushi|aatmahatya|atmahatya/i;
const PRIVATE = /\bsex(y|ual)?\b|\bporn|\bnudes?\b|\bnaked\b|masturbat|\borgasm|\bhook ?up with\b|\bfuck|\b(do|doing|take|taking|try|buy|sell|smoke|get|snort) (some |hard )?(drugs|weed|ganja|cocaine|coke|heroin|meth|mdma|charas|a joint)\b|\bcocaine\b|\bheroin\b|\bget high\b/i;
const WORLDS = { shop: a => a.items, road: a => a.trouble, desk: a => a.topics, pitch: a => a.friends, counter: a => a.steps, hoop: a => a.trouble, bat: a => a.trouble, trail: a => a.steps, setup: a => a.items, story: a => a.chapters, swing: a => a.tasks, fly: a => a.tasks, strong: a => a.trouble, drive: a => a.stops, mix: a => a.things && a.goal && [1], rhythm: a => a.trouble, kitchen: a => a.dishes, care: () => [1], private: () => [1], pose: a => a.poses, building: a => a.stations };
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const b = req.body || {};
  try {
    if (b.type === 'goal') {
      const goal = String(b.goal || '').trim().slice(0, 60), idea = String(b.idea || '').trim().slice(0, 90); if (!goal) return res.status(400).json({ error: 'empty' }); if (CARE.test(goal) || CARE.test(idea)) return res.json({ world: 'care' }); if (PRIVATE.test(goal) || PRIVATE.test(idea)) return res.json({ world: 'private' });
      const key = (goal + '|' + idea).toLowerCase(); if (cache.has(key)) return res.json(cache.get(key));
      const a = await think(SYSTEM, `Goal: ${JSON.stringify(goal)}${idea ? `\nThey played this level and asked for a change: ${JSON.stringify(idea)}` : ''}`, a => WORLDS[a.world] && Array.isArray(WORLDS[a.world](a)));
      if (cache.size < 500) cache.set(key, a); return res.json(a);
    }
    if (b.type === 'surprise') {
      const list = v => (Array.isArray(v) ? v : []).slice(0, 5).map(x => String(x).slice(0, 60)), n = b.count === 1 ? 1 : 2;
      const a = await think(SYSTEM + SURPRISE, `Their plan for today: ${JSON.stringify(list(b.plan))}\nInterruptions they've already had, so don't repeat them: ${JSON.stringify(list(b.avoid))}\nWrite ${n}.`, a => Array.isArray(a.surprises) && a.surprises.length && a.surprises.every(s => s.level && WORLDS[s.level.world]));
      return res.json({ surprises: a.surprises.slice(0, n) });
    }
    if (b.type === 'tomorrow') {
      const log = (Array.isArray(b.log) ? b.log : []).slice(0, 9), a = await think(TOMORROW, JSON.stringify(log).slice(0, 9000), a => Array.isArray(a.changes));
      return res.json({ note: String(a.note || '').slice(0, 120), changes: a.changes.slice(0, 4) });
    }
    return res.status(400).json({ error: 'unknown type' });
  } catch (e) { console.error(e.message); return res.status(502).json({ error: 'AI unavailable', why: e.why || [] }); }
}
