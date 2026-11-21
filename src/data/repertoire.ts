import type { ChordShape } from '../components/ChordDiagram';
import type { KeySignatureKind } from '../lib/music';
import type { Clef } from '../lib/types';

export type RepertoireLevel = 'beginner' | 'early' | 'intermediate' | 'advanced' | 'master';
export type RepertoireRole = 'solo' | 'accompaniment' | 'ensemble';

export interface RepertoireDifficulty {
  /** Start hands separately or together. */
  hands: 'separate' | 'together';
  /** Number of hand-position changes in the piece. */
  positionShifts: number;
  /** Target performance tempo in BPM. */
  tempoTarget: number;
  rhythmChallenges: string[];
}

export interface RepertoireNote {
  midi: number;
  /** Duration in beats. */
  beats: number;
  /** Suggested right-hand piano fingering (1 = thumb). */
  pianoFinger?: number;
}

export interface RepertoirePiece {
  id: string;
  title: string;
  composer: string;
  summary: string;
  level: RepertoireLevel;
  /** The lesson this piece reinforces. */
  afterLesson: string;
  /** Solo, accompaniment, or ensemble material. */
  role: RepertoireRole;
  difficulty: RepertoireDifficulty;
  keyLabel: string;
  clef: Clef;
  time: [number, number];
  beatsPerBar: number;
  keySig?: { count: number; type: KeySignatureKind };
  bpm: number;
  preferFlats?: boolean;
  notes: RepertoireNote[];
  /** Open-position accompaniment shapes with suggested fingers. */
  chords?: ChordShape[];
  capo?: number;
}

const note = (midi: number, beats: number, pianoFinger?: number): RepertoireNote => ({
  midi,
  beats,
  pianoFinger,
});

type SeedNote = number | [number, number] | [number, number, number];

const line = (items: SeedNote[]): RepertoireNote[] =>
  items.map((item) =>
    typeof item === 'number' ? note(item, 1) : note(item[0], item[1], item[2]),
  );

interface EtudeSeed {
  id: string;
  title: string;
  summary: string;
  level: RepertoireLevel;
  afterLesson: string;
  keyLabel: string;
  clef?: Clef;
  time?: [number, number];
  beatsPerBar?: number;
  keySig?: { count: number; type: KeySignatureKind };
  bpm: number;
  preferFlats?: boolean;
  chords?: ChordShape[];
  role?: RepertoireRole;
  hands?: 'separate' | 'together';
  positionShifts?: number;
  rhythmChallenges: string[];
  notes: SeedNote[];
}

const etude = (seed: EtudeSeed): RepertoirePiece => ({
  id: seed.id,
  title: seed.title,
  composer: 'Original etude',
  summary: seed.summary,
  level: seed.level,
  afterLesson: seed.afterLesson,
  role: seed.role ?? 'solo',
  difficulty: {
    hands: seed.hands ?? 'separate',
    positionShifts: seed.positionShifts ?? 0,
    tempoTarget: seed.bpm,
    rhythmChallenges: seed.rhythmChallenges,
  },
  keyLabel: seed.keyLabel,
  clef: seed.clef ?? 'treble',
  time: seed.time ?? [4, 4],
  beatsPerBar: seed.beatsPerBar ?? 4,
  keySig: seed.keySig,
  bpm: seed.bpm,
  preferFlats: seed.preferFlats,
  notes: line(seed.notes),
  chords: seed.chords,
});

export const OPEN_CHORDS: Record<string, ChordShape> = {
  C: {
    name: 'C',
    frets: [null, 3, 2, 0, 1, 0],
    fingers: [null, 3, 2, null, 1, null],
  },
  G: {
    name: 'G',
    frets: [3, 2, 0, 0, 0, 3],
    fingers: [2, 1, null, null, null, 3],
  },
  G7: {
    name: 'G7',
    frets: [3, 2, 0, 0, 0, 1],
    fingers: [3, 2, null, null, null, 1],
  },
  D: {
    name: 'D',
    frets: [null, null, 0, 2, 3, 2],
    fingers: [null, null, null, 1, 3, 2],
  },
  D7: {
    name: 'D7',
    frets: [null, null, 0, 2, 1, 2],
    fingers: [null, null, null, 2, 1, 3],
  },
  A: {
    name: 'A',
    frets: [null, 0, 2, 2, 2, 0],
    fingers: [null, null, 1, 2, 3, null],
  },
  Am: {
    name: 'Am',
    frets: [null, 0, 2, 2, 1, 0],
    fingers: [null, null, 2, 3, 1, null],
  },
  E: {
    name: 'E',
    frets: [0, 2, 2, 1, 0, 0],
    fingers: [null, 2, 3, 1, null, null],
  },
  Em: {
    name: 'Em',
    frets: [0, 2, 2, 0, 0, 0],
    fingers: [null, 2, 3, null, null, null],
  },
  Dm: {
    name: 'Dm',
    frets: [null, null, 0, 2, 3, 1],
    fingers: [null, null, null, 2, 3, 1],
  },
  F: {
    name: 'F',
    frets: [1, 3, 3, 2, 1, 1],
    fingers: [1, 3, 4, 2, 1, 1],
    barre: 1,
  },
};

