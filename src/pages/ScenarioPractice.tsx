import { useCallback, useEffect, useRef, useState } from 'react';

import { useTrainer } from '../app/AppContext';
import { ActionChoices } from '../components/ActionChoices';
import { Cards } from '../components/Cards';
import { Feedback } from '../components/Feedback';
import type { GradeResult } from '../components/Feedback';
import { createScenarioSelector } from '../domain/scenario';
import { resolveDecision } from '../domain/strategy';
import type { PlayerAction } from '../domain/types';
import { rulesSummary, situationLabel } from '../ui/format';
import { usePracticeShortcuts } from '../ui/usePracticeShortcuts';

export function ScenarioPractice() {
  const { data, rulesId, addAttempt } = useTrainer();
  const [selector] = useState(createScenarioSelector);
  const [scenario, setScenario] = useState(() => selector.next());
  const [result, setResult] = useState<GradeResult | null>(null);
  const [streak, setStreak] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const decision = resolveDecision(scenario, data.settings.rules);
  const totals = data.progress.byRules[rulesId]?.modes.scenario;

  useEffect(() => {
    document.title = 'Scenario Practice · Blackjack Trainer';
    heading.current?.focus();
  }, []);

  const choose = useCallback(
    (submitted: PlayerAction) => {
      if (result) return;
      const current = resolveDecision(scenario, data.settings.rules);
      if (!current.legalActions.includes(submitted)) return;
      const correct = current.acceptedActions.includes(submitted);
      const grade: GradeResult = {
        submitted,
        accepted: current.acceptedActions,
        correct,
      };
      setResult(grade);
      setStreak((value) => (correct ? value + 1 : 0));
      addAttempt({
        mode: 'scenario',
        rulesKey: rulesId,
        situation: current.situation,
        player: scenario.player,
        submitted,
        accepted: current.acceptedActions,
        correct,
      });
    },
    [addAttempt, data.settings.rules, result, rulesId, scenario],
  );

  const continuePractice = useCallback(() => {
    if (!result) return;
    setScenario((current) => selector.next(current));
    setResult(null);
  }, [result, selector]);

  usePracticeShortcuts(
    decision.legalActions,
    choose,
    continuePractice,
    result !== null,
  );

  return (
    <article className="worksheet practice-sheet">
      <div className="sheet-metadata" aria-label="Exercise details">
        <span>Scenario Practice</span>
        <span>{rulesSummary(data.settings.rules)}</span>
        <span>Fresh two-card decision</span>
      </div>
      <section className="question-grid">
        <div>
          <p className="eyebrow">Read the situation</p>
          <h1 ref={heading} tabIndex={-1}>
            Scenario Practice
          </h1>
          <p className="scenario-name">
            {situationLabel(decision.situation)} against dealer{' '}
            {decision.situation.dealer}
          </p>
          <Cards scenario={scenario} />
        </div>
        <aside className="margin-stats" aria-label="Scenario progress">
          <dl>
            <div>
              <dt>Streak</dt>
              <dd className={result?.correct ? 'streak advanced' : 'streak'}>
                {streak}
              </dd>
            </div>
            <div>
              <dt>Attempts</dt>
              <dd>{totals?.overall.attempts ?? 0}</dd>
            </div>
            <div>
              <dt>Accuracy</dt>
              <dd>
                {totals?.overall.attempts
                  ? `${Math.round((totals.overall.correct / totals.overall.attempts) * 100)}%`
                  : '—'}
              </dd>
            </div>
          </dl>
        </aside>
      </section>
      <section className="response-row">
        <span className="response-number" aria-hidden="true">
          01
        </span>
        <div>
          <ActionChoices
            actions={decision.legalActions}
            selected={result?.submitted}
            disabled={result !== null}
            onChoose={choose}
          />
          {result ? (
            <Feedback result={result} situation={decision.situation} />
          ) : (
            <p className="ready-message">Ready for your decision.</p>
          )}
          <button
            className="button primary continue"
            type="button"
            disabled={!result}
            onClick={continuePractice}
          >
            Continue <span aria-hidden="true">→</span>
          </button>
        </div>
      </section>
    </article>
  );
}
