import { describe, expect, it } from 'vitest';
import { cameraRig, cellCenter, heading } from './world';

describe('cellCenter', () => {
  it('puts cell (0, 0) at the middle of that cell, on the floor', () => {
    expect(cellCenter(0, 0)).toEqual({ x: 0.5, y: 0, z: 0.5 });
  });

  it('maps grid y (down) to world z', () => {
    expect(cellCenter(2, 5)).toEqual({ x: 2.5, y: 0, z: 5.5 });
  });
});

describe('heading', () => {
  it('east is +x and south is +z, as on the grid', () => {
    expect(heading(0).x).toBeCloseTo(1);
    expect(heading(Math.PI / 2).z).toBeCloseTo(1);
  });

  it('north (-90°) is -z', () => {
    expect(heading(-Math.PI / 2).z).toBeCloseTo(-1);
  });
});

describe('cameraRig', () => {
  it('stands behind a tank facing east and looks ahead of it', () => {
    const rig = cameraRig({ x: 10, y: 10, angle: 0 }, 4, 3, 2);
    expect(rig.position).toMatchObject({ x: 6.5, y: 3 });
    expect(rig.position.z).toBeCloseTo(10.5);
    expect(rig.target.x).toBeCloseTo(12.5);
  });

  it('stands south of a tank facing north', () => {
    const rig = cameraRig({ x: 10, y: 10, angle: -Math.PI / 2 }, 4, 3, 2);
    expect(rig.position.z).toBeCloseTo(14.5);
    expect(rig.position.x).toBeCloseTo(10.5);
  });
});
