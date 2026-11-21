import { ANALYSIS_MAP } from '../lib/analysis';
import { LOOP_KEYS, LOOP_STYLES, type LoopStyleId } from '../lib/loops';
import { REPERTOIRE_MAP } from './repertoire';

export type StylePathId = 'classical' | 'pop' | 'jazz' | 'blues-folk';

export type StylePathStep =
  | { kind: 'lesson'; lessonId: string }
  | { kind: 'piece'; pieceId: string }
  | { kind: 'loop'; styleId: LoopStyleId; keyPc: number }
  | { kind: 'analysis'; progressionId: string }
  | { kind: 'room'; room: 'sight-reading' | 'rhythm' | 'trainer' | 'repertoire' };

export interface StylePathWord {
  term: string;
  definition: string;
}

export interface StylePathListening {
  title: string;
  credit: string;
  why: string;
}

export interface StylePathCheckpoint {
  title: string;
  description: string;
  route: string;
}

export interface StylePath {
  id: StylePathId;
  /** English display text; translate at the call site. */
  title: string;
  tagline: string;
  description: string;
  /** A level name already used by the curriculum. */
  level: string;
  steps: StylePathStep[];
  vocabulary: StylePathWord[];
  listening: StylePathListening[];
  checkpoint: StylePathCheckpoint;
}

