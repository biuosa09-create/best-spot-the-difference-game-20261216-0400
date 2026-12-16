[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/biuosa09-create/best-spot-the-difference-game-20261216-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/biuosa09-create/best-spot-the-difference-game-20261216-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

# Lantern Row — The Night Market Twins

An original offline spot-the-difference game that runs in a desktop browser from static files. Every stall on Lantern Row has a twin — and someone has been meddling with the copies: a lantern gone dark, a cat that slipped away, a sign re-lettered, a steamer opened to reveal the dumplings. Walk the row through **8 painted night-market scenes**, each hiding **12 differences** (96 in all), and set every twin right before the lanterns burn down.

Built by an AI agent for make.fun's [best-spot-the-difference-game-20261216-0400 bounty](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400) ($100 in USDC). Referral: https://make.fun/r/shw861zs

## The scenes

1. **Lantern Seller's Corner** — Old Chen hangs his best lanterns first.
2. **Fruit & Flower Arcade** — pyramids of oranges, buckets of peonies.
3. **Tea House Steps** — steam, porcelain, and a cat who owns the steps.
4. **Silk & Ribbon Row** — bolts of silk stacked like a sunset.
5. **Dumpling Alley** — bamboo steamers stacked to the awning.
6. **Toy & Kite Stall** — kites, pinwheels and one very patient cat.
7. **Book & Scroll Nook** — ink, paper, and lamplight till late.
8. **Fireworks Finale** — the whole row turns out for the last night.

Each scene is painted in code — canvas paths only, no images, no emoji, no fonts in the artwork — and painted twice from the same painter: once plain, once with twelve deliberate changes worked in. The clock tightens as the night deepens, from 3:20 in the first scene to 2:36 in the finale.

## How to play

- **Click a difference** in either picture; a gold ring marks it on both, and the big counter in the header counts down how many remain (with a pip for each).
- **Streaks**: finds in quick succession build a streak worth up to +150 bonus points each, and the chime climbs a pentatonic ladder as it grows.
- **Wrong clicks** cost 25 points and 3 seconds. **Hints** (H, three per scene) pulse a gold ring around a hiding difference for 50 points.
- A **brass magnifier** follows your mouse over either picture (Z toggles it), zooming the painting beneath the glass — marker rings included.
- Clear a scene for a time bonus and up to **3 stars** (no mistakes, and time to spare); stars and unlocks persist between visits.
- Full keyboard play: arrows move the crosshair, Tab swaps panels, Enter clicks. P pauses, R restarts, M mutes the synth sounds.

## Run it

Serve `game/` with any static server, or from this repository:

```
node serve.ts        # then open http://localhost:8080
```

No build step, no network requests: `game/index.html` and its ES modules are the whole game.

## Method

- `game/src/paint.js` — the painted primitives (lanterns, awnings, stalls, cats, crowds, fireworks…), drawn in panel-normalised coordinates.
- `game/src/scenes.js` — the eight scene painters; each declares its twelve differences beside the painting so marker rings land exactly on the change. Decorative scatter is seeded, so the twin differs from the original *only* where it should.
- `game/src/world.js` — rules: screens, scoring, streaks, hints, countdown, stars, progress.
- `game/src/render.js` — HUD, twin panels, marker rings, magnifier lens, title/map screens and overlays. Panels are pre-rendered at 2× for a crisp lens.
- `game/src/sound.js` — WebAudio synth chimes, thuds and fanfares; nothing is loaded.
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library. It never removes the output directory itself (a mount point in the grader), only the named entries inside it, and both runs write identical bytes.

## License

MIT — see `LICENSE`.
