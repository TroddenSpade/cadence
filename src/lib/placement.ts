import type { LevelId } from '../data/curriculum';
import type { ExerciseKind, ExerciseSpec, SessionResult } from './types';

export type PlacementAreaId = 'reading' | 'rhythm' | 'intervals' | 'chords' | 'ear';

export interface PlacementAreaScore {
  correct: number;
  total: number;
}

export interface PlacementResult {
  completedAt: number;
  level: LevelId;
  recommendedLessonId: string;
  overall: number;
  scores: Record<PlacementAreaId, PlacementAreaScore>;
}

export const PLACEMENT_AREA_LABELS: Record<PlacementAreaId, string> = {
  reading: 'Reading',
  rhythm: 'Rhythm',
  intervals: 'Intervals',
  chords: 'Chords',
  ear: 'Ear training',
};

export const PLACEMENT_AREA_ORDER: PlacementAreaId[] = [
  'reading',
  'rhythm',
  'intervals',
  'chords',
  'ear',
];

export const PLACEMENT_SPECS: ExerciseSpec[] = [
  {
    kind: 'note-reading',
    count: 3,
    skills: ['note-reading-treble', 'note-reading-bass'],
    config: { clef: 'both', accidentals: false },
    label: 'Staff reading',
  },
  {
    kind: 'key-signature',
    count: 2,
    skills: ['key-signature-sharps', 'key-signature-flats'],
    config: { keyMode: 'major', keyType: 'mixed', maxAccidentals: 4 },
    label: 'Key signatures',
  },
  {
    kind: 'rhythm-count',
    count: 2,
    skills: ['rhythm-count-basic'],
    config: { totalBeats: [2, 3, 4] },
    label: 'Rhythm counting',
  },
  {
    kind: 'rhythm-dictation',
    count: 2,
    skills: ['rhythm-dictation'],
    config: { totalBeats: [2, 3, 4] },
    label: 'Rhythm dictation',
  },
  {
    kind: 'interval-ear',
    count: 2,
    skills: ['interval-ear-all'],
    config: { intervals: [1, 2, 3, 4, 5, 7, 8, 9, 12], direction: 'mixed' },
    label: 'Interval ear',
  },
  {
    kind: 'interval-id',
    count: 2,
    skills: ['interval-id-written'],
    label: 'Written intervals',
  },
  {
    kind: 'chord-ear',
    count: 2,
    skills: ['chord-ear-triads'],
    config: { qualities: ['Major', 'Minor', 'Diminished', 'Augmented'] },
    label: 'Chord ear',
  },
  {
    kind: 'chord-inversion',
    count: 2,
    skills: ['chord-inversion'],
    label: 'Chord inversions',
  },
  {
    kind: 'degree-ear',
    count: 1,
    skills: ['degree-ear-major'],
    label: 'Scale degrees',
  },
  {
    kind: 'melody-dictation',
    count: 1,
    skills: ['melody-dictation'],
    label: 'Melodic dictation',
  },
  {
    kind: 'progression-ear',
    count: 1,
    skills: ['progression-ear-cadences'],
    label: 'Progressions',
  },
];

const KIND_TO_AREA: Partial<Record<ExerciseKind, PlacementAreaId>> = {
  'note-reading': 'reading',
  'key-signature': 'reading',
  'rhythm-count': 'rhythm',
  'rhythm-dictation': 'rhythm',
  'interval-ear': 'intervals',
  'interval-id': 'intervals',
  'chord-ear': 'chords',
  'chord-inversion': 'chords',
  'chord-build': 'chords',
  'degree-ear': 'ear',
  'melody-dictation': 'ear',
  'progression-ear': 'ear',
  'functional-degree': 'ear',
  'chord-function': 'ear',
};

export const PLACEMENT_STARTING_LESSONS: Record<LevelId, string> = {
  foundations: 'sound-pitch-keyboard',
  beginner: 'order-of-sharps',
  intermediate: 'diatonic-functions',
  advanced: 'voice-leading-principles',
  master: 'species-counterpoint',
};

function accuracy(score: PlacementAreaScore): number {
  return score.total ? score.correct / score.total : 1;
}

export function recommendPlacement(
  scores: Record<PlacementAreaId, PlacementAreaScore>,
  overall: number,
): { level: LevelId; lessonId: string } {
  const reading = accuracy(scores.reading);
  const rhythm = accuracy(scores.rhythm);
  const foundationalGap = reading < 0.5 || rhythm < 0.5;

  let level: LevelId;
  if (overall >= 0.8 && !foundationalGap) level = 'intermediate';
  else if (overall >= 0.5) level = 'beginner';
  else level = 'foundations';

  return { level, lessonId: PLACEMENT_STARTING_LESSONS[level] };
}

export function summarizePlacement(result: SessionResult, completedAt = Date.now()): PlacementResult {
  const scores: Record<PlacementAreaId, PlacementAreaScore> = {
    reading: { correct: 0, total: 0 },
    rhythm: { correct: 0, total: 0 },
    intervals: { correct: 0, total: 0 },
    chords: { correct: 0, total: 0 },
    ear: { correct: 0, total: 0 },
  };

  for (const [kind, value] of Object.entries(result.byKind)) {
    const area = KIND_TO_AREA[kind as ExerciseKind];
    if (!area) continue;
    scores[area].correct += value.correct;
    scores[area].total += value.total;
  }

  const recommendation = recommendPlacement(scores, result.accuracy);
  return {
    completedAt,
    level: recommendation.level,
    recommendedLessonId: recommendation.lessonId,
    overall: result.accuracy,
    scores,
  };
}

/** Familiarity seeded into the review queue for material placed out of. */
export function placementSeedStrength(overall: number): number {
  return Math.min(0.85, Math.max(0.45, 0.45 + overall * 0.4));
}
