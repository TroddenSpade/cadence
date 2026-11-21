import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ExerciseSession from '../components/ExerciseSession';
import Icon from '../components/Icons';
import NoteText from '../components/NoteText';
import { ALL_LESSONS } from '../data/curriculum';
import { useCurriculumIndex } from '../data/curriculumIndex';
import { useI18n } from '../lib/i18n';
import {
  PLACEMENT_AREA_LABELS,
  PLACEMENT_AREA_ORDER,
  PLACEMENT_SPECS,
  placementSeedStrength,
  summarizePlacement,
  type PlacementResult,
} from '../lib/placement';
import { useProgress } from '../lib/progress';
import type { SessionResult } from '../lib/types';

function areaPercent(result: PlacementResult, area: keyof PlacementResult['scores']): number {
  const score = result.scores[area];
  return score.total ? Math.round((score.correct / score.total) * 100) : 0;
}

export default function Placement() {
  const { t } = useI18n();
  const { placement, savePlacement } = useProgress();
  const { lessonMap, levels } = useCurriculumIndex();
  const navigate = useNavigate();
  const [started, setStarted] = useState(false);
  const [result, setResult] = useState<PlacementResult | null>(() => placement ?? null);

  const recommendedLesson = result ? lessonMap[result.recommendedLessonId] : undefined;
  const recommendedLevel = result ? levels.find((level) => level.id === result.level) : undefined;

  const finish = (session: SessionResult) => {
    setStarted(false);
    const next = summarizePlacement(session);
    setResult(next);
    savePlacement(next, [], 0);
  };

  const startAtRecommendation = () => {
    if (!result) return;
    const index = ALL_LESSONS.findIndex((lesson) => lesson.id === result.recommendedLessonId);
    const seedLessonIds = index > 0 ? ALL_LESSONS.slice(0, index) : [];
    const seedSkillIds = Array.from(
      new Set(seedLessonIds.flatMap((lesson) => lesson.exercises.flatMap((exercise) => exercise.skills))),
    );
    savePlacement(result, seedSkillIds, placementSeedStrength(result.overall));
    navigate(`/lesson/${result.recommendedLessonId}`);
  };

  if (started) {
    return (
      <div className="page placement-page">
        <nav className="breadcrumbs" aria-label={t('Breadcrumb')}>
          <Link to="/courses">{t('Courses')}</Link>
          <Icon name="chevron" size={13} />
          <span>{t('Placement check')}</span>
        </nav>
        <ExerciseSession
          specs={PLACEMENT_SPECS}
          title={t('Placement check')}
          context="trainer"
          recordProgress={false}
          passThreshold={0.1}
          onFinish={finish}
          onExit={() => setStarted(false)}
          onDone={() => setStarted(false)}
        />
      </div>
    );
  }

  if (result) {
    const overall = Math.round(result.overall * 100);
    return (
      <div className="page placement-page">
        <nav className="breadcrumbs" aria-label={t('Breadcrumb')}>
          <Link to="/courses">{t('Courses')}</Link>
          <Icon name="chevron" size={13} />
          <span>{t('Placement check')}</span>
        </nav>

        <header className="page-header">
          <div>
            <span className="eyebrow">{t('Optional check')}</span>
            <h1>{t('Your placement')}</h1>
            <p>
              {t(
                'These results recommend a starting point and tune the review queue. You can always open earlier lessons or skip material you already know.',
              )}
            </p>
          </div>
          <div className="header-stat">
            <span>{t('Overall')}</span>
            <strong>{overall}%</strong>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${overall}%` }} />
            </div>
            <small>{t('20 diagnostic questions')}</small>
          </div>
        </header>

        <div className="placement-layout">
          <section className="panel placement-areas">
            <div className="panel-head">
              <div>
                <span className="eyebrow">{t('By area')}</span>
                <h2>{t('What the check found')}</h2>
              </div>
            </div>
            {PLACEMENT_AREA_ORDER.map((area) => {
              const score = result.scores[area];
              const percent = areaPercent(result, area);
              return (
                <div key={area} className="placement-area">
                  <div className="placement-area-head">
                    <strong>{t(PLACEMENT_AREA_LABELS[area])}</strong>
                    <span>
                      {score.correct}/{score.total}
                    </span>
                  </div>
                  <div className="progress-track slim">
                    <div className="progress-fill" style={{ width: `${percent}%` }} />
                  </div>
                </div>
              );
            })}
          </section>

          <aside className="panel placement-recommendation">
            <span className="eyebrow">{t('Recommended start')}</span>
            <h2>{recommendedLevel ? recommendedLevel.title : t('Foundations')}</h2>
            {recommendedLesson && (
              <p>
                {t('Begin with')} <strong><NoteText text={recommendedLesson.title} /></strong>.
              </p>
            )}
            <p className="settings-note">
              {t(
                'The check covers foundations through early harmony. Use “I already know this” on later lessons if you want to move faster.',
              )}
            </p>
            <div className="button-row">
              <button className="button primary" onClick={startAtRecommendation}>
                <Icon name="play" size={16} />
                {t('Start at {lesson}', { lesson: recommendedLesson?.title ?? t('this lesson') })}
              </button>
              <button
                className="button secondary"
                onClick={() => {
                  setResult(null);
                  setStarted(true);
                }}
              >
                <Icon name="refresh" size={16} />
                {t('Retake check')}
              </button>
            </div>
            <Link className="text-link" to="/courses">
              {t('Back to all courses')} <Icon name="arrow" size={14} />
            </Link>
          </aside>
        </div>
      </div>
    );
  }

  return (
    <div className="page placement-page">
      <nav className="breadcrumbs" aria-label={t('Breadcrumb')}>
        <Link to="/courses">{t('Courses')}</Link>
        <Icon name="chevron" size={13} />
        <span>{t('Placement check')}</span>
      </nav>

      <header className="page-header">
        <div>
          <span className="eyebrow">{t('Optional check')}</span>
          <h1>{t('Find your starting point')}</h1>
          <p>
            {t(
              'A 10–15 minute check across reading, rhythm, intervals, chords, and ear training. It recommends a starting level and seeds your review queue without marking lessons complete.',
            )}
          </p>
        </div>
      </header>

      <section className="panel placement-intro">
        <div className="placement-intro-copy">
          <h2>{t('What it covers')}</h2>
          <div className="placement-topic-grid">
            {PLACEMENT_AREA_ORDER.map((area) => (
              <span key={area} className="topic-chip">
                {t(PLACEMENT_AREA_LABELS[area])}
              </span>
            ))}
          </div>
          <p className="settings-note">
            {t(
              'There is no pass or fail. Skipping the check starts you at the beginning; taking it lets Cadence skip material you already know.',
            )}
          </p>
        </div>
        <button className="button primary" onClick={() => setStarted(true)}>
          <Icon name="play" size={16} />
          {t('Start placement check')}
        </button>
      </section>
    </div>
  );
}
