import { useEffect, useRef } from 'react';

import { useTrainer } from '../app/AppContext';
import type { Count, ModeProgress } from '../domain/progress';
import { actionDetails, rulesSummary, situationLabel } from '../ui/format';

const accuracy = (count: Count): string =>
  count.attempts === 0
    ? 'No data'
    : `${Math.round((count.correct / count.attempts) * 100)}%`;

const emptyMode: ModeProgress = {
  overall: { attempts: 0, correct: 0 },
  hard: { attempts: 0, correct: 0 },
  soft: { attempts: 0, correct: 0 },
  pair: { attempts: 0, correct: 0 },
};

function ProgressTable({
  title,
  progress,
}: {
  title: string;
  progress: ModeProgress;
}) {
  return (
    <section className="progress-panel">
      <h2>{title}</h2>
      <table>
        <thead>
          <tr>
            <th scope="col">Category</th>
            <th scope="col">Attempts</th>
            <th scope="col">Accuracy</th>
          </tr>
        </thead>
        <tbody>
          {(
            [
              ['Overall', progress.overall],
              ['Hard totals', progress.hard],
              ['Soft totals', progress.soft],
              ['Pairs', progress.pair],
            ] as const
          ).map(([label, count]) => (
            <tr key={label}>
              <th scope="row">{label}</th>
              <td>{count.attempts}</td>
              <td>{accuracy(count)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

export function TrainingProgress() {
  const { data, rulesId, clearProgress } = useTrainer();
  const heading = useRef<HTMLHeadingElement>(null);
  const progress = data.progress.byRules[rulesId];
  const chartValues = Object.values(progress?.chart ?? {});

  useEffect(() => {
    document.title = 'Training Progress · Blackjack Trainer';
    heading.current?.focus();
  }, []);

  return (
    <article className="worksheet progress-sheet">
      <div className="sheet-metadata">
        <span>Training Progress</span>
        <span>{rulesSummary(data.settings.rules)}</span>
        <span>Stored locally on this device</span>
      </div>
      <header className="progress-heading">
        <div>
          <p className="eyebrow">Lifetime practice history</p>
          <h1 ref={heading} tabIndex={-1}>
            Training Progress
          </h1>
          <p>Statistics are shown only for the active Table Rules.</p>
        </div>
        <button
          className="button danger"
          type="button"
          disabled={Object.keys(data.progress.byRules).length === 0}
          onClick={() => {
            if (
              window.confirm(
                'Clear all Training Progress for every rule configuration?',
              )
            ) {
              clearProgress();
            }
          }}
        >
          Clear all Training Progress
        </button>
      </header>
      <div className="progress-grid">
        <ProgressTable
          title="Scenario Practice"
          progress={progress?.modes.scenario ?? emptyMode}
        />
        <ProgressTable
          title="Chart Practice"
          progress={progress?.modes.chart ?? emptyMode}
        />
      </div>
      <section className="chart-summary">
        <h2>Chart Progress</h2>
        <p>
          <strong>{chartValues.length}</strong> of 340 cells graded ·{' '}
          {chartValues.filter((cell) => cell.correct).length} current correct ·{' '}
          {chartValues.filter((cell) => !cell.correct).length} current incorrect
        </p>
      </section>
      <section className="mistakes">
        <h2>Recent Mistakes</h2>
        {progress?.recentMistakes.length ? (
          <ol>
            {progress.recentMistakes.map((mistake, index) => (
              <li
                key={`${mistake.mode}:${mistake.situation.kind}:${mistake.situation.value}:${mistake.situation.dealer}:${index}`}
              >
                <span className="mistake-mode">{mistake.mode} practice</span>
                <strong>
                  {situationLabel(mistake.situation)} vs.{' '}
                  {mistake.situation.dealer}
                </strong>
                <span>
                  Chose {actionDetails[mistake.submitted].label}; accepted{' '}
                  {mistake.accepted
                    .map((action) => actionDetails[action].label)
                    .join(' or ')}
                </span>
              </li>
            ))}
          </ol>
        ) : (
          <p className="empty-state">No mistakes recorded for these rules.</p>
        )}
      </section>
    </article>
  );
}
