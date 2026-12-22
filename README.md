# Steal the Day

I plan my day as if nothing will go wrong, so one delay ruins all of it. This game turns your real to-do list into levels that go wrong the way real days do.

You give each task some time. One hour is one minute of play. At the end you see what you planned and what it really took, and you plan tomorrow knowing better.

## Where the AI is

1. **It builds your levels.** You type what you have to do. The model works out what usually goes wrong with it, picks the way of playing that fits (shop, road, desk, football, basketball, cricket, counters or gym) or lays out a new jumping level itself. A whole situation, such as a picnic, becomes a story of two or three levels in a row. It fills in the items, places, messages, problems and what you are wearing. After playing, you can ask it to change a level.
2. **It interrupts your day.** It invents things you did not plan for, such as a parent sending you out for milk, to suit the day you planned.
3. **It plans tomorrow against you.** It reads where you waited, landed and died, and how long things took against your plan, then changes the levels.

When nothing fits, the model invents a new small game from rules: how you move, the goal, what gets in the way and a twist. A bot plays it first.

If someone types something about hurting themselves, the game makes no level and shows where to get support.

The model returns a recipe, never code. The game checks every value, and a bot plays every AI-made jumping level, the gym and any new traps before you see them. If no model answers, ready-made levels are used.

## Run it

Static files plus one Vercel function, with no build step. Import the repo into Vercel and set at least one key as an environment variable:

| Variable | Model used |
|---|---|
| `GEMINI_API_KEY` | gemini-3.5-flash-lite |
| `GROQ_API_KEY` | openai/gpt-oss-120b |
| `CEREBRAS_API_KEY` | qwen-3.8-27b |

They are tried in that order. Opening `index.html` directly also works, without the AI.

## Files

| File | Job |
|---|---|
| `api/_prompt.js` | The system prompts |
| `api/ai.js` | Talks to the models, keeps the keys private |
| `engine.js`, `levels.js`, `places.js` | Jumping levels and the gym |
| `worlds.js`, `worlds2.js`, `worlds3.js`, `worlds4.js`, `worlds5.js`, `worlds6.js`, `worlds7.js`, `worlds8.js`, `worlds9.js`, `worlds10.js` | Shop, road crossing, driving, dancing and music, cooking, desk, sports, counters, AI-made jumping levels, setting things up, yoga, Larpman (our own city hero), and multi-part stories |
| `bot.js` | Plays AI levels first to prove they can be finished |
| `main.js`, `draw.js` | Planning, time, results and drawing |

Built during Larpathon on 22 December 2026 with an AI coding agent (Claude).
