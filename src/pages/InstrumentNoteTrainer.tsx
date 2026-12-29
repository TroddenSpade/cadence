import { useEffect, useMemo, useState } from 'react';
import Icon from '../components/Icons';
import Piano, { type MarkState } from '../components/Piano';
import StringLane from '../components/StringLane';
import { synth } from '../lib/audio';
import { useI18n } from '../lib/i18n';
import { pitchClass, type NoteNaming } from '../lib/music';
import {
  PIANO_RANGES,
  createGuitarStringSession,
  createPianoSession,
  guitarTrainingStrings,
  noteDisplay,
  type GuitarTrainingString,
  type NoteTrainerQuestion,
  type PianoRange,
} from '../lib/noteTrainer';
import { useProgress } from '../lib/progress';
import { tuningById } from '../lib/tunings';

type Instrument = 'piano' | 'guitar';

interface PracticeSession {
  instrument: Instrument;
  stringNumber?: number;
  openMidi?: number;
  range?: PianoRange;
  questions: NoteTrainerQuestion[];
  index: number;
  phase: 'quiz' | 'feedback' | 'done';
  answers: boolean[];
  selectedMidi: number | null;
  selectedChoice: number | null;
}

const NATURAL_PITCH_CLASSES = new Set([0, 2, 4, 5, 7, 9, 11]);
const PASS_ACCURACY = 0.7;
const NAMING_OPTIONS: Array<{ id: NoteNaming; label: string }> = [
  { id: 'letters', label: 'ABC + numbers' },
  { id: 'solfege', label: 'Do Re Mi + numbers' },
  { id: 'both', label: 'Both' },
];

function playMidi(midi: number) {
  synth.stopAll();
  synth.playNote(midi, 0, 1.1, 0.72);
}

function skillForMidi(midi: number): string[] {
  return [NATURAL_PITCH_CLASSES.has(pitchClass(midi)) ? 'find-note-natural' : 'find-note-chromatic'];
}

