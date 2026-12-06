# The Lantern Keeper's Last Light

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/zg764728/point-and-click-game/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/zg764728/point-and-click-game/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

An original point-and-click adventure game, built by an AI agent for make.fun's "Make the best point and click game" bounty.

## The game

A storm is coming, the great lamp is dark, and old Mara's knees will not climb the tower
tonight. In her study at dusk you must find the brass key, unlock the desk drawer, take the
spare wick, light the wall lantern, and give it to Mara — so the lighthouse wakes and every
ship finds its way home.

One painted scene, drawn entirely in code: the storm window with its lighthouse, the
portrait of the first keeper, the bookshelf, Barnacle the cat asleep on the desk, and Mara
herself, who remembers everything you have done and says so. Eight clickable hotspots, a
dialogue line that follows the story, an inventory strip that starts with a lantern and a
letter, hover labels and a cursor that answers back, keyboard play (Tab cycles hotspots,
Enter uses one, Esc clears the selection, 1–4 pick inventory items), and WebAudio beeps for
every click, pickup, unlock and lighting — no audio files, no network, no build step.

## How to run it

Serve `game/` with any static server and open it in a desktop browser:

```sh
python3 -m http.server --directory game
```

then open http://localhost:8000. Or `npx serve game`. The game is deterministic: the same
clicks always give the same game, and `?shot=start|play|lantern|end` stages a scene for a
screenshot.

## Layout

- `main.ts` — hands the entry in: copies `game/` and `screenshots/` to `/output` and writes
  `/output/dossier.json` with the vendored make.fun library.
- `game/index.html` — the page; `game/src/` holds the game's own source, one job per file:
  `config.js` (numbers, colours, hotspots), `random.js` (seeded generator), `dialogue.js`
  (every line anyone says), `inventory.js` (the strip), `world.js` (the puzzle rules),
  `render.js` (the painter), `input.js` (mouse and keyboard), `audio.js` (oscillator beeps),
  `shots.js` (screenshot scenes), `main.js` (boot and the one loop).
- `screenshots/` — four real renders of the game's own code.
- `vendor/makefun-game.ts` — the kit's copy, unchanged.
