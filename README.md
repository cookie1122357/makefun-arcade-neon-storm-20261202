# Neon Storm — a tiny arcade space shooter

[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/cookie1122357/makefun-arcade-neon-storm-20261202/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/cookie1122357/makefun-arcade-neon-storm-20261202/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

**Neon Storm** is a complete 2D arcade space shooter that runs offline in a desktop browser from static files. Steer the ship, blast the storm, survive the waves.

## The game

You are the last ship in a neon storm. Drones dive, rocks tumble, heavy rocks take three hits — and every 10 kills the next wave comes faster.

- **Score** — drones are worth 100, rocks 50, heavy rocks 200. Risk pays: the fast drones are worth the most.
- **Waves** — every 10 kills climbs a wave; spawns get faster and drones past wave 1 shoot back.
- **Lives** — three hearts, top right. A hit costs one and buys two seconds of flashing grace; the third hit ends the run with a final score.
- **Feel** — explosions burst into sparks, the screen shakes on a hit, and restarts are instant: press Space and you are flying again.
- **Original art and names** — everything is drawn in code on a canvas; no copied assets, no network requests.

## Controls

| Input | Action |
| --- | --- |
| ← → / A D | Steer the ship |
| Mouse move | Steer the ship |
| Space / click | Fire |
| Space | Start, and restart after game over |

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

## Layout

- `game/index.html` — the page; `game/src/` holds the game, one job per file: `config.js` (tuning), `input.js` (keyboard + mouse), `entities.js` (factories + seeded RNG), `world.js` (rules, waves, collisions, screenshot states), `render.js` (all drawing), `main.js` (loop + boot).
- `screenshots/` — four renders of the game's own code: start, mid-fight, danger, game over.
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`.
