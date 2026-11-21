import { describe, expect, it } from 'vitest';
import { ALL_LESSONS } from './curriculum';
import { REPERTOIRE_MAP } from './repertoire';
import {
  STYLE_PATH_MAP,
  STYLE_PATHS,
  pathLessonIds,
  stylePathCheckpointKey,
  stylePathProgress,
  stylePathStepKey,
  type StylePathStep,
} from './stylePaths';
import { ANALYSIS_MAP } from '../lib/analysis';
import { LOOP_KEYS, LOOP_STYLES } from '../lib/loops';

const lessonIds = new Set(ALL_LESSONS.map((lesson) => lesson.id));
const rooms = new Set(['sight-reading', 'rhythm', 'trainer', 'repertoire']);

describe('style paths', () => {
  it('defines four unique paths with a title and a route', () => {
    expect(STYLE_PATHS).toHaveLength(4);
    expect(new Set(STYLE_PATHS.map((path) => path.id)).size).toBe(4);
    for (const path of STYLE_PATHS) {
      expect(STYLE_PATH_MAP[path.id]).toBe(path);
      expect(path.steps.length).toBeGreaterThanOrEqual(5);
      expect(path.title.length).toBeGreaterThan(0);
      expect(path.tagline.length).toBeGreaterThan(0);
      expect(path.description.length).toBeGreaterThan(0);
    }
  });

  it('only points at content that exists', () => {
    for (const path of STYLE_PATHS) {
      for (const step of path.steps) {
        if (step.kind === 'lesson') {
          expect(lessonIds.has(step.lessonId), `${path.id}: ${step.lessonId}`).toBe(true);
        } else if (step.kind === 'piece') {
          expect(REPERTOIRE_MAP[step.pieceId], `${path.id}: ${step.pieceId}`).toBeDefined();
        } else if (step.kind === 'analysis') {
          expect(ANALYSIS_MAP[step.progressionId], `${path.id}: ${step.progressionId}`).toBeDefined();
        } else if (step.kind === 'loop') {
          expect(LOOP_STYLES.some((style) => style.id === step.styleId)).toBe(true);
          expect(LOOP_KEYS.some((key) => key.pc === step.keyPc)).toBe(true);
        } else {
          expect(rooms.has(step.room), `${path.id}: ${step.room}`).toBe(true);
        }
      }
    }
  });

  it('points each path at its own vocabulary, listening list, and checkpoint', () => {
    for (const path of STYLE_PATHS) {
      expect(path.vocabulary.length).toBeGreaterThanOrEqual(3);
      expect(path.listening.length).toBeGreaterThanOrEqual(3);
      expect(path.checkpoint.title.length).toBeGreaterThan(0);
      expect(path.checkpoint.description.length).toBeGreaterThan(0);
      expect(path.checkpoint.route.startsWith('/')).toBe(true);
    }
    expect(new Set(STYLE_PATHS.map((path) => path.listening[0].title)).size).toBe(STYLE_PATHS.length);
  });

  it('counts every step type and the checkpoint toward path progress', () => {
    for (const path of STYLE_PATHS) {
      const lessonIds = pathLessonIds(path);
      expect(lessonIds.length).toBeGreaterThan(0);

      const empty = stylePathProgress(path, { lessons: {}, pathSteps: {} });
      expect(empty).toEqual({
        done: 0,
        total: path.steps.length + 1,
        stepsDone: 0,
        checkpointDone: false,
      });

      const lessons = Object.fromEntries(
        lessonIds.map((id) => [id, { completedAt: Date.now() }]),
      );
      const pathSteps = Object.fromEntries(
        path.steps
          .filter((step) => step.kind !== 'lesson')
          .map((step) => [stylePathStepKey(path.id, step), Date.now()]),
      );
      const allSteps = stylePathProgress(path, { lessons, pathSteps });
      expect(allSteps.stepsDone).toBe(path.steps.length);
      expect(allSteps.checkpointDone).toBe(false);
      expect(allSteps.done).toBe(path.steps.length);

      const complete = stylePathProgress(path, {
        lessons,
        pathSteps: {
          ...pathSteps,
          [stylePathCheckpointKey(path.id)]: Date.now(),
        },
      });
      expect(complete.checkpointDone).toBe(true);
      expect(complete.done).toBe(complete.total);
    }
  });

  it('gives each path step a stable, unique key', () => {
    for (const path of STYLE_PATHS) {
      const keys = path.steps.map((step) => stylePathStepKey(path.id, step));
      expect(new Set(keys).size).toBe(keys.length);
    }
  });

  it('starts every path with a lesson so the first next step is actionable', () => {
    for (const path of STYLE_PATHS) {
      const first = path.steps[0] as StylePathStep;
      expect(first.kind).toBe('lesson');
    }
  });
});
