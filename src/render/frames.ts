import type { GameEvent, Projectile, Replay, Tank } from '../contract';

/**
 * A replay is only an event log. This turns it into one snapshot per turn so the
 * player can jump anywhere. It applies events as facts and never decides what is legal.
 */

export interface Frame {
  /** Turns already played. Frame 0 is the starting position. */
  turn: number;
  tanks: Tank[];
  projectiles: Projectile[];
  /** Events of the turn that produced this frame (empty for frame 0). */
  events: GameEvent[];
  result: { winnerId: string | null; reason: string } | null;
}

const STARTING_HP = 3;

function startingTanks(replay: Replay): Tank[] {
  return replay.bots.map((botName, index) => {
    const spawn = replay.map.spawns[index];
    if (!spawn) throw new Error(`Replay has no spawn for bot ${index}`);
    return { id: `tank-${index}`, botName, position: { ...spawn.position }, facing: spawn.facing, hp: STARTING_HP };
  });
}

interface World {
  tanks: Tank[];
  projectiles: Projectile[];
}

function apply({ tanks, projectiles }: World, event: GameEvent): World {
  switch (event.type) {
    case 'TankMoved':
      return { tanks: tanks.map((t) => (t.id === event.tankId ? { ...t, position: { ...event.to } } : t)), projectiles };
    case 'TankTurned':
      return { tanks: tanks.map((t) => (t.id === event.tankId ? { ...t, facing: event.to } : t)), projectiles };
    case 'ProjectileFired':
      return {
        tanks,
        projectiles: [
          ...projectiles,
          { id: event.projectileId, ownerId: event.tankId, position: { ...event.position }, facing: event.facing },
        ],
      };
    case 'ProjectileMoved':
      return {
        tanks,
        projectiles: projectiles.map((p) => (p.id === event.projectileId ? { ...p, position: { ...event.to } } : p)),
      };
    case 'ProjectileExpired':
      return { tanks, projectiles: projectiles.filter((p) => p.id !== event.projectileId) };
    case 'TankHit':
      return {
        tanks: tanks.map((t) => (t.id === event.tankId ? { ...t, hp: event.hp } : t)),
        projectiles: projectiles.filter((p) => p.id !== event.projectileId),
      };
    default:
      return { tanks, projectiles };
  }
}

export function buildFrames(replay: Replay): Frame[] {
  let world: World = { tanks: startingTanks(replay), projectiles: [] };
  const frames: Frame[] = [{ turn: 0, ...world, events: [], result: null }];
  let pending: GameEvent[] = [];
  let result: Frame['result'] = null;

  for (const event of replay.events) {
    pending.push(event);
    world = apply(world, event);
    if (event.type === 'GameEnded') result = { winnerId: event.winnerId, reason: event.reason };
    if (event.type === 'TurnEnded') {
      frames.push({ turn: event.turn + 1, ...world, events: pending, result });
      pending = [];
    }
  }
  // GameEnded comes after TurnEnded within the same tick: attach it to the last frame.
  const last = frames[frames.length - 1];
  if (last) last.result = result;
  return frames;
}
