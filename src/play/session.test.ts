import { describe, expect, it } from 'vitest';
import { hunter } from '../../bots/hunter';
import { createSession } from './session';

describe('createSession', () => {
  it('applies the human action to the human tank and lets bots act', () => {
    const session = createSession([hunter, hunter, hunter], 0, 7, 50);
    const before = session.state.tanks.map((t) => t.position);
    session.play({ type: 'turn', dir: 'right' });

    expect(session.state.turn).toBe(1);
    expect(session.state.tanks[0]?.facing).toBe('S'); // spawned facing E
    expect(session.state.tanks[0]?.position).toEqual(before[0]);
    expect(session.events.some((e) => e.type === 'TankTurned' && e.tankId === 'tank-0')).toBe(true);
  });

  it('is deterministic for the same seed and same human inputs', () => {
    const run = () => {
      const s = createSession([hunter, hunter], 1, 3, 30);
      for (let i = 0; i < 30; i++) s.play(i % 3 === 0 ? { type: 'turn', dir: 'left' } : { type: 'move' });
      return s.state;
    };
    expect(run()).toEqual(run());
  });

  it('lets the human shoot, and bots shoot back', () => {
    const s = createSession([hunter, hunter], 0, 5, 800);
    for (let i = 0; i < 800 && !s.state.over; i++) s.play(i % 2 ? { type: 'fire' } : { type: 'wait' });
    expect(s.state.tanks.some((t) => t.hp < 3)).toBe(true);
  });

  it('ignores input after the game is over', () => {
    const s = createSession([hunter, hunter], 0, 1, 2);
    s.play({ type: 'wait' });
    s.play({ type: 'wait' });
    expect(s.state.over).toBe(true);
    s.play({ type: 'move' });
    expect(s.state.turn).toBe(2);
  });
});
