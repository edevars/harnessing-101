import type { GameMap } from '../contract';
import { arena20 } from './arena-20';
import { arena30 } from './arena-30';

/** Every map, by name. The first one is the default. */
export const maps: Record<string, GameMap> = {
  'arena-30': arena30,
  'arena-20': arena20,
};

export const DEFAULT_MAP = 'arena-30';
