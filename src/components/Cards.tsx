import type { DecisionScenario } from '../domain/types';
import { cardName } from '../ui/format';

function Card({ rank, suit }: { rank: string; suit: string }) {
  return (
    <span className="playing-card" aria-hidden="true">
      <strong>{rank}</strong>
      <span>{suit}</span>
    </span>
  );
}

export function Cards({ scenario }: { scenario: DecisionScenario }) {
  return (
    <div
      className="cards"
      aria-label={`Player has ${cardName(scenario.player[0])} and ${cardName(
        scenario.player[1],
      )}; dealer shows ${cardName(scenario.dealer)}`}
    >
      <div className="card-group">
        <span className="card-label">Dealer</span>
        <Card rank={scenario.dealer} suit="♠" />
      </div>
      <span className="against" aria-hidden="true">
        against
      </span>
      <div className="card-group">
        <span className="card-label">Player</span>
        <span className="player-cards">
          <Card rank={scenario.player[0]} suit="♥" />
          <Card rank={scenario.player[1]} suit="♣" />
        </span>
      </div>
    </div>
  );
}
