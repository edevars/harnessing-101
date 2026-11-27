import type { Bot } from '../src/contract';
import { wanderer } from './wanderer';

/** Every bot available to the CLI, by name. */
export const bots: Record<string, Bot> = {
  [wanderer.name]: wanderer,
};
