# Architecture

`index.html` owns the canvas, hidden WebP atlas and script order. Classic deferred scripts share a global lexical scope. Function bodies may refer to later files, but top-level initializers must only use earlier definitions. Each script needs its own strict directive. `src/main.js` builds the first map, dispatches tests or starts the loop on load, and saves on page hide.

| Change | Start here |
|---|---|
| Keybindings, pause and transitions | `src/core/input.js` (`press`), `src/ui/actions.js` |
| Menu tutorials | `src/ui/tutorials.js` maps menu states to tips and stores browser preferences under `YourWorld.tutorials.v1` |
| Run state, movement, collisions, camera, Underworld | `src/core/state.js`, `src/world/stages.js` |
| Mech stats and abilities | `data/mechs.js`, `src/player/stats.js`, `data/balance.js` |
| Tick order, hits, projectiles and pickups | `src/combat/simulation.js` (`update`, `simulate`) |
| Boss patterns and telegraphs | `data/districts.js`, `src/enemies/bosses.js`, `src/rendering/enemies.js` |
| Art | `src/rendering/scene.js` composes terrain, machines, effects and HUD; `primitives.js` draws the mech atlas |
| Careers and hangar | `data/progression.js`, `src/progression/career.js`, `src/items/equipment.js`, `src/ui/hangar.js` |
| Persistence | `src/storage/saves.js`, `tests/career.js` |

Use the existing tag syntax for local resources. `python3 tools/build.py` replaces style, image and script references in place. Inline scripts run after the canvas and image elements; defer image-dependent work until load. Regenerate the ignored output after edits.

For a regression run, open `index.html#test` with a fresh Firefox profile. `tests/campaign.js` runs the guest campaign then calls `testCareer`. Expect green PASS. Repeat with `#balance` for the comparison table. Both fragments bypass stored bindings and use in-memory saves. Repeat on `dist/YourWorld.html` for a release.
