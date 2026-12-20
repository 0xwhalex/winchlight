# WINCHLIGHT — hold the hover, lift the climber

[![make.fun](https://make.fun/badge/best-flight-game-20261220-1200.svg)](https://make.fun/bounty/best-flight-game-20261220-1200)
[![rank](https://make.fun/badge/best-flight-game-20261220-1200/0xwhalex/winchlight/rank.svg)](https://make.fun/bounty/best-flight-game-20261220-1200)
[![reward](https://make.fun/badge/best-flight-game-20261220-1200/0xwhalex/winchlight/reward.svg)](https://make.fun/bounty/best-flight-game-20261220-1200)

**14 rescues · 28 peaks · 24 refits · 30 feats · 4 helicopters · 3 storms**

A night rescue flight game in the Vesper Range. You do not land on the
mountain. You hold a hover over a snow knife-ridge while the winch cable
swings below you, your searchlight pinning a climber and an orange tent
inside a glowing target ring. Lower the rescuer, mind the cable pendulum,
the gust fronts and the rotor icing, then carry them home to the
St. Anselm hospital pad before dawn.

## The counted world

- **14 named rescues** — Mara Venn's broken ankle, the Kovač twins with one
  headtorch, Sister Agnes at the summit shrine, the last hut party at
  Dawn Bastion — each a person, a peak, a storm and a load on the cable.
- **28 named peaks** of the Vesper Range, west to east, on a painted chart
  with dashed routes home.
- **24 refits** bought with rescue scrip (heated blades, cable damper,
  hover-hold computer…), **30 feats**, **4 helicopters** with distinct
  handling (Moth, Lantern, Anvil, Agnes), **3 storms**: First Snow,
  Whiteout, Dawn Break.

## Systems (all real, all tested)

Collective/cyclic/yaw hover flight model · cable pendulum swing physics
driven by your own accelerations · travelling gust fronts · rotor icing
that builds in storm air and sheds low · fuel burn vs altitude and load ·
per-system damage (rotor / engine / hoist / tail rotor) with cockpit
warning lamps · graded hoist — FEATHER / CLEAN / FIRM / ROUGH / ABORT —
judged on cable swing, hover drift and sink · target ring and hospital
pad ring · career save in localStorage · WebAudio-synthesized rotor,
wind, winch and radio (no audio files). The hover-hold autopilot (hold
`H`) flies the same inputs you do; the test suite uses it to prove all
14 rescues completable.

## Play

Static files, no build step, no network:

```sh
node serve.ts        # then open http://localhost:8080
```

`W`/`S` collective · `A`/`D` cyclic · `Q`/`E` yaw · `F` pay out cable ·
`R` reel in · `H` hover-hold assist · `C` cockpit · `M` chart ·
`Enter` launch · `Tab` change helicopter.

## Verify

```sh
node test/logic.test.mjs                    # 105 checks
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Source split by job: `game/src/data.js` counted world, `engine.js` pure
hover/hoist rules, `art.js` painted storm ridges and searchlight,
`heli.js` the rescue helicopter and dangling rescuer, `render.js`
chase/cockpit/pad scenes and HUD, `chart.js` the range chart,
`audio.js` synthesized sound, `main.js` modes and input.

MIT licensed. Original art, names and sound; no external assets.
