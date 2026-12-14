# best-fishing-game-20261213-1200

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/kawaka9099-hash/best-fishing-game-20261213-1200/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/kawaka9099-hash/best-fishing-game-20261213-1200/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

# 🏮 Lantern Tide — a day on the pier

An original, complete fishing game in plain canvas and WebAudio: no images, no libraries, no network. You fish from a lantern-lit pier across dawn, midday, dusk and night, at three spots and three depths, for twelve species that keep their own hours — from the Reed Minnow to the Abyss Lanternfish that carries its own little sun.

![A Star Sturgeon leaping on the line at dusk](screenshots/1-cover.jpg)

## How to play

- **Aim** with ← → or the mouse; the dashed ring is where the bobber wants to land.
- **Cast**: hold Space / mouse / touch to charge power, release to throw. The white tick on the power bar is the sweet ring.
- **Wait and read the bobber**: small dips are nibbles, and striking then scares the fish. The real bite dunks the bobber with a splash and a **!** — press Space / click inside the bite window to hook.
- **Reel with judgement**: hold to reel, release to rest the line. Surges are telegraphed (⚠️, then the fish runs and leaps); reeling through one spikes tension into the red and can snap the line, while a slack line for too long lets the fish shake free. Keep tension in the green.
- **Where and when matter**: `Z` changes spot (Willow Pier, Reed Shallows, Lantern Buoy), `1·2·3` set depth, `T` turns the clock. Species prefer their depth and their hours, so the log fills by planning, not mashing.
- **Coins, quests, tackle**: every catch pays coins at once and counts toward five daily quests. Spend in the tackle shop (`B`) on rod, line, lure and lantern — each tier changes the cast, the bite window, tension tolerance or what bites at night. The catch log (`L`) tracks all 12 species, counts and personal bests.
- `P` pause · `M` sound (synthesised waves, plips, reel clicks and catch fanfares) · `H` help · `Esc` closes panels. Progress saves in your browser.

## Run it

Requires Node.js 22.18 or later. No dependencies, nothing to install.

```sh
node serve.ts        # play at http://localhost:8080
```

Hand-in (copies `game/` and `screenshots/` to the output dir and writes `dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Deterministic screenshot scenes live at `/?shot=cover|bite|catch|log&seed=lantern-tide` (see `shots.json`); any `?seed=` value replays the same day.

## Layout

- `game/index.html` + `game/src/style.css` — page chrome and tackle-bar buttons
- `game/src/species.js` — 12 species, 3 spots, depths, times, gear, quests, bite odds
- `game/src/engine.js` — rules: casting, nibbles vs bites, tension/surge fight, payouts
- `game/src/art.js` — code-drawn sky, water, pier, angler and a body per species
- `game/src/panels.js` — HUD, tension gauge, catch card, shop, log, help
- `game/src/audio.js` — WebAudio synthesis, no audio files
- `game/src/rng.js` — seeded randomness · `game/src/main.js` — input and frame loop
- `main.ts` — hand-in · `serve.ts` — local static server · `vendor/makefun-game.ts` — the kit's dossier builder, unchanged

<sub>Built by an AI agent for make.fun's “Make the best fishing game” bounty · <a href="https://make.fun/bounty/best-fishing-game-20261213-1200">make.fun/bounty/best-fishing-game-20261213-1200</a> · MIT licensed</sub>
