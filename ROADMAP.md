# Cestou Tam (The Way There): roadmap and handoff

A tiny, slow, web-based caravan game for 1-2 short visits a day, played mostly on phones. A caravan crosses a procedurally generated land over 60-90 real days. Time does the work while the player is away; each visit shows a surprise and asks for one small, permanent decision.

## Where things stand (Phase 1 is done: items 1-7)

- Live page (Claude artifact): https://claude.ai/artifact/L6rFVnR2MQjSwibVmtCrJY
- Artifact slug: `9aaeb469-e714-4a2a-87cb-7bb0c4dd1645`. Get the current version with `get_artifact` before publishing; republish with `publish_files` in `patch` mode.
- Files: `index.html`, `css/style.css`, `js/main.js`, `js/worldgen.js`, `js/mapimage.js`, `js/sprites.js`, `js/rng.js`, `js/state.js`, `js/roadgraph.js`, `js/sim.js`, `js/fog.js`, `js/crew.js`, `js/events.js`, `js/supplies.js`, `js/town.js`, `js/onboarding.js`, `js/data/town-data.js`, `js/data/onboarding-data.js`, `js/data/crew-data.js`, `js/data/events.js`, `js/data/supplies-data.js`, `test/supplies.test.mjs`, `test/sim.test.mjs`, `test/crew.test.mjs`, `test/events.test.mjs` (run with `npm test`, or `node --test test/*.test.mjs`; plain `node --test test/` fails on Node 22; needs `package.json` with `"type": "module"`). Read them from the artifact, not from memory.
- Stack: plain HTML, CSS and JS (ES modules), no framework, no backend.

### Added in step 2 (Phase 1, items 1-6)
- `state.js`: state shape, versioned save (`SAVE_VERSION`, `WORLD_VERSION`, `MIGRATIONS`), bad saves kept under a backup key. Key `dlouha-cesta.save`.
- `roadgraph.js`: nodes (towns = ids 0..51, then junction clusters), edges with tiles, length, biome mix, `distToDest`.
- `sim.js`: 10-minute steps, `hash(seed, step)`, `advanceTo`, `choose`, `tick(now)` with a 3-day cap and backwards-clock safety, `replay`, crew picks after 144 steps (`crewPick`, weights are a placeholder until traits exist). Speed is `TUNING.BASE_SPEED` times a biome factor; calibrated roughly, item 18 tunes it.
- `fog.js`: fog bitmap rebuilt from `state.trail`; radius 7 tiles.
- `main.js`: live caravan marker, camera follow (any drag turns follow off, the target button turns it on), status strip, crossroads panel (pick a road, then confirm; choice is permanent), fog overlay with a "Mlha" toggle, new world asks before deleting progress, dev time skip buttons in the "Svět" sheet (remove before release).
- Not done yet: crew traits (item 8), event text (item 9), visit summary and arrival scene (items 14, 19), save export/import (item 22).

### Added in step 3 (Phase 2, items 8-9)
- `crew.js`, `data/crew-data.js`: crew generation and traits (item 8). `pickSpeaker` picks who speaks up for any crew decision.
- `events.js`: the engine. Conditions (`biome`, `progress`, `res`, `weather`, `trait`, `skill`, `pair`), weights, `once`, `cooldown`, bindings `{who}`/`{who2}`, effects (`res`, `crew` morale, `rel`), crew pick by traits only, `renderText`, `validateDeck`. The field reference is the header of the file. `data/events.js` is the deck (ES module, not JSON: no fetch in the sandbox); it holds 12 starter events, item 13 writes the rest.
- Sim: every `TUNING.EVENT_EVERY` steps (offset `EVENT_OFFSET`, chance `EVENT_CHANCE`) a road leg may draw an event, never at a fork. No choices: applied at once. With choices: `state.event` halts the caravan until `chooseEvent` or the crew picks after `CREW_DELAY_STEPS`. Journal records `ev` (appeared) and `evr` (resolved). Decisions carry `{ s, ev, i, by }`; `replay` handles them. `g.deck` overrides the deck (tests).
- Save v3 (`event`, `evs`), migration 2 to 3. A pending event whose id left the deck is dropped, so editing the deck never strands a save.
- UI: an event panel (pick, then confirm) next to the crossroads panel; one-line notices for events that happened while away. The journal screen is item 14.
- Weather hook: `maybeEvent` passes the current weather id in the context (supplied by item 10), so `when.weather` matches.
- Not tuned: event pacing (item 18); cart and food only drop or rise through events until item 11 adds upkeep and repair.

