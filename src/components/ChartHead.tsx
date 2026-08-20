import { allDealerUpcards } from '../domain/strategy';

/**
 * Header for every Basic Strategy grid: the corner names the row headers,
 * and a spanning header names the dealer upcard columns.
 */
export function ChartHead() {
  return (
    <thead>
      <tr>
        <th className="chart-corner" scope="col" rowSpan={2}>
          Player hand
        </th>
        <th
          className="dealer-group"
          scope="colgroup"
          colSpan={allDealerUpcards.length}
        >
          Dealer upcard
        </th>
      </tr>
      <tr>
        {allDealerUpcards.map((dealer) => (
          <th scope="col" key={dealer}>
            {dealer}
          </th>
        ))}
      </tr>
    </thead>
  );
}
