import { allStrategySituations } from '../domain/strategy';
import type { HandKind, StrategySituation } from '../domain/types';

/**
 * Chart rows for one hand kind, in display order: highest total first, and
 * pairs from aces down to twos.
 */
export const chartRowsFor = (
  kind: HandKind,
): readonly StrategySituation[][] => {
  const situations = allStrategySituations.filter(
    (situation) => situation.kind === kind,
  );
  const rows = Array.from({ length: situations.length / 10 }, (_, index) =>
    situations.slice(index * 10, index * 10 + 10),
  );
  if (kind === 'pair') {
    return [...rows.slice(0, 1), ...rows.slice(1).reverse()];
  }
  return rows.reverse();
};

/** Every chart row: hard totals, then soft totals, then pairs. */
export const allChartRows: readonly StrategySituation[][] = [
  ...chartRowsFor('hard'),
  ...chartRowsFor('soft'),
  ...chartRowsFor('pair'),
];

/** Every chart cell in the same order as the rows above. */
export const allChartSituations: readonly StrategySituation[] =
  allChartRows.flat();
