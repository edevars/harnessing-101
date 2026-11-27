/**
 * The soundtrack as data: a looping 4-bar progression (Am, F, C, G) in eighth notes,
 * with a bass line and an arpeggio. Notes are semitones above or below A4 (440 Hz).
 */

const STEPS_PER_BAR = 8;
const BARS = [
  { root: -24, chord: [0, 3, 7] }, // A minor
  { root: -28, chord: [0, 4, 7] }, // F major
  { root: -21, chord: [0, 4, 7] }, // C major
  { root: -26, chord: [0, 4, 7] }, // G major
] as const;

export const MUSIC_STEPS = BARS.length * STEPS_PER_BAR;

export interface MusicStep {
  /** Bass note, or null for a rest. */
  bass: number | null;
  /** Arpeggio note, two octaves above the chord's root. */
  arp: number;
}

export function musicStep(step: number): MusicStep {
  const index = ((step % MUSIC_STEPS) + MUSIC_STEPS) % MUSIC_STEPS;
  const bar = BARS[Math.floor(index / STEPS_PER_BAR)] ?? BARS[0];
  const inBar = index % STEPS_PER_BAR;

  const bass = inBar === 0 || inBar === 3 || inBar === 4 ? bar.root : inBar === 6 ? bar.root + 7 : null;
  const chordNote = bar.chord[inBar % bar.chord.length] ?? 0;
  return { bass, arp: bar.root + 24 + chordNote };
}

export function noteFrequency(semitonesFromA4: number): number {
  return 440 * 2 ** (semitonesFromA4 / 12);
}
