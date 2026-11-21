import { useMemo } from 'react';
import { CURRICULUM_INDEX } from 'virtual:curriculum-index';
import { useI18n } from '../lib/i18n';
import type {
  CurriculumCourseSummary,
  CurriculumLessonIndex,
  CurriculumLevelIndex,
} from './curriculumIndexTypes';

export type CourseIndex = CurriculumCourseSummary;
export type LessonIndex = CurriculumLessonIndex;
export type LevelIndex = CurriculumLevelIndex;

export interface CurriculumIndexLibrary {
  courses: CourseIndex[];
  levels: LevelIndex[];
  allLessons: LessonIndex[];
  courseMap: Record<string, CourseIndex>;
  lessonMap: Record<string, LessonIndex>;
  nextLesson: (lessonId: string) => LessonIndex | undefined;
  previousLesson: (lessonId: string) => LessonIndex | undefined;
}

/**
 * Lightweight curriculum metadata for eager pages. Lesson bodies, exercises,
 * guides, and demos stay in the full curriculum module loaded by lesson routes.
 */
export function useCurriculumIndex(): CurriculumIndexLibrary {
  const { language, revision, t } = useI18n();

  return useMemo(() => {
    const courses = CURRICULUM_INDEX.courses.map((course) => ({
      ...course,
      title: t(course.title),
      subtitle: t(course.subtitle),
      lessons: course.lessons.map((lesson) => ({
        ...lesson,
        title: t(lesson.title),
        summary: t(lesson.summary),
      })),
    }));
    const levels = CURRICULUM_INDEX.levels.map((level) => ({
      ...level,
      title: t(level.title),
      blurb: t(level.blurb),
    }));
    const allLessons = CURRICULUM_INDEX.allLessons.map((lesson) => ({
      ...lesson,
      title: t(lesson.title),
      summary: t(lesson.summary),
      courseTitle: t(lesson.courseTitle),
    }));
    const courseMap = Object.fromEntries(courses.map((course) => [course.id, course]));
    const lessonMap = Object.fromEntries(allLessons.map((lesson) => [lesson.id, lesson]));

    return {
      courses,
      levels,
      allLessons,
      courseMap,
      lessonMap,
      nextLesson: (lessonId) => {
        const index = allLessons.findIndex((lesson) => lesson.id === lessonId);
        return index >= 0 ? allLessons[index + 1] : undefined;
      },
      previousLesson: (lessonId) => {
        const index = allLessons.findIndex((lesson) => lesson.id === lessonId);
        return index > 0 ? allLessons[index - 1] : undefined;
      },
    };
  }, [language, revision, t]);
}
