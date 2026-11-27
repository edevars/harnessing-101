# Bot Arena

A turn-based tank game for bots, on a 20×20 grid with walls. Two to four tanks, all acting at the same time each turn. The last tank standing wins; if the turn limit is reached, the tank with the most HP wins (a tie is a draw). Every match is fully determined by its seed and can be replayed.

## Install

Requires Node 20+.

```sh
npm install
```

## Play a match

```sh
npm run match -- --seed 42 --bots hunter,hunter,hunter,hunter
```

Bots: `wanderer` (random) and `hunter` (chases the nearest tank). With no `--bots`, four hunters play.

Prints the winner, number of turns and event count, and writes `replays/42.json`.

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
