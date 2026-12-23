# Cestou Tam: roadmap

Slow web caravan game, mostly phones, 1-2 short visits a day. A caravan crosses a procedural land in 60-120 days; each visit shows a surprise and asks one small permanent decision.

## Tech
- Plain HTML/CSS/JS ES modules, no framework or backend. `package.json` needs `"type": "module"`. Test: `npm test` (`node --test test/` fails on Node 22). `fx: slanted weather`/corner coverage test is flaky (`Math.random`).
- Text and tuning live in `js/data/`; file headers document formats (event fields: `js/events.js`).
- Live artifact: slug `9aaeb469-e714-4a2a-87cb-7bb0c4dd1645`, https://claude.ai/artifact/L6rFVnR2MQjSwibVmtCrJY. It lags the repo. To publish: `get_artifact`, then `publish_files` in `patch` mode.
- Artifact sandbox: no service workers, downloads, push or outside fetch (hence deck as JS, not JSON); those need separate hosting (optional).
- Font Jersey 10 (never bold; sizes run large). Default seed `long-road`.

- Moments (`js/data/moments-data.js`, `js/moments.js`): 250 no-choice, no-effect events logged to the journal on opening the game (map notice or visit screen), at most one per 60 min. Not drawn by the sim; timer in localStorage `longroad.moments`.

- Code map: `main.js` UI and screens, `mapview.js` map camera, drawing and input, `sim.js` simulation, `state.js`/`pack.js` save.

## Design rules
1. Time does the work. Missing a day is never a failure.
2. Every visit has a surprise, even a 60-second one.
3. One meaningful, permanent choice per visit.
4. If the player is away, the crew decides by traits (forks ~24 h, towns 12 h).
5. Soft failure only: no game over, no deaths, never a dead save.
6. Simulation is lazy, pure, deterministic: step N uses `hash(seed, N)`, never a running RNG; capped catch-up; backwards clock ignored.
7. Biomes, not the real world, set the mood: no real dates, seasons or weather. In-game time comes from the step.

## Decisions (settled)
- Town and crew names English; all other text Czech.
- Czech grammar with English names: names only nominative or in a fixed phrase; two people in one sentence use present tense; one person's gendered forms `{who|masc|fem}`. Counts via `plural()` (`main.js`).
- Local storage only (guarded); export/import; warn before destructive actions.
- No multiplayer.

## Code invariants
- Save changes: bump `SAVE_VERSION` (now 11), add a migration (`state.js`). The stored form is packed (`pack.js`): a new journal field goes into `EXTRA`, a new decision shape into the packers. Map changes: `WORLD_VERSION`. Editing the event deck must not strand saves.
- Player and crew decisions go to `decisions` and must replay exactly. Crew picks read traits and hash only, never `res`.
- For crew actions or costs use `active()`/`fit()` (`crew.js`), not `s.crew` (keeps departed members). Minimum crew 3, max 8.
- Append rumours at the end (picked by index).

## State
Phases 1-5 done except tasks 15, 26.

Open:
- [ ] 15. Pixel scenes and ambient animation: one orchestrated moment, not scattered effects. Art: originals in `assets/scene/source/`, rebuild with `tools/convert-scene-assets.py`, then sync `LOOK[..].ground` (`visit-data.js`). Done: haze ridge, ground depth, light by hour, foreground, ford river and bridge, entrance fade. Weak: marsh reeds like cacti, wagon detail small, no looping ambient animation.
- [ ] 26. Splash screen for loading and new journey.
- [ ] Native Czech proofread of all newer text. `proofread/texty-cs.md` lacks some; re-extract with `tools/proofread-cs.mjs` (`apply <file>` writes back; apply before editing sources, else re-extract).
- [ ] Balance rates, prices, effects, weather numbers, particle density. Journey spread is wide (daily player: median 80 days, 5-95 % about 53-176); check against real play (`node tools/tune-journey.mjs [seeds] [KEY=value]`).
- [ ] Test on a low-end phone and screen reader.

`CREW-BEHAVIOR.md` (Czech): ideas for deeper crew behaviour.

## Workflow
One chat per phase; read only files the task touches; test logic in Node, screenshot only for visual changes.
