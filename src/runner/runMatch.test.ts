import { describe, expect, it } from 'vitest';
import { hunter } from '../../bots/hunter';
import { wanderer } from '../../bots/wanderer';
import type { Bot } from '../contract';
import { runMatch } from './runMatch';

describe('runMatch', () => {
  it('is deterministic: same seed and bots give an identical event log', () => {
    const a = runMatch([wanderer, wanderer], 42, 100);
    const b = runMatch([wanderer, wanderer], 42, 100);
    expect(b).toEqual(a);
  });

  it('gives different matches for different seeds', () => {
    const a = runMatch([wanderer, wanderer], 1, 100);
    const b = runMatch([wanderer, wanderer], 2, 100);
    expect(b.events).not.toEqual(a.events);
  });

  it('plays until the last tank is standing', () => {
    const replay = runMatch([hunter, hunter, hunter, hunter], 42, 5000);
    expect(replay.events.at(-1)).toMatchObject({ type: 'GameEnded', reason: 'last-standing' });
  });

  it('stops without a winner when the safety limit is reached', () => {
    const replay = runMatch([wanderer, wanderer], 5, 30);
    expect(replay.events.filter((e) => e.type === 'TurnEnded')).toHaveLength(30);
    expect(replay.events.some((e) => e.type === 'GameEnded')).toBe(false);
  });

  it('survives a bot that throws, and reports BotErrored', () => {
    const crasher: Bot = {
      name: 'crasher',
      act() {
        throw new Error('kaboom');
      },
    };
    const replay = runMatch([crasher, wanderer], 9, 10);
    const errors = replay.events.filter((e) => e.type === 'BotErrored');
    expect(errors).toHaveLength(10);
    expect(errors[0]).toMatchObject({ tankId: 'tank-0', message: 'kaboom' });
    expect(replay.events.at(-1)?.type).toBe('TurnEnded');
  });

  it('treats an invalid action as a wait and reports BotErrored', () => {
    const liar: Bot = { name: 'liar', act: () => ({ type: 'laser' }) as never };
    const replay = runMatch([liar, wanderer], 9, 5);
    expect(replay.events.filter((e) => e.type === 'BotErrored' && e.tankId === 'tank-0')).toHaveLength(5);
    expect(replay.events.some((e) => e.type === 'TankMoved' && e.tankId === 'tank-0')).toBe(false);
  });

  it('does not let a bot change the real state through its view', () => {
    const vandal: Bot = {
      name: 'vandal',
      act(view) {
        view.self.hp = 99;
        view.others.length = 0;
        view.walls.length = 0;
        return { type: 'wait' };
      },
    };
    const clean = runMatch([wanderer, wanderer], 4, 20);
    const dirty = runMatch([vandal, wanderer], 4, 20);
    const wandering = (events: typeof clean.events) =>
      events.filter((e) => (e.type === 'TankMoved' || e.type === 'TankTurned') && e.tankId === 'tank-1');
    expect(wandering(dirty.events)).toEqual(wandering(clean.events));
  });

  it('rejects fewer than 2 or more than 4 bots', () => {
    expect(() => runMatch([wanderer], 1, 10)).toThrow();
    expect(() => runMatch([wanderer, wanderer, wanderer, wanderer, wanderer], 1, 10)).toThrow();
  });
});
