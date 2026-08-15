import { describe, expect, it } from 'vitest';

import matrixData from '../data/strategy-matrices.json';
import {
  allStrategySituations,
  normalizeScenario,
  resolveAcceptedActions,
  resolveDecision,
  scenarioForSituation,
  strategyRulesFor,
} from './strategy';
import type { TableRules } from './types';

describe('resolveDecision', () => {
  it('retains complete ordered Strategy Rules in generated data', () => {
    expect(matrixData['h17-das-ls'].hard['11']?.[0]).toEqual([
      ['double', 'hit'],
    ]);
    expect(matrixData['h17-das-ls'].pair['8']?.[7]).toEqual([
      ['split', 'surrender', 'hit'],
    ]);
  });

  it('exposes ordered fallback rules for reference charts', () => {
    const baseRules: TableRules = {
      dealerHitsSoft17: false,
      doubleAfterSplit: true,
      lateSurrender: false,
    };
    const soft18 = { kind: 'soft', value: 18, dealer: '2' } as const;

    expect(strategyRulesFor(soft18, baseRules)).toEqual([['stand']]);
    expect(
      strategyRulesFor(soft18, {
        ...baseRules,
        dealerHitsSoft17: true,
      }),
    ).toEqual([['double', 'stand']]);
  });
  it('resolves ordered fallbacks and deduplicates equivalent legal actions', () => {
    expect(
      resolveAcceptedActions(
        [['surrender', 'hit'], ['hit'], ['stand']],
        ['hit', 'stand'],
      ),
    ).toEqual(['hit', 'stand']);
    expect(() => resolveAcceptedActions([['split']], ['hit', 'stand'])).toThrow(
      'no legal Player Action',
    );
  });
  it('normalizes a concrete hand and returns the accepted legal action', () => {
    expect(
      resolveDecision(
        { player: ['10', '6'], dealer: '10' },
        {
          dealerHitsSoft17: false,
          doubleAfterSplit: true,
          lateSurrender: true,
        },
      ),
    ).toMatchObject({
      situation: { kind: 'hard', value: 16, dealer: '10' },
      legalActions: ['hit', 'stand', 'double', 'surrender'],
      acceptedActions: ['surrender'],
    });
  });

  it('classifies pairs before totals and rejects terminal natural blackjack', () => {
    expect(normalizeScenario({ player: ['10', '10'], dealer: 'K' })).toEqual({
      kind: 'pair',
      value: 10,
      dealer: '10',
    });
    expect(normalizeScenario({ player: ['J', 'Q'], dealer: 'K' })).toEqual({
      kind: 'hard',
      value: 20,
      dealer: '10',
    });
    expect(() =>
      normalizeScenario({ player: ['A', 'K'], dealer: '2' }),
    ).toThrow('not an actionable');
  });

  it('resolves every supported Strategy Situation for all eight Table Rules configurations', () => {
    const configurations: TableRules[] = [];
    for (const dealerHitsSoft17 of [false, true]) {
      for (const doubleAfterSplit of [false, true]) {
        for (const lateSurrender of [false, true]) {
          configurations.push({
            dealerHitsSoft17,
            doubleAfterSplit,
            lateSurrender,
          });
        }
      }
    }

    expect(allStrategySituations).toHaveLength(340);
    for (const rules of configurations) {
      for (const situation of allStrategySituations) {
        const decision = resolveDecision(
          scenarioForSituation(situation),
          rules,
        );
        expect(decision.acceptedActions).toHaveLength(1);
        expect(decision.legalActions).toContain(decision.acceptedActions[0]);
      }
    }
  });

  it('preserves independently documented rule-sensitive boundaries', () => {
    expect(
      resolveDecision(
        { player: ['10', '2'], dealer: '4' },
        {
          dealerHitsSoft17: false,
          doubleAfterSplit: true,
          lateSurrender: false,
        },
      ).acceptedActions,
    ).toEqual(['stand']);

    expect(
      resolveDecision(
        { player: ['5', '6'], dealer: 'A' },
        {
          dealerHitsSoft17: true,
          doubleAfterSplit: true,
          lateSurrender: false,
        },
      ).acceptedActions,
    ).toEqual(['double']);

    expect(
      resolveDecision(
        { player: ['8', '8'], dealer: 'A' },
        {
          dealerHitsSoft17: true,
          doubleAfterSplit: true,
          lateSurrender: true,
        },
      ).acceptedActions,
    ).toEqual(['surrender']);
  });
});
