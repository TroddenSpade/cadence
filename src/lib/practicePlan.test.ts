import { describe, expect, it } from 'vitest';
import { estimatePracticeMinutes, planPractice } from './practicePlan';
import type { SkillProgress } from './progressState';
import type { ExerciseSpec } from './types';

function skill(id: string, overrides: Partial<SkillProgress> = {}): SkillProgress {
  return {
    id,
    strength: 0.5,
    reviews: 1,
    streak: 1,
    lastSeen: 1,
    dueAt: 10,
    ...overrides,
  };
}

const blueprints: Record<string, ExerciseSpec> = Object.fromEntries(
  ['a', 'b', 'c', 'd', 'e', 'f'].map((id) => [
    id,
    { kind: 'note-reading' as const, count: 1, skills: [id], label: id },
  ]),
);

function plan(mode: Parameters<typeof planPractice>[0]['mode'], overrides: Record<string, unknown> = {}) {
  return planPractice({
    mode,
    limit: 10,
    dueSkills: [],
    skills: [],
    newSkillIds: [],
    blueprints,
    starterSpecs: [],
    ...overrides,
  } as Parameters<typeof planPractice>[0]);
}

describe('practice planner', () => {
  it('uses only due skills in due mode and lands on the requested length', () => {
    const result = plan('due', {
      dueSkills: [skill('a'), skill('b')],
      skills: [skill('a'), skill('b'), skill('c')],
    });
    expect(result.skillIds).toEqual(['a', 'b']);
    expect(result.totalQuestions).toBe(8);
    expect(result.specs.map((spec) => spec.skills[0])).toEqual(['a', 'b']);
  });

  it('uses weak, not-yet-due skills in weak mode', () => {
    const result = plan('weak', {
      dueSkills: [skill('a', { dueAt: 0 })],
      skills: [
        skill('a', { dueAt: 0, strength: 0.2 }),
        skill('b', { dueAt: 99, strength: 0.3 }),
        skill('c', { dueAt: 99, strength: 0.6 }),
      ],
    });
    expect(result.skillIds).toEqual(['b', 'c']);
    expect(result.totalQuestions).toBe(8);
  });

  it('builds new material from the most recent lesson skills', () => {
    const result = plan('new', {
      skills: [skill('a'), skill('b'), skill('c')],
      newSkillIds: ['b', 'c'],
    });
    expect(result.skillIds).toEqual(['b', 'c']);
    expect(result.specs.reduce((sum, spec) => sum + spec.count, 0)).toBe(8);
  });

  it('uses one question per mastered skill in maintenance mode', () => {
    const result = plan('maintenance', {
      skills: [
        skill('a', { strength: 0.9, reviews: 4 }),
        skill('b', { strength: 0.8, reviews: 2 }),
        skill('c', { strength: 0.4, reviews: 5 }),
      ],
    });
    expect(result.skillIds).toEqual(['b', 'a']);
    expect(result.totalQuestions).toBe(2);
    expect(result.specs.every((spec) => spec.count === 1)).toBe(true);
  });

  it('interleaves mixed mode without adjacent skill repeats', () => {
    const result = plan('mixed', {
      dueSkills: [skill('a')],
      skills: [skill('a'), skill('b'), skill('c')],
      newSkillIds: ['c'],
    });
    expect(result.totalQuestions).toBe(10);
    for (let index = 1; index < result.specs.length; index += 1) {
      expect(result.specs[index].skills[0]).not.toBe(result.specs[index - 1].skills[0]);
    }
  });

  it('falls back to the starter mix with no learned skills', () => {
    const starterSpecs: ExerciseSpec[] = [
      { kind: 'note-reading', count: 3, skills: ['a'] },
      { kind: 'rhythm-count', count: 2, skills: ['b'] },
    ];
    const result = plan('due', { starterSpecs });
    expect(result.source).toBe('starter');
    expect(result.totalQuestions).toBe(5);
  });

  it('reports an empty mode when nothing matches', () => {
    const result = plan('maintenance');
    expect(result.source).toBe('empty');
    expect(result.totalQuestions).toBe(0);
  });

  it('estimates a session length in minutes', () => {
    expect(estimatePracticeMinutes(0)).toBe(1);
    expect(estimatePracticeMinutes(20)).toBe(7);
  });
});
