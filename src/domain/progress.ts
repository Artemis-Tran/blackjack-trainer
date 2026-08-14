import type {
  CardRank,
  HandKind,
  PlayerAction,
  StrategySituation,
} from './types';

export type PracticeMode = 'scenario' | 'chart';

export interface Attempt {
  mode: PracticeMode;
  rulesKey: string;
  situation: StrategySituation;
  player: readonly [CardRank, CardRank];
  submitted: PlayerAction;
  accepted: readonly PlayerAction[];
  correct: boolean;
}

export interface Count {
  attempts: number;
  correct: number;
}

export interface ModeProgress {
  overall: Count;
  hard: Count;
  soft: Count;
  pair: Count;
}

export interface RecentMistake {
  mode: PracticeMode;
  situation: StrategySituation;
  player: readonly [CardRank, CardRank];
  submitted: PlayerAction;
  accepted: readonly PlayerAction[];
}

export interface ChartCellProgress {
  submitted: PlayerAction;
  correct: boolean;
}

export interface RulesProgress {
  modes: Record<PracticeMode, ModeProgress>;
  recentMistakes: RecentMistake[];
  chart: Record<string, ChartCellProgress>;
}

export interface TrainingProgress {
  byRules: Record<string, RulesProgress>;
}

const emptyCount = (): Count => ({ attempts: 0, correct: 0 });

const emptyMode = (): ModeProgress => ({
  overall: emptyCount(),
  hard: emptyCount(),
  soft: emptyCount(),
  pair: emptyCount(),
});

const emptyRules = (): RulesProgress => ({
  modes: { scenario: emptyMode(), chart: emptyMode() },
  recentMistakes: [],
  chart: {},
});

export const createEmptyProgress = (): TrainingProgress => ({ byRules: {} });

export const situationKey = (situation: StrategySituation): string =>
  `${situation.kind}:${situation.value}:${situation.dealer}`;

const increment = (count: Count, correct: boolean): Count => ({
  attempts: count.attempts + 1,
  correct: count.correct + (correct ? 1 : 0),
});

function updateMode(
  progress: ModeProgress,
  kind: HandKind,
  correct: boolean,
): ModeProgress {
  return {
    ...progress,
    overall: increment(progress.overall, correct),
    [kind]: increment(progress[kind], correct),
  };
}

export function recordAttempt(
  progress: TrainingProgress,
  attempt: Attempt,
): TrainingProgress {
  const current = progress.byRules[attempt.rulesKey] ?? emptyRules();
  const mistake: RecentMistake = {
    mode: attempt.mode,
    situation: attempt.situation,
    player: attempt.player,
    submitted: attempt.submitted,
    accepted: attempt.accepted,
  };
  const recentMistakes = attempt.correct
    ? current.recentMistakes
    : [mistake, ...current.recentMistakes].slice(0, 20);
  const chart =
    attempt.mode === 'chart'
      ? {
          ...current.chart,
          [situationKey(attempt.situation)]: {
            submitted: attempt.submitted,
            correct: attempt.correct,
          },
        }
      : current.chart;

  return {
    byRules: {
      ...progress.byRules,
      [attempt.rulesKey]: {
        modes: {
          ...current.modes,
          [attempt.mode]: updateMode(
            current.modes[attempt.mode],
            attempt.situation.kind,
            attempt.correct,
          ),
        },
        recentMistakes,
        chart,
      },
    },
  };
}

export function clearChartProgress(
  progress: TrainingProgress,
  rules: string,
): TrainingProgress {
  const current = progress.byRules[rules];
  if (!current) return progress;
  return {
    byRules: {
      ...progress.byRules,
      [rules]: { ...current, chart: {} },
    },
  };
}

export const clearAllProgress = (): TrainingProgress => createEmptyProgress();
