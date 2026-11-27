import { describe, expect, it } from 'vitest';
import { maps } from './index';

describe.each(Object.entries(maps))('%s', (_name, map) => {
  it('has 4 spawns on open floor, inside the grid', () => {
    expect(map.spawns).toHaveLength(4);
    for (const { position } of map.spawns) {
      expect(position.x).toBeGreaterThanOrEqual(0);
      expect(position.x).toBeLessThan(map.width);
      expect(position.y).toBeGreaterThanOrEqual(0);
      expect(position.y).toBeLessThan(map.height);
      expect(map.walls.some((w) => w.x === position.x && w.y === position.y)).toBe(false);
    }
  });

  it('is mirror-symmetric, so no spawn is favored', () => {
    const has = (x: number, y: number) => map.walls.some((w) => w.x === x && w.y === y);
    for (const w of map.walls) {
      expect(has(map.width - 1 - w.x, w.y)).toBe(true);
      expect(has(w.x, map.height - 1 - w.y)).toBe(true);
    }
  });
});
