import { useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';

import type { TableRules } from '../domain/types';

export function RulesDialog({
  current,
  open,
  invoker,
  onApply,
  onClose,
}: {
  current: TableRules;
  open: boolean;
  invoker: RefObject<HTMLButtonElement | null>;
  onApply: (rules: TableRules) => void;
  onClose: () => void;
}) {
  const [staged, setStaged] = useState(current);
  const dialog = useRef<HTMLDivElement>(null);
  const firstControl = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    firstControl.current?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        invoker.current?.focus();
      }
      if (event.key !== 'Tab' || !dialog.current) return;
      const controls = Array.from(
        dialog.current.querySelectorAll<HTMLElement>(
          'button, input, [tabindex]:not([tabindex="-1"])',
        ),
      );
      const first = controls[0];
      const last = controls.at(-1);
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [invoker, onClose, open]);

  if (!open) return null;
  const close = () => {
    onClose();
    requestAnimationFrame(() => invoker.current?.focus());
  };

  return (
    <div
      className="dialog-backdrop"
      onMouseDown={(event) => {
        if (event.currentTarget === event.target) close();
      }}
    >
      <div
        className="rules-dialog"
        ref={dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="rules-title"
        aria-describedby="rules-description"
      >
        <header>
          <p className="eyebrow">Practice configuration</p>
          <h2 id="rules-title">Table Rules</h2>
        </header>
        <p className="fixed-rules" id="rules-description">
          Fixed: six decks, 3:2 blackjack, dealer peek, double on any initial
          two cards, up to four split hands, and one card on split aces.
        </p>
        <div className="rule-options">
          <label>
            <input
              ref={firstControl}
              type="checkbox"
              checked={staged.dealerHitsSoft17}
              onChange={(event) =>
                setStaged((value) => ({
                  ...value,
                  dealerHitsSoft17: event.target.checked,
                }))
              }
            />
            Dealer hits soft 17 (H17)
          </label>
          <label>
            <input
              type="checkbox"
              checked={staged.doubleAfterSplit}
              onChange={(event) =>
                setStaged((value) => ({
                  ...value,
                  doubleAfterSplit: event.target.checked,
                }))
              }
            />
            Double after split (DAS)
          </label>
          <label>
            <input
              type="checkbox"
              checked={staged.lateSurrender}
              onChange={(event) =>
                setStaged((value) => ({
                  ...value,
                  lateSurrender: event.target.checked,
                }))
              }
            />
            Late surrender
          </label>
        </div>
        <footer>
          <button className="button secondary" type="button" onClick={close}>
            Cancel
          </button>
          <button
            className="button primary"
            type="button"
            onClick={() => {
              onApply(staged);
              close();
            }}
          >
            Apply Table Rules
          </button>
        </footer>
      </div>
    </div>
  );
}
