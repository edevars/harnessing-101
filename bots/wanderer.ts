import type { Bot } from '../src/contract';

/** Example bot: mostly walks forward, sometimes turns or waits. Uses only the rng it is given. */
export const wanderer: Bot = {
  name: 'wanderer',
  act(_view, rng) {
    const roll = rng.next();
    if (roll < 0.6) return { type: 'move' };
    if (roll < 0.8) return { type: 'turn', dir: 'left' };
    if (roll < 0.95) return { type: 'turn', dir: 'right' };
    return { type: 'wait' };
  },
};