const twinkleFirst = [
  note(60, 1, 1),
  note(60, 1, 1),
  note(67, 1, 5),
  note(67, 1, 5),
  note(69, 1, 5),
  note(69, 1, 5),
  note(67, 2, 5),
];

const twinkleSecond = [
  note(65, 1, 4),
  note(65, 1, 4),
  note(64, 1, 3),
  note(64, 1, 3),
  note(62, 1, 2),
  note(62, 1, 2),
  note(60, 2, 1),
];

const twinkleThird = [
  note(67, 1, 5),
  note(67, 1, 5),
  note(65, 1, 4),
  note(65, 1, 4),
  note(64, 1, 3),
  note(64, 1, 3),
  note(62, 2, 2),
];

export const REPERTOIRE: RepertoirePiece[] = [
  {
    id: 'ode-to-joy',
    title: 'Ode to Joy',
    composer: 'Ludwig van Beethoven',
    summary:
      'The famous theme from the Ninth Symphony. Stepwise motion, repeated notes, and one dotted rhythm — ideal after your first treble-clef lesson.',
    level: 'beginner',
    afterLesson: 'treble-clef-reading',
    role: 'solo',
    difficulty: {
      hands: 'separate',
      positionShifts: 0,
      tempoTarget: 84,
      rhythmChallenges: ['repeated notes', 'half-note phrase endings'],
    },
    keyLabel: 'C major',
    clef: 'treble',
    time: [4, 4],
    beatsPerBar: 4,
    bpm: 84,
    notes: [
      note(64, 1, 3),
      note(64, 1, 3),
      note(65, 1, 4),
      note(67, 1, 5),
      note(67, 1, 5),
      note(65, 1, 4),
      note(64, 1, 3),
      note(62, 1, 2),
      note(60, 1, 1),
      note(60, 1, 1),
      note(62, 1, 2),
      note(64, 1, 3),
      note(64, 3, 3),
      note(62, 1, 2),
      note(64, 1, 3),
      note(64, 1, 3),
      note(65, 1, 4),
      note(67, 1, 5),
      note(67, 1, 5),
      note(65, 1, 4),
      note(64, 1, 3),
      note(62, 1, 2),
      note(60, 1, 1),
      note(60, 1, 1),
      note(62, 1, 2),
      note(64, 1, 3),
      note(62, 3, 2),
      note(60, 1, 1),
    ],
    chords: [OPEN_CHORDS.C, OPEN_CHORDS.G, OPEN_CHORDS.C, OPEN_CHORDS.G],
  },
  {
    id: 'twinkle',
    title: 'Twinkle, Twinkle, Little Star',
    composer: 'Traditional',
    summary:
      'A first piece in C position. Keep the repeated notes light and let the half notes breathe at the end of each phrase.',
    level: 'beginner',
    afterLesson: 'beat-note-values',
    role: 'solo',
    difficulty: {
      hands: 'separate',
      positionShifts: 0,
      tempoTarget: 92,
      rhythmChallenges: ['repeated notes', 'half-note breathing'],
    },
    keyLabel: 'C major',
    clef: 'treble',
    time: [4, 4],
    beatsPerBar: 4,
    bpm: 92,
    notes: [
      ...twinkleFirst,
      ...twinkleSecond,
      ...twinkleThird,
      ...twinkleThird,
      ...twinkleFirst,
      ...twinkleSecond,
    ],
    chords: [OPEN_CHORDS.C, OPEN_CHORDS.F, OPEN_CHORDS.C, OPEN_CHORDS.G],
  },
  {
    id: 'aura-lee',
    title: 'Aura Lee',
    composer: 'George R. Poulton',
    summary:
      'A lyrical Civil War song, later borrowed for “Love Me Tender”. Practise a smooth right-hand line while the left hand holds simple open chords.',
    level: 'beginner',
    afterLesson: 'major-scale',
    role: 'solo',
    difficulty: {
      hands: 'separate',
      positionShifts: 1,
      tempoTarget: 76,
      rhythmChallenges: ['smooth melody', 'open-chord changes'],
    },
    keyLabel: 'C major',
    clef: 'treble',
    time: [4, 4],
    beatsPerBar: 4,
    bpm: 76,
    notes: [
      note(60, 1, 1),
      note(60, 1, 1),
      note(64, 1, 3),
      note(67, 1, 5),
      note(67, 1, 5),
      note(64, 1, 3),
      note(60, 1, 1),
      note(64, 1, 3),
      note(62, 1, 2),
      note(62, 1, 2),
      note(65, 1, 4),
      note(69, 1, 5),
      note(69, 1, 5),
      note(65, 1, 4),
      note(62, 2, 2),
      note(60, 1, 1),
      note(60, 1, 1),
      note(64, 1, 3),
      note(67, 1, 5),
      note(67, 1, 5),
      note(64, 1, 3),
      note(60, 1, 1),
      note(64, 1, 3),
      note(62, 1, 2),
      note(62, 1, 2),
      note(65, 1, 4),
      note(69, 1, 5),
      note(67, 1, 5),
      note(65, 1, 4),
      note(64, 1, 3),
      note(62, 1, 2),
      note(60, 4, 1),
    ],
    chords: [OPEN_CHORDS.C, OPEN_CHORDS.Am, OPEN_CHORDS.F, OPEN_CHORDS.G],
  },
  {
    id: 'minuet-in-g',
    title: 'Minuet in G',
    composer: 'Christian Petzold',
    summary:
      'A Baroque dance in 3/4, long attributed to Bach. This beginner arrangement sits an octave lower than the original; listen for the strong first beat and the light two-beat answer in each bar.',
    level: 'early',
    afterLesson: 'time-signatures',
    role: 'solo',
    difficulty: {
      hands: 'together',
      positionShifts: 1,
      tempoTarget: 108,
      rhythmChallenges: ['3/4 dance pulse', 'light two-beat answers'],
    },
    keyLabel: 'G major',
    clef: 'treble',
    time: [3, 4],
    beatsPerBar: 3,
    keySig: { count: 1, type: 'sharp' },
    bpm: 108,
    notes: [
      note(62, 1, 5),
      note(55, 1, 1),
      note(57, 1, 2),
      note(59, 1, 3),
      note(60, 1, 4),
      note(62, 2, 5),
      note(55, 1, 1),
      note(55, 1, 1),
      note(64, 1, 5),
      note(60, 1, 3),
      note(62, 1, 4),
      note(64, 1, 5),
      note(66, 1, 5),
      note(67, 2, 5),
      note(55, 1, 1),
      note(55, 1, 1),
      note(60, 1, 2),
      note(62, 1, 3),
      note(60, 1, 2),
      note(59, 1, 1),
      note(57, 1, 1),
      note(59, 1, 2),
      note(60, 1, 3),
      note(59, 1, 2),
      note(57, 1, 1),
      note(55, 1, 1),
      note(54, 1, 1),
      note(55, 1, 2),
      note(57, 1, 3),
      note(59, 1, 4),
      note(55, 1, 2),
      note(59, 1, 3),
      note(57, 1, 2),
      note(55, 1, 1),
    ],
    chords: [OPEN_CHORDS.G, OPEN_CHORDS.C, OPEN_CHORDS.D7, OPEN_CHORDS.G],
  },
  {
    id: 'scarborough-fair',
    title: 'Scarborough Fair',
    composer: 'Traditional English',
    summary:
      'A modal ballad in A minor. The narrow range and slow 3/4 pulse make it a good first minor-key piece for both hands.',
    level: 'early',
    afterLesson: 'natural-minor',
    role: 'solo',
    difficulty: {
      hands: 'together',
      positionShifts: 2,
      tempoTarget: 72,
      rhythmChallenges: ['3/4 pulse', 'modal melody'],
    },
    keyLabel: 'A minor',
    clef: 'treble',
    time: [3, 4],
    beatsPerBar: 3,
    bpm: 72,
    notes: [
      note(69, 2, 5),
      note(69, 1, 5),
      note(64, 2, 3),
      note(64, 1, 3),
      note(65, 2, 4),
      note(64, 1, 3),
      note(62, 3, 2),
      note(62, 2, 2),
      note(60, 1, 1),
      note(62, 2, 2),
      note(64, 1, 3),
      note(69, 3, 5),
      note(72, 2, 5),
      note(71, 1, 4),
      note(69, 2, 5),
      note(67, 1, 4),
      note(69, 3, 5),
      note(69, 2, 5),
      note(64, 1, 3),
      note(65, 2, 4),
      note(64, 1, 3),
      note(62, 3, 2),
    ],
    chords: [OPEN_CHORDS.Am, OPEN_CHORDS.G, OPEN_CHORDS.Am, OPEN_CHORDS.Em],
  },
  etude({
    id: 'open-string-waltz',
    title: 'Open String Waltz',
    summary: 'A first 3/4 etude using open strings and the G-major downbeat. Keep beat one warm and the two answers light.',
    level: 'beginner',
    afterLesson: 'time-signatures',
    keyLabel: 'G major',
    time: [3, 4],
    beatsPerBar: 3,
    keySig: { count: 1, type: 'sharp' },
    bpm: 84,
    chords: [OPEN_CHORDS.G, OPEN_CHORDS.D7, OPEN_CHORDS.G, OPEN_CHORDS.D7],
    rhythmChallenges: ['3/4 pulse', 'open-string tone'],
    notes: [55, 59, 62, 59, 55, 50, 55, 59, 62, 64, 62, 59],
  }),
  etude({
    id: 'stepwise-song',
    title: 'Stepwise Song',
    summary: 'A two-bar phrase repeated with a varied ending. Practise a smooth legato and a relaxed hand position.',
    level: 'beginner',
    afterLesson: 'treble-clef-reading',
    keyLabel: 'C major',
    bpm: 88,
    chords: [OPEN_CHORDS.C, OPEN_CHORDS.G, OPEN_CHORDS.C],
    rhythmChallenges: ['stepwise motion', 'repeated notes'],
    notes: [60, 62, 64, 65, 64, 62, 60, 62, 64, 62, 60, 60],
  }),
  etude({
    id: 'two-note-dance',
    title: 'Two-Note Dance',
    summary: 'A minor-key dance built from a two-note cell. Feel the pull between E and A while the hand stays quiet.',
    level: 'beginner',
    afterLesson: 'natural-minor',
    keyLabel: 'A minor',
    bpm: 92,
    chords: [OPEN_CHORDS.Am, OPEN_CHORDS.G, OPEN_CHORDS.Am, OPEN_CHORDS.Em],
    rhythmChallenges: ['minor third', 'repeated cell'],
    notes: [69, 67, 69, 72, 69, 67, 64, 67, 69, 67, 64, 60],
  }),
  etude({
    id: 'bass-clef-bridge',
    title: 'Bass Clef Bridge',
    summary: 'A bass-clef reading etude that walks from C up to G and back. Name each note before you play it.',
    level: 'beginner',
    afterLesson: 'bass-clef-reading',
    keyLabel: 'C major',
    clef: 'bass',
    bpm: 80,
    rhythmChallenges: ['bass-clef reading', 'stepwise bass'],
    notes: [48, 50, 52, 53, 55, 53, 52, 50, 48, 50, 52, 48],
  }),
  etude({
    id: 'steady-pulse-etude',
    title: 'Steady Pulse Etude',
    summary: 'Four short phrases with a changing middle note. Keep the quarter-note pulse identical in every bar.',
    level: 'beginner',
    afterLesson: 'beat-note-values',
    keyLabel: 'C major',
    bpm: 96,
    rhythmChallenges: ['steady quarter pulse', 'phrase endings'],
    notes: [60, 64, 67, 64, 62, 65, 69, 65, 60, 64, 67, 60],
  }),
  etude({
    id: 'open-chord-accompaniment',
    title: 'Open Chord Accompaniment',
    summary: 'A four-bar accompaniment study. Play the root and fifth in the left hand and let the right hand add the top note.',
    level: 'beginner',
    afterLesson: 'diatonic-chords',
    keyLabel: 'C major',
    bpm: 76,
    role: 'accompaniment',
    chords: [OPEN_CHORDS.C, OPEN_CHORDS.Am, OPEN_CHORDS.F, OPEN_CHORDS.G],
    rhythmChallenges: ['chord changes', 'root-fifth balance'],
    notes: [48, 52, 55, 52, 45, 48, 52, 48, 41, 45, 48, 45, 43, 47, 50, 47],
  }),
  etude({
    id: 'g-major-trail',
    title: 'G Major Trail',
    summary: 'A one-octave trail through G major with a single position shift. Listen for the leading tone F♯.',
    level: 'early',
    afterLesson: 'order-of-sharps',
    keyLabel: 'G major',
    keySig: { count: 1, type: 'sharp' },
    bpm: 96,
    positionShifts: 1,
    chords: [OPEN_CHORDS.G, OPEN_CHORDS.C, OPEN_CHORDS.D7, OPEN_CHORDS.G],
    rhythmChallenges: ['leading tone', 'position shift'],
    notes: [55, 59, 62, 64, 62, 59, 55, 57, 59, 62, 59, 57],
  }),
  etude({
    id: 'minor-third-sketch',
    title: 'Minor Third Sketch',
    summary: 'A minor-key sketch that circles the minor third. Keep the fifth finger curved and the wrist free.',
    level: 'early',
    afterLesson: 'minor-progressions',
    keyLabel: 'A minor',
    bpm: 84,
    positionShifts: 1,
    chords: [OPEN_CHORDS.Am, OPEN_CHORDS.Dm, OPEN_CHORDS.Em, OPEN_CHORDS.Am],
    rhythmChallenges: ['minor third', 'three-chord loop'],
    notes: [69, 72, 76, 72, 69, 67, 64, 67, 69, 72, 69, 67],
  }),
  etude({
    id: 'dotted-rhythm-etude',
    title: 'Dotted Rhythm Etude',
    summary: 'A dotted-quarter/eighth study in C. Count the short note as the last half-beat, not as a new beat.',
    level: 'early',
    afterLesson: 'rests-dotted-notes',
    keyLabel: 'C major',
    bpm: 72,
    rhythmChallenges: ['dotted rhythm', 'short-note placement'],
    notes: [
      [60, 1.5], [62, 0.5], [64, 1], [65, 1],
      [67, 1.5], [65, 0.5], [64, 1], [62, 1],
      [60, 1.5], [62, 0.5], [64, 1], [65, 1],
      [64, 1.5], [62, 0.5], [60, 1], [60, 1],
    ],
  }),
  etude({
    id: 'three-four-loop',
    title: 'Three-Four Loop',
    summary: 'A D-minor waltz loop with a repeated two-bar answer. Keep the left-hand chord changes ahead of the beat.',
    level: 'early',
    afterLesson: 'time-signatures',
    keyLabel: 'D minor',
    time: [3, 4],
    beatsPerBar: 3,
    keySig: { count: 1, type: 'flat' },
    bpm: 100,
    positionShifts: 1,
    chords: [OPEN_CHORDS.Dm, OPEN_CHORDS.Am, OPEN_CHORDS.Dm, OPEN_CHORDS.Am],
    rhythmChallenges: ['3/4 pulse', 'chord changes'],
    notes: [62, 65, 69, 65, 62, 65, 60, 64, 67, 64, 60, 62],
  }),
  etude({
    id: 'call-and-response',
    title: 'Call and Response',
    summary: 'An ensemble-style etude with a four-bar call and a four-bar answer. Play one line, then swap with a partner.',
    level: 'early',
    afterLesson: 'phrase-period-form',
    keyLabel: 'C major',
    bpm: 88,
    role: 'ensemble',
    chords: [OPEN_CHORDS.C, OPEN_CHORDS.F, OPEN_CHORDS.G, OPEN_CHORDS.C],
    rhythmChallenges: ['phrase contrast', 'answer ending'],
    notes: [60, 62, 64, 60, 65, 64, 62, 60, 67, 69, 67, 65, 64, 62, 60, 60],
  }),
  etude({
    id: 'open-string-folk',
    title: 'Open String Folk',
    summary: 'A folk-style accompaniment with a simple melodic top line. Let the open strings ring through the chord changes.',
    level: 'early',
    afterLesson: 'diatonic-chords',
    keyLabel: 'G major',
    keySig: { count: 1, type: 'sharp' },
    bpm: 92,
    role: 'accompaniment',
    positionShifts: 1,
    chords: [OPEN_CHORDS.G, OPEN_CHORDS.C, OPEN_CHORDS.D, OPEN_CHORDS.G],
    rhythmChallenges: ['open-string ring', 'chord changes'],
    notes: [55, 59, 62, 67, 62, 59, 57, 60, 64, 67, 64, 60],
  }),
  etude({
    id: 'circle-walk',
    title: 'Circle Walk',
    summary: 'A stepwise walk through the sharp side of the circle of fifths. Track the key signature before each phrase.',
    level: 'intermediate',
    afterLesson: 'circle-of-fifths',
    keyLabel: 'C major',
    bpm: 104,
    positionShifts: 2,
    chords: [OPEN_CHORDS.C, OPEN_CHORDS.F, OPEN_CHORDS.G, OPEN_CHORDS.Am],
    rhythmChallenges: ['position shifts', 'key-signature tracking'],
    notes: [60, 62, 64, 65, 67, 69, 71, 72, 71, 69, 67, 65, 64, 62, 60, 60],
  }),
  etude({
    id: 'syncopated-sketch',
    title: 'Syncopated Sketch',
    summary: 'A G-major study with tied off-beats. Clap the rhythm before playing it and keep the click on the beat.',
    level: 'intermediate',
    afterLesson: 'subdivision-counting',
    keyLabel: 'G major',
    keySig: { count: 1, type: 'sharp' },
    bpm: 90,
    positionShifts: 1,
    chords: [OPEN_CHORDS.G, OPEN_CHORDS.C, OPEN_CHORDS.D7, OPEN_CHORDS.G],
    rhythmChallenges: ['syncopation', 'off-beat ties'],
    notes: [
      [67, 1.5], [69, 0.5], [71, 1], [72, 1],
      [74, 1.5], [72, 0.5], [71, 1], [69, 1],
      [67, 1.5], [66, 0.5], [67, 1], [69, 1],
      [71, 1.5], [69, 0.5], [67, 1], [67, 1],
    ],
  }),
  etude({
    id: 'seventh-chord-study',
    title: 'Seventh Chord Study',
    summary: 'A slow accompaniment study moving through C, G7, Am, and F. Hear the seventh resolve before you change chord.',
    level: 'intermediate',
    afterLesson: 'seventh-chords',
    keyLabel: 'C major',
    bpm: 76,
    role: 'accompaniment',
    positionShifts: 1,
    chords: [OPEN_CHORDS.C, OPEN_CHORDS.G7, OPEN_CHORDS.Am, OPEN_CHORDS.F],
    rhythmChallenges: ['seventh resolution', 'voice leading'],
    notes: [48, 52, 55, 59, 43, 47, 50, 53, 45, 48, 52, 55, 41, 45, 48, 52],
  }),
  etude({
    id: 'modal-morning',
    title: 'Modal Morning',
    summary: 'A D-Dorian melody that never quite settles on a major tonic. Listen for the raised sixth and the open fifth.',
    level: 'intermediate',
    afterLesson: 'seven-modes',
    keyLabel: 'D dorian',
    bpm: 84,
    positionShifts: 1,
    rhythmChallenges: ['modal colour', 'open fifth'],
    notes: [62, 64, 65, 67, 69, 67, 65, 64, 62, 60, 62, 64, 65, 67, 69, 62],
  }),
  etude({
    id: 'arpeggio-ladder',
    title: 'Arpeggio Ladder',
    summary: 'A broken-chord etude that climbs through G and C. Keep the thumb silent on the position shifts.',
    level: 'intermediate',
    afterLesson: 'chord-inversions',
    keyLabel: 'G major',
    keySig: { count: 1, type: 'sharp' },
    bpm: 96,
    positionShifts: 2,
    chords: [OPEN_CHORDS.G, OPEN_CHORDS.C, OPEN_CHORDS.G, OPEN_CHORDS.D7],
    rhythmChallenges: ['broken chords', 'position shifts'],
    notes: [55, 59, 62, 67, 62, 59, 55, 59, 60, 64, 67, 72, 67, 64, 60, 64],
  }),
  etude({
    id: 'bass-line-and-melody',
    title: 'Bass Line and Melody',
    summary: 'An ensemble-style F-major piece with a moving bass and a simple top line. Play either part, then combine them.',
    level: 'intermediate',
    afterLesson: 'diatonic-functions',
    keyLabel: 'F major',
    keySig: { count: 1, type: 'flat' },
    bpm: 82,
    role: 'ensemble',
    positionShifts: 2,
    chords: [OPEN_CHORDS.F, OPEN_CHORDS.Am, OPEN_CHORDS.Dm, OPEN_CHORDS.C],
    rhythmChallenges: ['two-part balance', 'bass movement'],
    notes: [65, 67, 69, 70, 69, 67, 65, 64, 60, 62, 64, 65, 64, 62, 60, 60],
  }),
  etude({
    id: 'pentatonic-run',
    title: 'Pentatonic Run',
    summary: 'A fast A-minor pentatonic run with a repeated anchor note. Keep the wrist loose and aim for even tone.',
    level: 'intermediate',
    afterLesson: 'minor-progressions',
    keyLabel: 'A minor',
    bpm: 108,
    positionShifts: 2,
    rhythmChallenges: ['pentatonic shape', 'even tone'],
    notes: [69, 72, 74, 76, 74, 76, 74, 72, 69, 67, 64, 67, 69, 72, 74, 69],
  }),
  etude({
    id: 'chromatic-turn',
    title: 'Chromatic Turn',
    summary: 'A chromatic passing-tone etude that turns around a central C. Name each accidental as you play it.',
    level: 'advanced',
    afterLesson: 'secondary-dominants',
    keyLabel: 'C major',
    bpm: 92,
    hands: 'together',
    positionShifts: 3,
    rhythmChallenges: ['chromatic passing tones', 'accidental reading'],
    notes: [60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 71, 69, 67],
  }),
  etude({
    id: 'two-voice-etude',
    title: 'Two-Voice Etude',
    summary: 'A two-voice G-major study. Hold each voice as a line and listen for the interval where the lines meet.',
    level: 'advanced',
    afterLesson: 'voice-leading-principles',
    keyLabel: 'G major',
    keySig: { count: 1, type: 'sharp' },
    bpm: 76,
    role: 'ensemble',
    hands: 'together',
    positionShifts: 2,
    rhythmChallenges: ['voice independence', 'interval balance'],
    notes: [55, 59, 62, 64, 62, 59, 55, 59, 57, 60, 64, 67, 64, 60, 57, 60],
  }),
  etude({
    id: 'syncopated-jazz-line',
    title: 'Syncopated Jazz Line',
    summary: 'An F-major line with a lazy off-beat feel. Keep the eighth-note pulse constant while the accents move.',
    level: 'advanced',
    afterLesson: 'extensions-alterations',
    keyLabel: 'F major',
    keySig: { count: 1, type: 'flat' },
    bpm: 104,
    hands: 'together',
    positionShifts: 2,
    rhythmChallenges: ['off-beat accents', 'swing feel'],
    notes: [
      [65, 1.5], [69, 0.5], [72, 1], [76, 1],
      [72, 1.5], [69, 0.5], [65, 1], [67, 1],
      [69, 1.5], [72, 0.5], [74, 1], [72, 1],
      [69, 1.5], [67, 0.5], [65, 1], [65, 1],
    ],
  }),
  etude({
    id: 'modal-interchange',
    title: 'Modal Interchange',
    summary: 'A D-minor miniature that borrows a major IV. Listen for the colour change and keep the bass line steady.',
    level: 'advanced',
    afterLesson: 'modal-ear',
    keyLabel: 'D minor',
    keySig: { count: 1, type: 'flat' },
    bpm: 80,
    hands: 'together',
    positionShifts: 2,
    rhythmChallenges: ['borrowed chord', 'modal colour'],
    notes: [62, 65, 69, 70, 69, 65, 62, 60, 62, 64, 65, 69, 67, 65, 64, 62],
  }),
  etude({
    id: 'sight-reading-sprint',
    title: 'Sight-Reading Sprint',
    summary: 'A compact C-major reading sprint with leaps in the second phrase. Look ahead by one bar, not one note.',
    level: 'advanced',
    afterLesson: 'grand-staff-reading',
    keyLabel: 'C major',
    bpm: 100,
    hands: 'together',
    positionShifts: 2,
    rhythmChallenges: ['leaps', 'reading ahead'],
    notes: [60, 64, 67, 72, 71, 67, 64, 60, 62, 65, 69, 74, 72, 69, 65, 62],
  }),
  etude({
    id: 'counterpoint-duet',
    title: 'Counterpoint Duet',
    summary: 'An A-minor duet in two voices. Keep each line singable and let the imitation emerge without accenting it.',
    level: 'advanced',
    afterLesson: 'species-counterpoint',
    keyLabel: 'A minor',
    bpm: 72,
    role: 'ensemble',
    hands: 'together',
    positionShifts: 2,
    rhythmChallenges: ['imitation', 'independent lines'],
    notes: [57, 60, 64, 60, 59, 62, 65, 62, 57, 60, 64, 67, 64, 60, 57, 57],
  }),
  etude({
    id: 'asymmetric-meter',
    title: 'Asymmetric Meter',
    summary: 'A 5/4 etude grouped 3+2. Count the larger group first, then let the melody mark the split.',
    level: 'master',
    afterLesson: 'rhythmic-dictation',
    keyLabel: 'C major',
    time: [5, 4],
    beatsPerBar: 5,
    bpm: 84,
    hands: 'together',
    positionShifts: 2,
    rhythmChallenges: ['5/4 grouping', '3+2 accent'],
    notes: [60, 62, 64, 65, 67, 69, 67, 65, 64, 62, 60, 62, 64, 65, 67],
  }),
  etude({
    id: 'chromatic-bass-study',
    title: 'Chromatic Bass Study',
    summary: 'A chromatic bass line climbing two octaves. Keep the hand relaxed and listen for the half-step tension.',
    level: 'master',
    afterLesson: 'modulation-tonicization',
    keyLabel: 'C major',
    bpm: 88,
    clef: 'bass',
    hands: 'together',
    positionShifts: 4,
    rhythmChallenges: ['chromatic line', 'position shifts'],
    notes: [48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 59, 57, 55],
  }),
  etude({
    id: 'quartal-etude',
    title: 'Quartal Etude',
    summary: 'A quartal-harmony study built from stacked fourths. Listen for the open, ambiguous colour and keep the top voice smooth.',
    level: 'master',
    afterLesson: 'symmetrical-quartal',
    keyLabel: 'C major',
    bpm: 76,
    hands: 'together',
    positionShifts: 3,
    rhythmChallenges: ['quartal voicings', 'top-voice leading'],
    notes: [60, 65, 70, 63, 67, 72, 65, 69, 74, 67, 71, 76, 69, 72, 65, 60],
  }),
  etude({
    id: 'metrical-displacement',
    title: 'Metrical Displacement',
    summary: 'A 3/4 study that keeps shifting the accent by one beat. Count aloud until the displacement feels intentional.',
    level: 'master',
    afterLesson: 'rhythmic-dictation',
    keyLabel: 'C major',
    time: [3, 4],
    beatsPerBar: 3,
    bpm: 92,
    hands: 'together',
    positionShifts: 2,
    rhythmChallenges: ['metrical displacement', '3/4 accents'],
    notes: [60, 62, 64, 60, 62, 64, 62, 64, 65, 62, 64, 65, 64, 65, 67, 64, 65, 67],
  }),
  etude({
    id: 'twelve-tone-miniature',
    title: 'Twelve-Tone Miniature',
    summary: 'A short atonal miniature that uses all twelve pitch classes. Follow the row shape rather than a key.',
    level: 'master',
    afterLesson: 'set-theory-serialism',
    keyLabel: 'Atonal',
    bpm: 72,
    hands: 'together',
    positionShifts: 4,
    rhythmChallenges: ['atonality', 'row shape'],
    notes: [60, 61, 63, 62, 65, 64, 67, 66, 69, 68, 71, 70, 73, 72, 74, 62],
  }),
];

