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
import {
  allStrategySituations,
  normalizeScenario,
  resolveDecision,
  rulesKey,
  scenarioForSituation,
  situationKey,
} from './strategy';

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

const hasOnlyKeys = (
  value: Record<string, unknown>,
  keys: readonly string[],
): boolean =>
  Object.keys(value).length === keys.length &&
  Object.keys(value).every((key) => keys.includes(key));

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
  hasOnlyKeys(value, ['attempts', 'correct']) &&
  Number.isInteger(value.attempts) &&
  Number(value.attempts) >= 0 &&
  Number.isInteger(value.correct) &&
  Number(value.correct) >= 0 &&
  Number(value.correct) <= Number(value.attempts);

const isModeProgress = (value: unknown): value is ModeProgress => {
  if (
    !isRecord(value) ||
    !hasOnlyKeys(value, ['overall', 'hard', 'soft', 'pair']) ||
    !isCount(value.overall) ||
    !isCount(value.hard) ||
    !isCount(value.soft) ||
    !isCount(value.pair)
  ) {
    return false;
  }
  return (
    value.overall.attempts ===
      value.hard.attempts + value.soft.attempts + value.pair.attempts &&
    value.overall.correct ===
      value.hard.correct + value.soft.correct + value.pair.correct
  );
};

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

const sameActions = (first: readonly unknown[], second: readonly unknown[]) =>
  first.length === second.length &&
  first.every((action, index) => action === second[index]);

const sameSituation = (
  first: StrategySituation,
  second: StrategySituation,
): boolean => situationKey(first) === situationKey(second);

const isMistake = (
  value: unknown,
  rules: TableRules,
): value is RecentMistake => {
  if (
    !isRecord(value) ||
    !hasOnlyKeys(value, [
      'mode',
      'situation',
      'player',
      'submitted',
      'accepted',
    ]) ||
    (value.mode !== 'scenario' && value.mode !== 'chart') ||
    !isSituation(value.situation) ||
    !Array.isArray(value.player) ||
    value.player.length !== 2 ||
    !value.player.every((rank) => cardRanks.includes(rank as CardRank)) ||
    !isAction(value.submitted) ||
    !Array.isArray(value.accepted) ||
    value.accepted.length === 0 ||
    !value.accepted.every(isAction)
  ) {
    return false;
  }

  try {
    const scenario = {
      player: value.player as unknown as readonly [CardRank, CardRank],
      dealer: value.situation.dealer,
    };
    const decision = resolveDecision(scenario, rules);
    return (
      sameSituation(normalizeScenario(scenario), value.situation) &&
      decision.legalActions.includes(value.submitted as never) &&
      !decision.acceptedActions.includes(value.submitted as never) &&
      sameActions(value.accepted, decision.acceptedActions)
    );
  } catch {
    return false;
  }
};

const isChartCell = (value: unknown): value is ChartCellProgress =>
  isRecord(value) &&
  hasOnlyKeys(value, ['submitted', 'correct']) &&
  isAction(value.submitted) &&
  isBoolean(value.correct);

const situationsByKey = new Map(
  allStrategySituations.map((situation) => [
    situationKey(situation),
    situation,
  ]),
);

const supportedRules = new Map<string, TableRules>();
for (const dealerHitsSoft17 of [false, true]) {
  for (const doubleAfterSplit of [false, true]) {
    for (const lateSurrender of [false, true]) {
      const rules = { dealerHitsSoft17, doubleAfterSplit, lateSurrender };
      supportedRules.set(rulesKey(rules), rules);
    }
  }
}

const isRulesProgress = (
  value: unknown,
  rules: TableRules,
): value is RulesProgress => {
  if (
    !isRecord(value) ||
    !hasOnlyKeys(value, ['modes', 'recentMistakes', 'chart']) ||
    !isRecord(value.modes) ||
    !hasOnlyKeys(value.modes, ['scenario', 'chart']) ||
    !isModeProgress(value.modes.scenario) ||
    !isModeProgress(value.modes.chart) ||
    !Array.isArray(value.recentMistakes) ||
    value.recentMistakes.length > 20 ||
    !value.recentMistakes.every((mistake) => isMistake(mistake, rules)) ||
    !isRecord(value.chart)
  ) {
    return false;
  }

  return Object.entries(value.chart).every(([key, cell]) => {
    if (!isChartCell(cell)) return false;
    const situation = situationsByKey.get(key);
    if (!situation) return false;
    const decision = resolveDecision(scenarioForSituation(situation), rules);
    return (
      decision.legalActions.includes(cell.submitted) &&
      cell.correct === decision.acceptedActions.includes(cell.submitted)
    );
  });
};

const isProgress = (value: unknown): value is TrainingProgress =>
  isRecord(value) &&
  hasOnlyKeys(value, ['byRules']) &&
  isRecord(value.byRules) &&
  Object.entries(value.byRules).every(([key, progress]) => {
    const rules = supportedRules.get(key);
    return rules !== undefined && isRulesProgress(progress, rules);
  });

const isRules = (value: unknown): value is TableRules =>
  isRecord(value) &&
  hasOnlyKeys(value, [
    'dealerHitsSoft17',
    'doubleAfterSplit',
    'lateSurrender',
  ]) &&
  isBoolean(value.dealerHitsSoft17) &&
  isBoolean(value.doubleAfterSplit) &&
  isBoolean(value.lateSurrender);

const isAppData = (value: unknown): value is AppData =>
  isRecord(value) &&
  hasOnlyKeys(value, ['settings', 'progress']) &&
  isRecord(value.settings) &&
  hasOnlyKeys(value.settings, ['rules', 'reducedMotion']) &&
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
      let saved: string | null;
      try {
        saved = storage.getItem(storageKey);
      } catch {
        return {
          ok: false,
          data: createDefaultAppData(),
          reason: 'unavailable',
        };
      }
      if (saved === null) return { ok: true, data: createDefaultAppData() };
      try {
        const parsed: unknown = JSON.parse(saved);
        const data = migrateEnvelope(parsed);
        if (data) return { ok: true, data };
      } catch {
        // Malformed JSON is handled as invalid saved data below.
      }
      return {
        ok: false,
        data: createDefaultAppData(),
        reason: 'invalid',
      };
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
