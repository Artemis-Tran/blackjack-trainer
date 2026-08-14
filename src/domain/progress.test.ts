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

  it('keeps exact Table Rules configurations separate', () => {
    let progress = recordAttempt(createEmptyProgress(), attempt());
    progress = recordAttempt(
      progress,
      attempt({ rulesKey: 'h17-ndas-nols', correct: true }),
    );

    expect(progress.byRules['s17-das-ls']?.modes.scenario.overall).toEqual({
      attempts: 1,
      correct: 0,
    });
    expect(progress.byRules['h17-ndas-nols']?.modes.scenario.overall).toEqual({
      attempts: 1,
      correct: 1,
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

  it('keeps only the 20 newest mistakes and lets the latest chart result win', () => {
    let progress = createEmptyProgress();
    for (let index = 0; index < 25; index += 1) {
      progress = recordAttempt(
        progress,
        attempt({ submitted: index === 24 ? 'stand' : 'hit' }),
      );
    }
    progress = recordAttempt(progress, attempt({ mode: 'chart' }));
    progress = recordAttempt(
      progress,
      attempt({ mode: 'chart', submitted: 'surrender', correct: true }),
    );

    const configuration = progress.byRules['s17-das-ls']!;
    expect(configuration.recentMistakes).toHaveLength(20);
    expect(configuration.recentMistakes[0]?.submitted).toBe('hit');
    expect(configuration.chart['hard:16:10']).toEqual({
      submitted: 'surrender',
      correct: true,
    });
  });
});
