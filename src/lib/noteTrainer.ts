import { midiNoteNameFull, shuffle, type NoteNaming } from './music';
import { stringLabel, type TuningPreset } from './tunings';

export const GUITAR_FRETS = 12;

export interface GuitarTrainingString {
  /** Display index: 0 is the highest string, matching the fretboard. */
  index: number;
  /** Human string number: 1st, 2nd, … */
  number: number;
  label: string;
  midi: number;
}

export interface PianoRange {
  id: string;
  label: string;
  detail: string;
  startMidi: number;
  endMidi: number;
}

export const PIANO_RANGES: PianoRange[] = [
  { id: 'middle', label: 'Middle octave', detail: 'C4–B4', startMidi: 60, endMidi: 72 },
  { id: 'lower', label: 'Lower octave', detail: 'C3–B3', startMidi: 48, endMidi: 60 },
  { id: 'upper', label: 'Upper octave', detail: 'C5–B5', startMidi: 72, endMidi: 84 },
  { id: 'bass', label: 'Bass octave', detail: 'C2–B2', startMidi: 36, endMidi: 48 },
  { id: 'two', label: 'Two octaves', detail: 'C3–B4', startMidi: 48, endMidi: 72 },
];

export type NoteTrainerQuestion =
  | {
      id: string;
      mode: 'find';
      targetMidi: number;
      /** Guitar fret to tap, when the question is on a single string. */
      targetFret?: number;
    }
  | {
      id: string;
      mode: 'name';
      targetMidi: number;
      targetFret?: number;
      choiceMidis: number[];
    };

export interface StringPracticeSession {
  openMidi: number;
  questions: NoteTrainerQuestion[];
}

export function guitarTrainingStrings(tuning: TuningPreset): GuitarTrainingString[] {
  const total = tuning.strings.length;
  return [...tuning.strings].reverse().map((string, index) => ({
    index,
    number: index + 1,
    label: string.label ?? stringLabel(total - 1 - index, total),
    midi: string.midi,
  }));
}

export function noteDisplay(midi: number, naming: NoteNaming, preferFlats = false): string {
  return midiNoteNameFull(midi, naming, preferFlats);
}

function fretChoices(targetFret: number): number[] {
  return shuffle(
    Array.from({ length: GUITAR_FRETS + 1 }, (_, fret) => fret).filter((fret) => fret !== targetFret),
  ).slice(0, 3);
}

export function createGuitarStringSession(
  openMidi: number,
  stringNumber: number,
  count = 8,
): StringPracticeSession {
  const total = GUITAR_FRETS + 1;
  const frets = shuffle(Array.from({ length: total }, (_, fret) => fret)).slice(0, count);
  const questions = frets.map((fret, index): NoteTrainerQuestion => {
    const targetMidi = openMidi + fret;
    const id = `guitar-${stringNumber}-${fret}-${index}`;
    if (index % 2 === 0) {
      return { id, mode: 'find', targetMidi, targetFret: fret };
    }
    const wrong = fretChoices(fret).map((choice) => openMidi + choice);
    return {
      id,
      mode: 'name',
      targetMidi,
      targetFret: fret,
      choiceMidis: shuffle([targetMidi, ...wrong]),
    };
  });
  return { openMidi, questions };
}

export function createPianoSession(range: PianoRange, count = 8): NoteTrainerQuestion[] {
  const end = range.endMidi - 1;
  const all = Array.from({ length: end - range.startMidi + 1 }, (_, index) => range.startMidi + index);
  const targets = shuffle(all).slice(0, Math.min(count, all.length));
  return targets.map((targetMidi, index): NoteTrainerQuestion => {
    const id = `piano-${range.id}-${targetMidi}-${index}`;
    if (index % 2 === 0) return { id, mode: 'find', targetMidi };
    const wrong = shuffle(all.filter((midi) => midi !== targetMidi)).slice(0, 3);
    return { id, mode: 'name', targetMidi, choiceMidis: shuffle([targetMidi, ...wrong]) };
  });
}

/** Correct naming-based label for a fret on a string. */
export function fretLabel(openMidi: number, fret: number, naming: NoteNaming): string {
  return noteDisplay(openMidi + fret, naming);
}
