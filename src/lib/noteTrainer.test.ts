import { describe, expect, it } from 'vitest';
import {
  PIANO_RANGES,
  createGuitarStringSession,
  createPianoSession,
  guitarTrainingStrings,
  noteDisplay,
} from './noteTrainer';
import { tuningById } from './tunings';
import { mergeStates, normalizeState, createDefaultState, finalizeState } from './progressState';

describe('note trainer helpers', () => {
  it('lists guitar strings from high to low with their octave names', () => {
    const strings = guitarTrainingStrings(tuningById('guitar', 'standard'));
    expect(strings.map((item) => item.label)).toEqual(['1st', '2nd', '3rd', '4th', '5th', '6th']);
    expect(strings.map((item) => item.midi)).toEqual([64, 59, 55, 50, 45, 40]);
    expect(strings.map((item) => noteDisplay(item.midi, 'letters'))).toEqual([
      'E4',
      'B3',
      'G3',
      'D3',
      'A2',
      'E2',
    ]);
  });

  it('builds a single-string session with both directions and unique choices', () => {
    const session = createGuitarStringSession(64, 1, 8);
    expect(session.questions).toHaveLength(8);
    expect(session.questions.some((question) => question.mode === 'find')).toBe(true);
    expect(session.questions.some((question) => question.mode === 'name')).toBe(true);
    for (const question of session.questions) {
      expect(question.targetMidi).toBeGreaterThanOrEqual(64);
      expect(question.targetMidi).toBeLessThanOrEqual(76);
      expect(question.targetFret).toBe(question.targetMidi - 64);
      if (question.mode === 'name') {
        expect(question.choiceMidis).toHaveLength(4);
        expect(new Set(question.choiceMidis).size).toBe(4);
        expect(question.choiceMidis).toContain(question.targetMidi);
      }
    }
  });

  it('keeps piano targets inside the selected range and choices unique', () => {
    for (const range of PIANO_RANGES) {
      const questions = createPianoSession(range, 8);
      expect(questions).toHaveLength(8);
      for (const question of questions) {
        expect(question.targetMidi).toBeGreaterThanOrEqual(range.startMidi);
        expect(question.targetMidi).toBeLessThan(range.endMidi);
        if (question.mode === 'name') {
          expect(question.choiceMidis).toHaveLength(4);
          expect(new Set(question.choiceMidis).size).toBe(4);
          expect(question.choiceMidis).toContain(question.targetMidi);
        }
      }
    }
  });

  it('formats names with octave numbers in each naming mode', () => {
    expect(noteDisplay(64, 'letters')).toBe('E4');
    expect(noteDisplay(64, 'solfege')).toBe('Mi4');
    expect(noteDisplay(64, 'both')).toBe('E4 (Mi4)');
    expect(noteDisplay(40, 'letters')).toBe('E2');
  });
});

describe('note trainer persistence', () => {
  it('normalizes and merges per-string mastery', () => {
    const left = finalizeState({
      ...createDefaultState(),
      noteTrainer: {
        strings: { 'standard:1': { learnedAt: 500, bestAccuracy: 0.5, attempts: 1 } },
        piano: { bestAccuracy: 0.4, attempts: 1 },
      },
    });
    const right = normalizeState(
      {
        noteTrainer: {
          strings: { 'standard:1': { learnedAt: 400, bestAccuracy: 0.8, attempts: 2 } },
          piano: { bestAccuracy: 0.7, attempts: 3 },
        },
      },
      'device-b',
    );
    const merged = mergeStates(left, right);
    expect(merged.noteTrainer.strings['standard:1']).toMatchObject({
      learnedAt: 400,
      bestAccuracy: 0.8,
      attempts: 2,
    });
    expect(merged.noteTrainer.piano.bestAccuracy).toBe(0.7);
    expect(merged.noteTrainer.piano.attempts).toBe(3);
  });
});
