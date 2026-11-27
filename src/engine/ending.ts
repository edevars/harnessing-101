import type { GameEndReason, Tank } from '../contract';

/**
 * Rule: the last tank standing wins. There is no time limit.
 * If the last tanks are destroyed in the same tick, nobody wins (a draw).
 */

export interface Outcome {
  winnerId: string | null;
  reason: GameEndReason;
}

export function checkEnd(tanks: Tank[]): Outcome | null {
  const alive = tanks.filter((tank) => tank.hp > 0);
  if (alive.length > 1) return null;
  return { winnerId: alive[0]?.id ?? null, reason: 'last-standing' };
}
