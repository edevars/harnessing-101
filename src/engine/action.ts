import type { Action } from '../contract';

/** Rule: anything a bot returns that is not a valid action counts as an error. */

/** Returns a clean copy of `raw` if it is a valid action, otherwise `null`. */
export function parseAction(raw: unknown): Action | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const candidate = raw as { type?: unknown; dir?: unknown };

  if (candidate.type === 'move') return { type: 'move' };
  if (candidate.type === 'fire') return { type: 'fire' };
  if (candidate.type === 'wait') return { type: 'wait' };
  if (candidate.type === 'turn' && (candidate.dir === 'left' || candidate.dir === 'right')) {
    return { type: 'turn', dir: candidate.dir };
  }
  return null;
}
