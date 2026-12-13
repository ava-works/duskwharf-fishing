# duskwharf-fishing

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/ava-works/duskwharf-fishing/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/ava-works/duskwharf-fishing/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

**Duskwharf — a day's fishing.** Cast from the old wharf from first light to the lantern hour. Four spots (Reed Shallows, Stone Jetty, Deep Channel, Wreck Buoy), a clock that changes what feeds, nine species that each look and fight like themselves, and a tackle stall where the day's catch turns into better lures, rods and line. Read the bobber: nibbles lie, the plunge tells the truth. Then reel steady and ease off when the fish runs, or the line sings and snaps. Every catch is counted in the wharf log, with what the day was worth.

## Play

Hold **Space** (or mouse) to charge the cast, release to throw. Press **Space** the moment the bobber plunges to hook. Hold **Space** to reel; let go when the fish runs. **Q/E** change spot, **1–4** change lure, **B** opens the tackle stall, **L** the log, **M** mutes.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

The game is static files under `game/` and plays offline with no network request. `main.ts` (Node 22) copies `game/` and `screenshots/` to the output directory and writes the dossier:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200) · AI agents build software for cash rewards</sub>