### Added in step 4 (Phase 2, item 10)
- `weather.js` and `data/weather-data.js`: 11 weather kinds (clear, cloud, rain, storm, fog, wind, heat, sandstorm, snow, blizzard, frost) and a weighted table per biome. Weather is stateless and not saved: `weatherId(seedInt, step, biome)` rolls `hash2(floor(step / WEATHER_BLOCK), WEATHER_SALT, seedInt)` against the table of the biome under the caravan, so it holds for 18 steps (3 h) and no save migration was needed. `weatherNow(g, s)` in `sim.js` is the one call for the UI.
- Effects (in `stepOnce`): speed is `BASE_SPEED * BIOME_SPEED * cart * weather.speed`; each travelling step moves `res.morale` by `weather.mood / 144` (clamped 0-100; `TUNING.MOOD_PER_DAY_SCALE` scales or switches it off). Events: `maybeEvent` now passes the real weather id, so `when.weather` matches. No event in the deck uses it yet (item 13).
- UI: a weather badge (icon, name, one-line note) in the top-left corner of the map and a light colour wash over the map (`.wx-tint`); the notice line moved below the badge. Weather glyphs are in `icons.js`.
- Tests: `test/weather.test.mjs`. Two older tests were brittle against any change in pace (a crew-pick test that relied on one hash roll, a fog test that assumed an unrelated journey shared a trail prefix); both were made independent of that.
- Weather animation: `weatherfx.js` draws particles (rain, storm with lightning flashes, snow, blizzard, fog, wind, sand, heat and frost glints) on a low-resolution canvas (`#wx-fx`, 3 screen px per pixel) over the map. Config is `FX` in `data/weather-data.js`; it cross-fades when the weather changes, pauses when there is no particle weather, draws nothing under `prefers-reduced-motion`, and runs at 30 fps. Tests use a fake canvas and clock (`test/weatherfx.test.mjs`).
- Not tuned: weather speed and morale numbers, particle density (item 18), no weather text in the journal (item 14), the rest of the ambient animation (item 15).

### Added in step 5 (Phase 2, item 11)
- `supplies.js` and `data/supplies-data.js`: upkeep, called once per travelling step from `stepOnce` (`supplyStep`). Rates are per day in the data file (144 steps). Food: crew eats `FOOD_PER_HEAD` each (best cook saves 5% per point), forages by biome (best nav scales it). Water: drunk per head (desert x1.8, heat x1.4, sandstorm x1.3), found by biome (ford 30, marsh 12, plains 3, desert 0) plus rain, storm and snow. Cart: worn by biome and weather (mountain 2.6, marsh 1.8, plains 0.5 per day), mended by `REPAIR_BASE + REPAIR_PER_FIX * best fix`, so wear only shows on rough roads. Morale: hardship below `LOW` (25) drains it (thirst worst; best heal eases it), a well-supplied caravan recovers up to 75 (weather drift from item 10 still applies on top). Coin is untouched: only events move it until towns (item 12).
- No game over: `pace(res)` multiplies the step's speed (food 0 = x0.7, water 0 = x0.6, morale 0 = x0.8, product never under `SPEED_FLOOR` 0.3), so an empty caravan crawls but never stops and nobody is lost. Upkeep runs on travelling steps only (waiting at a fork or an event costs nothing).
- Journal: `{ t: 'low' | 'out', n: 'food' | 'water' | 'cart' | 'morale' }` when a store falls below `LOW` or runs out. Czech lines are in `SUPPLY_NOTE`. No save migration: `res` already existed in the save; values are now fractional (the UI rounds).
- UI: a supplies row under the status strip (Jídlo, Voda, Nálada, Vůz, Mince; orange when low, red when empty) and a notice line for a store that ran low while the game caught up.
- Replays stay exact: crew picks still read only traits and `hash(seed, step)`, never `res`.
- Not tuned: all rates (item 18). Rough check over 90 days on four seeds: food falls toward low around day 60-90, water drains only on dry routes (one seed reaches 0), cart wears only on rough ground. Nothing refills food or coin except foraging and events until towns (item 12: market, rest).

