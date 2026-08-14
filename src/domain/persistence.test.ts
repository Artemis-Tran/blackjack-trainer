import { describe, expect, it } from 'vitest';

import { createDefaultAppData, createProgressRepository } from './persistence';
import { recordAttempt } from './progress';

const loadEnvelope = (data: ReturnType<typeof createDefaultAppData>) =>
  createProgressRepository({
    getItem: () => JSON.stringify({ version: 1, data }),
    setItem: () => undefined,
  }).load();

const populatedData = () => {
  const data = createDefaultAppData();
  data.progress = recordAttempt(data.progress, {
    mode: 'scenario',
    rulesKey: 's17-das-ls',
    situation: { kind: 'hard', value: 5, dealer: '2' },
    player: ['2', '3'],
    submitted: 'stand',
    accepted: ['hit'],
    correct: false,
  });
  return data;
};

describe('progress repository', () => {
  it('round-trips one versioned envelope', () => {
    const values = new Map<string, string>();
    const storage = {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => values.set(key, value),
    };
    const repository = createProgressRepository(storage);
    const data = populatedData();
    data.settings.reducedMotion = true;

    expect(repository.save(data)).toEqual({ ok: true });
    expect(repository.load()).toEqual({ ok: true, data });
  });

  it('rejects unreadable data and reports unavailable storage without blocking practice', () => {
    const brokenRead = createProgressRepository({
      getItem: () => '{not-json',
      setItem: () => undefined,
    });
    expect(brokenRead.load()).toMatchObject({
      ok: false,
      data: createDefaultAppData(),
      reason: 'invalid',
    });

    const unavailableRead = createProgressRepository({
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => undefined,
    });
    expect(unavailableRead.load()).toMatchObject({
      ok: false,
      reason: 'unavailable',
    });

    const brokenWrite = createProgressRepository({
      getItem: () => null,
      setItem: () => {
        throw new Error('quota');
      },
    });
    expect(brokenWrite.save(createDefaultAppData())).toEqual({ ok: false });
  });

  it('migrates the compatible version-zero settings shape', () => {
    const data = createDefaultAppData();
    const storage = {
      getItem: () =>
        JSON.stringify({
          version: 0,
          data: {
            rules: data.settings.rules,
            reducedMotion: true,
            progress: data.progress,
          },
        }),
      setItem: () => undefined,
    };

    expect(createProgressRepository(storage).load()).toEqual({
      ok: true,
      data: {
        ...data,
        settings: { ...data.settings, reducedMotion: true },
      },
    });
  });

  it('rejects progress with invalid rules keys, inconsistent totals, or mismatched hands', () => {
    const invalidRulesKey = populatedData();
    invalidRulesKey.progress.byRules.invalid =
      invalidRulesKey.progress.byRules['s17-das-ls']!;
    delete invalidRulesKey.progress.byRules['s17-das-ls'];

    const inconsistentTotals = populatedData();
    inconsistentTotals.progress.byRules[
      's17-das-ls'
    ]!.modes.scenario.overall.attempts = 2;

    const mismatchedHand = populatedData();
    mismatchedHand.progress.byRules['s17-das-ls']!.recentMistakes[0]!.player = [
      '10',
      '10',
    ];

    const inconsistentChart = populatedData();
    inconsistentChart.progress = recordAttempt(inconsistentChart.progress, {
      mode: 'chart',
      rulesKey: 's17-das-ls',
      situation: { kind: 'hard', value: 16, dealer: '10' },
      player: ['10', '6'],
      submitted: 'surrender',
      accepted: ['surrender'],
      correct: true,
    });
    inconsistentChart.progress.byRules['s17-das-ls']!.chart[
      'hard:16:10'
    ]!.correct = false;

    for (const data of [
      invalidRulesKey,
      inconsistentTotals,
      mismatchedHand,
      inconsistentChart,
    ]) {
      expect(loadEnvelope(data)).toMatchObject({
        ok: false,
        reason: 'invalid',
      });
    }
  });
});
