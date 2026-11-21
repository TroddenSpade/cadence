import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import ExerciseSession from '../components/ExerciseSession';
import Icon from '../components/Icons';
import InstrumentSurface from '../components/InstrumentSurface';
import LessonInstrument from '../components/LessonInstrument';
import Metronome from '../components/Metronome';
import NoteText from '../components/NoteText';
import RhythmDisplay from '../components/RhythmDisplay';
import RichText from '../components/RichText';
import Staff from '../components/Staff';
import { useCurriculum } from '../data/i18n';
import { prerequisitesFor } from '../data/prerequisites';
import { transferTaskFor } from '../data/transfer';
import { synth } from '../lib/audio';
import { exerciseSkillLabel, STARTER_SPECS } from '../lib/exercises';
import { useI18n } from '../lib/i18n';
import { useProgress } from '../lib/progress';
import type { SessionResult } from '../lib/types';
import NotFound from './NotFound';

/** Scroll to a lesson anchor and move focus to its heading for screen readers. */
function focusAnchor(id: string, behavior: ScrollBehavior = 'smooth'): void {
  const target = document.getElementById(id);
  if (!target) return;
  target.scrollIntoView({ behavior, block: 'start' });
  const heading = target.querySelector<HTMLElement>('h2, h3');
  if (heading) {
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  } else {
    target.tabIndex = -1;
    target.focus({ preventScroll: true });
  }
}

