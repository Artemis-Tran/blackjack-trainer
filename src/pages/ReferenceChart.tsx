import { useEffect, useMemo, useRef, useState } from 'react';

import { useTrainer } from '../app/AppContext';
import {
  allDealerUpcards,
  allStrategySituations,
  strategyRulesFor,
} from '../domain/strategy';
import type { StrategyRule } from '../domain/strategy';
import type {
  HandKind,
  PlayerAction,
  StrategySituation,
  TableRules,
} from '../domain/types';
import { actionDetails, rulesSummary, situationLabel } from '../ui/format';

const actionCodes: Record<PlayerAction, string> = {
  hit: 'H',
  stand: 'S',
  double: 'D',
  split: 'P',
  surrender: 'R',
};

const sectionDetails: readonly {
  kind: HandKind;
  title: string;
  description: string;
}[] = [
  {
    kind: 'pair',
    title: 'Pair Splitting',
    description: 'Pair decisions against each dealer upcard',
  },
  {
    kind: 'soft',
    title: 'Soft Totals',
    description: 'Hands containing an ace counted as 11',
  },
  {
    kind: 'hard',
    title: 'Hard Totals',
    description: 'Hands without an ace counted as 11',
  },
];

const rowsFor = (kind: HandKind): readonly StrategySituation[][] => {
  const situations = allStrategySituations.filter(
    (situation) => situation.kind === kind,
  );
  const rows = Array.from({ length: situations.length / 10 }, (_, index) =>
    situations.slice(index * 10, index * 10 + 10),
  );
  if (kind === 'pair') {
    return [...rows.slice(0, 1), ...rows.slice(1).reverse()];
  }
  return rows.reverse();
};

const phraseRule = (rule: StrategyRule): string =>
  rule
    .map((action, index) => {
      const label = actionDetails[action].label.toLowerCase();
      return index === 0 ? actionDetails[action].label : `otherwise ${label}`;
    })
    .join(', ');

const describeRules = (rules: readonly StrategyRule[]): string =>
  rules.map(phraseRule).join(' or ');

const codeRules = (rules: readonly StrategyRule[]): string =>
  rules
    .map((rule) => rule.map((action) => actionCodes[action]).join('/'))
    .join(' · ');