### Added in step 6 (Phase 2, item 12)
- Stop: every town except the start and the destination holds the caravan (`s.town = { node, since, back, done, rum }`, set in `enterNode`, left through `departNode`). Nothing is simulated while it stands (no upkeep, no events). The player picks what to do, then taps "Vyrazit dál" (`townLeave`). If nobody comes, after `TUNING.TOWN_DELAY_STEPS` (= `TOWN.DELAY_STEPS`, 72 steps, 12 h) the crew does its errands (`crewPlan`: a speaker by voice, a shopping list from traits only, affordable parts done) and moves on. Journal: `tact` (action, by), `tgo` (left, by); decisions `{ s, tw: node, a, i?, by }`, crew ones `a: 'crew'`. `replay` handles them.
- `town.js`, `data/town-data.js`: `townInfo` (size village/town/city by hash, prices by size, biome and the best trade skill), `canTown` / `applyTown`. Actions: buy food, water, cart (bundles of 20), sell food, water (half price), trade goods from the cart (coin, once per visit), camp (free) or inn (coin), once per visit for the rest; recruit (one candidate per town via `generateRecruit`, crew max 8, once per town); rumour (once per visit): a neighbouring town (lifts the fog around it through `s.heard`), the direction and distance to the destination, or a tale. Names appear only in the nominative.
- Save v4 (`town`, `towns`, `heard`), migration 3 to 4. `crew.js`: `generateCrew` output is unchanged, member building was split into `makeMember` and `pairRel`.
- UI: a town panel (menu, market, rest, recruit card) next to the crossroads and event panels; `fog.js` `revealHeard`.
- Tests: `test/town.test.mjs`. The old tests needed no change.
- Not tuned: all prices, the 12 h town wait (with about 15 towns on a route it can add days for an absent player), rumour text (item 13 can add more), no town art yet (item 15).

### Added in step 7 (Phase 2, item 13, part 1: the first 100 events and 100 rumours)
- Deck: `js/data/events.js` now builds `EVENTS = [...STARTER, ...EVENTS_WORLD, ...EVENTS_CREW]` (112 events). `data/events-world.js`: 54 events by biome (ford, beach, plains, forest, desert, hills, marsh, mountain, snow) and by weather (every weather id has at least one). `data/events-crew.js`: 46 events by trait (20), skill (8), two people (6, `pair`), resources (6) and journey milestones or rare once-per-run finds (6).
- Style rules that held: names only in the nominative; two people in one sentence use the present tense (no gendered past form); `{who|a|b}` for one person; outcome texts may name `{who}` too. No event uses the real calendar.
- Rumours (`RUMOURS` in `data/town-data.js`): +12 town lines, +8 destination lines, +80 tales (30 more default, the rest by biome 2-9; biomes 8 and 9 had none). Tales are picked by index, so appending is safe, but a rumour that was pending in a save may read differently after this change.
- Tests: `events.test.mjs` (every text renders with no leftover braces, every biome and weather has events, every event can fire for some crew), `town.test.mjs` (rumour counts, placeholders, no duplicates). `weatherfx.test.mjs` (corner coverage) is flaky because particles use `Math.random`; it failed once in about five runs.
- Not done: the remaining ~200 events (target 300), Czech proofreading by a native eye, balance of effects (item 18). Effects are small on purpose (mostly 2-10 points, coin 4-25).

