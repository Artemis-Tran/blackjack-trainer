# Choose the visual and accessibility direction

Type: prototype
Status: resolved
Blocked by: 03

## Question

Which minimal visual system should the MVP use across mobile and desktop, including typography, color, card/table treatment, motion levels, reduced-motion behavior, focus states, contrast, and responsive layout?

## Comments

- Prototype ready for live review: [`visual-direction`](../prototypes/visual-direction/README.md). Three variants compare a warm editorial Table Ledger, a compact rail-based Precision Trainer, and a monochrome grid-led Study Sheet. Awaiting selection or a requested combination before resolving this HITL ticket.

- Live review selected Study Sheet and explicitly chose to preserve both its monochrome paper/grid aesthetic and its worksheet-like structure.

- [Reconcile learner-facing actions with strategy grading](09-reconcile-learner-facing-actions-with-strategy-grading.md) supersedes this ticket's complete-rule response grid and number-key mappings with currently legal Player Action controls and mnemonic shortcuts; the selected Study Sheet visual system and layout remain unchanged.

## Answer

Use the reviewed [`visual-direction`](../prototypes/visual-direction/README.md) prototype's **Study Sheet** as the MVP visual system. Production code should reimplement the direction rather than promote the throwaway prototype. Preserve both defining qualities selected in live review: the monochrome paper-and-grid aesthetic and the worksheet-like information structure.

Frame the application as a precise learning tool, not a casino simulation. Place a white worksheet surface on a quiet warm-gray workspace with a faint square grid. Use near-black one-pixel rules to organize the sheet into a header, Table Rules metadata, the current exercise, the response area, feedback, and continuation. Avoid gradients, decorative felt, chips, ornamental suits, oversized rounding, pill-heavy controls, heavy shadows, and celebratory imagery.

Use dependency-free system type stacks. Sans serif is the default for controls and prose; a restrained serif distinguishes the Decision Scenario heading; monospace identifies metadata, keyboard hints, chart abbreviations, counters, and exercise numbers. Maintain a clear type hierarchy without relying on large display text or font weight alone.

Keep the palette intentionally narrow: white paper, near-black ink, warm neutral workspace tones, and one instructional blue accent for the active mode, selected response, links, and progress cues. Reserve green and red for correct and incorrect semantics. Every semantic state must also include text, a symbol, border treatment, or shape so color is never the only signal. Production colors must meet WCAG 2.2 AA contrast: 4.5:1 for normal text, 3:1 for large text, and 3:1 for meaningful control and focus boundaries.

Playing cards are flat white rectangles with square corners, a one-pixel dark outline, and no shadow. Rank and suit remain plainly legible; suit symbols supplement color, and accessible labels state the complete Player Hand and dealer upcard. The surrounding surface should read as an exercise field rather than a literal blackjack table.

On desktop, cap the worksheet at roughly 1100px. Keep exercise metadata in a ruled top row, the Decision Scenario in the primary column, Training Progress in a narrow margin column, the complete Strategy Rules in a numbered two-column response grid, and feedback plus Continue in a final row. Chart Practice uses the same worksheet frame and grid language; preserve row and column headers while a learner selects cells. Do not replace the approved Focus Loop with a dashboard.

On narrow screens, remove the decorative outer margin before shrinking content, stack metadata and feedback, move Training Progress into a compact horizontal row, show Strategy Rules in one column, and retain the explicit full-width Continue action. Chart Practice may scroll horizontally inside a labelled region rather than compressing cells below a comfortable target size. All interactive targets must be at least 44 by 44 CSS pixels, with no required hover behavior.

Keyboard and touch use the same visible controls. Provide a three-pixel, offset, high-contrast focus ring that is not clipped by the worksheet grid; focus order follows the visual reading order. Preserve number-key selection, Enter-to-continue behavior, semantic headings, fieldsets and legends for response choices, real table semantics for the strategy chart, polite live announcements for grading and continuation, and explicit text for the active practice mode.

Motion is restrained and functional. The default may use a brief transition of at most 400ms for a newly advanced Streak or changed feedback state, without moving surrounding layout. No looping, parallax, flashing, card-dealing animation, or decorative celebration belongs in the MVP. Respect `prefers-reduced-motion` and provide a persistent Reduce motion setting; either one removes nonessential transitions immediately while retaining the same state text, borders, and focus movement. The Streak remains a numeral and typographic or rule treatment—never emoji—and its intensity must not obscure the current exercise.
