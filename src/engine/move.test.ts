import { describe, expect, it } from 'vitest';
import { planMove } from './move';
import { makeMap, makeTank } from './test-utils';

describe('planMove', () => {
  const map = makeMap({ width: 5, height: 5, walls: [{ x: 3, y: 2 }] });

  it('moving north decreases y', () => {
    const plan = planMove(makeTank('a', 2, 2, 'N'), map);
    expect(plan).toEqual({ kind: 'advance', from: { x: 2, y: 2 }, to: { x: 2, y: 1 } });
  });

  it.each([
    ['N', { x: 2, y: 1 }],
    ['E', { x: 3, y: 2 }],
    ['S', { x: 2, y: 3 }],
    ['W', { x: 1, y: 2 }],
  ] as const)('moving %s from (2,2) goes to %o', (facing, expected) => {
    const open = makeMap({ width: 5, height: 5 });
    expect(planMove(makeTank('a', 2, 2, facing), open)).toMatchObject({ kind: 'advance', to: expected });
  });

  it('is blocked by a wall', () => {
    const plan = planMove(makeTank('a', 2, 2, 'E'), map);
    expect(plan).toEqual({ kind: 'blocked', reason: 'wall', target: { x: 3, y: 2 } });
  });

  it.each([
    ['N', 2, 0],
    ['S', 2, 4],
    ['W', 0, 2],
    ['E', 4, 2],
  ] as const)('is blocked by the grid edge facing %s', (facing, x, y) => {
    expect(planMove(makeTank('a', x, y, facing), map)).toMatchObject({ kind: 'blocked', reason: 'bounds' });
  });
});
