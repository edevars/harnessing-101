import { describe, expect, it } from 'vitest';
import { parseAction } from './action';

describe('parseAction', () => {
  it('accepts valid actions', () => {
    expect(parseAction({ type: 'move' })).toEqual({ type: 'move' });
    expect(parseAction({ type: 'wait' })).toEqual({ type: 'wait' });
    expect(parseAction({ type: 'fire' })).toEqual({ type: 'fire' });
    expect(parseAction({ type: 'turn', dir: 'left' })).toEqual({ type: 'turn', dir: 'left' });
  });

  it.each([undefined, null, 'move', 42, {}, { type: 'laser' }, { type: 'turn' }, { type: 'turn', dir: 'up' }])(
    'rejects %j',
    (raw) => {
      expect(parseAction(raw)).toBeNull();
    },
  );
});
