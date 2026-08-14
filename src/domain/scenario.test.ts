import { describe, expect, it } from 'vitest';

import { createScenarioSelector } from './scenario';
import { normalizeScenario } from './strategy';

describe('createScenarioSelector', () => {
  it('gives each hand class equal selection weight', () => {
    const values = [0, 0, 0.34, 0, 0.67, 0];
    const selector = createScenarioSelector(() => values.shift() ?? 0);

    expect(normalizeScenario(selector.next()).kind).toBe('hard');
    expect(normalizeScenario(selector.next()).kind).toBe('soft');
    expect(normalizeScenario(selector.next()).kind).toBe('pair');
  });

  it('avoids an immediate Strategy Situation repeat', () => {
    const selector = createScenarioSelector(() => 0);
    const first = selector.next();
    const second = selector.next(first);

    expect(normalizeScenario(second)).not.toEqual(normalizeScenario(first));
  });
});
