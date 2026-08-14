import { useEffect } from 'react';

import { actionDetails } from './format';
import type { PlayerAction } from '../domain/types';

export function usePracticeShortcuts(
  actions: readonly PlayerAction[],
  onAction: (action: PlayerAction) => void,
  onContinue: () => void,
  graded: boolean,
) {
  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.isContentEditable ||
          ['INPUT', 'SELECT', 'TEXTAREA'].includes(target.tagName))
      ) {
        return;
      }
      if (document.querySelector('[role="dialog"]')) return;
      if (graded && event.key === 'Enter') {
        event.preventDefault();
        onContinue();
        return;
      }
      if (graded) return;
      const action = actions.find(
        (candidate) =>
          actionDetails[candidate].shortcut.toLowerCase() ===
          event.key.toLowerCase(),
      );
      if (action) {
        event.preventDefault();
        onAction(action);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [actions, graded, onAction, onContinue]);
}
