# First Light Pier

[![make.fun bounty](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
![rank](https://make.fun/badge/best-fishing-game-20261213-1200/esanaufalalghifari-hue/first-light-pier/rank.svg)
![reward](https://make.fun/badge/best-fishing-game-20261213-1200/esanaufalalghifari-hue/first-light-pier/reward.svg)

A dawn-to-dusk fishing day on a wooden pier, entered in the
[make.fun "best fishing game" bounty](https://make.fun/bounty/best-fishing-game-20261213-1200).

## How to play

- **Walk** the pier with ←/→ or A/D — spots matter. **Aim** the cast ring with the mouse.
- **Hold SPACE / mouse** to charge the cast, release in the gold band. Where the bobber
  lands decides who can bite: piling shallows, reed edge, or the deep channel.
- **Read the bobber**: nibbles dip it, a real bite plunges it with a "!". Hook too early
  and you spook the fish; too late and it takes the bait.
- **Fight on tension**: hold to reel, release to ease, keep the gauge in the green.
  A thrash warning telegraphs a burst — ease off or the line snaps. Full slack lets
  the fish shake free.
- Ten species, each with its own hours: golden koi only at first light, moon eel only
  at dusk, catfish deep as the light dies.
- **B** opens the pier shop (sell the creel; rods change reach, bait bends the odds,
  line buys tension tolerance), **L** the logbook, **H** help, **P** pause, **M** mute.
- At dusk the day is summed up — what it was worth — and the next dawn begins.
  Coins and gear persist. `?seed=N` fixes a day for repeatable fishing.

## Run it

```sh
node serve.ts   # then open the printed local address
```

Static files under `game/`, no build step, no network requests, synthesized WebAudio.
`node main.ts` writes the entry dossier (set `MAKEFUN_OUTPUT_DIR` to choose where).

## Layout

- `game/src/world.js` — rules: cast, bite, tension fight, day clock, economy
- `game/src/render.js` — sky by the clock, layered water, pier, angler, line
- `game/src/fishart.js` — per-species silhouettes, fins and markings
- `game/src/panels.js` — HUD, gauges, catch card, logbook, shop, summary
- `game/src/species.js`, `config.js`, `random.js`, `input.js`, `sound.js`, `shots.js`

MIT licensed; see `LICENSE`.