export const STYLE_PATHS: StylePath[] = [
  {
    id: 'classical',
    title: 'The classical path',
    tagline: 'Read the page, shape the phrase.',
    description:
      'Start with the staff, then learn how a phrase is built and how a cadence closes it. The pieces move from a single line to two hands and a dance form.',
    level: 'Foundations',
    steps: [
      { kind: 'lesson', lessonId: 'treble-clef-reading' },
      { kind: 'piece', pieceId: 'ode-to-joy' },
      { kind: 'lesson', lessonId: 'major-scale' },
      { kind: 'piece', pieceId: 'minuet-in-g' },
      { kind: 'lesson', lessonId: 'cadences-ii-v-i' },
      { kind: 'analysis', progressionId: 'classical-period' },
      { kind: 'lesson', lessonId: 'phrase-period-form' },
      { kind: 'piece', pieceId: 'open-string-waltz' },
      { kind: 'lesson', lessonId: 'sonata-large-forms' },
    ],
    vocabulary: [
      { term: 'Phrase', definition: 'A short musical thought that feels complete enough to answer.' },
      { term: 'Period', definition: 'An antecedent phrase that opens, followed by a consequent phrase that closes.' },
      { term: 'Cadence', definition: 'The harmonic punctuation at the end of a phrase.' },
    ],
    listening: [
      { title: 'Greensleeves', credit: 'Traditional English', why: 'Listen for the repeated phrase shape and where the cadence lands.' },
      { title: 'La folia', credit: 'Traditional European', why: 'Follow the repeating bass pattern under changing melodic figures.' },
      { title: 'Canon in D', credit: 'Johann Pachelbel', why: 'Hear how a short phrase becomes a larger structure through repetition.' },
    ],
    checkpoint: {
      title: 'Perform and name the cadence',
      description:
        'Play Minuet in G at a steady tempo, then name the cadence that closes each phrase.',
      route: '/repertoire/minuet-in-g',
    },
  },
  {
    id: 'pop',
    title: 'The pop path',
    tagline: 'Four chords, a strong pulse, a melody on top.',
    description:
      'Learn the beat first, then the chords that carry most songs. The loop and the analysis room show why the same four bars keep working.',
    level: 'Foundations',
    steps: [
      { kind: 'lesson', lessonId: 'beat-note-values' },
      { kind: 'piece', pieceId: 'twinkle' },
      { kind: 'lesson', lessonId: 'diatonic-chords' },
      { kind: 'loop', styleId: 'pop', keyPc: 0 },
      { kind: 'analysis', progressionId: 'modal-rock' },
      { kind: 'lesson', lessonId: 'cadences-ii-v-i' },
      { kind: 'piece', pieceId: 'open-string-folk' },
      { kind: 'loop', styleId: 'folk', keyPc: 7 },
      { kind: 'room', room: 'sight-reading' },
    ],
    vocabulary: [
      { term: 'Hook', definition: 'The short melodic or rhythmic idea a listener remembers first.' },
      { term: 'Chorus', definition: 'The repeated section that carries the main message of a song.' },
      { term: 'Backbeat', definition: 'The emphasis on beats two and four in most pop and rock.' },
    ],
    listening: [
      { title: 'Stand By Me', credit: 'Ben E. King', why: 'Listen for the bass line and the way the chorus opens up the loop.' },
      { title: 'Let It Be', credit: 'The Beatles', why: 'Follow the verse-to-chorus lift and the simple four-chord frame.' },
      { title: 'Every Breath You Take', credit: 'The Police', why: 'Hear how one repeating harmonic loop carries an entire song.' },
    ],
    checkpoint: {
      title: 'Improvise over the pop loop',
      description:
        'Play two four-bar phrases over the pop loop, then repeat the same idea in a different key.',
      route: '/loops?style=pop&key=0',
    },
  },
  {
    id: 'jazz',
    title: 'The jazz path',
    tagline: 'Hear the seventh, follow the guide tones.',
    description:
      'Seventh chords turn a progression into a conversation. Work from ii–V–I outwards, then use the loop to hear the same motion in a different key.',
    level: 'Intermediate',
    steps: [
      { kind: 'lesson', lessonId: 'major-scale' },
      { kind: 'lesson', lessonId: 'seventh-chords' },
      { kind: 'analysis', progressionId: 'two-five-one' },
      { kind: 'loop', styleId: 'jazz', keyPc: 0 },
      { kind: 'lesson', lessonId: 'chord-progression-recognition' },
      { kind: 'piece', pieceId: 'seventh-chord-study' },
      { kind: 'loop', styleId: 'blues', keyPc: 5 },
      { kind: 'lesson', lessonId: 'extensions-alterations' },
      { kind: 'room', room: 'rhythm' },
    ],
    vocabulary: [
      { term: 'Guide tones', definition: 'The thirds and sevenths that define a chord’s quality and movement.' },
      { term: 'Comping', definition: 'The chords and rhythms a rhythm-section player uses to support a soloist.' },
      { term: 'ii–V–I', definition: 'The central cadence of tonal jazz: predominant, dominant, tonic.' },
    ],
    listening: [
      { title: 'Autumn Leaves', credit: 'Joseph Kosma', why: 'Track the ii–V–I motion and the guide tones through each phrase.' },
      { title: 'Take the A Train', credit: 'Billy Strayhorn', why: 'Listen for the relaxed comping and the shape of the melody.' },
      { title: 'So What', credit: 'Miles Davis', why: 'Hear how modal space changes the role of the rhythm section.' },
    ],
    checkpoint: {
      title: 'Analyze and play the guide tones',
      description:
        'Analyze the ii–V–I progression, then play the guide tones over the jazz loop in a new key.',
      route: '/analysis?progression=two-five-one',
    },
  },
  {
    id: 'blues-folk',
    title: 'The blues & folk path',
    tagline: 'Modal colour, open strings, and space.',
    description:
      'Minor pentatonic and modal harmony are forgiving places to improvise. Learn the scale, feel the twelve-bar shape, and let the loop carry the form.',
    level: 'Beginner',
    steps: [
      { kind: 'lesson', lessonId: 'natural-minor' },
      { kind: 'piece', pieceId: 'minor-third-sketch' },
      { kind: 'lesson', lessonId: 'minor-progressions' },
      { kind: 'loop', styleId: 'blues', keyPc: 9 },
      { kind: 'analysis', progressionId: 'minor-lament' },
      { kind: 'room', room: 'rhythm' },
      { kind: 'lesson', lessonId: 'seven-modes' },
      { kind: 'loop', styleId: 'folk', keyPc: 7 },
      { kind: 'piece', pieceId: 'open-string-folk' },
    ],
    vocabulary: [
      { term: '12-bar blues', definition: 'A repeating three-phrase form built on I, IV, and V.' },
      { term: 'Shuffle', definition: 'A swung subdivision that gives the blues its forward lean.' },
      { term: 'Modal', definition: 'Harmony that treats a mode, rather than a functional key, as home.' },
    ],
    listening: [
      { title: 'Cross Road Blues', credit: 'Robert Johnson', why: 'Listen for the call-and-response guitar phrases and the shuffle.' },
      { title: 'Freight Train', credit: 'Elizabeth Cotten', why: 'Follow the alternating bass and the open-string folk texture.' },
      { title: 'Amazing Grace', credit: 'Traditional', why: 'Hear how a simple modal melody can carry a whole performance.' },
    ],
    checkpoint: {
      title: 'Improvise over the blues',
      description:
        'Play two short blues phrases over the twelve-bar feel, then repeat the shape with open chords.',
      route: '/loops?style=blues&key=9',
    },
  },
];

export const STYLE_PATH_MAP: Record<string, StylePath> = Object.fromEntries(
  STYLE_PATHS.map((path) => [path.id, path]),
);

const ROOMS: Record<
  Extract<StylePathStep, { kind: 'room' }>['room'],
  { title: string; detail: string; route: string }
