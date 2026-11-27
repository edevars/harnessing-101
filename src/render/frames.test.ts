import { describe, expect, it } from 'vitest';
import type { Replay } from '../contract';
import { buildFrames } from './frames';

const replay: Replay = {
  seed: 1,
  map: {
    width: 5,
    height: 5,
    walls: [],
    spawns: [
      { position: { x: 0, y: 0 }, facing: 'E' },
      { position: { x: 4, y: 4 }, facing: 'W' },
    ],
  },
  bots: ['one', 'two'],
  events: [
    { type: 'TankMoved', turn: 0, tankId: 'tank-0', from: { x: 0, y: 0 }, to: { x: 1, y: 0 } },
    { type: 'TankTurned', turn: 0, tankId: 'tank-1', from: 'W', to: 'N' },
    { type: 'TurnEnded', turn: 0 },
    { type: 'TankBlocked', turn: 1, tankId: 'tank-0', reason: 'wall', target: { x: 2, y: 0 } },
    { type: 'TurnEnded', turn: 1 },
    { type: 'GameEnded', turn: 1, winnerId: null, reason: 'max-turns' },
  ],
};

describe('buildFrames', () => {
  const frames = buildFrames(replay);

  it('makes one frame per turn plus the starting position', () => {
    expect(frames.map((f) => f.turn)).toEqual([0, 1, 2]);
  });

  it('starts from the map spawns', () => {
    expect(frames[0]?.tanks.map((t) => t.position)).toEqual([{ x: 0, y: 0 }, { x: 4, y: 4 }]);
  });

  it('applies moves and turns from the log', () => {
    expect(frames[1]?.tanks[0]?.position).toEqual({ x: 1, y: 0 });
    expect(frames[1]?.tanks[1]?.facing).toBe('N');
  });

  it('keeps tanks in place on blocked events and exposes them', () => {
    expect(frames[2]?.tanks[0]?.position).toEqual({ x: 1, y: 0 });
    expect(frames[2]?.events[0]?.type).toBe('TankBlocked');
  });

  it('reports the result only on the last frame', () => {
    expect(frames[1]?.result).toBeNull();
    expect(frames[2]?.result).toEqual({ winnerId: null, reason: 'max-turns' });
  });
});
