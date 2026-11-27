import type { Bot } from '../src/contract';

/** Example bot: mostly walks forward, sometimes turns, waits or fires. Uses only the rng it is given. */
export const wanderer: Bot = {
  name: 'wanderer',
  act(_view, rng) {
    const roll = rng.next();
    if (roll < 0.55) return { type: 'move' };
    if (roll < 0.7) return { type: 'turn', dir: 'left' };
    if (roll < 0.85) return { type: 'turn', dir: 'right' };
    if (roll < 0.95) return { type: 'fire' };
    return { type: 'wait' };
  },
};
