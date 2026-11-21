import type { LevelId } from './curriculum';

export interface CurriculumLessonSummary {
  id: string;
  title: string;
  summary: string;
  minutes: number;
}

export interface CurriculumCourseSummary {
  id: string;
  title: string;
  subtitle: string;
  level: LevelId;
  glyph: string;
  color: string;
  lessons: CurriculumLessonSummary[];
}

export interface CurriculumLessonIndex extends CurriculumLessonSummary {
  courseId: string;
  courseTitle: string;
  level: LevelId;
}

export interface CurriculumLevelIndex {
  id: LevelId;
  title: string;
  blurb: string;
}

export interface CurriculumIndexData {
  courses: CurriculumCourseSummary[];
  levels: CurriculumLevelIndex[];
  allLessons: CurriculumLessonIndex[];
}
