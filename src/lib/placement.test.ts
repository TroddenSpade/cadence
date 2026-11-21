import { describe, expect, it } from 'vitest';
import {
  PLACEMENT_SPECS,
  placementSeedStrength,
  summarizePlacement,
  type PlacementAreaId,
} from './placement';
import type { ExerciseKind, SessionResult } from './types';

const AREA_KINDS: Record<PlacementAreaId, ExerciseKind[]> = {
  reading: ['note-reading', 'key-signature'],
  rhythm: ['rhythm-count', 'rhythm-dictation'],
  intervals: ['interval-ear', 'interval-id'],
  chords: ['chord-ear', 'chord-inversion'],
  ear: ['degree-ear', 'melody-dictation', 'progression-ear'],
};

function sessionResult(correctByArea: Record<PlacementAreaId, number>): SessionResult {
  const byKind: SessionResult['byKind'] = {};
  let total = 0;
  let correct = 0;

  for (const spec of PLACEMENT_SPECS) {
    const area = (Object.keys(AREA_KINDS) as PlacementAreaId[]).find((id) =>
      AREA_KINDS[id].includes(spec.kind),
    );
    const entry = byKind[spec.kind] ?? { correct: 0, total: 0 };
    entry.total += spec.count;
    total += spec.count;
    if (area) {
      const areaTotal = AREA_KINDS[area].reduce(
        (sum, kind) => sum + PLACEMENT_SPECS.filter((item) => item.kind === kind).reduce((n, item) => n + item.count, 0),
        0,
      );
      const areaCorrect = Math.min(correctByArea[area], areaTotal);
      const before = (Object.keys(byKind) as ExerciseKind[])
        .filter((kind) => kind !== spec.kind && AREA_KINDS[area].includes(kind))
        .reduce((sum, kind) => sum + byKind[kind].correct, 0);
      const remaining = Math.max(0, areaCorrect - before);
      entry.correct += Math.min(remaining, spec.count);
      correct += Math.min(remaining, spec.count);
    }
    byKind[spec.kind] = entry;
  }

  return { total, correct, accuracy: total ? correct / total : 0, xp: 0, byKind };
}

describe('placement diagnostic', () => {
  it('covers all five areas in a 20-question check', () => {
    expect(PLACEMENT_SPECS.reduce((sum, spec) => sum + spec.count, 0)).toBe(20);
    for (const kinds of Object.values(AREA_KINDS)) {
      expect(PLACEMENT_SPECS.some((spec) => kinds.includes(spec.kind))).toBe(true);
    }
  });

  it('recommends foundations for a beginner', () => {
    const result = summarizePlacement(
      sessionResult({ reading: 1, rhythm: 1, intervals: 1, chords: 1, ear: 0 }),
      1_000,
    );
    expect(result.level).toBe('foundations');
    expect(result.recommendedLessonId).toBe('sound-pitch-keyboard');
    expect(result.completedAt).toBe(1_000);
  });

  it('recommends beginner for partial foundations', () => {
    const result = summarizePlacement(
      sessionResult({ reading: 4, rhythm: 3, intervals: 2, chords: 2, ear: 1 }),
    );
    expect(result.level).toBe('beginner');
    expect(result.recommendedLessonId).toBe('order-of-sharps');
  });

  it('recommends intermediate only when foundations are solid', () => {
    const strong = summarizePlacement(
      sessionResult({ reading: 5, rhythm: 4, intervals: 4, chords: 4, ear: 3 }),
    );
    expect(strong.level).toBe('intermediate');
    expect(strong.recommendedLessonId).toBe('diatonic-functions');

    const readingGap = summarizePlacement(
      sessionResult({ reading: 1, rhythm: 4, intervals: 4, chords: 4, ear: 3 }),
    );
    expect(readingGap.level).toBe('beginner');
  });

  it('keeps seeded familiarity inside a sensible range', () => {
    expect(placementSeedStrength(0)).toBeCloseTo(0.45);
    expect(placementSeedStrength(1)).toBeCloseTo(0.85);
    expect(placementSeedStrength(0.5)).toBeCloseTo(0.65);
  });
});