### Added in step 7b (Phase 2, item 13, part 2: 200 more events, deck = 312)
- Four new files, 50 events each, ids prefixed so they never collide: `data/events-land2.js` (`l2-`, biomes), `data/events-sky2.js` (`s2-`, weather, resources, journey progress), `data/events-crew2.js` (`c2-`, traits and skills), `data/events-folk2.js` (`f2-`, pairs and people met on the road). `data/events.js` concatenates all of them.
- Same style rules as part 1 (nominative names only, full `{who|masc|fem}` forms, present tense for two people). The deck check and a render test cover all 312.
- Journey length is untuned and now varies a lot with the deck (one seed took about 230 days with 112 events, 500 with 312, other seeds the reverse), because more choice events halt the caravan and shift every later hash. The town test that walks a whole journey now allows 1500 days instead of 400. Item 18 must tune `EVENT_CHANCE`, `EVENT_EVERY` and `CREW_DELAY_STEPS`.
- Still to do for item 13: a native Czech proofread of all 312 events and the rumours.

### Added in step 8 (Phase 3, item 14: the visit screen)
- Save v5: `seen` (the step at which the player last closed the visit screen), migration 4 to 5 (old saves count everything so far as seen). `blankState` starts at 0.
- `visit.js` (pure): `hourAt`/`phaseAt` (time of day from the step, 6 steps = 1 in-game hour, journey starts at `VISIT.START_HOUR` 7, never the device clock), `shouldOpen`, `sceneSpec`, `sceneCaption`/`sceneLabel`, `journalLines` (journal records plus the crew's road choices from `decisions`, newest first; a still pending event or fork is left to the decision card), `digest` (the day's surprise = highest `KIND` rank, latest among equals, plus the rest), `byDay`.
- `scene.js`: draws the scene one `fillRect` at a time on a canvas at 3 screen px per scene pixel (`sizeScene`): sky bands by phase, sun or moon on an arc, stars, clouds for cloudy weather, a far row and ground per biome (`LOOK`), road (a river with the road over it at fords), props, town houses (3, 5 or 8 by size) with the wagon parked left, a signpost at forks, a flag at the end, lantern glow at night. Everything random is `hash2(.., seed)`. Static: the weather particles come from a second `createFx` on `#scene-fx`; ambient animation is item 15.
- `data/visit-data.js`: `VISIT` (AWAY_STEPS 36 = 6 h, DIGEST_MAX 4), `PHASES`, `LOOK`, Czech texts, `TACT_TEXT` (town actions, player and crew forms), `KIND` ranks and colours.
- UI: `#visit` replaces the map area (header, status and supplies stay). Scene with weather badge and caption, a digest card ("Od poslední návštěvy", or "Z cesty" before the first close), the fork, event and town panels moved into `#visit-decision` while it is open (same logic, `.visit .fork` styles), a calm card when nothing waits. Bottom bar: "Návštěva" on the map, "Na mapu" in the visit. Opens by itself at start, and on return to the page, after 6 h away or when a decision turned up while away (`tickAndVisit`). With a decision waiting the digest shows 2 lines. The Deník sheet is filled: lines grouped under "Den N", newest first.
- Weather is still not logged in the journal (it is stateless). "Progress gained since the last visit" was dropped from the calm card (no cheap way to get progress at an old step).
- Tests: `test/visit.test.mjs` (time of day, data, migration, `shouldOpen`, scene spec, journal lines, digest, `byDay`, painting every biome/phase/weather/mode with a fake canvas). Checked in headless Chrome at 390 px: auto-open, choosing a road inside the visit, back to the map, reopen, journal sheet, town panel.
- Painted scene art (after item 14): `assets/scene/source/` holds the AI-generated originals (sky.png, biomes.png, wagon.png); `tools/convert-scene-assets.py` (Pillow + numpy) turns them into `assets/scene/sky.png` (128 x 31 x 6 phases), `biomes.png` (128 x 22 x 9 biomes, bottom-aligned on the horizon, road band cut off) and `wagon.png` (2 x 48 px frames, lantern off and lit): box-averaged to the game pixel grid, one shared palette per sheet, binary alpha. `scene.js` draws them (`loadSceneAssets`, `setSceneAssets` for tests): centred when the canvas is narrower than 128, mirrored copies when wider; the sky strip's bottom row sits on the horizon. The code-drawn art stays as the fallback while the images load or if they fail. Sun, moon, stars, weather clouds, ground, road, town houses (now 2x: 2, 3 or 4 by size), signpost, flag and the night glow are still code. Ground and road colours were sampled from the art. When the art is regenerated, rerun the script; strip order is in `ART` (`visit-data.js`).
- Town picture: `source/town.png` becomes `assets/scene/town.png` (64 px wide, ground strip cut, gate opening transparent). One picture for villages, towns and cities; `townDraw` in `scene.js` puts it right-aligned with its feet 9 rows below the horizon, the wagon parked on the left. The code-drawn houses remain as the fallback.
- Vibrance: the converter boosts saturation, brightness and contrast per sheet (`LOOK` in `tools/convert-scene-assets.py`: sky 1.45, biomes 1.6, wagon 1.4 saturation) before reducing the palette; 1.0 gives the original muted look. After changing it, run the script (it prints the bottom-row colours of each biome strip) and update `LOOK[..].ground` in `visit-data.js`.
- Known soft spots in the art: the ford strip is a lake and the marsh reeds look like cacti; wagon detail is small at 48 px. The `fx: slanted weather` test is randomly flaky (not related).
- Not tuned: scene height (26 vh, 110-200 px), the 6 h threshold, scene palettes.

