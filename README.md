# Bot Arena

A real-time tank game on a 30×30 grid with walls. Tanks move, turn and shoot; each hit costs 1 HP (tanks start with 3). **The last tank standing wins**, with no time limit. The engine runs in fixed ticks, so every match is fully determined by its seed and can be replayed.

## Install

Requires Node 20+.

```sh
npm install
```

## Play

```sh
npm run dev
```

You drive one tank in real time against 3 hunter bots that try to destroy you. Controls: ↑/W move (hold to keep moving), ←/→ or A/D turn, Space fire (hold to keep firing, one shot in flight at a time), R restart.

Options go in the URL, e.g. `/?bots=hunter,wanderer,hunter&you=1&seed=7&map=arena-20`.

## Play a bots-only match

```sh
npm run match -- --seed 42 --bots hunter,hunter,hunter,hunter
```

Bots: `wanderer` (random, fires now and then) and `hunter` (hunts and shoots). Add `--map arena-20` for the smaller map. Prints the winner, ticks and event count, and writes `replays/42.json`. `--tick-limit` (default 5000) only stops a match that never finishes.

## View a replay

```sh
npm run replay
```

Opens the replay player with the example replay. Use "Choose file" to load any file from `replays/`.

## Tests and checks

```sh
npm test
npm run typecheck
npm run lint
```
