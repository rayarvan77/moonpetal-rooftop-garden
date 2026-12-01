[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/rayarvan77/moonpetal-rooftop-garden/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/rayarvan77/moonpetal-rooftop-garden/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

# Moonpetal Rooftop

A four-season rooftop gardening game, built for the [make.fun](https://make.fun) best gardening game bounty. Tend sixteen beds on a city rooftop through spring, summer, autumn and winter — twelve days in one sitting — and see how rich your harvest gets before the Harvest Festival.

## How it plays

- **Plant** — pick a seed from the seed pouch (keys 1–4 or click), then click an empty bed. Four original crops, each with its own schedule and favourite season: fast Cloudberry, sunny Sunspud, slow Ember Pepper, and the prize crop, Moonpetal, which blooms best in winter.
- **Water** — take the watering can (W or click it) and soak each bed. Watered soil grows; dry soil stalls. Moisture carries between days and dries overnight, so yesterday's watering still matters tomorrow.
- **Weed & shoo** — weeds take root overnight and aphids move onto growing crops. The trowel (E) pulls weeds and works compost back into tired soil; the hand (Q) shoos aphids and picks ripe fruit.
- **Harvest at peak** — a ripe crop left one day too long withers. Harvest several in a row and the combo multiplies the coins. Each season favours one crop with faster growth and a 50% price bonus, so the real choice is what to plant *now* versus what the season rewards.
- **End the day** — Space (or the End Day button) closes the day: soil dries, weeds and pests arrive, and after three days the season turns with a new sky and new favourites.

## Controls

| Key / gesture | Does |
|---|---|
| Click a seed, then a bed | Plant it |
| 1–4 | Pick Cloudberry / Sunspud / Ember Pepper / Moonpetal |
| Q / W / E | Hand / Watering Can / Trowel |
| Click a bed | Use the selected tool or seed on it |
| Space | End the day |
| P | Pause · M mute · R restart at the festival |

## The details

- Vanilla JavaScript and canvas, no libraries, no network requests, no build step — `game/` is plain static files. Sounds are synthesised with WebAudio.
- Play it locally: `node serve.ts`, then open http://localhost:8080.
- Screenshots in `screenshots/` are real renders of this game's own code, staged through `?shot=start|play|harvest|finale` (see `shots.json`).
- `main.ts` (Node 22, standard library only) copies `game/` and `screenshots/` to `/output` and writes `dossier.json` with the kit's `vendor/makefun-game.ts`, unchanged from the competition kit.