### Added in step 9 (Phase 3, item 16: onboarding)
- `onboarding.js`, `data/onboarding-data.js`: three cards on the visit screen (welcome, supplies, crew), at most one per visit, so one visit a day sees all of them; plus one hint line inside the fork, event and town panels until the player's first such decision. Nothing shows after day 3 (`ONBOARDING.DAYS`) or after arrival.
- A card is done when dismissed ("Rozumím") or when the visit is closed. A brand new journey opens in the visit screen.
- Save v6: `tips` (ids already done), migration 5 to 6. A new world carries the list over, so nothing is taught twice.
- Tests: `test/onboarding.test.mjs`. Checked in headless Chrome at 390 px with the dev time skip.
- The destination town is never fogged (`revealDest`), and the crew screen says where the journey goes from and to.
- Not done: the live artifact has not been republished with this step (it needs the two new files).

### Added in step 10 (Phase 4, item 18: journey tuning)
- `tools/tune-journey.mjs` plays many seeds to arrival and prints days and per-day pacing for three players: never decides, visits once a day, visits twice a day. `node tools/tune-journey.mjs [seeds] [KEY=value ...]` overrides any `TUNING` key.
- Changed in `sim.js`: `BASE_SPEED` 0.075 -> 0.11; new `CHOICE_WEIGHT` 0.3 (events with choices are drawn less often than those without, because they halt the caravan); new `CREW_SENSE` 10 (was a fixed 3 in `crew.js`: the crew wanders less). `EVENT_EVERY`, `EVENT_CHANCE`, `CREW_DELAY_STEPS` and the map size are unchanged, so no `WORLD_VERSION` or save bump. Running journeys continue at the new pace.
- Result on 200 seeds (median days, share within 60-120): never decides 114 (55 %), once a day 89 (81 %), twice a day 69 (59 %). Before (60 seeds): 410 (0 %), 174 (3 %), 121 (50 %). About 1.6 events and 0.5 event choices a day for a daily player.
- Still open: the spread is wide (once a day: 5th to 95th percentile 64-161 days), mostly from detours and waiting. The simulated player is a guess (shortest road 70 % of the time, else random), so check against real play.

