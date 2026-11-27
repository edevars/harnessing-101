import type { Facing } from '../contract';

/** Rule: a `turn` action rotates the tank 90° in place. The tank does not move. */

const CLOCKWISE: Facing[] = ['N', 'E', 'S', 'W'];

export function turnFacing(facing: Facing, dir: 'left' | 'right'): Facing {
  const offset = dir === 'right' ? 1 : CLOCKWISE.length - 1;
  const index = CLOCKWISE.indexOf(facing);
  return CLOCKWISE[(index + offset) % CLOCKWISE.length] as Facing;
}
