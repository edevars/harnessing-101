/**
 * Grid-to-world math for the 3D view. The grid's x is world x, the grid's y (down) is
 * world z, and up is world y. A pose angle of 0 looks along +x and grows clockwise
 * seen from above, which matches the grid's N/E/S/W.
 */

export interface Point3 {
  x: number;
  y: number;
  z: number;
}

export interface GridPose {
  x: number;
  y: number;
  angle: number;
}

/** Center of a (possibly fractional) grid cell, on the floor. */
export function cellCenter(x: number, y: number): Point3 {
  return { x: x + 0.5, y: 0, z: y + 0.5 };
}

export function heading(angle: number): { x: number; z: number } {
  return { x: Math.cos(angle), z: Math.sin(angle) };
}

/** Where the camera stands and what it looks at, for a tank at `pose`. */
export function cameraRig(
  pose: GridPose,
  distance: number,
  height: number,
  lookAhead: number,
): { position: Point3; target: Point3 } {
  const center = cellCenter(pose.x, pose.y);
  const dir = heading(pose.angle);
  return {
    position: { x: center.x - dir.x * distance, y: height, z: center.z - dir.z * distance },
    target: { x: center.x + dir.x * lookAhead, y: 0.3, z: center.z + dir.z * lookAhead },
  };
}