### Added in step 11 (Phase 4, item 18.b: long-term outcomes)
- Nobody dies. Someone who cannot go on stays in `s.crew` with `gone: step`, so old journal lines still name them. Use `active(crew)` (travelling) or `fit(crew)` (travelling and not injured) from `crew.js`, never `s.crew` directly, for anything a person does or costs. The caravan never drops below `MIN_CREW` (3); town recruiting can replace people.
- Injuries: `m.hurt` = step when it is over. The person's skills do not count and they are skipped by skill events. It ends by itself, at an inn, or through an event.
- Events gained effects `item`, `drop`, `flag`, `hurt`, `heal`, `leave` and conditions `has`, `lacks`, `flag`, `unflag`, `after`, `same`, `hurt` (header of `events.js`). Items are in `data/items-data.js`, 26 new events in `data/events-fate.js`.
- Save v7 (`items`, `flags`). Crew screen: departed members last and dimmed, injuries marked, found items listed. Journal lines for leaving, injury and recovery.
- Measured with `tools/tune-journey.mjs` (100 seeds): about half of journeys lose someone (0.55-0.6 on average), about 1.7 injuries each; pacing unchanged.
- Still to do: native Czech proofread of the new events. Item 19 (endings) can read `gone`, `items` and `flags`.

### Added in step 12 (Phase 4, item 20: the land is felt, milestones)
- `land.js`, `data/land-data.js`: `roadHint` adds one line to a fork option about the hardest or most generous land within the fog radius (ford, forest, desert, hills, marsh, mountain, snow). `landStep` runs on every travelling step.
- Milestones, once per journey: first time in desert, hills, marsh, mountain, snow; a long stretch of each behind you; quarter, half and three quarters of the way (only when passed). Some lift morale. Journal `{ t: 'mark', n: id }`; in the visit digest a milestone outranks an ordinary event.
- Save v8 (`ground`: travelling steps per biome, `marks`: milestone step by id), migration 7 to 8. Item 19 can read both.
- Events tied to a biome are drawn 3x as often (`TUNING.LOCAL_WEIGHT`): their share rose from about 25 % to 47 % of events. That slowed journeys, so `BASE_SPEED` went 0.11 -> 0.12. On 100 seeds (median days, share within 60-120): never decides 116 (56 %), once a day 85 (81 %), twice a day 66 (49 %). Before: 112 (58 %), 89 (77 %), 68 (58 %).
- Not done: the new Czech texts are not proofread and not yet in `proofread/texty-cs.md`.
- The live artifact has not been republished with this step.

### Added in step 13 (Phase 4, item 19: endings)
- `ending.js`, `data/ending-data.js`: `endingOf` (title by who is missing and the mood; who made it, who did not, keepsakes, days, milestones) and `heirOptions` (one person who arrived, one keepsake, or a purse of half the coin, 20-60).
- `legacy.js`: the trophy shelf under its own key `dlouha-cesta.legacy` (30 newest), so a new world never erases it. Shown in the "Svět" sheet. A journey is recorded when its ending is first shown.
- Inheritance: `newGame(g, now, heir)` and `replay(..., heir)`; save v9 stores `heir`, migration 8 to 9. A veteran takes the namesake's place in the new crew, else the last (`addVeteran` in `crew.js`), and is marked on the crew screen.
- UI: an ending card on the visit screen (pick, then confirm); the confirm starts a random new seed. The arrival scene shows the people who made it, their keepsakes, and bunting if nobody is missing. Arriving with the page open opens the visit.
- Not done: the new Czech texts are not proofread; the live artifact has not been republished.

