import { allDealerUpcards } from '../domain/strategy';

/**
 * Header for every Basic Strategy grid: a blank corner sits above the
 * "Player hand" label, and a spanning header names the dealer upcard columns.
 */
export function ChartHead() {
  return (
    <thead>
      <tr>
        <th className="chart-corner" />
        <th
          className="dealer-group"
          scope="colgroup"
          colSpan={allDealerUpcards.length}
        >
          Dealer upcard
        </th>
      </tr>
      <tr>
        <th className="chart-corner" scope="col">
          Player hand
        </th>
        {allDealerUpcards.map((dealer) => (
          <th scope="col" key={dealer}>
            {dealer}
          </th>
        ))}
      </tr>
    </thead>
  );
}
