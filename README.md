[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/mutroll/makefun-turkey-run/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/mutroll/makefun-turkey-run/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

# Gobble Dash — The Great Turkey Escape

A complete, original turkey escape game for make.fun's `turkey-run-game-01` bounty.
Thanksgiving dinner is coming and the farmer is hungry: run the farmyard, the barn
and the kitchen, and reach the woods before you become dinner.

## How to play

Open `game/index.html` in a desktop browser — no build step, no network requests.

- **← → / A D** — run left and right
- **SPACE / ↑ / W** — jump the fences, crates and hay bales
- **↓ / S** — hide behind a hay bale (the farmer loses your trail)
- **P** — pause · **M** — mute · **R** — run again

The farmer chases you, searches where he last saw you, and corners you when you are
trapped. Dodge the glowing oven and the swinging / falling / thrown carving knives.
Grab corn for points, golden corn for a speed burst, hearts for an extra life.
Reach the forest gate at the end of the kitchen to **escape**; lose all 3 lives
and you are **caught**.

## What's inside

- `game/index.html` + `game/style.css` — page shell
- `game/src/main.js` — boot, game loop, state machine (title / playing / paused / caught / escaped)
- `game/src/turkey.js` — the player: run / jump / hide physics and turkey art
- `game/src/farmer.js` — the farmer AI: patrol / chase / search / corner + pitchfork
- `game/src/world.js` — stages (farmyard → barn → kitchen → woods), obstacles, hazards, pickups
- `game/src/render.js` — scenery, hazards, pickups and the HUD
- `game/src/screens.js` — title screen and end screens
- `game/src/input.js` — keyboard + mouse input
- `game/src/audio.js` — synthesised WebAudio sounds (gobbles, alarms, fanfares — no audio files)

All art is drawn in canvas code; all sound is synthesised. Nothing is loaded
from the network.

## Hand-in

`main.ts` (Node 22, stdlib only) copies `game/` and `screenshots/` to `/output`
and writes `/output/dossier.json` with the vendored `vendor/makefun-game.ts`.
Run it with `MAKEFUN_OUTPUT_DIR=out node main.ts`.