> = {
  'sight-reading': {
    title: 'Sight-reading room',
    detail: 'Read four bars, play them back in order, and check every pitch.',
    route: '/sight-reading',
  },
  rhythm: {
    title: 'Rhythm room',
    detail: 'Echo a two-bar pattern by tapping, then play the same rhythm on one note.',
    route: '/rhythm',
  },
  trainer: {
    title: 'Trainer',
    detail: 'Build a short drill on the topic this path is developing.',
    route: '/trainer',
  },
  repertoire: {
    title: 'Graded repertoire',
    detail: 'Choose another piece at the same level and read it once without stopping.',
    route: '/repertoire',
  },
};

type Translate = (key: string, vars?: Record<string, string | number>) => string;

export interface ResolvedStylePathStep {
  kindLabel: string;
  title: string;
  detail: string;
  route: string;
}

export function stylePathStepKey(pathId: string, step: StylePathStep): string {
  if (step.kind === 'lesson') return `${pathId}:lesson:${step.lessonId}`;
  if (step.kind === 'piece') return `${pathId}:piece:${step.pieceId}`;
  if (step.kind === 'loop') return `${pathId}:loop:${step.styleId}:${step.keyPc}`;
  if (step.kind === 'analysis') return `${pathId}:analysis:${step.progressionId}`;
  return `${pathId}:room:${step.room}`;
}

export function stylePathCheckpointKey(pathId: string): string {
  return `${pathId}:checkpoint`;
}

interface StylePathProgressSource {
  lessons: Record<string, { completedAt?: number; skippedAt?: number }>;
  pathSteps?: Record<string, number>;
}

export function stylePathStepComplete(
  pathId: string,
  step: StylePathStep,
  state: StylePathProgressSource,
): boolean {
  if (step.kind === 'lesson') {
    const progress = state.lessons[step.lessonId];
    return Boolean(progress?.completedAt || progress?.skippedAt);
  }
  return Boolean(state.pathSteps?.[stylePathStepKey(pathId, step)]);
}

export function pathLessonIds(path: StylePath): string[] {
  return path.steps
    .filter((step): step is Extract<StylePathStep, { kind: 'lesson' }> => step.kind === 'lesson')
    .map((step) => step.lessonId);
}

export function stylePathProgress(
  path: StylePath,
  state: StylePathProgressSource,
): { done: number; total: number; stepsDone: number; checkpointDone: boolean } {
  const stepsDone = path.steps.filter((step) => stylePathStepComplete(path.id, step, state)).length;
  const checkpointDone = Boolean(state.pathSteps?.[stylePathCheckpointKey(path.id)]);
  return {
    done: stepsDone + (checkpointDone ? 1 : 0),
    total: path.steps.length + 1,
    stepsDone,
    checkpointDone,
  };
}

export function resolveStylePathStep(
  step: StylePathStep,
  lessonMap: Record<string, { title: string; summary: string }>,
  t: Translate,
): ResolvedStylePathStep {
  if (step.kind === 'lesson') {
    const lesson = lessonMap[step.lessonId];
    return {
      kindLabel: t('Lesson'),
      title: lesson?.title ?? step.lessonId,
      detail: lesson?.summary ?? '',
      route: `/lesson/${step.lessonId}`,
    };
  }
  if (step.kind === 'piece') {
    const piece = REPERTOIRE_MAP[step.pieceId];
    return {
      kindLabel: t('Repertoire'),
      title: piece ? t(piece.title) : step.pieceId,
      detail: piece ? t(piece.summary) : '',
      route: `/repertoire/${step.pieceId}`,
    };
  }
  if (step.kind === 'loop') {
    const style = LOOP_STYLES.find((candidate) => candidate.id === step.styleId) ?? LOOP_STYLES[0];
    const key = LOOP_KEYS.find((candidate) => candidate.pc === step.keyPc) ?? LOOP_KEYS[0];
    return {
      kindLabel: t('Backing loop'),
      title: t('{style} in {key}', { style: t(style.label), key: key.label }),
      detail: t(style.description),
      route: `/loops?style=${style.id}&key=${key.pc}`,
    };
  }
  if (step.kind === 'analysis') {
    const progression = ANALYSIS_MAP[step.progressionId];
    return {
      kindLabel: t('Analysis'),
      title: progression ? t(progression.title) : step.progressionId,
      detail: progression ? t(progression.blurb) : '',
      route: `/analysis?progression=${step.progressionId}`,
    };
  }
  const room = ROOMS[step.room];
  return {
    kindLabel: t('Practice room'),
    title: t(room.title),
    detail: t(room.detail),
    route: room.route,
  };
}