export default function InstrumentNoteTrainer() {
  const { t } = useI18n();
  const {
    state,
    settings,
    updateSettings,
    recordAnswer,
    markStringLearned,
    recordStringPractice,
    recordPianoPractice,
  } = useProgress();
  const naming = settings.noteNaming;
  const [instrument, setInstrument] = useState<Instrument>(
    settings.instrument === 'piano' ? 'piano' : 'guitar',
  );
  const [activeStringIndex, setActiveStringIndex] = useState(0);
  const [previewMidi, setPreviewMidi] = useState<number | null>(null);
  const [rangeId, setRangeId] = useState('middle');
  const [session, setSession] = useState<PracticeSession | null>(null);

  const tuning = tuningById('guitar', settings.guitarTuning);
  const strings = useMemo(() => guitarTrainingStrings(tuning), [tuning]);
  const activeString = strings[Math.min(activeStringIndex, strings.length - 1)] ?? strings[0];
  const range = PIANO_RANGES.find((item) => item.id === rangeId) ?? PIANO_RANGES[0];

  useEffect(() => {
    if (activeStringIndex >= strings.length) setActiveStringIndex(0);
  }, [activeStringIndex, strings.length]);

  const stringProgress = (stringNumber: number) =>
    state.noteTrainer.strings[`${tuning.id}:${stringNumber}`];

  const currentQuestion = session?.questions[session.index];

  const startGuitarPractice = (stringIndex: number) => {
    const string = strings[stringIndex] ?? strings[0];
    markStringLearned(tuning.id, string.number);
    setActiveStringIndex(stringIndex);
    setSession({
      instrument: 'guitar',
      stringNumber: string.number,
      openMidi: string.midi,
      questions: createGuitarStringSession(string.midi, string.number).questions,
      index: 0,
      phase: 'quiz',
      answers: [],
      selectedMidi: null,
      selectedChoice: null,
    });
  };

  const startPianoPractice = () => {
    setSession({
      instrument: 'piano',
      range,
      questions: createPianoSession(range),
      index: 0,
      phase: 'quiz',
      answers: [],
      selectedMidi: null,
      selectedChoice: null,
    });
  };

  const answer = (correct: boolean, selectedMidi?: number, selectedChoice?: number) => {
    if (!session || session.phase !== 'quiz' || !currentQuestion) return;
    recordAnswer(skillForMidi(currentQuestion.targetMidi), correct);
    setSession({
      ...session,
      phase: 'feedback',
      answers: [...session.answers, correct],
      selectedMidi: selectedMidi ?? null,
      selectedChoice: selectedChoice ?? null,
    });
  };

  const finishSession = (finished: PracticeSession) => {
    const accuracy = finished.answers.filter(Boolean).length / Math.max(1, finished.questions.length);
    if (finished.instrument === 'guitar' && finished.stringNumber) {
      recordStringPractice(tuning.id, finished.stringNumber, accuracy);
    } else if (finished.instrument === 'piano') {
      recordPianoPractice(accuracy);
    }
    setSession({ ...finished, phase: 'done' });
  };

  const nextQuestion = () => {
    if (!session) return;
    if (session.phase === 'done') return;
    if (session.index + 1 >= session.questions.length) {
      finishSession(session);
      return;
    }
    setSession({
      ...session,
      index: session.index + 1,
      phase: 'quiz',
      selectedMidi: null,
      selectedChoice: null,
    });
  };

  const restartSession = () => {
    if (!session) return;
    if (session.instrument === 'guitar') {
      const string = strings.find((item) => item.number === session.stringNumber) ?? strings[0];
      startGuitarPractice(string.index);
    } else if (session.range) {
      setSession({
        instrument: 'piano',
        range: session.range,
        questions: createPianoSession(session.range),
        index: 0,
        phase: 'quiz',
        answers: [],
        selectedMidi: null,
        selectedChoice: null,
      });
    }
  };

  const exitSession = () => {
    synth.stopAll();
    setSession(null);
  };

  // Keyboard flow: number keys pick an answer, Enter advances feedback.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (!session || !currentQuestion || session.phase === 'done') return;
      if (session.phase === 'feedback' && event.key === 'Enter') {
        event.preventDefault();
        nextQuestion();
        return;
      }
      if (session.phase === 'quiz' && currentQuestion.mode === 'name') {
        const number = Number(event.key);
        if (number >= 1 && number <= currentQuestion.choiceMidis.length) {
          event.preventDefault();
          const midi = currentQuestion.choiceMidis[number - 1];
          answer(midi === currentQuestion.targetMidi, undefined, midi);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session, currentQuestion]);

  if (session) {
    return (
      <SessionView
        session={session}
        question={currentQuestion}
        naming={naming}
        tuningId={tuning.id}
        strings={strings}
        onAnswer={answer}
        onNext={nextQuestion}
        onRestart={restartSession}
        onExit={exitSession}
        onNextString={(index) => {
          exitSession();
          setActiveStringIndex(index);
          setPreviewMidi(null);
        }}
      />
    );
  }

  return (
    <div className="note-trainer">
      <div className="note-trainer-bar">
        <div className="note-instrument-switch" role="tablist" aria-label={t('Note trainer instrument')}>
          <button
            type="button"
            role="tab"
            aria-selected={instrument === 'piano'}
            className={instrument === 'piano' ? 'selected' : ''}
            onClick={() => {
              setInstrument('piano');
              setPreviewMidi(null);
            }}
          >
            <Icon name="piano" size={18} />
            {t('Piano')}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={instrument === 'guitar'}
            className={instrument === 'guitar' ? 'selected' : ''}
            onClick={() => {
              setInstrument('guitar');
              setPreviewMidi(null);
            }}
          >
            <Icon name="guitar" size={18} />
            {t('Guitar')}
          </button>
        </div>
        <div className="note-naming">
          <span>{t('Note names')}</span>
          <div className="note-naming-options" role="group" aria-label={t('Note names')}>
            {NAMING_OPTIONS.map((option) => (
              <button
                key={option.id}
                type="button"
                className={naming === option.id ? 'active' : ''}
                aria-pressed={naming === option.id}
                onClick={() => updateSettings({ noteNaming: option.id })}
              >
                {t(option.label)}
              </button>
            ))}
          </div>
        </div>
      </div>
      <p className="note-trainer-example">
        {t('Octave numbers are part of every name:')}{' '}
        <strong>{noteDisplay(64, naming)}</strong>, <strong>{noteDisplay(40, naming)}</strong>
      </p>

      <div className="note-trainer-grid">
        <section className="panel note-trainer-main">
          {instrument === 'guitar' ? (
            <>
              <div className="note-trainer-head">
                <div>
                  <span className="eyebrow">{t('Guitar notes')}</span>
                  <h2>{t('Learn one string at a time')}</h2>
                  <p>
                    {t(
                      'Start with the 1st string, learn its notes from open to fret 12, then practise it. Work down to the low E2 string.',
                    )}
                  </p>
                </div>
                <span className="note-tuning-chip">
                  <Icon name="guitar" size={15} />
                  {t('{tuning} tuning', { tuning: t(tuning.name) })}
                </span>
              </div>

              <div className="string-path" role="tablist" aria-label={t('Choose a guitar string')}>
                {strings.map((string) => {
                  const progress = stringProgress(string.number);
                  const mastered = (progress?.bestAccuracy ?? 0) >= PASS_ACCURACY;
                  const status = mastered
                    ? t('Mastered')
                    : progress?.learnedAt
                      ? t('Learning')
                      : t('Not started');
                  return (
                    <button
                      key={string.index}
                      type="button"
                      role="tab"
                      aria-selected={activeStringIndex === string.index}
                      className={`string-step ${activeStringIndex === string.index ? 'selected' : ''} ${
                        mastered ? 'mastered' : ''
                      }`}
                      onClick={() => {
                        setActiveStringIndex(string.index);
                        setPreviewMidi(null);
                      }}
                    >
                      <span className="string-step-number">{string.label}</span>
                      <strong>{noteDisplay(string.midi, naming)}</strong>
                      <small>{status}</small>
                    </button>
                  );
                })}
              </div>

              <div className="string-learn-head">
                <div>
                  <span className="eyebrow">
                    {t('{string} string', { string: activeString.label })} · {t('open string')}
                  </span>
                  <h3>{noteDisplay(activeString.midi, naming)}</h3>
                  <p>
                    {t('Frets 0 to 12. Tap any position to hear the note; the label shows the octave.')}
                  </p>
                </div>
                <button className="button primary" onClick={() => startGuitarPractice(activeStringIndex)}>
                  <Icon name="play" size={17} />
                  {t('Practice this string')}
                </button>
              </div>

              <StringLane
                string={activeString}
                naming={naming}
                showLabels
                marks={
                  previewMidi !== null && previewMidi >= activeString.midi
                    ? { [previewMidi - activeString.midi]: 'selected' }
                    : {}
                }
                onFret={(midi) => {
                  playMidi(midi);
                  setPreviewMidi(midi);
                }}
              />

              <div className="string-learn-foot">
                <button
                  className="button secondary small"
                  onClick={() => {
                    const notes = Array.from({ length: 13 }, (_, fret) => activeString.midi + fret);
                    synth.stopAll();
                    synth.playSequence(notes, 'sequence', 0.38);
                  }}
                >
                  <Icon name="headphones" size={15} />
                  {t('Play the string')}
                </button>
                <span className="string-readout">
                  {previewMidi !== null
                    ? t('Selected: {note}', { note: noteDisplay(previewMidi, naming) })
                    : t('Tap a fret to hear and read it')}
                </span>
              </div>
            </>
          ) : (
            <>
              <div className="note-trainer-head">
                <div>
                  <span className="eyebrow">{t('Piano notes')}</span>
                  <h2>{t('Learn the keyboard by octave')}</h2>
                  <p>
                    {t(
                      'Middle C is C4. Every octave repeats the same letters and changes the number, so E4 and E2 are different keys.',
                    )}
                  </p>
                </div>
              </div>

              <div className="piano-learn">
                <div className="piano-learn-head">
                  <h3>{t('Explore the keyboard')}</h3>
                  <span>{t('C3–C5')}</span>
                </div>
                <Piano
                  startMidi={48}
                  endMidi={72}
                  naming={naming}
                  showLabels
                  keyStates={previewMidi !== null ? { [previewMidi]: 'selected' } : undefined}
                  onNote={(midi) => {
                    playMidi(midi);
                    setPreviewMidi(midi);
                  }}
                />
                <p className="string-readout">
                  {previewMidi !== null
                    ? t('Selected: {note}', { note: noteDisplay(previewMidi, naming) })
                    : t('Tap a key to hear and read it')}
                </p>
              </div>

              <div className="piano-range-section">
                <div className="piano-range-head">
                  <div>
                    <h3>{t('Choose a practice range')}</h3>
                    <p>{t('Each session asks for 8 notes with the exact octave.')}</p>
                  </div>
                  <button className="button primary" onClick={startPianoPractice}>
                    <Icon name="play" size={17} />
                    {t('Start piano practice')}
                  </button>
                </div>
                <div className="piano-range-grid">
                  {PIANO_RANGES.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className={`piano-range ${rangeId === item.id ? 'selected' : ''}`}
                      onClick={() => setRangeId(item.id)}
                    >
                      <strong>{t(item.label)}</strong>
                      <span>{item.detail}</span>
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
        </section>

        <aside className="note-trainer-side">
          <section className="panel">
            <span className="eyebrow">{t('Your progress')}</span>
            {instrument === 'guitar' ? (
              <>
                <h2>
                  {t('{done} of {total} strings mastered', {
                    done: strings.filter(
                      (string) => (stringProgress(string.number)?.bestAccuracy ?? 0) >= PASS_ACCURACY,
                    ).length,
                    total: strings.length,
                  })}
                </h2>
                <p className="side-note">
                  {t('Pass a string at 70% to mark it mastered. You can revisit any string at any time.')}
                </p>
                <div className="note-progress-list">
                  {strings.map((string) => {
                    const progress = stringProgress(string.number);
                    const percent = Math.round((progress?.bestAccuracy ?? 0) * 100);
                    return (
                      <div key={string.index} className="note-progress-row">
                        <span>{t('{string} string', { string: string.label })}</span>
                        <strong>{percent}%</strong>
                      </div>
                    );
                  })}
                </div>
              </>
            ) : (
              <>
                <h2>
                  {t('Best score: {percent}%', {
                    percent: Math.round(state.noteTrainer.piano.bestAccuracy * 100),
                  })}
                </h2>
                <p className="side-note">
                  {t('{n} piano sessions completed. Every answer also feeds your daily review.', {
                    n: state.noteTrainer.piano.attempts,
                  })}
                </p>
              </>
            )}
          </section>
          <section className="panel">
            <span className="eyebrow">{t('Note names with numbers')}</span>
            <h2>{t('E4 and E2 are not the same note')}</h2>
            <p className="side-note">
              {t(
                'The letter names the note and the number names its octave. On guitar, the 1st string open is E4 and the 6th string open is E2; on piano, E4 is the E above middle C.',
              )}
            </p>
            <p className="note-example-line">
              {noteDisplay(64, naming)} · {noteDisplay(60, naming)} · {noteDisplay(40, naming)} ·{' '}
              {noteDisplay(36, naming)}
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}

interface SessionViewProps {
  session: PracticeSession;
  question?: NoteTrainerQuestion;
  naming: NoteNaming;
  tuningId: string;
  strings: GuitarTrainingString[];
  onAnswer: (correct: boolean, selectedMidi?: number, selectedChoice?: number) => void;
  onNext: () => void;
  onRestart: () => void;
  onExit: () => void;
  onNextString: (index: number) => void;
}

function SessionView({
  session,
  question,
  naming,
  tuningId,
  strings,
  onAnswer,
  onNext,
  onRestart,
  onExit,
  onNextString,
}: SessionViewProps) {
  const { t } = useI18n();
  const isGuitar = session.instrument === 'guitar';
  const string = isGuitar ? strings.find((item) => item.number === session.stringNumber) ?? strings[0] : undefined;
  const total = session.questions.length;
  const targetLabel = question ? noteDisplay(question.targetMidi, naming) : '';

  if (session.phase === 'done') {
    const correct = session.answers.filter(Boolean).length;
    const accuracy = correct / Math.max(1, total);
    const percent = Math.round(accuracy * 100);
    const passed = accuracy >= PASS_ACCURACY;
    const nextString = isGuitar ? strings.find((item) => item.index > (string?.index ?? -1)) : undefined;
    return (
      <div className="note-session panel">
        <div className="note-session-summary">
          <div
            className={`summary-ring ${passed ? 'passed' : ''}`}
            style={{
              background: `conic-gradient(var(--accent) ${percent * 3.6}deg, var(--line) 0deg)`,
            }}
          >
            <div className="summary-ring-inner">
              <strong>{percent}%</strong>
              <span>{t('accuracy')}</span>
            </div>
          </div>
          <div>
            <span className="eyebrow">{isGuitar ? t('Guitar notes') : t('Piano notes')}</span>
            <h2>{passed ? t('String mastered!') : t('Good work — try once more')}</h2>
            <p>
              {t('{n} of {total} correct', { n: correct, total })}
              {isGuitar && string
                ? ` · ${t('{string} string', { string: string.label })} · ${noteDisplay(string.midi, naming)}`
                : session.range
                  ? ` · ${session.range.detail}`
                  : ''}
            </p>
            <div className="button-row">
              <button className="button primary" onClick={onRestart}>
                <Icon name="refresh" size={16} />
                {t('Try again')}
              </button>
              {isGuitar && passed && nextString && (
                <button className="button primary" onClick={() => onNextString(nextString.index)}>
                  {t('Next string: {note}', { note: noteDisplay(nextString.midi, naming) })}
                  <Icon name="arrow" size={15} />
                </button>
              )}
              <button className="button secondary" onClick={onExit}>
                {isGuitar ? t('Back to strings') : t('Done')}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!question) return null;
  const phase = session.phase;
  const isCorrect = session.answers[session.answers.length - 1];
  const fret = question.targetFret ?? 0;
  const stringLabel = string?.label ?? '';
  const openMidi = session.openMidi ?? string?.midi ?? 0;

  let prompt = '';
  let instruction = '';
  let explanation = '';
  if (isGuitar) {
    if (question.mode === 'find') {
      prompt = t('Find {note} on the {string} string.', { note: targetLabel, string: stringLabel });
      instruction = t('Tap the matching fret. Frets run from open (0) to 12.');
    } else {
      prompt = t('Which note is at fret {fret} on the {string} string?', {
        fret,
        string: stringLabel,
      });
      instruction = t('Choose the name with the correct octave.');
    }
    explanation = t(
      'Fret {fret} on the {string} string is {note}. Fret 0 is the open string, and each fret raises the pitch by one semitone.',
      { fret, string: stringLabel, note: targetLabel },
    );
  } else {
    if (question.mode === 'find') {
      prompt = t('Find {note} on the piano.', { note: targetLabel });
      instruction = t('Tap the exact key, including the right octave.');
    } else {
      prompt = t('Which note is highlighted?');
      instruction = t('Choose the name with the correct octave.');
    }
    explanation = t('The key is {note}. Each octave starts at C; middle C is C4.', {
      note: targetLabel,
    });
  }

  const guitarMarks: Record<number, MarkState> = {};
  if (isGuitar) {
    if (phase === 'feedback') {
      guitarMarks[fret] = 'correct';
      if (question.mode === 'find' && session.selectedMidi !== null && session.selectedMidi !== question.targetMidi) {
        guitarMarks[session.selectedMidi - openMidi] = 'wrong';
      }
    } else if (question.mode === 'name') {
      guitarMarks[fret] = 'lesson';
    }
  }

  const pianoMarks: Record<number, MarkState> = {};
  if (!isGuitar) {
    if (phase === 'feedback') {
      pianoMarks[question.targetMidi] = 'correct';
      if (question.mode === 'find' && session.selectedMidi !== null && session.selectedMidi !== question.targetMidi) {
        pianoMarks[session.selectedMidi] = 'wrong';
      }
    } else if (question.mode === 'name') {
      pianoMarks[question.targetMidi] = 'lesson';
    }
  }

  const progress = ((session.index + (phase === 'feedback' ? 1 : 0)) / total) * 100;
  const range = session.range;

  return (
    <div className="note-session panel">
      <div className="session-head">
        <div>
          <span className="eyebrow">
            {isGuitar
              ? t('Guitar · {string} string', { string: stringLabel })
              : t('Piano · {range}', { range: range?.detail ?? '' })}
          </span>
          <div className="session-count">
            {t('Question {n}', { n: session.index + 1 })} <span>{t('/ {total}', { total })}</span>
          </div>
        </div>
        <button className="icon-button" onClick={onExit} aria-label={t('Exit exercises')}>
          <Icon name="close" size={18} />
        </button>
      </div>
      <div className="progress-track" aria-hidden="true">
        <div className="progress-fill" style={{ width: `${progress}%` }} />
      </div>

      <div className="note-question">
        <h2 className="question-prompt" tabIndex={-1}>
          {prompt}
        </h2>
        <p className="question-instruction">{instruction}</p>

        {isGuitar && string && (
          <StringLane
            string={string}
            naming={naming}
            showLabels={phase === 'feedback'}
            marks={guitarMarks}
            disabled={phase !== 'quiz' || question.mode !== 'find'}
            onFret={(midi) => {
              playMidi(midi);
              if (phase === 'quiz' && question.mode === 'find') {
                onAnswer(midi === question.targetMidi, midi);
              }
            }}
          />
        )}

        {!isGuitar && range && (
          <Piano
            startMidi={range.startMidi}
            endMidi={range.endMidi}
            naming={naming}
            showLabels={phase === 'feedback'}
            disabled={phase !== 'quiz' || question.mode !== 'find'}
            keyStates={pianoMarks}
            onNote={(midi) => {
              playMidi(midi);
              if (phase === 'quiz' && question.mode === 'find') {
                onAnswer(midi === question.targetMidi, midi);
              }
            }}
          />
        )}

        {question.mode === 'name' && (
          <div className="note-choice-grid">
            {question.choiceMidis.map((midi, index) => {
              const label = noteDisplay(midi, naming);
              const isAnswer = midi === question.targetMidi;
              const isChosen = session.selectedChoice === midi;
              let className = 'note-choice';
              if (phase === 'feedback' && isAnswer) className += ' correct';
              else if (phase === 'feedback' && isChosen) className += ' wrong';
              return (
                <button
                  key={midi}
                  type="button"
                  className={className}
                  disabled={phase !== 'quiz'}
                  onClick={() => {
                    playMidi(midi);
                    onAnswer(isAnswer, undefined, midi);
                  }}
                >
                  <span className="choice-letter">{String.fromCharCode(65 + index)}</span>
                  <span>{label}</span>
                  {phase === 'feedback' && isAnswer && <Icon name="check" size={16} />}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {phase === 'feedback' && (
        <div className={`feedback-panel ${isCorrect ? 'correct' : 'wrong'}`}>
          <div className="feedback-head">
            <span className="feedback-icon">
              <Icon name={isCorrect ? 'check' : 'close'} size={18} />
            </span>
            <strong>{isCorrect ? t('Correct') : t('Not quite')}</strong>
          </div>
          {!isCorrect && (
            <p className="feedback-answer">
              {t('Answer: {answer}', { answer: targetLabel })}
            </p>
          )}
          <p>{explanation}</p>
          <div className="button-row">
            <button className="button primary" onClick={onNext}>
              {session.index + 1 >= total ? t('See results') : t('Next note')}
              <Icon name="arrow" size={15} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
