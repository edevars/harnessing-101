import { describe, expect, it } from 'vitest';
import { createRng } from './rng';

const draw = (rng: ReturnType<typeof createRng>, count = 5) => Array.from({ length: count }, () => rng.next());

describe('createRng', () => {
  it('gives the same sequence for the same seed', () => {
    expect(draw(createRng(42))).toEqual(draw(createRng(42)));
  });

  it('gives different sequences for different seeds', () => {
    expect(draw(createRng(1))).not.toEqual(draw(createRng(2)));
  });

  it('stays in [0, 1)', () => {
    for (const value of draw(createRng(7), 1000)) {
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    }
  });

  it('int stays below the maximum', () => {
    const rng = createRng(3);
    for (let i = 0; i < 1000; i++) expect(rng.int(4)).toBeLessThan(4);
  });
});

describe('fork', () => {
  it('is deterministic for the same seed and label', () => {
    expect(draw(createRng(42).fork('a'))).toEqual(draw(createRng(42).fork('a')));
  });

  it('gives different sequences for different labels', () => {
    const rng = createRng(42);
    expect(draw(rng.fork('a'))).not.toEqual(draw(rng.fork('b')));
  });

  it('is independent of how many numbers the parent has drawn', () => {
    const fresh = createRng(42);
    const used = createRng(42);
    draw(used, 10);
    expect(draw(used.fork('a'))).toEqual(draw(fresh.fork('a')));
  });

  it('does not advance the parent', () => {
    const parent = createRng(42);
    const control = createRng(42);
    parent.fork('a').next();
    expect(parent.next()).toBe(control.next());
  });
});
