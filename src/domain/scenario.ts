import {
  allStrategySituations,
  normalizeScenario,
  scenarioForSituation,
} from './strategy';
import type { DecisionScenario, HandKind, StrategySituation } from './types';

type RandomSource = () => number;

const handKinds: readonly HandKind[] = ['hard', 'soft', 'pair'];
const situationsByKind: Record<HandKind, readonly StrategySituation[]> = {
  hard: allStrategySituations.filter((situation) => situation.kind === 'hard'),
  soft: allStrategySituations.filter((situation) => situation.kind === 'soft'),
  pair: allStrategySituations.filter((situation) => situation.kind === 'pair'),
};

const randomIndex = (length: number, random: RandomSource): number =>
  Math.min(length - 1, Math.max(0, Math.floor(random() * length)));

const situationKey = (situation: StrategySituation): string =>
  `${situation.kind}:${situation.value}:${situation.dealer}`;

export interface ScenarioSelector {
  next: (previous?: DecisionScenario) => DecisionScenario;
}

export function createScenarioSelector(
  random: RandomSource = Math.random,
): ScenarioSelector {
  return {
    next(previous) {
      const kind = handKinds[randomIndex(handKinds.length, random)];
      if (!kind) throw new Error('Unable to select a hand class');
      const situations = situationsByKind[kind];
      let index = randomIndex(situations.length, random);
      let selected = situations[index];
      if (!selected) throw new Error('Unable to select a Strategy Situation');

      if (
        previous &&
        situationKey(selected) === situationKey(normalizeScenario(previous))
      ) {
        index = (index + 1) % situations.length;
        selected = situations[index];
      }
      if (!selected) throw new Error('Unable to avoid a repeated situation');
      return scenarioForSituation(selected);
    },
  };
}
