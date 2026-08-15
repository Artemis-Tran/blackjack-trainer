import matrixData from '../data/strategy-matrices.json';
import type {
  CardRank,
  DealerUpcard,
  DecisionScenario,
  PlayerAction,
  StrategySituation,
  TableRules,
} from './types';

export const situationKey = (situation: StrategySituation): string =>
  `${situation.kind}:${situation.value}:${situation.dealer}`;

export type StrategyRule = readonly PlayerAction[];
type MatrixSection = Record<string, readonly (readonly StrategyRule[])[]>;
type StrategyMatrix = Record<
  string,
  { hard: MatrixSection; soft: MatrixSection; pair: MatrixSection }
>;

const matrices = matrixData as StrategyMatrix;
const dealerUpcards: readonly DealerUpcard[] = [
  '2',
  '3',
  '4',
  '5',
  '6',
  '7',
  '8',
  '9',
  '10',
  'A',
];

const cardValue = (rank: CardRank): number => {
  if (rank === 'A') return 1;
  if (rank === 'J' || rank === 'Q' || rank === 'K') return 10;
  return Number(rank);
};

const dealerValue = (rank: CardRank): DealerUpcard =>
  cardValue(rank) === 10 ? '10' : (rank as DealerUpcard);

const pairValue = (rank: CardRank): number | 'A' =>
  rank === 'A' ? 'A' : cardValue(rank);

export function normalizeScenario(
  scenario: DecisionScenario,
): StrategySituation {
  const [first, second] = scenario.player;
  const dealer = dealerValue(scenario.dealer);

  if (first === second) {
    return { kind: 'pair', value: pairValue(first), dealer };
  }

  const rawTotal = cardValue(first) + cardValue(second);
  const hasAce = first === 'A' || second === 'A';
  const softTotal = hasAce && rawTotal + 10 <= 21 ? rawTotal + 10 : null;
  const value = softTotal ?? rawTotal;
  const kind = softTotal === null ? 'hard' : 'soft';

  if (
    (kind === 'hard' && (value < 5 || value > 20)) ||
    (kind === 'soft' && (value < 13 || value > 20))
  ) {
    throw new Error('Scenario is not an actionable fresh two-card situation');
  }

  return { kind, value, dealer };
}

export function legalActionsFor(
  scenario: DecisionScenario,
  rules: TableRules,
): PlayerAction[] {
  const legal: PlayerAction[] = ['hit', 'stand', 'double'];
  if (scenario.player[0] === scenario.player[1]) legal.push('split');
  if (rules.lateSurrender) legal.push('surrender');
  return legal;
}

export function rulesKey(rules: TableRules): string {
  return `${rules.dealerHitsSoft17 ? 'h17' : 's17'}-${rules.doubleAfterSplit ? 'das' : 'ndas'}-${rules.lateSurrender ? 'ls' : 'nols'}`;
}

export interface ResolvedDecision {
  situation: StrategySituation;
  legalActions: PlayerAction[];
  acceptedActions: PlayerAction[];
}

export function resolveAcceptedActions(
  rules: readonly StrategyRule[],
  legalActions: readonly PlayerAction[],
): PlayerAction[] {
  const resolved = rules.map((rule) =>
    rule.find((action) => legalActions.includes(action)),
  );
  if (resolved.some((action) => action === undefined)) {
    throw new Error('Strategy Rule has no legal Player Action');
  }
  const accepted = [...new Set(resolved as PlayerAction[])];
  if (accepted.length === 0) {
    throw new Error('Strategy data has no accepted Player Actions');
  }
  return accepted;
}

export function strategyRulesFor(
  situation: StrategySituation,
  rules: TableRules,
): readonly StrategyRule[] {
  const configuration = matrices[rulesKey(rules)];
  const section = configuration?.[situation.kind];
  const row = section?.[String(situation.value)];
  const dealerIndex = dealerUpcards.indexOf(situation.dealer);
  const strategyRules = row?.[dealerIndex];
  if (!strategyRules)
    throw new Error('Strategy data is incomplete for this situation');
  return strategyRules;
}

export function resolveDecision(
  scenario: DecisionScenario,
  rules: TableRules,
): ResolvedDecision {
  const situation = normalizeScenario(scenario);
  const strategyRules = strategyRulesFor(situation, rules);
  const legalActions = legalActionsFor(scenario, rules);
  const acceptedActions = resolveAcceptedActions(strategyRules, legalActions);

  return { situation, legalActions, acceptedActions };
}

export const allDealerUpcards = dealerUpcards;

const rowSituations: readonly Omit<StrategySituation, 'dealer'>[] = [
  ...Array.from({ length: 16 }, (_, index) => ({
    kind: 'hard' as const,
    value: index + 5,
  })),
  ...Array.from({ length: 8 }, (_, index) => ({
    kind: 'soft' as const,
    value: index + 13,
  })),
  ...(['A', 2, 3, 4, 5, 6, 7, 8, 9, 10] as const).map((value) => ({
    kind: 'pair' as const,
    value,
  })),
];

export const allStrategySituations: readonly StrategySituation[] =
  rowSituations.flatMap((row) =>
    dealerUpcards.map((dealer) => ({ ...row, dealer })),
  );

const hardCards: Record<number, readonly [CardRank, CardRank]> = {
  5: ['2', '3'],
  6: ['2', '4'],
  7: ['3', '4'],
  8: ['3', '5'],
  9: ['4', '5'],
  10: ['4', '6'],
  11: ['5', '6'],
  12: ['5', '7'],
  13: ['6', '7'],
  14: ['6', '8'],
  15: ['7', '8'],
  16: ['7', '9'],
  17: ['7', '10'],
  18: ['8', '10'],
  19: ['9', '10'],
  20: ['10', 'J'],
};

export function scenarioForSituation(
  situation: StrategySituation,
): DecisionScenario {
  let player: readonly [CardRank, CardRank];
  if (situation.kind === 'hard') {
    const cards = hardCards[Number(situation.value)];
    if (!cards) throw new Error('Unsupported hard total');
    player = cards;
  } else if (situation.kind === 'soft') {
    player = ['A', String(Number(situation.value) - 11) as CardRank];
  } else {
    const rank = String(situation.value) as CardRank;
    player = [rank, rank];
  }
  return { player, dealer: situation.dealer };
}
