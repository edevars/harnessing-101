import { mkdirSync, writeFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { bots as registry } from '../../bots';
import type { Bot, Replay } from '../contract';
import { DEFAULT_MAP, maps } from '../maps';
import { runMatch } from './runMatch';

/** Safety stop for headless runs. A match normally ends long before, when one tank is left. */
const DEFAULT_TICK_LIMIT = 5000;

function pickBots(names: string[]): Bot[] {
  return names.map((name) => {
    const bot = registry[name];
    if (!bot) throw new Error(`Unknown bot "${name}". Available: ${Object.keys(registry).join(', ')}`);
    return bot;
  });
}

function summarize(replay: Replay): string {
  const end = replay.events.find((event) => event.type === 'GameEnded');
  const turns = replay.events.filter((event) => event.type === 'TurnEnded').length;
  const winner = end?.type !== 'GameEnded' ? 'none (tick limit reached)' : (end.winnerId ?? 'draw');
  return `winner: ${winner}\nticks: ${turns}\nevents: ${replay.events.length}`;
}

function main(): void {
  const { values } = parseArgs({
    options: {
      seed: { type: 'string', default: '1' },
      bots: { type: 'string', default: 'hunter,hunter,hunter,hunter' },
      'tick-limit': { type: 'string', default: String(DEFAULT_TICK_LIMIT) },
      map: { type: 'string', default: DEFAULT_MAP },
      out: { type: 'string', default: 'replays' },
    },
  });

  const seed = Number(values.seed);
  const tickLimit = Number(values['tick-limit']);
  if (!Number.isInteger(seed)) throw new Error(`--seed must be an integer, got "${values.seed}"`);
  if (!Number.isInteger(tickLimit) || tickLimit < 1) throw new Error('--tick-limit must be a positive integer');

  const map = maps[values.map ?? DEFAULT_MAP];
  if (!map) throw new Error(`Unknown map "${values.map}". Available: ${Object.keys(maps).join(', ')}`);

  const replay = runMatch(pickBots((values.bots ?? '').split(',')), seed, tickLimit, map);

  mkdirSync(values.out ?? 'replays', { recursive: true });
  const file = `${values.out}/${seed}.json`;
  writeFileSync(file, JSON.stringify(replay));

  console.log(summarize(replay));
  console.log(`replay: ${file}`);
}

try {
  main();
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}
