import { describe, expect, it } from 'vitest';
import { turnFacing } from './turn';

describe('turnFacing', () => {
  it.each([
    ['N', 'right', 'E'],
    ['E', 'right', 'S'],
    ['S', 'right', 'W'],
    ['W', 'right', 'N'],
    ['N', 'left', 'W'],
    ['W', 'left', 'S'],
    ['S', 'left', 'E'],
    ['E', 'left', 'N'],
  ] as const)('%s turning %s faces %s', (facing, dir, expected) => {
    expect(turnFacing(facing, dir)).toBe(expected);
  });
});
