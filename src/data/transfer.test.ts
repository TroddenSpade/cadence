import { describe, expect, it } from 'vitest';
import { ALL_LESSONS } from './curriculum';
import { transferKindFor, transferTaskFor } from './transfer';

describe('lesson transfer tasks', () => {
  it('gives every lesson a non-empty transfer task', () => {
    for (const lesson of ALL_LESSONS) {
      const task = transferTaskFor(lesson.id);
      expect(task.title.length, lesson.id).toBeGreaterThan(0);
      expect(task.template, lesson.id).toContain('{lesson}');
      expect(['play', 'sing', 'transcribe', 'analyze', 'tap']).toContain(task.kind);
    }
  });

  it('maps exercise families to the right transfer action', () => {
    expect(transferKindFor(['find-note'])).toBe('play');
    expect(transferKindFor(['rhythm-count'])).toBe('tap');
    expect(transferKindFor(['melody-dictation'])).toBe('transcribe');
    expect(transferKindFor(['chord-function'])).toBe('analyze');
    expect(transferKindFor(['interval-ear'])).toBe('sing');
    expect(transferKindFor([])).toBe('play');
  });

  it('returns unique, actionable tasks across a sample of lessons', () => {
    const kinds = new Set(
      ['treble-clef-reading', 'beat-note-values', 'major-scale', 'seventh-chords'].map(
        (lessonId) => transferTaskFor(lessonId).kind,
      ),
    );
    expect(kinds.size).toBeGreaterThan(1);
  });
});
