import { describe, expect, it } from 'vitest';
import { runMatch } from '../src/runner/runMatch';
import { createRng } from '../src/rng';
import { hunter } from './hunter';
import { wanderer } from './wanderer';
import type { BotView } from '../src/contract';

const view = (facing: BotView['self']['facing'], enemyX: number): BotView => ({
  turn: 0, maxTurns: 10, width: 10, height: 10, walls: [],
  self: { id: 'a', botName: 'hunter', position: { x: 5, y: 5 }, facing, hp: 3 },
  others: [{ id: 'b', botName: 'x', position: { x: enemyX, y: 5 }, facing: 'N', hp: 3 }],
});

describe('hunter', () => {
  it('moves when facing the enemy and turns when not', () => {
    const moves = Array.from({ length: 20 }, (_, i) => hunter.act(view('E', 9), createRng(i)));
    expect(moves.filter((a) => a.type === 'move').length).toBeGreaterThan(10);
    expect(hunter.act(view('N', 9), createRng(100))).toMatchObject({ type: 'turn' });
  });

  it('plays a 4-bot match and gets closer to enemies than wanderers do', () => {
    const replay = runMatch([hunter, hunter, hunter, hunter], 42, 200);
    expect(replay.bots).toHaveLength(4);
    const blocked = (r: typeof replay) => r.events.filter((e) => e.type === 'TankBlocked' && e.reason === 'tank').length;
    const wanderers = runMatch([wanderer, wanderer, wanderer, wanderer], 42, 200);
    expect(blocked(replay)).toBeGreaterThan(blocked(wanderers));
  });
});
