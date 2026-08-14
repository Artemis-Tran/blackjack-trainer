import { createEmptyProgress } from './progress';
import type {
  ChartCellProgress,
  Count,
  ModeProgress,
  RecentMistake,
  RulesProgress,
  TrainingProgress,
} from './progress';
import { playerActions } from './types';
import type { CardRank, StrategySituation, TableRules } from './types';

export const storageKey = 'blackjack-trainer:v1';

export interface AppSettings {
  rules: TableRules;
  reducedMotion: boolean;
}

export interface AppData {
  settings: AppSettings;
  progress: TrainingProgress;
}

export const createDefaultAppData = (): AppData => ({
  settings: {
    rules: {
      dealerHitsSoft17: false,
      doubleAfterSplit: true,
      lateSurrender: true,
    },
    reducedMotion: false,
  },
  progress: createEmptyProgress(),
});

interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): unknown;
}

type LoadResult =
  | { ok: true; data: AppData }
  | { ok: false; data: AppData; reason: 'invalid' | 'unavailable' };

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isBoolean = (value: unknown): value is boolean =>
  typeof value === 'boolean';

const cardRanks: readonly CardRank[] = [
  'A',
  '2',
  '3',
  '4',
  '5',
  '6',
  '7',
  '8',
  '9',
  '10',
  'J',
  'Q',
  'K',
];

const dealerUpcards = cardRanks.filter(
  (rank) => !['J', 'Q', 'K'].includes(rank),
);

const isCount = (value: unknown): value is Count =>
  isRecord(value) &&
  Number.isInteger(value.attempts) &&
  Number(value.attempts) >= 0 &&
  Number.isInteger(value.correct) &&
  Number(value.correct) >= 0 &&
  Number(value.correct) <= Number(value.attempts);

const isModeProgress = (value: unknown): value is ModeProgress =>
  isRecord(value) &&
  isCount(value.overall) &&
  isCount(value.hard) &&
  isCount(value.soft) &&
  isCount(value.pair);

const isSituation = (value: unknown): value is StrategySituation => {
  if (!isRecord(value) || !dealerUpcards.includes(value.dealer as CardRank)) {
    return false;
  }
  if (value.kind === 'hard') {
    return (
      Number.isInteger(value.value) &&
      Number(value.value) >= 5 &&
      Number(value.value) <= 20
    );
  }
  if (value.kind === 'soft') {
    return (
      Number.isInteger(value.value) &&
      Number(value.value) >= 13 &&
      Number(value.value) <= 20
    );
  }
  return (
    value.kind === 'pair' &&
    (value.value === 'A' ||
      (Number.isInteger(value.value) &&
        Number(value.value) >= 2 &&
        Number(value.value) <= 10))
  );
};

const isAction = (value: unknown): boolean =>
  typeof value === 'string' && playerActions.includes(value as never);

const isMistake = (value: unknown): value is RecentMistake =>
  isRecord(value) &&
  (value.mode === 'scenario' || value.mode === 'chart') &&
  isSituation(value.situation) &&
  Array.isArray(value.player) &&
  value.player.length === 2 &&
  value.player.every((rank) => cardRanks.includes(rank as CardRank)) &&
  isAction(value.submitted) &&
  Array.isArray(value.accepted) &&
  value.accepted.length > 0 &&
  value.accepted.every(isAction);

const isChartCell = (value: unknown): value is ChartCellProgress =>
  isRecord(value) && isAction(value.submitted) && isBoolean(value.correct);

const everyValue = (
  value: Record<string, unknown>,
  predicate: (item: unknown) => boolean,
): boolean => Object.values(value).every(predicate);

const isRulesProgress = (value: unknown): value is RulesProgress =>
  isRecord(value) &&
  isRecord(value.modes) &&
  isModeProgress(value.modes.scenario) &&
  isModeProgress(value.modes.chart) &&
  Array.isArray(value.recentMistakes) &&
  value.recentMistakes.length <= 20 &&
  value.recentMistakes.every(isMistake) &&
  isRecord(value.chart) &&
  everyValue(value.chart, isChartCell);

const isProgress = (value: unknown): value is TrainingProgress =>
  isRecord(value) &&
  isRecord(value.byRules) &&
  everyValue(value.byRules, isRulesProgress);

const isRules = (value: unknown): value is TableRules =>
  isRecord(value) &&
  isBoolean(value.dealerHitsSoft17) &&
  isBoolean(value.doubleAfterSplit) &&
  isBoolean(value.lateSurrender);

const isAppData = (value: unknown): value is AppData =>
  isRecord(value) &&
  isRecord(value.settings) &&
  isRules(value.settings.rules) &&
  isBoolean(value.settings.reducedMotion) &&
  isProgress(value.progress);

function migrateEnvelope(value: unknown): AppData | null {
  if (!isRecord(value) || !isRecord(value.data)) return null;
  if (value.version === 1 && isAppData(value.data)) return value.data;
  if (
    value.version === 0 &&
    isRules(value.data.rules) &&
    isBoolean(value.data.reducedMotion) &&
    isProgress(value.data.progress)
  ) {
    return {
      settings: {
        rules: value.data.rules,
        reducedMotion: value.data.reducedMotion,
      },
      progress: value.data.progress,
    };
  }
  return null;
}

export interface ProgressRepository {
  load(): LoadResult;
  save(data: AppData): { ok: boolean };
}

export function createProgressRepository(
  storage: StorageLike,
): ProgressRepository {
  return {
    load() {
      try {
        const saved = storage.getItem(storageKey);
        if (saved === null) return { ok: true, data: createDefaultAppData() };
        const parsed: unknown = JSON.parse(saved);
        const data = migrateEnvelope(parsed);
        if (!data) {
          return {
            ok: false,
            data: createDefaultAppData(),
            reason: 'invalid',
          };
        }
        return { ok: true, data };
      } catch {
        return {
          ok: false,
          data: createDefaultAppData(),
          reason: 'unavailable',
        };
      }
    },
    save(data) {
      try {
        storage.setItem(storageKey, JSON.stringify({ version: 1, data }));
        return { ok: true };
      } catch {
        return { ok: false };
      }
    },
  };
}
