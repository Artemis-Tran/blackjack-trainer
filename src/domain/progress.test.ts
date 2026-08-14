import { describe, expect, it } from 'vitest';

import {
  clearAllProgress,
  clearChartProgress,
  createEmptyProgress,
  recordAttempt,
} from './progress';
import type { Attempt } from './progress';

const attempt = (overrides: Partial<Attempt> = {}): Attempt => ({
  mode: 'scenario',
  rulesKey: 's17-das-ls',
  situation: { kind: 'hard', value: 16, dealer: '10' },
  player: ['10', '6'],
  submitted: 'hit',
  accepted: ['surrender'],
  correct: false,
  ...overrides,
});

describe('Training Progress', () => {
  it('partitions Attempts and retains newest mistakes and chart state', () => {
    let progress = createEmptyProgress();
    progress = recordAttempt(progress, attempt());
    progress = recordAttempt(
      progress,
      attempt({ mode: 'chart', submitted: 'surrender', correct: true }),
    );

    const configuration = progress.byRules['s17-das-ls'];
    expect(configuration?.modes.scenario.overall).toEqual({
      attempts: 1,
      correct: 0,
    });
    expect(configuration?.modes.chart.hard).toEqual({
      attempts: 1,
      correct: 1,
    });
    expect(configuration?.recentMistakes).toHaveLength(1);
    expect(configuration?.chart['hard:16:10']).toEqual({
      submitted: 'surrender',
      correct: true,
    });
  });

  it('clears one chart independently and can clear all Training Progress', () => {
    const populated = recordAttempt(
      createEmptyProgress(),
      attempt({ mode: 'chart' }),
    );
    const chartCleared = clearChartProgress(populated, 's17-das-ls');

    expect(chartCleared.byRules['s17-das-ls']?.chart).toEqual({});
    expect(
      chartCleared.byRules['s17-das-ls']?.modes.chart.overall.attempts,
    ).toBe(1);
    expect(clearAllProgress()).toEqual(createEmptyProgress());
  });
});
