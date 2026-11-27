import type { GameEndReason, Tank } from '../contract';

/**
 * Rule: the last tank standing wins. If `maxTurns` is reached, the tank with the most
 * HP wins, and a tie for the most HP is a draw.
 */

export interface Outcome {
  winnerId: string | null;
  reason: GameEndReason;
}

export function checkEnd(tanks: Tank[], turnsPlayed: number, maxTurns: number): Outcome | null {
  const alive = tanks.filter((tank) => tank.hp > 0);

  if (alive.length <= 1) {
    return { winnerId: alive[0]?.id ?? null, reason: 'last-standing' };
  }
  if (turnsPlayed < maxTurns) return null;

  const bestHp = Math.max(...alive.map((tank) => tank.hp));
  const leaders = alive.filter((tank) => tank.hp === bestHp);
  return { winnerId: leaders.length === 1 ? (leaders[0]?.id ?? null) : null, reason: 'max-turns' };
}
