/** Everything visual lives here: palette, sizes and styles. Tuned for projectors. */

export const theme = {
  cellSize: 28,

  colors: {
    background: '#0b0f14',
    floor: '#161d27',
    grid: '#232d3a',
    wall: '#9aa5b4',
    wallEdge: '#e4e9f0',
    text: '#f5f7fa',
    blocked: '#ffffff',
    /** One distinct, high-contrast color per tank, by spawn order. */
    tanks: ['#ff4d4d', '#4da6ff', '#ffd93d', '#5cff7a'],
  },

  tank: {
    /** Body size as a fraction of the cell. */
    bodyScale: 0.72,
    /** Barrel length and width as fractions of the cell. */
    barrelLength: 0.46,
    barrelWidth: 0.2,
    outline: '#0b0f14',
    outlineWidth: 3,
  },

  projectile: { radius: 0.17, outline: '#0b0f14', outlineWidth: 2 },

  hitRing: { color: '#ffffff', radius: 0.55, width: 4 },

  blockedMark: { size: 0.22, width: 4 },

  hud: { font: 'bold 18px system-ui, sans-serif', height: 40, pipRadius: 5 },

  banner: { font: 'bold 40px system-ui, sans-serif', background: 'rgba(11, 15, 20, 0.82)' },

  /** Base time per tick when playing a replay at 1x speed. */
  turnDurationMs: 220,
} as const;

export type Theme = typeof theme;

export function tankColor(index: number): string {
  return theme.colors.tanks[index % theme.colors.tanks.length] ?? theme.colors.text;
}
