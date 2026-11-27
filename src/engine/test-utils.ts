import type { Facing, GameMap, GameState, Position, Tank } from '../contract';
import { STARTING_HP } from './state';

/** Small builders for engine tests. Not used outside tests. */

export function makeTank(id: string, x: number, y: number, facing: Facing = 'N'): Tank {
  return { id, botName: id, position: { x, y }, facing, hp: STARTING_HP };
}

export function makeMap(options: { width?: number; height?: number; walls?: Position[] } = {}): GameMap {
  return { width: options.width ?? 10, height: options.height ?? 10, walls: options.walls ?? [], spawns: [] };
}

export function makeState(tanks: Tank[], map: GameMap = makeMap(), maxTurns = 100): GameState {
  return { turn: 0, maxTurns, map, tanks, projectiles: [], nextProjectileId: 0, over: false };
}
