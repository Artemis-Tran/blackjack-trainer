import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { useTrainer } from '../app/AppContext';
import { ActionChoices } from '../components/ActionChoices';
import { Feedback } from '../components/Feedback';
import type { GradeResult } from '../components/Feedback';
import { situationKey } from '../domain/strategy';
import {
  allDealerUpcards,
  allStrategySituations,
  resolveDecision,
  scenarioForSituation,
} from '../domain/strategy';
import type { PlayerAction, StrategySituation } from '../domain/types';
import { actionDetails, rulesSummary, situationLabel } from '../ui/format';
import { usePracticeShortcuts } from '../ui/usePracticeShortcuts';

const rows = Array.from({ length: 34 }, (_, index) =>
  allStrategySituations.slice(index * 10, index * 10 + 10),
);

export function ChartPractice() {
  const { data, rulesId, addAttempt, clearChart } = useTrainer();
  const [selected, setSelected] = useState<StrategySituation | null>(null);
  const [result, setResult] = useState<GradeResult | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const chartProgress = useMemo(
    () => data.progress.byRules[rulesId]?.chart ?? {},
    [data.progress.byRules, rulesId],
  );
  const scenario = selected ? scenarioForSituation(selected) : null;
  const decision = scenario
    ? resolveDecision(scenario, data.settings.rules)
    : null;

  useEffect(() => {
    document.title = 'Chart Practice · Blackjack Trainer';
    heading.current?.focus();
  }, []);

  const choose = useCallback(
    (submitted: PlayerAction) => {
      if (!scenario || !decision || result) return;
      const correct = decision.acceptedActions.includes(submitted);
      const grade: GradeResult = {
        submitted,
        accepted: decision.acceptedActions,
        correct,
      };
      setResult(grade);
      addAttempt({
        mode: 'chart',
        rulesKey: rulesId,
        situation: decision.situation,
        player: scenario.player,
        submitted,
        accepted: decision.acceptedActions,
        correct,
      });
    },
    [addAttempt, decision, result, rulesId, scenario],
  );

  const nextUnanswered = useCallback(() => {
    if (!selected) return;
    const current = allStrategySituations.findIndex(
      (situation) => situationKey(situation) === situationKey(selected),
    );
    const ordered = [
      ...allStrategySituations.slice(current + 1),
      ...allStrategySituations.slice(0, current + 1),
    ];
    const next = ordered.find(
      (situation) => !chartProgress[situationKey(situation)],
    );
    setSelected(next ?? null);
    setResult(null);
  }, [chartProgress, selected]);

  usePracticeShortcuts(
    decision?.legalActions ?? [],
    choose,
    nextUnanswered,
    result !== null,
  );

  const counts = useMemo(() => {
    const values = Object.values(chartProgress);
    return {
      graded: values.length,
      correct: values.filter((cell) => cell.correct).length,
    };
  }, [chartProgress]);

  return (
    <article className="worksheet chart-sheet">
      <div className="sheet-metadata">
        <span>Chart Practice</span>
        <span>{rulesSummary(data.settings.rules)}</span>
        <span>
          {counts.graded}/340 graded · {counts.correct} current correct
        </span>
      </div>
      <header className="chart-heading">
        <div>
          <p className="eyebrow">Fill one cell at a time</p>
          <h1 ref={heading} tabIndex={-1}>
            Chart Practice
          </h1>
          <p>Select any cell, then choose the best currently legal action.</p>
        </div>
        <button
          className="button secondary"
          type="button"
          disabled={counts.graded === 0}
          onClick={() => {
            if (window.confirm('Clear this rule configuration’s chart?')) {
              clearChart();
              setResult(null);
            }
          }}
        >
          Clear chart
        </button>
      </header>
      <div
        className="chart-scroll"
        role="region"
        aria-label="Basic Strategy practice chart"
        tabIndex={0}
      >
        <table className="strategy-chart">
          <thead>
            <tr>
              <th scope="col">Player hand</th>
              {allDealerUpcards.map((dealer) => (
                <th scope="col" key={dealer}>
                  {dealer}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const first = row[0];
              if (!first) return null;
              return (
                <tr key={`${first.kind}:${first.value}`}>
                  <th scope="row">{situationLabel(first)}</th>
                  {row.map((situation) => {
                    const key = situationKey(situation);
                    const cell = chartProgress[key];
                    const active = selected && situationKey(selected) === key;
                    const state = cell
                      ? cell.correct
                        ? 'correct'
                        : 'incorrect'
                      : 'unanswered';
                    return (
                      <td key={key}>
                        <button
                          className={`chart-cell ${state} ${active ? 'active' : ''}`}
                          type="button"
                          aria-pressed={Boolean(active)}
                          aria-label={`${situationLabel(situation)} against dealer ${situation.dealer}, ${state}`}
                          onClick={() => {
                            setSelected(situation);
                            setResult(null);
                          }}
                        >
                          {cell
                            ? actionDetails[cell.submitted].label.slice(0, 1)
                            : '·'}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <section className="chart-response" aria-label="Selected chart cell">
        {selected && decision ? (
          <>
            <h2>
              {situationLabel(selected)} against dealer {selected.dealer}
            </h2>
            <ActionChoices
              actions={decision.legalActions}
              selected={result?.submitted}
              disabled={result !== null}
              onChoose={choose}
            />
            {result && <Feedback result={result} situation={selected} />}
            <button
              className="button primary continue"
              type="button"
              disabled={!result}
              onClick={nextUnanswered}
            >
              Next unanswered cell <span aria-hidden="true">→</span>
            </button>
          </>
        ) : (
          <p className="empty-state">Select a chart cell to practice it.</p>
        )}
      </section>
    </article>
  );
}
