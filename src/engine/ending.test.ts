import { describe, expect, it } from 'vitest';
import { checkEnd } from './ending';
import { makeTank } from './test-utils';

const withHp = (id: string, hp: number) => ({ ...makeTank(id, 0, 0), hp });

describe('checkEnd', () => {
  it('keeps playing while several tanks live and turns remain', () => {
    expect(checkEnd([withHp('a', 3), withHp('b', 3)], 5, 10)).toBeNull();
  });

  it('declares the last tank standing the winner', () => {
    expect(checkEnd([withHp('a', 2), withHp('b', 0)], 5, 10)).toEqual({ winnerId: 'a', reason: 'last-standing' });
  });

  it('gives the win to the highest HP at max turns', () => {
    expect(checkEnd([withHp('a', 3), withHp('b', 2)], 10, 10)).toEqual({ winnerId: 'a', reason: 'max-turns' });
  });

  it('draws on a tie for the highest HP', () => {
    expect(checkEnd([withHp('a', 3), withHp('b', 3), withHp('c', 1)], 10, 10)).toEqual({
      winnerId: null,
      reason: 'max-turns',
    });
  });
});