export const REPERTOIRE_MAP: Record<string, RepertoirePiece> = Object.fromEntries(
  REPERTOIRE.map((piece) => [piece.id, piece]),
);

export function piecesAfterLesson(lessonId: string): RepertoirePiece[] {
  return REPERTOIRE.filter((piece) => piece.afterLesson === lessonId);
}

export interface RepertoirePracticePhrase {
  startBar: number;
  endBar: number;
}

export interface RepertoirePracticePlan {
  phrases: RepertoirePracticePhrase[];
  handsSeparate: boolean;
  tempoLadder: number[];
  recordingPrompt: string;
  totalBars: number;
}

const RECORDING_PROMPTS: Record<RepertoireRole, string> = {
  solo: 'Record one clean pass at {bpm} BPM. Listen for a steady pulse, even tone, and a clear phrase ending.',
  accompaniment:
    'Record the accompaniment at {bpm} BPM, then play the melody over the recording and check the balance.',
  ensemble:
    'Record your part at {bpm} BPM, then play it back with a partner or the other hand and listen for balance.',
};

export function repertoirePracticePlan(piece: RepertoirePiece): RepertoirePracticePlan {
  const totalBeats = piece.notes.reduce((sum, note) => sum + note.beats, 0);
  const totalBars = Math.max(1, Math.ceil(totalBeats / piece.beatsPerBar));
  const span = totalBars <= 2 ? 1 : 2;
  const phrases: RepertoirePracticePhrase[] = [];
  for (let startBar = 1; startBar <= totalBars; startBar += span) {
    phrases.push({ startBar, endBar: Math.min(totalBars, startBar + span - 1) });
  }
  const tempoLadder = [...new Set([0.5, 0.65, 0.8, 1].map((ratio) => Math.round(piece.bpm * ratio)))];
  return {
    phrases,
    handsSeparate: piece.difficulty.hands === 'separate' || piece.role !== 'solo',
    tempoLadder,
    recordingPrompt: RECORDING_PROMPTS[piece.role],
    totalBars,
  };
}

export const REPERTOIRE_LEVELS: Array<{ id: RepertoireLevel; title: string }> = [
  { id: 'beginner', title: 'Beginner' },
  { id: 'early', title: 'Early intermediate' },
  { id: 'intermediate', title: 'Intermediate' },
  { id: 'advanced', title: 'Advanced' },
  { id: 'master', title: 'Master' },
];
