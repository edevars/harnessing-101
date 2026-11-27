import { describe, expect, it } from 'vitest';
import type { Action } from '../contract';
import { step } from './step';
import { makeMap, makeState, makeTank } from './test-utils';

const move: Action = { type: 'move' };

describe('step', () => {
  it('moves and turns tanks and ends the turn', () => {
    const state = makeState([makeTank('a', 2, 2, 'N'), makeTank('b', 6, 6, 'W')]);
    const { state: next, events } = step(state, { a: move, b: { type: 'turn', dir: 'left' } });

    expect(next.tanks[0]?.position).toEqual({ x: 2, y: 1 });
    expect(next.tanks[1]?.facing).toBe('S');
    expect(next.turn).toBe(1);
    expect(events.map((e) => e.type)).toEqual(['TankMoved', 'TankTurned', 'TurnEnded']);
  });

  it('does not mutate its input', () => {
    const state = makeState([makeTank('a', 2, 2, 'N'), makeTank('b', 6, 6, 'W')]);
    const snapshot = structuredClone(state);
    step(state, { a: move, b: move });
    expect(state).toEqual(snapshot);
  });

  it('blocks a tank against a wall', () => {
    const state = makeState([makeTank('a', 2, 2, 'E'), makeTank('b', 8, 8)], makeMap({ walls: [{ x: 3, y: 2 }] }));
    const { state: next, events } = step(state, { a: move });
    expect(next.tanks[0]?.position).toEqual({ x: 2, y: 2 });
    expect(events[0]).toMatchObject({ type: 'TankBlocked', tankId: 'a', reason: 'wall' });
  });

  it('blocks a tank at the grid edge', () => {
    const state = makeState([makeTank('a', 0, 0, 'N'), makeTank('b', 8, 8)]);
    const { events } = step(state, { a: move });
    expect(events[0]).toMatchObject({ type: 'TankBlocked', tankId: 'a', reason: 'bounds' });
  });

  it('blocks both tanks moving into the same cell', () => {
    const state = makeState([makeTank('a', 1, 1, 'E'), makeTank('b', 3, 1, 'W')]);
    const { state: next, events } = step(state, { a: move, b: move });
    expect(next.tanks.map((t) => t.position)).toEqual([{ x: 1, y: 1 }, { x: 3, y: 1 }]);
    expect(events.filter((e) => e.type === 'TankBlocked')).toEqual([
      { type: 'TankBlocked', turn: 0, tankId: 'a', reason: 'tank', target: { x: 2, y: 1 } },
      { type: 'TankBlocked', turn: 0, tankId: 'b', reason: 'tank', target: { x: 2, y: 1 } },
    ]);
  });

  it('blocks both tanks swapping cells', () => {
    const state = makeState([makeTank('a', 1, 1, 'E'), makeTank('b', 2, 1, 'W')]);
    const { state: next, events } = step(state, { a: move, b: move });
    expect(next.tanks.map((t) => t.position)).toEqual([{ x: 1, y: 1 }, { x: 2, y: 1 }]);
    expect(events.filter((e) => e.type === 'TankBlocked')).toHaveLength(2);
  });

  it('does not depend on the order of the tanks', () => {
    const tanks = [makeTank('a', 1, 1, 'E'), makeTank('b', 3, 1, 'W'), makeTank('c', 5, 5, 'N')];
    const actions = { a: move, b: move, c: move };

    const forward = step(makeState(tanks), actions);
    const reversed = step(makeState([...tanks].reverse()), actions);

    expect(reversed.events).toEqual(forward.events);
    const byId = (s: typeof forward.state) => [...s.tanks].sort((x, y) => x.id.localeCompare(y.id));
    expect(byId(reversed.state)).toEqual(byId(forward.state));
  });

  it('turns a bot error into a wait and emits BotErrored', () => {
    const state = makeState([makeTank('a', 2, 2, 'N'), makeTank('b', 6, 6)]);
    const { state: next, events } = step(state, { a: move }, { a: 'boom' });
    expect(next.tanks[0]?.position).toEqual({ x: 2, y: 2 });
    expect(events[0]).toEqual({ type: 'BotErrored', turn: 0, tankId: 'a', message: 'boom' });
  });

  it('ends the game at max turns, with the draw rule', () => {
    const state = makeState([makeTank('a', 2, 2), makeTank('b', 6, 6)], makeMap(), 1);
    const { state: next, events } = step(state, {});
    expect(next.over).toBe(true);
    expect(events.at(-1)).toEqual({ type: 'GameEnded', turn: 0, winnerId: null, reason: 'max-turns' });
  });

  it('refuses to step a finished game', () => {
    const state = { ...makeState([makeTank('a', 0, 0), makeTank('b', 5, 5)]), over: true };
    expect(() => step(state, {})).toThrow();
  });
});
