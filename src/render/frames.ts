import type { GameEvent, Replay, Tank } from '../contract';

/**
 * A replay is only an event log. This turns it into one snapshot per turn so the
 * player can jump anywhere. It applies events as facts and never decides what is legal.
 */

export interface Frame {
  /** Turns already played. Frame 0 is the starting position. */
  turn: number;
  tanks: Tank[];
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

function apply(tanks: Tank[], event: GameEvent): Tank[] {
  switch (event.type) {
    case 'TankMoved':
      return tanks.map((t) => (t.id === event.tankId ? { ...t, position: { ...event.to } } : t));
    case 'TankTurned':
      return tanks.map((t) => (t.id === event.tankId ? { ...t, facing: event.to } : t));
    default:
      return tanks;
  }
}

export function buildFrames(replay: Replay): Frame[] {
  let tanks = startingTanks(replay);
  const frames: Frame[] = [{ turn: 0, tanks, events: [], result: null }];
  let pending: GameEvent[] = [];
  let result: Frame['result'] = null;

  for (const event of replay.events) {
    pending.push(event);
    tanks = apply(tanks, event);
    if (event.type === 'GameEnded') result = { winnerId: event.winnerId, reason: event.reason };
    if (event.type === 'TurnEnded') {
      frames.push({ turn: event.turn + 1, tanks, events: pending, result });
      pending = [];
    }
  }
  // GameEnded comes after TurnEnded within the same turn: attach it to the last frame.
  const last = frames[frames.length - 1];
  if (last) last.result = result;
  return frames;
}