export default function LessonPage() {
  const { lessonId } = useParams();
  const { hash } = useLocation();
  const navigate = useNavigate();
  const { t } = useI18n();
  const { lessonMap, courseMap, levels, lessonDemos, nextLesson, previousLesson, allLessons } = useCurriculum();
  const { state, settings, finishLesson, markLessonKnown, markLessonTransfer } = useProgress();
  const [sessionActive, setSessionActive] = useState(false);
  const [sessionKey, setSessionKey] = useState(0);
  const [lastResult, setLastResult] = useState<SessionResult | null>(null);
  const [warmupOpen, setWarmupOpen] = useState(false);
  const [warmupResult, setWarmupResult] = useState<SessionResult | null>(null);
  const [warmupKey, setWarmupKey] = useState(0);
  const sessionRef = useRef<HTMLDivElement | null>(null);
  const lesson = lessonId ? lessonMap[lessonId] : undefined;

  useEffect(() => {
    synth.setTimbre(settings.timbre);
  }, [settings.timbre]);

  useEffect(() => {
    if (sessionActive) {
      window.setTimeout(() => sessionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80);
    }
  }, [sessionActive]);

  // Deep links such as /lesson/treble-clef-reading#the-staff need to wait for
  // the lesson to render before the browser can find the target.
  useEffect(() => {
    if (!hash || !lesson) return;
    const id = decodeURIComponent(hash.slice(1));
    const timer = window.setTimeout(() => focusAnchor(id, 'auto'), 80);
    return () => window.clearTimeout(timer);
  }, [hash, lesson?.id]);

  useEffect(() => {
    if (!lesson) return;
    const onHashChange = () => {
      if (!window.location.hash) return;
      focusAnchor(decodeURIComponent(window.location.hash.slice(1)), 'auto');
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [lesson?.id]);

  useEffect(() => {
    setWarmupOpen(false);
    setWarmupResult(null);
    setWarmupKey((value) => value + 1);
  }, [lesson?.id]);

  if (!lesson) return <NotFound />;

  const course = courseMap[lesson.courseId];
  const level = levels.find((item) => item.id === course?.level);
  const progress = state.lessons[lesson.id];
  const isComplete = Boolean(progress?.completedAt);
  const transferDone = Boolean(progress?.transferDoneAt);
  const lessonIndex = course?.lessons.findIndex((item) => item.id === lesson.id) ?? 0;
  const prev = previousLesson(lesson.id);
  const next = nextLesson(lesson.id);
  const questionCount = lesson.exercises.reduce((sum, exercise) => sum + exercise.count, 0);
  const skillIds = Array.from(new Set(lesson.exercises.flatMap((exercise) => exercise.skills)));
  const instrumentDemos = lessonDemos[lesson.id] ?? [];
  const prerequisiteIds = prerequisitesFor(lesson.id);
  const warmupSpecs = (prerequisiteIds.length
    ? prerequisiteIds.flatMap((id) => lessonMap[id]?.exercises ?? [])
    : STARTER_SPECS
  )
    .slice(0, 3)
    .map((spec) => ({ ...spec, count: 1 }));
  const transferTask = transferTaskFor(lesson.id);
  const placementIndex = state.placement
    ? allLessons.findIndex((item) => item.id === state.placement?.recommendedLessonId)
    : -1;
  const unmetPrerequisites = prerequisitesFor(lesson.id).filter((id) => {
    const known = state.lessons[id];
    if (known?.completedAt || known?.skippedAt) return false;
    const index = allLessons.findIndex((item) => item.id === id);
    return !(placementIndex >= 0 && index >= 0 && index < placementIndex);
  });

  const playSection = (audio: NonNullable<(typeof lesson.sections)[number]['audio']>) => {
    synth.setTimbre(settings.timbre);
    synth.stopAll();
    if (audio.chords) synth.playChords(audio.chords, audio.tempo ?? 0.8);
    else if (audio.midis) synth.playSequence(audio.midis, audio.mode, audio.tempo ?? 0.6);
  };

  const handleFinish = (result: SessionResult) => {
    const passed = result.accuracy >= 0.7;
    finishLesson(lesson.id, result.accuracy, passed);
    setLastResult(result);
  };

  const handleSkip = () => {
    const confirmed = window.confirm(
      t(
        'Mark this lesson as known and move to the next one? Its skills will be marked as familiar rather than complete.',
      ),
    );
    if (!confirmed) return;
    markLessonKnown(lesson.id, skillIds);
    navigate(next ? `/lesson/${next.id}` : '/courses');
  };

  const handleDone = () => {
    setSessionActive(false);
    setSessionKey((value) => value + 1);
    window.setTimeout(() => focusAnchor('lesson-practice'), 60);
  };

  return (
    <div className="page lesson-page" style={{ '--course-color': course?.color ?? '#e6b566' } as React.CSSProperties}>
      <nav className="breadcrumbs" aria-label={t('Breadcrumb')}>
        <Link to="/courses">{t('Courses')}</Link>
        <Icon name="chevron" size={13} />
        {course && (
          <Link to={`/courses/${course.id}`}>
            <NoteText text={course.title} />
          </Link>
        )}
        <Icon name="chevron" size={13} />
        <span>{t('Lesson {n}', { n: lessonIndex + 1 })}</span>
      </nav>

      <header className="lesson-header">
        <div className="lesson-header-main">
          <span className="eyebrow">
            {level?.title} · <NoteText text={course?.title ?? ''} /> ·{' '}
            {t('Lesson {n} of {total}', { n: lessonIndex + 1, total: course?.lessons.length ?? 0 })}
          </span>
          <h1>
            <NoteText text={lesson.title} />
          </h1>
          <p>
            <NoteText text={lesson.summary} />
          </p>
          <div className="lesson-meta">
            <span>
              <Icon name="clock" size={15} /> {t('{n} min read', { n: lesson.minutes })}
            </span>
            <span>
              <Icon name="practice" size={15} /> {t('{n} exercise questions', { n: questionCount })}
            </span>
            <span>
              <Icon name="headphones" size={15} /> {t('Listening included')}
            </span>
            {instrumentDemos.length > 0 && (
              <span>
                <Icon name="piano" size={15} /> {t('Guided instrument practice')}
              </span>
            )}
            {isComplete && (
              <span className="done-chip">
                <Icon name="check" size={13} />{' '}
                {t('Completed · best {percent}%', { percent: Math.round((progress?.bestScore ?? 0) * 100) })}
              </span>
            )}
            {!isComplete && progress?.skippedAt && (
              <span className="known-chip">
                <Icon name="check" size={13} /> {t('Marked as known')}
              </span>
            )}
          </div>
          {!isComplete && !progress?.skippedAt && (
            <div className="lesson-header-actions">
              <button className="button ghost small" onClick={handleSkip}>
                <Icon name="check" size={14} /> {t('I already know this')}
              </button>
            </div>
          )}
        </div>
        <div className="lesson-header-badge">
          <span className="lesson-big-number">{String(lessonIndex + 1).padStart(2, '0')}</span>
          <span>{t('Lesson')}</span>
        </div>
      </header>

      {unmetPrerequisites.length > 0 && (
        <section className="panel lesson-prereq-warning" role="status">
          <span className="lesson-prereq-icon">
            <Icon name="target" size={20} />
          </span>
          <div>
            <strong>{t('Before this lesson')}</strong>
            <p>{t('This lesson builds on material that is not marked as familiar yet.')}</p>
            <div className="lesson-prereq-links">
              {unmetPrerequisites.map((id) => {
                const prerequisite = lessonMap[id];
                if (!prerequisite) return null;
                return (
                  <Link key={id} to={`/lesson/${id}`} className="topic-chip">
                    <NoteText text={prerequisite.title} />
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      <section className={`panel lesson-warmup ${warmupResult ? 'completed' : ''}`}>
        <div className="lesson-warmup-head">
          <div>
            <span className="eyebrow">
              {prerequisiteIds.length ? t('Recall warm-up') : t('Readiness check')}
            </span>
            <h2>{t('Retrieve before you learn')}</h2>
            <p>
              {prerequisiteIds.length
                ? t('Three quick questions from the lessons this one builds on.')
                : t('A short readiness check before your first lesson.')}
            </p>
          </div>
          {warmupResult ? (
            <div className="lesson-warmup-result">
              <span className="known-chip">
                <Icon name="check" size={13} /> {t('Warm-up complete')}
              </span>
              <small>
                {t('{correct} of {total} recalled', {
                  correct: warmupResult.correct,
                  total: warmupResult.total,
                })}
              </small>
              <button
                className="button ghost small"
                onClick={() => {
                  setWarmupResult(null);
                  setWarmupKey((value) => value + 1);
                  setWarmupOpen(true);
                }}
              >
                <Icon name="refresh" size={14} /> {t('Redo warm-up')}
              </button>
            </div>
          ) : (
            !warmupOpen && (
              <button className="button secondary small" onClick={() => setWarmupOpen(true)}>
                <Icon name="play" size={15} /> {t('Start warm-up')}
              </button>
            )
          )}
        </div>
        {warmupOpen && !warmupResult && (
          <div className="session-embed" key={warmupKey}>
            <ExerciseSession
              specs={warmupSpecs}
              title={t('Recall warm-up')}
              context="warmup"
              passThreshold={0.1}
              recordProgress={false}
              onFinish={(result) => {
                setWarmupResult(result);
                setWarmupOpen(false);
              }}
              onDone={() => {
                setWarmupResult(null);
                setWarmupOpen(false);
              }}
              onExit={() => setWarmupOpen(false)}
            />
          </div>
        )}
      </section>

      <div className="lesson-layout">
        <article className="lesson-content panel">
          {lesson.guide && (
            <section className="lesson-guide lesson-guide-idea" aria-label={t('The big idea')}>
              <span className="eyebrow">{t('The big idea')}</span>
              <RichText body={lesson.guide.idea} />
            </section>
          )}
          {lesson.sections.map((section, index) => (
            <section key={index} id={section.anchor ?? `section-${index + 1}`} className="lesson-section">
              {section.heading && (
                <div className="section-heading">
                  <span className="section-number">{String(index + 1).padStart(2, '0')}</span>
                  <h2>
                    <NoteText text={section.heading} />
                  </h2>
                </div>
              )}
              <RichText body={section.body} />
              {section.staff && (
                <div className="notation-panel lesson-notation">
                  <Staff spec={section.staff} />
                </div>
              )}
              {instrumentDemos
                .filter((demo) => demo.afterSection === index)
                .map((demo, demoIndex) => (
                  <LessonInstrument key={`${index}-${demoIndex}`} spec={demo.spec} />
                ))}
              {section.rhythm && (
                <div className="notation-panel rhythm-panel lesson-notation">
                  <RhythmDisplay items={section.rhythm.items} />
                </div>
              )}
              {section.audio && (
                <button className="listen-button inline" onClick={() => playSection(section.audio!)}>
                  <span className="listen-icon">
                    <Icon name="headphones" size={18} />
                  </span>
                  <span>
                    <strong>{t('Listen')}</strong>
                    <small>
                      <NoteText text={section.audioLabel ?? t('Play example')} />
                    </small>
                  </span>
                  <Icon name="play" size={16} className="listen-play" />
                </button>
              )}
              {section.metronome && <Metronome />}
            </section>
          ))}

          {lesson.guide && (
            <section className="lesson-guide lesson-guide-practice" aria-label={t('Practice & pitfalls')}>
              <span className="eyebrow">{t('Practice & pitfalls')}</span>
              <RichText body={lesson.guide.practice} />
            </section>
          )}

          <div className="lesson-practice" id="lesson-practice" ref={sessionRef}>
            <div className="practice-banner">
              <div className="practice-banner-icon">
                <Icon name="practice" size={24} />
              </div>
              <div className="practice-banner-copy">
                <span className="eyebrow">{t('Exercises')}</span>
                <h2>
                  {sessionActive
                    ? t('Practice this lesson')
                    : t('Put the lesson into your hands and ears')}
                </h2>
                <p>
                  {t(
                    '{n} questions · score 70% or higher to complete the lesson. Every answer updates your review schedule.',
                    { n: questionCount },
                  )}
                </p>
                <div className="skill-cloud compact">
                  {skillIds.map((skill) => (
                    <span key={skill} className="topic-chip">
                      {exerciseSkillLabel(skill)}
                    </span>
                  ))}
                </div>
              </div>
              {!sessionActive && (
                <button
                  className="button primary"
                  onClick={() => {
                    setSessionActive(true);
                    setLastResult(null);
                  }}
                >
                  <Icon name="play" size={16} />
                  {isComplete ? t('Practise again') : t('Start exercises')}
                </button>
              )}
            </div>

            {sessionActive && (
              <div className="session-embed" key={sessionKey}>
                <ExerciseSession
                  specs={lesson.exercises}
                  title={t('Lesson exercises')}
                  context="lesson"
                  passThreshold={0.7}
                  onFinish={handleFinish}
                  onDone={handleDone}
                  onExit={() => setSessionActive(false)}
                />
              </div>
            )}

            {!sessionActive && lastResult && (
              <div className={`lesson-result ${lastResult.accuracy >= 0.7 ? 'passed' : 'failed'}`}>
                <span className="lesson-result-icon">
                  <Icon name={lastResult.accuracy >= 0.7 ? 'check' : 'refresh'} size={18} />
                </span>
                <div>
                  <strong>
                    {lastResult.accuracy >= 0.7
                      ? t('Exercises complete')
                      : t('Keep working on this lesson')}
                  </strong>
                  <p>
                    {t('You scored {percent}% ({correct}/{total}).', {
                      percent: Math.round(lastResult.accuracy * 100),
                      correct: lastResult.correct,
                      total: lastResult.total,
                    })}{' '}
                    {lastResult.accuracy >= 0.7
                      ? t('The lesson is marked complete and these skills are now in your review queue.')
                      : t('Review the sections above, then try the exercises again.')}
                  </p>
                </div>
                <button className="button secondary small" onClick={() => setSessionActive(true)}>
                  {t('Try again')}
                </button>
              </div>
            )}
          </div>

          <section className={`panel lesson-transfer ${transferDone ? 'completed' : ''}`}>
            <div className="lesson-transfer-copy">
              <span className="eyebrow">{t('Transfer task')}</span>
              <h2>{t(transferTask.title)}</h2>
              <p>{t(transferTask.template, { lesson: lesson.title })}</p>
            </div>
            {transferDone ? (
              <span className="known-chip">
                <Icon name="check" size={13} /> {t('Transfer complete')}
              </span>
            ) : (
              <button className="button secondary small" onClick={() => markLessonTransfer(lesson.id)}>
                <Icon name="check" size={14} /> {t('Mark transfer complete')}
              </button>
            )}
          </section>

          <nav className="lesson-pager" aria-label={t('Lesson navigation')}>
            {prev ? (
              <Link to={`/lesson/${prev.id}`} className="pager-link prev">
                <span>{t('Previous')}</span>
                <strong><NoteText text={prev.title} /></strong>
              </Link>
            ) : (
              <span />
            )}
            {next ? (
              <Link to={`/lesson/${next.id}`} className="pager-link next">
                <span>{t('Next lesson')}</span>
                <strong><NoteText text={next.title} /></strong>
              </Link>
            ) : (
              <Link to="/courses" className="pager-link next">
                <span>{t('Finish')}</span>
                <strong>{t('Back to all courses')}</strong>
              </Link>
            )}
          </nav>
        </article>

        <aside className="lesson-aside">
          <section className="panel side-sticky">
            <span className="eyebrow">{t('In this lesson')}</span>
            <nav className="toc">
              {lesson.sections.map((section, index) => {
                const anchor = section.anchor ?? `section-${index + 1}`;
                return (
                  <a
                    key={anchor}
                    href={`#${anchor}`}
                    onClick={(event) => {
                      event.preventDefault();
                      window.history.pushState(null, '', `#${anchor}`);
                      focusAnchor(anchor);
                    }}
                  >
                    <span>{String(index + 1).padStart(2, '0')}</span>
                    {section.heading ?? t('Introduction')}
                  </a>
                );
              })}
              <a
                href="#lesson-practice"
                onClick={(event) => {
                  event.preventDefault();
                  window.history.pushState(null, '', '#lesson-practice');
                  focusAnchor('lesson-practice');
                }}
              >
                <span>→</span>
                {t('Exercises')}
              </a>
            </nav>

            <div className="aside-divider" />

            <span className="eyebrow">{t('Your instrument')}</span>
            <div className="aside-instrument">
              <Icon name={settings.instrument === 'guitar' ? 'guitar' : 'piano'} size={18} />
              <strong>
                {settings.instrument === 'both'
                  ? t('Piano & guitar')
                  : settings.instrument === 'piano'
                    ? t('Piano')
                    : t('Guitar')}
              </strong>
              <Link to="/settings">{t('Change')}</Link>
            </div>
            <div className="aside-instrument-preview">
              <InstrumentSurface
                marks={{}}
                disabled
                label={false}
                showLabelsOverride={false}
              />
            </div>
            <p className="side-note">
              {t('Tap instruments in exercises to answer. Sound follows your timbre setting.')}
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}
