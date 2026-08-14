import { describe, expect, it } from 'vitest';

import {
  allStrategySituations,
  resolveDecision,
  scenarioForSituation,
} from './strategy';
import type { TableRules } from './types';

describe('resolveDecision', () => {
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
