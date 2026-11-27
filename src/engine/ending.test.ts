import { describe, expect, it } from 'vitest';
import { checkEnd } from './ending';
import { makeTank } from './test-utils';

const withHp = (id: string, hp: number) => ({ ...makeTank(id, 0, 0), hp });

describe('checkEnd', () => {
  it('keeps playing while several tanks live, however long it takes', () => {
    expect(checkEnd([withHp('a', 3), withHp('b', 1), withHp('c', 2)])).toBeNull();
  });

  it('declares the last tank standing the winner', () => {
    expect(checkEnd([withHp('a', 2), withHp('b', 0), withHp('c', 0)])).toEqual({
      winnerId: 'a',
      reason: 'last-standing',
    });
  });

  it('is a draw when the last tanks fall together', () => {
    expect(checkEnd([withHp('a', 0), withHp('b', 0)])).toEqual({ winnerId: null, reason: 'last-standing' });
  });
});