function StrategyTable({
  id,
  title,
  description,
  rows,
  rules,
}: {
  id: string;
  title: string;
  description: string;
  rows: readonly StrategySituation[][];
  rules: TableRules;
}) {
  return (
    <section className="reference-section" aria-labelledby={id}>
      <div className="reference-section-heading">
        <h2 id={id}>{title}</h2>
        <p>{description}</p>
      </div>
      <div
        className="chart-scroll reference-scroll"
        role="region"
        aria-label={`${title} chart`}
        tabIndex={0}
      >
        <table className="strategy-chart reference-chart">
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
                    const strategyRules = strategyRulesFor(situation, rules);
                    const action = strategyRules[0]?.[0];
                    const description = describeRules(strategyRules);
                    return (
                      <td
                        className={`reference-cell action-${action}`}
                        key={situation.dealer}
                        aria-label={`${situationLabel(situation)} against dealer ${situation.dealer}: ${description}`}
                      >
                        <abbr title={description}>
                          {codeRules(strategyRules)}
                        </abbr>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function ReferenceChart() {
  const { data } = useTrainer();
  const [dealerHitsSoft17, setDealerHitsSoft17] = useState(
    data.settings.rules.dealerHitsSoft17,
  );
  const heading = useRef<HTMLHeadingElement>(null);
  const referenceRules = useMemo<TableRules>(
    () => ({ ...data.settings.rules, dealerHitsSoft17 }),
    [data.settings.rules, dealerHitsSoft17],
  );
  const mainChartRules = useMemo<TableRules>(
    () => ({ ...referenceRules, lateSurrender: false }),
    [referenceRules],
  );
  const surrenderRows = useMemo(
    () =>
      rowsFor('hard')
        .concat(rowsFor('pair'))
        .filter((row) =>
          row.some(
            (situation) =>
              strategyRulesFor(situation, referenceRules)[0]?.[0] ===
              'surrender',
          ),
        ),
    [referenceRules],
  );

  useEffect(() => {
    document.title = 'Reference Chart · Blackjack Trainer';
    heading.current?.focus();
  }, []);

  return (
    <article className="worksheet reference-sheet">
      <div className="sheet-metadata" aria-label="Reference details">
        <span>Reference Chart</span>
        <span>{rulesSummary(referenceRules)}</span>
        <span>Fresh two-card decisions</span>
      </div>
      <header className="chart-heading reference-heading">
        <div>
          <p className="eyebrow">Basic Strategy at a glance</p>
          <h1 ref={heading} tabIndex={-1}>
            Reference Chart
          </h1>
          <p>
            Choose the dealer rule below. Double after split and late surrender
            follow your current Table Rules.
          </p>
        </div>
        <fieldset className="dealer-rule-toggle">
          <legend>Dealer on soft 17</legend>
          <label>
            <input
              type="radio"
              name="dealer-soft-17"
              checked={!dealerHitsSoft17}
              onChange={() => setDealerHitsSoft17(false)}
            />
            <span>S17</span>
          </label>
          <label>
            <input
              type="radio"
              name="dealer-soft-17"
              checked={dealerHitsSoft17}
              onChange={() => setDealerHitsSoft17(true)}
            />
            <span>H17</span>
          </label>
        </fieldset>
      </header>

      <aside className="reference-key" aria-label="Action key">
        <h2>Action key</h2>
        <dl>
          {(Object.keys(actionCodes) as PlayerAction[]).map((action) => (
            <div className={`action-${action}`} key={action}>
              <dt>{actionCodes[action]}</dt>
              <dd>{actionDetails[action].label}</dd>
            </div>
          ))}
          <div>
            <dt>D/H</dt>
            <dd>Double, otherwise hit</dd>
          </div>
          <div>
            <dt>D/S</dt>
            <dd>Double, otherwise stand</dd>
          </div>
        </dl>
      </aside>

      {sectionDetails.map((section) => (
        <StrategyTable
          id={`reference-${section.kind}`}
          key={section.kind}
          title={section.title}
          description={section.description}
          rows={rowsFor(section.kind)}
          rules={mainChartRules}
        />
      ))}

      <section
        className="reference-section"
        aria-labelledby="reference-surrender"
      >
        <div className="reference-section-heading">
          <h2 id="reference-surrender">Late Surrender</h2>
          <p>Surrender these hands before using the fallback charts above</p>
        </div>
        {referenceRules.lateSurrender ? (
          <div
            className="chart-scroll reference-scroll"
            role="region"
            aria-label="Late Surrender chart"
            tabIndex={0}
          >
            <table className="strategy-chart reference-chart surrender-chart">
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
                {surrenderRows.map((row) => {
                  const first = row[0];
                  if (!first) return null;
                  return (
                    <tr key={`${first.kind}:${first.value}`}>
                      <th scope="row">{situationLabel(first)}</th>
                      {row.map((situation) => {
                        const surrender =
                          strategyRulesFor(
                            situation,
                            referenceRules,
                          )[0]?.[0] === 'surrender';
                        return (
                          <td
                            className={
                              surrender ? 'reference-cell action-surrender' : ''
                            }
                            key={situation.dealer}
                            aria-label={
                              surrender
                                ? `${situationLabel(situation)} against dealer ${situation.dealer}: Surrender`
                                : undefined
                            }
                          >
                            {surrender ? (
                              <abbr title="Surrender">R</abbr>
                            ) : null}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="reference-unavailable">
            Late surrender is off in the current Table Rules.
          </p>
        )}
      </section>
      <p className="reference-note">
        A slash shows the fallback action when the first action is unavailable.
        Insurance and even money are not part of Basic Strategy hand play.
      </p>
    </article>
  );
}
