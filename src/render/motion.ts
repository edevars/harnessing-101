import type { Facing, Position, Projectile, Tank } from '../contract';
import type { Frame } from './frames';

/**
 * Smooth motion between two frames. The game itself only knows whole cells; this is
 * purely visual: it slides what is drawn from where it was to where it is.
 */

export interface Pose {
  x: number;
  y: number;
  /** Radians, 0 = east, clockwise on screen (y grows downward). */
  angle: number;
}

const ANGLE: Record<Facing, number> = { E: 0, S: Math.PI / 2, W: Math.PI, N: -Math.PI / 2 };
const FULL_TURN = Math.PI * 2;

export function lerp(from: number, to: number, t: number): number {
  return from + (to - from) * t;
}

/** Interpolates angles along the shortest rotation. */
export function lerpAngle(from: number, to: number, t: number): number {
  let diff = (to - from) % FULL_TURN;
  if (diff > Math.PI) diff -= FULL_TURN;
  if (diff < -Math.PI) diff += FULL_TURN;
  return from + diff * t;
}

export function tankPose(tank: Tank, before: Tank | undefined, t: number): Pose {
  const from = before ?? tank;
  return {
    x: lerp(from.position.x, tank.position.x, t),
    y: lerp(from.position.y, tank.position.y, t),
    angle: lerpAngle(ANGLE[from.facing], ANGLE[tank.facing], t),
  };
}

/** A projectile that did not exist before this tick starts from its shooter's cell. */
export function projectilePoint(projectile: Projectile, previous: Frame | undefined, t: number): Position {
  const before =
    previous?.projectiles.find((p) => p.id === projectile.id)?.position ??
    previous?.tanks.find((tank) => tank.id === projectile.ownerId)?.position ??
    projectile.position;
  return { x: lerp(before.x, projectile.position.x, t), y: lerp(before.y, projectile.position.y, t) };
}
