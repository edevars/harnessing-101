import type { Position } from '../contract';
import { samePosition } from './move';

/**
 * Rule: tanks resolve simultaneously. Two tanks may never end a turn in the same cell,
 * and two tanks may not swap cells. Everyone involved is blocked, not just one of them.
 */

/** Where a tank starts the turn and where it wants to end it (`to === from` if it stays). */
export interface Trajectory {
  tankId: string;
  from: Position;
  to: Position;
}

/**
 * Returns the ids of tanks that must stay put because of other tanks.
 *
 * Blocking a tank makes it stay where it is, which can in turn block a tank that
 * wanted that cell, so we repeat until nothing changes. Each pass looks at a snapshot,
 * so the result never depends on the order of `trajectories`.
 */
export function findTankCollisions(trajectories: Trajectory[]): Set<string> {
  const blocked = new Set<string>();

  for (;;) {
    const destination = (t: Trajectory): Position => (blocked.has(t.tankId) ? t.from : t.to);

    const newlyBlocked = trajectories.filter(
      (a) =>
        !blocked.has(a.tankId) &&
        !samePosition(a.from, a.to) &&
        trajectories.some(
          (b) =>
            b !== a &&
            (samePosition(destination(a), destination(b)) ||
              (samePosition(destination(a), b.from) && samePosition(destination(b), a.from))),
        ),
    );

    if (newlyBlocked.length === 0) return blocked;
    for (const t of newlyBlocked) blocked.add(t.tankId);
  }
}
