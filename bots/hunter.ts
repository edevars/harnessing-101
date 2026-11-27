import type { Action, Bot, BotView, Facing } from '../src/contract';

/** Example bot: chases the nearest enemy. Takes a random step now and then to get unstuck. */

const ORDER: Facing[] = ['N', 'E', 'S', 'W'];
const AHEAD = { N: [0, -1], E: [1, 0], S: [0, 1], W: [-1, 0] } as const;

function distance(a: { x: number; y: number }, b: { x: number; y: number }): number {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

function isFree(view: BotView, facing: Facing): boolean {
  const [dx, dy] = AHEAD[facing];
  const x = view.self.position.x + dx;
  const y = view.self.position.y + dy;
  const inside = x >= 0 && x < view.width && y >= 0 && y < view.height;
  return inside && !view.walls.some((wall) => wall.x === x && wall.y === y);
}

/** Facings that bring us closer to the target, the longer axis first. */
function preferredFacings(view: BotView, target: { x: number; y: number }): Facing[] {
  const dx = target.x - view.self.position.x;
  const dy = target.y - view.self.position.y;
  const horizontal: Facing[] = dx === 0 ? [] : [dx > 0 ? 'E' : 'W'];
  const vertical: Facing[] = dy === 0 ? [] : [dy > 0 ? 'S' : 'N'];
  return Math.abs(dx) >= Math.abs(dy) ? [...horizontal, ...vertical] : [...vertical, ...horizontal];
}

function turnToward(from: Facing, to: Facing): Action {
  const diff = (ORDER.indexOf(to) - ORDER.indexOf(from) + 4) % 4;
  return { type: 'turn', dir: diff === 3 ? 'left' : 'right' };
}

export const hunter: Bot = {
  name: 'hunter',
  act(view, rng) {
    const target = [...view.others].sort((a, b) => distance(view.self.position, a.position) - distance(view.self.position, b.position))[0];
    if (!target || rng.next() < 0.1) {
      return rng.next() < 0.5 ? { type: 'move' } : { type: 'turn', dir: rng.next() < 0.5 ? 'left' : 'right' };
    }

    const wanted = preferredFacings(view, target.position).filter((facing) => isFree(view, facing));
    if (wanted.length === 0) return { type: 'turn', dir: rng.next() < 0.5 ? 'left' : 'right' };
    if (wanted.includes(view.self.facing)) return { type: 'move' };
    return turnToward(view.self.facing, wanted[0] as Facing);
  },
};
