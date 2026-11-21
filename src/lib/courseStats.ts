import { CURRICULUM_INDEX } from 'virtual:curriculum-index';
import type { CourseIndex } from '../data/curriculumIndex';
import { todayKey, type AppState } from './progress';

const ALL_LESSONS = CURRICULUM_INDEX.allLessons;
const COURSES = CURRICULUM_INDEX.courses;
const LEVELS = CURRICULUM_INDEX.levels;

export function completedLessonsInCourse(course: CourseIndex, state: AppState): number {
  return course.lessons.filter((lesson) => state.lessons[lesson.id]?.completedAt).length;
}

export function coursePercent(course: CourseIndex, state: AppState): number {
  if (!course.lessons.length) return 0;
  return completedLessonsInCourse(course, state) / course.lessons.length;
}

export function totalCompleted(state: AppState): number {
  return ALL_LESSONS.filter((lesson) => state.lessons[lesson.id]?.completedAt).length;
}

export function overallPercent(state: AppState): number {
  return totalCompleted(state) / ALL_LESSONS.length;
}

export function currentLesson(state: AppState) {
  const placementIndex = state.placement
    ? ALL_LESSONS.findIndex((lesson) => lesson.id === state.placement?.recommendedLessonId)
    : -1;
  const startIndex = Math.max(0, placementIndex);
  const fromPlacement = ALL_LESSONS.slice(startIndex).find(
    (lesson) => !state.lessons[lesson.id]?.completedAt && !state.lessons[lesson.id]?.skippedAt,
  );
  return (
    fromPlacement ??
    ALL_LESSONS.find(
      (lesson) => !state.lessons[lesson.id]?.completedAt && !state.lessons[lesson.id]?.skippedAt,
    ) ??
    ALL_LESSONS[ALL_LESSONS.length - 1]
  );
}

export function lessonsCompletedByLevel(state: AppState) {
  return LEVELS.map((level) => {
    const courses = COURSES.filter((course) => course.level === level.id);
    const lessons = courses.flatMap((course) => course.lessons);
    const completed = lessons.filter((lesson) => state.lessons[lesson.id]?.completedAt).length;
    return { level, total: lessons.length, completed };
  });
}

export function todayCount(state: AppState): number {
  return state.daily.date === todayKey() ? state.daily.count : 0;
}
