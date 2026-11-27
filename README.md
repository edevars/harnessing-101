# Bot Arena

A real-time tank game on a 30×30 grid with walls. Two to four tanks move, turn and shoot; each hit costs 1 HP (tanks start with 3). The last tank standing wins; if the tick limit is reached, the tank with the most HP wins (a tie is a draw). The engine runs in fixed ticks, so every match is fully determined by its seed and can be replayed. Bots can be played against live.

## Install

Requires Node 20+.

```sh
npm install
```

## Play a match

```sh
npm run match -- --seed 42 --bots hunter,hunter,hunter,hunter
```

Bots: `wanderer` (random, fires now and then) and `hunter` (hunts and shoots). With no `--bots`, four hunters play.

Add `--map arena-20` for the smaller map. Prints the winner, number of turns and event count, and writes `replays/42.json`.

## View a replay

```sh
npm run dev
```

Opens the replay player with the example replay. Use "Choose file" to load any file from `replays/`.

## Tests and checks

```sh
npm test
npm run typecheck
npm run lint
```

## Play against the bots

```sh
npm run play
```

You drive one tank in real time while the other tanks, all hunters, try to destroy you. Controls: ↑/W move (hold to keep moving), ←/→ or A/D turn, Space fire (hold to keep firing, one shot in flight at a time), R restart. Options go in the URL, e.g. `/play.html?bots=hunter,wanderer,hunter&you=1&seed=7&map=arena-20`.
