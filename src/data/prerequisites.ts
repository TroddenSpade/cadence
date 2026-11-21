import { ALL_LESSONS, COURSES } from './curriculum';

/**
 * Explicit cross-course dependencies for the first lesson of each course.
 * Lessons later in a course default to the previous lesson, with a few
 * overrides for concepts that genuinely need more than one earlier lesson.
 */
const COURSE_PREREQUISITES: Record<string, string[]> = {
  'staff-pitch': [],
  'rhythm-meter': [],
  'intervals-scales': ['sound-pitch-keyboard'],
  'key-signatures': ['major-scale'],
  'triads-chords': ['major-scale', 'major-perfect-intervals'],
  'minor-reading': ['major-scale', 'major-minor-triads'],
  'harmony-progressions': ['major-scale', 'diatonic-chords'],
  modes: ['major-scale'],
  'ear-training': ['major-scale', 'interval-ear-lab'],
  'voice-leading': ['diatonic-functions'],
  'chromatic-harmony': ['seventh-chords'],
  counterpoint: ['voice-leading-principles'],
  'form-analysis': ['cadences-ii-v-i'],
  'advanced-harmony': ['seventh-chords'],
  'reading-the-score': ['treble-clef-reading', 'bass-clef-reading'],
  'rhythm-lab': ['time-signatures', 'subdivision-counting'],
  'melody-texture': ['diatonic-functions'],
  'chromatic-harmony-two': ['secondary-dominants', 'modulation-tonicization'],
  'counterpoint-form-two': ['imitation-canon', 'sonata-large-forms'],
  'jazz-fretboard-lab': ['seventh-chords', 'diatonic-chords'],
  'musicianship-lab': ['melodic-dictation', 'chord-progression-recognition'],
  'post-tonal-composition': ['extensions-alterations'],
};

const LESSON_PREREQUISITE_OVERRIDES: Record<string, string[]> = {
  // The circle needs both accidental orders before it can be read fluently.
  'circle-of-fifths': ['order-of-sharps', 'order-of-flats'],
  'grand-staff-reading': ['treble-clef-reading', 'bass-clef-reading'],
  'cadences-ii-v-i': ['diatonic-functions', 'major-minor-triads'],
  'seventh-chords': ['diatonic-chords', 'cadences-ii-v-i'],
  'modal-ear': ['seven-modes', 'interval-ear-lab'],
  'chord-progression-recognition': ['diatonic-functions', 'seventh-chords'],
  'species-counterpoint': ['voice-leading-principles'],
  'extensions-alterations': ['seventh-chords', 'secondary-dominants'],
};

const lessonsByCourse = new Map(
  COURSES.map((course) => [course.id, course.lessons.map((lesson) => lesson.id)]),
);

/** Full prerequisite graph, keyed by lesson id. */
export const LESSON_PREREQUISITES: Record<string, string[]> = {};

for (const lesson of ALL_LESSONS) {
  const courseLessons = lessonsByCourse.get(lesson.courseId) ?? [];
  const index = courseLessons.indexOf(lesson.id);
  const previous = index > 0 ? courseLessons[index - 1] : undefined;
  const base = previous ? [previous] : (COURSE_PREREQUISITES[lesson.courseId] ?? []);
  LESSON_PREREQUISITES[lesson.id] = [...new Set(base)];
}

for (const [lessonId, prerequisites] of Object.entries(LESSON_PREREQUISITE_OVERRIDES)) {
  if (LESSON_PREREQUISITES[lessonId]) {
    LESSON_PREREQUISITES[lessonId] = [...new Set(prerequisites)];
  }
}

export function prerequisitesFor(lessonId: string): string[] {
  return LESSON_PREREQUISITES[lessonId] ?? [];
}
