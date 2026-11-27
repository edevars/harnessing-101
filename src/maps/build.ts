import type { Facing, Position, Spawn } from '../contract';

export function spawn(x: number, y: number, facing: Facing): Spawn {
  return { position: { x, y }, facing };
}

/** Reads an ASCII layout: every '#' becomes a wall. */
export function wallsFrom(layout: string[]): Position[] {
  const walls: Position[] = [];
  layout.forEach((row, y) => {
    [...row].forEach((cell, x) => {
      if (cell === '#') walls.push({ x, y });
    });
  });
  return walls;
}
