import { actionDetails } from '../ui/format';
import type { PlayerAction } from '../domain/types';

export function ActionChoices({
  actions,
  selected,
  disabled,
  onChoose,
}: {
  actions: readonly PlayerAction[];
  selected: PlayerAction | undefined;
  disabled: boolean;
  onChoose: (action: PlayerAction) => void;
}) {
  return (
    <fieldset className="action-fieldset" disabled={disabled}>
      <legend>Choose the best action</legend>
      <div className="action-grid">
        {actions.map((action) => (
          <button
            className={selected === action ? 'action selected' : 'action'}
            key={action}
            type="button"
            onClick={() => onChoose(action)}
          >
            <kbd aria-hidden="true">{actionDetails[action].shortcut}</kbd>
            <span>{actionDetails[action].label}</span>
          </button>
        ))}
      </div>
    </fieldset>
  );
}
