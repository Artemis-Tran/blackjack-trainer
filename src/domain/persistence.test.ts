import { describe, expect, it } from 'vitest';

import { createDefaultAppData, createProgressRepository } from './persistence';

describe('progress repository', () => {
  it('round-trips one versioned envelope', () => {
    const values = new Map<string, string>();
    const storage = {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => values.set(key, value),
    };
    const repository = createProgressRepository(storage);
    const data = createDefaultAppData();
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
});
