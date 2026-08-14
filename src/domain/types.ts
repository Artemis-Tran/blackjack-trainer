export const playerActions = [
  'hit',
  'stand',
  'double',
  'split',
  'surrender',
] as const;

export type PlayerAction = (typeof playerActions)[number];
export type HandKind = 'hard' | 'soft' | 'pair';
export type DealerUpcard =
  '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'A';
export type CardRank = DealerUpcard | 'J' | 'Q' | 'K';

export interface TableRules {
  dealerHitsSoft17: boolean;
  doubleAfterSplit: boolean;
  lateSurrender: boolean;
}

export interface DecisionScenario {
  player: readonly [CardRank, CardRank];
  dealer: CardRank;
}

export interface StrategySituation {
  kind: HandKind;
  value: number | 'A';
  dealer: DealerUpcard;
}
