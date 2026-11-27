import type { Action, Bot, BotView, Facing, Position } from '../src/contract';

/**
 * Example bot: hunts. It picks a target (a human tank named "you" if there is one,
 * otherwise the nearest tank), lines up with it on a row or column, and fires.
 * It reacts a little slower than a perfect machine and wobbles now and then to get unstuck.
 */

const ORDER: Facing[] = ['N', 'E', 'S', 'W'];
const AHEAD = { N: [0, -1], E: [1, 0], S: [0, 1], W: [-1, 0] } as const;
const HUMAN_NAME = 'you';
const FIRE_RANGE = 12;

function distance(a: Position, b: Position): number {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

function isWall(view: BotView, x: number, y: number): boolean {
  return x < 0 || x >= view.width || y < 0 || y >= view.height || view.walls.some((w) => w.x === x && w.y === y);
}

function isFree(view: BotView, facing: Facing): boolean {
  const [dx, dy] = AHEAD[facing];
  return !isWall(view, view.self.position.x + dx, view.self.position.y + dy);
}

/** True if a shot fired now would fly straight at `target` without hitting a wall first. */
function hasClearShot(view: BotView, target: Position): boolean {
  const { position, facing } = view.self;
  const [dx, dy] = AHEAD[facing];
  for (let i = 1; i <= FIRE_RANGE; i++) {
    const x = position.x + dx * i;
    const y = position.y + dy * i;
    if (isWall(view, x, y)) return false;
    if (x === target.x && y === target.y) return true;
  }
  return false;
}

/** Facings that bring us closer to the target. The shorter axis first, so we line up quickly. */
function preferredFacings(from: Position, target: Position): Facing[] {
  const dx = target.x - from.x;
  const dy = target.y - from.y;
  const horizontal: Facing[] = dx === 0 ? [] : [dx > 0 ? 'E' : 'W'];
  const vertical: Facing[] = dy === 0 ? [] : [dy > 0 ? 'S' : 'N'];
  return Math.abs(dx) <= Math.abs(dy) ? [...horizontal, ...vertical] : [...vertical, ...horizontal];
}

function turnToward(from: Facing, to: Facing): Action {
  const diff = (ORDER.indexOf(to) - ORDER.indexOf(from) + 4) % 4;
  return { type: 'turn', dir: diff === 3 ? 'left' : 'right' };
}

export const hunter: Bot = {
  name: 'hunter',
  act(view, rng) {
    if (rng.next() < 0.3) return { type: 'wait' };
    if (rng.next() < 0.08) return { type: 'turn', dir: rng.next() < 0.5 ? 'left' : 'right' };

    const nearest = [...view.others].sort(
      (a, b) => distance(view.self.position, a.position) - distance(view.self.position, b.position),
    );
    const target = view.others.find((tank) => tank.botName === HUMAN_NAME) ?? nearest[0];
    if (!target) return { type: 'wait' };

    const myShotInFlight = view.projectiles.some((p) => p.ownerId === view.self.id);
    if (!myShotInFlight && nearest.some((tank) => hasClearShot(view, tank.position))) return { type: 'fire' };

    const wanted = preferredFacings(view.self.position, target.position).filter((facing) => isFree(view, facing));
    if (wanted.length === 0) return { type: 'turn', dir: rng.next() < 0.5 ? 'left' : 'right' };
    if (wanted.includes(view.self.facing)) return { type: 'move' };
    return turnToward(view.self.facing, wanted[0] as Facing);
  },
};