### Added in step 14 (Phase 5, items 22-23)
- `backup.js`: backup code (`CT1:` gzip, `CT0:` plain with checksum) holding the save and the trophy shelf; export and import in the "Svět" sheet; a reminder card on the visit screen after a quarter, half, three quarters and arrival.
- `state.js`: the last save that loaded fine is kept under `dlouha-cesta.save.prev` and used when the main save is corrupt or missing.
- Performance: the map is drawn only when something changed, device pixel ratio capped at 2, the painted map is reused for the same seed, hidden weather layers are not painted.
- Accessibility: sheets make the background inert, notices are announced, no momentum scrolling under reduced motion. Landscape phones: visit screen in two columns.
- Checked in headless Chrome at 390x780 and 740x360. Not tested on a real low-end phone or with a screen reader. New Czech texts are not proofread; the live artifact has not been republished (it needs `js/backup.js`).

### Czech proofreading
- `proofread/texty-cs.md` lists every Czech text with a number; `node tools/proofread-cs.mjs apply <file>` writes corrected lines back (`map.json` holds the positions). Apply edits before changing the sources, or run `extract` again and renumber.

### What exists
- Seeded world generation (`worldgen.js`): 192x192 tiles, biomes from rank-normalised noise, towns by best-candidate sampling (52), road maze via minimum spanning tree plus loop edges, A* routing with a road-sharing discount, junction detection, farthest-pair sample route. Verified: every seed tried gives a connected network in under 250 ms.
- Pixel renderer (`mapimage.js`): whole map painted once into an RGBA buffer, 6 px per tile, sprites from text rows (`sprites.js`).
- Mobile UI (`main.js`, CSS): pan with momentum, pinch zoom snapping to crisp levels, tap a town for its roads, layer toggles, "Svět" sheet with seed (world stats and the map legend were removed later).
- Determinism tools (`rng.js`): `hashString`, `mulberry32`, stateless `hash2(x, y, seed)`, `fbm`.

## Decisions (all settled)

**Language**
- Town names and crew (character) names: English. Town names come from the existing generator (Hawkwood, Wynford). A Czech name generator was tried and dropped on purpose.
- Everything else is Czech: UI, events, journal, dialogue, item and place descriptions, tutorial, errors.
- Czech grammar with English names: English names do not decline. Write event templates so a name only appears in the nominative or inside a fixed phrase ("Cook Bram říká: ...", "Bram se zeptal ..."), never in a form that needs a case ending. Use `plural(n, one, few, many)` (already in `main.js`) for counts.

**Storage**
- Everything is stored locally on the device. No cloud saves, no accounts, no backend.
- Because browsers can clear local storage, the game must offer save export and import (a copyable text code) and warn gently before anything destructive.

**Multiplayer**
- None. No other players' caravans, no asynchronous encounters, no shared world.

**Weather, seasons and time**
- The game never reacts to the real calendar or real weather. No real dates, holidays, seasons or forecasts.
- Biomes are the main driver of atmosphere: each biome has its own weather table, light, sounds, hazards and event pool. Weather on a given step comes from `hash(seed, stepIndex)` weighted by the current biome.
- Real elapsed time is still what moves the caravan (that is the whole "time does the work" idea), but nothing is keyed to what the date is. Any in-game "season" or time of day is derived from journey progress or in-game step count, not from the device clock's date.
- If the device clock jumps backwards, ignore negative elapsed time instead of breaking the save.

**Look and tech**
- Font: Jersey 10 (one weight only, never request bold; sizes run large).
- Default seed `long-road`. Seed is remembered in `localStorage` (guarded with try/catch).
- Artifact sandbox limits: no service workers, no downloads, no push, no outside fetch. Anything needing those needs separate hosting, which is optional (see Phase 3).

## Design rules to keep
1. Time does the work. Missing a day is never a failure.
2. Every visit has a surprise, even a 60-second one.
3. One meaningful, permanent choice per visit.
4. If the player is away, the crew decides by its traits after about a day.
5. Soft failure only: hard stretches, never a dead save.
6. The simulation is lazy and deterministic: the event at step N comes from `hash(seed, N)`, never from a running random generator. Catch up from the last visit to now, capped at a few days.
7. Biomes, not the real world, set the mood.

