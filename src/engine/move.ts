import type { BlockReason, Facing, GameMap, Position, Tank } from '../contract';

/** Rule: a `move` action advances one cell in the facing direction, unless terrain stops it. */

/** One step forward, per facing. North is `y - 1`. */
export const FORWARD: Record<Facing, Position> = {
  N: { x: 0, y: -1 },
  E: { x: 1, y: 0 },
  S: { x: 0, y: 1 },
  W: { x: -1, y: 0 },
};

export type MovePlan =
  | { kind: 'advance'; from: Position; to: Position }
  | { kind: 'blocked'; reason: Exclude<BlockReason, 'tank'>; target: Position };

export function samePosition(a: Position, b: Position): boolean {
  return a.x === b.x && a.y === b.y;
}

function isInBounds(map: GameMap, position: Position): boolean {
  return position.x >= 0 && position.x < map.width && position.y >= 0 && position.y < map.height;
}

/**
 * Decides where a tank wants to go, looking only at terrain (grid bounds and walls).
 * Conflicts between tanks are resolved later, in `collisions.ts`.
 */
export function planMove(tank: Tank, map: GameMap): MovePlan {
  const step = FORWARD[tank.facing];
  const target = { x: tank.position.x + step.x, y: tank.position.y + step.y };

  if (!isInBounds(map, target)) return { kind: 'blocked', reason: 'bounds', target };
  if (map.walls.some((wall) => samePosition(wall, target))) {
    return { kind: 'blocked', reason: 'wall', target };
  }
  return { kind: 'advance', from: tank.position, to: target };
}
