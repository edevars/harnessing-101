import type { Action, Bot, BotView, Facing, Position } from '../src/contract';

/**
 * Example bot: hunts. It picks a target (a human tank named "you" if there is one,
 * otherwise the nearest tank), walks around walls toward it, and fires whenever
 * a tank is in its sights. It reacts a little slower than a perfect machine and
 * wobbles now and then.
 */

const ORDER: Facing[] = ['N', 'E', 'S', 'W'];
const AHEAD: Record<Facing, readonly [number, number]> = { N: [0, -1], E: [1, 0], S: [0, 1], W: [-1, 0] };
const HUMAN_NAME = 'you';
const FIRE_RANGE = 15;

function distance(a: Position, b: Position): number {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

function isWall(view: BotView, x: number, y: number): boolean {
  return x < 0 || x >= view.width || y < 0 || y >= view.height || view.walls.some((w) => w.x === x && w.y === y);
}

/** The direction in which `target` is in a straight, unobstructed line from us, if any. */
function lineTo(view: BotView, target: Position): Facing | null {
  for (const facing of ORDER) {
    const [dx, dy] = AHEAD[facing];
    for (let i = 1; i <= FIRE_RANGE; i++) {
      const x = view.self.position.x + dx * i;
      const y = view.self.position.y + dy * i;
      if (isWall(view, x, y)) break;
      if (x === target.x && y === target.y) return facing;
    }
  }
  return null;
}

/** First step of a shortest path (around walls) from us to `target`, found with a breadth-first search. */
function firstStepToward(view: BotView, target: Position): Facing | null {
  const key = (x: number, y: number) => y * view.width + x;
  const { x: startX, y: startY } = view.self.position;
  const firstStep = new Map<number, Facing>();
  const seen = new Set<number>([key(startX, startY)]);
  let frontier: { x: number; y: number }[] = [{ x: startX, y: startY }];

  while (frontier.length > 0) {
    const next: { x: number; y: number }[] = [];
    for (const cell of frontier) {
      for (const facing of ORDER) {
        const [dx, dy] = AHEAD[facing];
        const x = cell.x + dx;
        const y = cell.y + dy;
        if (isWall(view, x, y) || seen.has(key(x, y))) continue;
        seen.add(key(x, y));
        const first = firstStep.get(key(cell.x, cell.y)) ?? facing;
        firstStep.set(key(x, y), first);
        if (x === target.x && y === target.y) return first;
        next.push({ x, y });
      }
    }
    frontier = next;
  }
  return null;
}

function turnToward(from: Facing, to: Facing): Action {
  const diff = (ORDER.indexOf(to) - ORDER.indexOf(from) + 4) % 4;
  return { type: 'turn', dir: diff === 3 ? 'left' : 'right' };
}

function face(view: BotView, wanted: Facing): Action {
  return wanted === view.self.facing ? { type: 'move' } : turnToward(view.self.facing, wanted);
}

export const hunter: Bot = {
  name: 'hunter',
  act(view, rng) {
    if (rng.next() < 0.3) return { type: 'wait' };
    if (rng.next() < 0.05) return { type: 'turn', dir: rng.next() < 0.5 ? 'left' : 'right' };

    const byDistance = [...view.others].sort(
      (a, b) => distance(view.self.position, a.position) - distance(view.self.position, b.position),
    );
    const target = view.others.find((tank) => tank.botName === HUMAN_NAME) ?? byDistance[0];
    if (!target) return { type: 'wait' };

    // Anyone in our sights? Line up and shoot (one shot in flight at a time).
    const myShotInFlight = view.projectiles.some((p) => p.ownerId === view.self.id);
    if (!myShotInFlight) {
      for (const enemy of byDistance) {
        const line = lineTo(view, enemy.position);
        if (line === null) continue;
        return line === view.self.facing ? { type: 'fire' } : turnToward(view.self.facing, line);
      }
    }

    const step = firstStepToward(view, target.position);
    return step === null ? { type: 'wait' } : face(view, step);
  },
};
