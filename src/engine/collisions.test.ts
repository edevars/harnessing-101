import { describe, expect, it } from 'vitest';
import { findTankCollisions, type Trajectory } from './collisions';

const go = (tankId: string, from: [number, number], to: [number, number]): Trajectory => ({
  tankId,
  from: { x: from[0], y: from[1] },
  to: { x: to[0], y: to[1] },
});
const stay = (tankId: string, at: [number, number]): Trajectory => go(tankId, at, at);

describe('findTankCollisions', () => {
  it('lets independent moves through', () => {
    expect(findTankCollisions([go('a', [0, 0], [1, 0]), go('b', [5, 5], [5, 4])])).toEqual(new Set());
  });

  it('blocks both tanks entering the same cell', () => {
    const result = findTankCollisions([go('a', [0, 1], [1, 1]), go('b', [2, 1], [1, 1])]);
    expect(result).toEqual(new Set(['a', 'b']));
  });

  it('blocks both tanks swapping cells', () => {
    const result = findTankCollisions([go('a', [0, 0], [1, 0]), go('b', [1, 0], [0, 0])]);
    expect(result).toEqual(new Set(['a', 'b']));
  });

  it('blocks a tank moving into one that stays', () => {
    const result = findTankCollisions([go('a', [0, 0], [1, 0]), stay('b', [1, 0])]);
    expect(result).toEqual(new Set(['a']));
  });

  it('lets a tank follow another one that moves away', () => {
    const result = findTankCollisions([go('a', [0, 0], [1, 0]), go('b', [1, 0], [2, 0])]);
    expect(result).toEqual(new Set());
  });

  it('propagates a block down the line', () => {
    const result = findTankCollisions([go('a', [0, 0], [1, 0]), go('b', [1, 0], [2, 0]), stay('c', [2, 0])]);
    expect(result).toEqual(new Set(['a', 'b']));
  });

  it('blocks a third tank that wanted the cell of a tank that just got blocked', () => {
    // a and b collide at (1,1); both stay, so c cannot enter a's cell (0,1).
    const result = findTankCollisions([go('a', [0, 1], [1, 1]), go('b', [2, 1], [1, 1]), go('c', [0, 0], [0, 1])]);
    expect(result).toEqual(new Set(['a', 'b', 'c']));
  });

  it('gives the same result for any input order', () => {
    const trajectories = [go('a', [0, 1], [1, 1]), go('b', [2, 1], [1, 1]), go('c', [0, 0], [0, 1])];
    expect(findTankCollisions([...trajectories].reverse())).toEqual(findTankCollisions(trajectories));
  });
});
