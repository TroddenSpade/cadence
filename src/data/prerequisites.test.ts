import { describe, expect, it } from 'vitest';
import { ALL_LESSONS } from './curriculum';
import { LESSON_PREREQUISITES, prerequisitesFor } from './prerequisites';

describe('lesson prerequisites', () => {
  it('covers every lesson and only references real lessons', () => {
    const ids = new Set(ALL_LESSONS.map((lesson) => lesson.id));
    for (const lesson of ALL_LESSONS) {
      const prerequisites = LESSON_PREREQUISITES[lesson.id];
      expect(prerequisites, lesson.id).toBeDefined();
      for (const prerequisite of prerequisites) {
        expect(ids.has(prerequisite), `${lesson.id} → ${prerequisite}`).toBe(true);
        expect(prerequisite, `${lesson.id} cannot require itself`).not.toBe(lesson.id);
      }
    }
  });

  it('has no prerequisite cycles', () => {
    const visiting = new Set<string>();
    const visited = new Set<string>();
    const visit = (id: string): void => {
      if (visited.has(id)) return;
      expect(visiting.has(id), `cycle through ${id}`).toBe(false);
      visiting.add(id);
      for (const prerequisite of prerequisitesFor(id)) visit(prerequisite);
      visiting.delete(id);
      visited.add(id);
    };
    for (const lesson of ALL_LESSONS) visit(lesson.id);
  });

  it('spells out the circle of fifths dependencies', () => {
    expect(prerequisitesFor('circle-of-fifths')).toEqual(['order-of-sharps', 'order-of-flats']);
    expect(prerequisitesFor('grand-staff-reading')).toEqual([
      'treble-clef-reading',
      'bass-clef-reading',
    ]);
  });
});
