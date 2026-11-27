/** Every number that shapes how the game sounds lives here. Tweak freely. */

export const audioConfig = {
  masterVolume: 0.5,
  musicVolume: 0.22,
  engineVolume: 0.05,
  /** Sounds fade with distance from the player's tank: full volume up close, `minVolume` at `hearingRange` cells or more. */
  hearingRange: 24,
  minVolume: 0.15,

  music: {
    bpm: 112,
    /** How far ahead (seconds) notes are scheduled, and how often (ms) the scheduler wakes up. */
    lookAhead: 0.35,
    intervalMs: 100,
  },

  engine: { idleHz: 52, movingHz: 68 },
} as const;
