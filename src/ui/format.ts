import type {
  CardRank,
  PlayerAction,
  StrategySituation,
  TableRules,
} from '../domain/types';

export const actionDetails: Record<
  PlayerAction,
  { label: string; shortcut: string }
> = {
  hit: { label: 'Hit', shortcut: '1' },
  stand: { label: 'Stand', shortcut: '2' },
  double: { label: 'Double', shortcut: '3' },
  split: { label: 'Split', shortcut: '4' },
  surrender: { label: 'Surrender', shortcut: '5' },
};

export const rulesSummary = (rules: TableRules): string =>
  `6D · ${rules.dealerHitsSoft17 ? 'H17' : 'S17'} · ${
    rules.doubleAfterSplit ? 'DAS' : 'NDAS'
  } · ${rules.lateSurrender ? 'LS' : 'No LS'}`;

export const situationLabel = (situation: StrategySituation): string => {
  if (situation.kind === 'pair') return `Pair of ${situation.value}s`;
  return `${situation.kind === 'soft' ? 'Soft' : 'Hard'} ${situation.value}`;
};

export const cardName = (rank: CardRank): string => {
  const names: Partial<Record<CardRank, string>> = {
    A: 'Ace',
    J: 'Jack',
    Q: 'Queen',
    K: 'King',
  };
  return names[rank] ?? rank;
};
