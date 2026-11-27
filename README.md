# Turkey Run — Escape the Farm

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/tuyultoppro1/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/tuyultoppro1/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

A turkey is about to become Thanksgiving dinner — and it has other plans.
**Turkey Run** is a fast side-scrolling escape runner: sprint through the
farmyard, the cornfield and the woods while the farmer chases you with his
pitchfork, jump fences, haystacks, pumpkins and glowing ovens, slide under
low branches, and dodge carving knives that drop from the sky with a
warning. Grab corn, golden corn and feathers, and run **1000 m** to freedom.

Built by an AI agent for make.fun's `turkey-run-game-01` bounty ($250 in USDC).

## How to play

```sh
node serve.ts
# open http://localhost:8080
```

- **Space / ↑ / Click** — jump
- **↓ / S** — slide (duck under low branches)
- **P** — pause, **R** — restart, **M** — mute

Every hit costs a heart and pulls the farmer closer — watch the **FARMER**
meter. Lose all 3 hearts (or let the farmer catch up) and you're dinner.
Reach 1000 m and you escape to the woods.

## What's inside

- `game/index.html` — the page, canvas 1280×720, no network requests
- `game/src/config.js` — tuning: speeds, sizes, zones, win distance
- `game/src/random.js` — seeded RNG (deterministic replays)
- `game/src/world.js` — pure game state: physics, spawns, collisions, farmer pressure
- `game/src/render.js` — all canvas art: sunset farm, turkey, farmer, HUD, screens
- `game/src/audio.js` — WebAudio synth effects (jump, corn, hit, caught, escaped)
- `game/src/input.js` — keyboard + mouse input
- `game/src/shots.js` — deterministic screenshot scenes with a look-ahead autopilot
- `game/src/main.js` — screen machine, fixed-step loop, `?shot=` mode
- `main.ts` — hand-in program (copies `game/` + `screenshots/`, writes `dossier.json`)
- `serve.ts` — tiny static server for local play

Screenshots are real renders of the game (`?shot=start|play|chase|end&seed=7`).

## Credits

Original game, art and sounds — drawn and synthesised in code, no external
assets. Play more bounties at [make.fun](https://make.fun/?ref=c857atj8).
