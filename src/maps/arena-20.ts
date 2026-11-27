import type { GameMap } from '../contract';
import { spawn, wallsFrom } from './build';

/** '#' is a wall, '.' is open floor. Mirror-symmetric so no spawn is favored. */
const LAYOUT = [
  '....................',
  '....................',
  '..#..............#..',
  '..#...###..###...#..',
  '..#..............#..',
  '.....#........#.....',
  '....##........##....',
  '....................',
  '...#............#...',
  '....................',
  '....................',
  '...#............#...',
  '....................',
  '....##........##....',
  '.....#........#.....',
  '..#..............#..',
  '..#...###..###...#..',
  '..#..............#..',
  '....................',
  '....................',
];

export const arena20: GameMap = {
  width: 20,
  height: 20,
  walls: wallsFrom(LAYOUT),
  // Opposite corners first, so a 2-bot match always starts across the arena.
  spawns: [spawn(1, 1, 'E'), spawn(18, 18, 'W'), spawn(18, 2, 'W'), spawn(1, 17, 'E')],
};