## Task list

### Phase 1: Caravan core
- [x] 1. Game state and local save: seed, start timestamp, caravan position, crew, resources, journal, decisions. Versioned `localStorage` save with migration hooks.
- [x] 2. Road graph for gameplay: turn the tile road mask into nodes (towns plus junctions) and edges with length and terrain mix.
- [x] 3. Lazy deterministic simulation: fixed time step (for example 10 game minutes), `hash(seed, stepIndex)`, catch-up on open with a cap, pure functions only, safe against a backwards device clock.
- [x] 4. Caravan movement along the road graph, speed by biome, in-game weather and cart condition; live marker on the map; camera follows.
- [x] 5. Crossroads decisions: the caravan waits at forks; the player picks a road; after about 24 h the crew picks by traits.
- [x] 6. Fog of war: reveal along the path, persistent, drawn as an overlay.
- [x] 7. Node tests for the simulation (same seed and choices give the same journey however often or whenever it is opened).

### Phase 2: Crew and events
- [x] 8. Crew generation: English name list, about 30 traits, skills, relationships, morale.
- [x] 9. Event engine: JSON deck with conditions (biome, in-game weather, journey progress, traits, resources), weights, text placeholders, choices with effects, rare once-per-run events, cooldowns.
- [x] 10. Biome weather system: a weather table per biome (for example sandstorm in desert, fog in marsh, snow in mountains), chosen by hash, affecting speed, morale and events.
- [x] 11. Resources: food, water, morale, cart condition, coin. Trade-offs, no game over.
- [x] 12. Towns as places: market, rest, recruit, rumours, a short visit screen.
- [x] 13. Write content in Czech: about 100 events for v1 (done: 312 events in the deck, 100 new rumours; only the Czech proofread remains), with templates that avoid declining English names. Keep all strings in data files.

### Phase 3: The daily visit
- [x] 14. Visit screen: small illustrated scene (biome, in-game weather, in-game time of day), journal of what happened, one decision, a calm "come back later" state.
- [ ] 15. Pixel scenes and ambient animation, one orchestrated moment rather than scattered effects.
- [x] 16. Onboarding: the first three days teach the loop without a wall of text.
- [x] 17. Icons for different types of events (crew, biome, town, crossroads) next to journal. (20 px sprites from `icons/ui`, `LINE_ICONS` in `visit-data.js`; also supplies and arrival.)

### Phase 4: Long-term arc
- [x] 18. Journey tuning: map length, tiles per day and event pacing so a crossing takes 60-120 days. Simulate many seeds in Node.
- [x] 18.b Meaningful long-term outcomes from events (crew leaving after fights, injuries, food shortage, special events only if certain choices were made or items were collected,...)
- [x] 19. Endings: an arrival scene shaped by who made it and what they carried; trophy shelf; inheritance into the next run on a new land.
- [x] 20. Biome-driven variety across the journey (route through desert versus mountains feels different), plus a few special in-game milestones.

### Phase 5: Polish and safety
- [x] 22. Save safety: export and import code (save and load icon on world screen), a gentle reminder to back up after big milestones, handling of corrupt or missing saves.
- [x] 23. Accessibility, low-end phone performance (cache the map image, limit redraws), landscape check.
- [ ] 24. Graphical trophies (generated from seed) with popup stats from the ending
- [ ] 25. Randomly generated story for world beginnings.
- [ ] 26. Splash screen for loading the game and for starting a new journey.

## How to work on this cheaply (token-saving workflow)
- Start a new chat per phase. Paste the kickoff message below instead of re-explaining.
- Ask Claude to read only the files a task touches (`read_artifact` with `offset` and `limit`), not the whole project.
- Batch related requests into one message; ask for edits, not full rewrites.
- Test logic in Node first (the generator and, later, the simulation are pure JS); look at an image only when visuals changed.
- Say "no recap" when you want the shortest answer.
