import { describe, expect, it } from 'vitest';
import { MUSIC_STEPS, musicStep, noteFrequency } from './music';

describe('noteFrequency', () => {
  it('is 440 Hz for A4 and doubles every octave', () => {
    expect(noteFrequency(0)).toBe(440);
    expect(noteFrequency(12)).toBeCloseTo(880);
    expect(noteFrequency(-24)).toBeCloseTo(110);
  });
});

describe('musicStep', () => {
  it('loops after the last step', () => {
    expect(musicStep(MUSIC_STEPS)).toEqual(musicStep(0));
    expect(musicStep(MUSIC_STEPS + 5)).toEqual(musicStep(5));
  });

  it('starts every bar on the bass root and keeps the arpeggio in the chord', () => {
    expect(musicStep(0).bass).toBe(-24); // A
    expect(musicStep(8).bass).toBe(-28); // F
    expect(musicStep(0).arp).toBe(0); // A4: root + 24 octaves
  });

  it('leaves some steps empty in the bass', () => {
    expect(musicStep(1).bass).toBeNull();
  });
});
