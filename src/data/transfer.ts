import type { ExerciseKind } from '../lib/types';
import { ALL_LESSONS } from './curriculum';

export type TransferKind = 'play' | 'sing' | 'transcribe' | 'analyze' | 'tap';

export interface TransferTask {
  kind: TransferKind;
  title: string;
  /** English template; pass through t() with {lesson}. */
  template: string;
}

const TASKS: Record<TransferKind, { title: string; template: string }> = {
  play: {
    title: 'Play it',
    template:
      'Play the central pattern from “{lesson}” in two keys. Sing the root of each chord before you play it.',
  },
  sing: {
    title: 'Sing it',
    template:
      'Sing the main melodic or harmonic pattern from “{lesson}” from memory. Then play it on your instrument without looking at the page.',
  },
  transcribe: {
    title: 'Transcribe it',
    template:
      'Transcribe the two-bar pattern you just heard in “{lesson}”. Label the rhythm, then play it back once.',
  },
  analyze: {
    title: 'Analyse it',
    template:
      'Find one example of “{lesson}” in a piece you know. Name the bass motion and the cadence, then play the closing two chords.',
  },
  tap: {
    title: 'Tap it',
    template:
      'Tap the rhythm from “{lesson}” once, count it aloud, then play it on one note at a steady pulse.',
  },
};

const PLAY_KINDS = new Set<ExerciseKind>(['find-note', 'chord-build', 'scale-build']);
const SING_KINDS = new Set<ExerciseKind>([
  'interval-ear',
  'degree-ear',
  'functional-degree',
  'melody-dictation',
]);
const TRANSCRIBE_KINDS = new Set<ExerciseKind>([
  'melody-dictation',
  'rhythm-dictation',
  'progression-ear',
]);
const ANALYZE_KINDS = new Set<ExerciseKind>([
  'progression-ear',
  'chord-function',
  'functional-degree',
  'chord-inversion',
]);
const TAP_KINDS = new Set<ExerciseKind>(['rhythm-count', 'rhythm-dictation']);

export function transferKindFor(kinds: ExerciseKind[]): TransferKind {
  if (kinds.some((kind) => TRANSCRIBE_KINDS.has(kind))) return 'transcribe';
  if (kinds.some((kind) => ANALYZE_KINDS.has(kind))) return 'analyze';
  if (kinds.some((kind) => SING_KINDS.has(kind))) return 'sing';
  if (kinds.some((kind) => TAP_KINDS.has(kind))) return 'tap';
  if (kinds.some((kind) => PLAY_KINDS.has(kind))) return 'play';
  return 'play';
}

export function transferTaskFor(lessonId: string): TransferTask {
  const lesson = ALL_LESSONS.find((candidate) => candidate.id === lessonId);
  const kinds = (lesson?.exercises ?? []).flatMap((exercise) => exercise.kind);
  const kind = transferKindFor(kinds);
  return { kind, ...TASKS[kind] };
}
