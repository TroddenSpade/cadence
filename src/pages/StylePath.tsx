import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import Icon from '../components/Icons';
import {
  STYLE_PATH_MAP,
  resolveStylePathStep,
  stylePathCheckpointKey,
  stylePathProgress,
  stylePathStepComplete,
  stylePathStepKey,
  type StylePathStep,
} from '../data/stylePaths';
import { useCurriculum } from '../data/i18n';
import { useI18n } from '../lib/i18n';
import { useProgress } from '../lib/progress';

interface ResolvedStep {
  step: StylePathStep;
  kindLabel: string;
  title: string;
  detail: string;
  route: string;
  completed: boolean;
}

export default function StylePathPage() {
  const { pathId } = useParams<{ pathId: string }>();
  const path = pathId ? STYLE_PATH_MAP[pathId] : undefined;
  const { t } = useI18n();
  const { lessonMap } = useCurriculum();
  const { state, togglePathStep, setActivePath } = useProgress();

  useEffect(() => {
    if (path) setActivePath(path.id);
  }, [path, setActivePath]);

  if (!path) {
    return (
      <div className="page paths-page">
        <header className="page-header">
          <div>
            <span className="eyebrow">{t('Style paths')}</span>
            <h1>{t('Path not found')}</h1>
            <p>{t('That path is not in the library. Choose another style from the list.')}</p>
          </div>
        </header>
        <Link className="button primary" to="/paths">
          {t('Back to paths')}
        </Link>
      </div>
    );
  }

  const progress = stylePathProgress(path, state);
  const percent = progress.total ? Math.round((progress.done / progress.total) * 100) : 0;

  const resolved: ResolvedStep[] = path.steps.map((step) => ({
    step,
    ...resolveStylePathStep(step, lessonMap, t),
    completed: stylePathStepComplete(path.id, step, state),
  }));

  const next = resolved.find((step) => !step.completed);
  const nextRoute = next?.route ?? (!progress.checkpointDone ? path.checkpoint.route : undefined);
  const nextLabel = next
    ? progress.done === 0
      ? t('Start the path')
      : t('Continue path')
    : !progress.checkpointDone
      ? t('Open checkpoint')
      : t('Path complete');

  return (
    <div className="page paths-page">
      <nav className="breadcrumbs" aria-label={t('Breadcrumb')}>
        <Link to="/">{t('Today')}</Link>
        <Icon name="chevron" size={13} />
        <Link to="/paths">{t('Style paths')}</Link>
        <Icon name="chevron" size={13} />
        <span>{t(path.title)}</span>
      </nav>

      <header className="path-header">
        <div>
          <span className="eyebrow">
            {t(path.level)} · {t('{n} steps', { n: path.steps.length })}
          </span>
          <h1>{t(path.title)}</h1>
          <p className="path-tagline">{t(path.tagline)}</p>
          <p className="path-description">{t(path.description)}</p>
        </div>
        <div className="header-stat path-stat">
          <span>{t('Path progress')}</span>
          <strong>
            {progress.done} / {progress.total}
          </strong>
          <div className="progress-track slim">
            <div className="progress-fill" style={{ width: `${percent}%` }} />
          </div>
          {nextRoute && (
            <Link className="button secondary small" to={nextRoute}>
              {nextLabel}
              <Icon name="arrow" size={14} />
            </Link>
          )}
        </div>
      </header>

      <section className="panel path-timeline">
        <div className="panel-head">
          <div>
            <span className="eyebrow">{t('The route')}</span>
            <h2>{t('Lessons, pieces, loops, and analysis')}</h2>
          </div>
        </div>
        <ol className="path-steps">
          {resolved.map((step, index) => (
            <li
              key={`${step.kindLabel}-${index}`}
              className={`path-step ${step.completed ? 'completed' : ''}`}
            >
              <span className="path-step-number">
                {step.completed ? <Icon name="check" size={15} /> : index + 1}
              </span>
              <div className="path-step-body">
                <span className="path-step-kind">{step.kindLabel}</span>
                <strong>{step.title}</strong>
                <p>{step.detail}</p>
              </div>
              {step.step.kind !== 'lesson' && (
                <button
                  className={`path-step-check ${step.completed ? 'done' : ''}`}
                  aria-pressed={step.completed}
                  onClick={() => togglePathStep(path.id, stylePathStepKey(path.id, step.step))}
                >
                  <Icon name={step.completed ? 'check' : 'target'} size={14} />
                  {step.completed ? t('Done') : t('Mark done')}
                </button>
              )}
              <Link className="path-step-open" to={step.route} aria-label={t('Open {title}', { title: step.title })}>
                <Icon name="arrow" size={16} />
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <section className={`panel path-checkpoint ${progress.checkpointDone ? 'completed' : ''}`}>
        <div className="path-checkpoint-copy">
          <span className="eyebrow">{t('Checkpoint')}</span>
          <h2>{t(path.checkpoint.title)}</h2>
          <p>{t(path.checkpoint.description)}</p>
        </div>
        <div className="button-row">
          <Link className="button secondary small" to={path.checkpoint.route}>
            {t('Open checkpoint')} <Icon name="arrow" size={14} />
          </Link>
          <button
            className={`button ${progress.checkpointDone ? 'ghost' : 'primary'} small`}
            aria-pressed={progress.checkpointDone}
            onClick={() => togglePathStep(path.id, stylePathCheckpointKey(path.id))}
          >
            <Icon name={progress.checkpointDone ? 'check' : 'target'} size={14} />
            {progress.checkpointDone ? t('Checkpoint complete') : t('Mark checkpoint complete')}
          </button>
        </div>
      </section>

      <div className="path-reference-grid">
        <section className="panel path-reference">
          <span className="eyebrow">{t('Vocabulary')}</span>
          <h2>{t('Words for this style')}</h2>
          <dl className="path-vocabulary">
            {path.vocabulary.map((word) => (
              <div key={word.term}>
                <dt>{t(word.term)}</dt>
                <dd>{t(word.definition)}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section className="panel path-reference">
          <span className="eyebrow">{t('Listening list')}</span>
          <h2>{t('Hear the style')}</h2>
          <ul className="path-listening">
            {path.listening.map((item) => (
              <li key={item.title}>
                <strong>{t(item.title)}</strong>
                <span>{t(item.credit)}</span>
                <p>{t(item.why)}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="panel paths-note">
        <div className="panel-head">
          <div>
            <span className="eyebrow">{t('Keep going')}</span>
            <h2>{t('Use the path as a spine')}</h2>
          </div>
        </div>
        <p>
          {t(
            'When a step feels shaky, repeat it before moving on. When it feels easy, skip ahead and come back later. The path is a sequence of good next steps, not a test.',
          )}
        </p>
        <div className="loop-links">
          <Link className="text-link" to="/glossary">
            {t('Open the glossary')} <Icon name="arrow" size={14} />
          </Link>
          <Link className="text-link" to="/assignments">
            {t('Build a worksheet')} <Icon name="arrow" size={14} />
          </Link>
          <Link className="text-link" to="/paths">
            {t('Back to paths')} <Icon name="arrow" size={14} />
          </Link>
        </div>
      </section>
    </div>
  );
}
