# Prototype the two practice interactions

Type: prototype
Status: resolved
Blocked by: 02

## Question

What interaction model best supports focused recall in both balanced isolated scenarios and on-demand-graded chart filling, including input for complete Strategy Rules, answer feedback, correction reveal, the depth and wording of explanations for fallback mistakes and Equivalent Actions, keyboard/touch input, continuation pacing, and an engaging animated Streak?

## Comments

- Prototype in progress: [`practice-interactions`](../prototypes/practice-interactions/README.md). Three variants compare a focused prompt, keyboard-first command center, and coach/workbook model. Awaiting live review before this HITL ticket can be resolved.
- Live review selected Focus Loop as the direction. Requested refinement: enlarge the practice surface and replace emoji, gradients, pill-heavy styling, oversized rounding, heavy shadow, and heightened celebration with a quieter, more deliberate visual language. Awaiting review of the revised Focus Loop.
- The later navigation review retained the Focus Loop but changed learner-facing responses from complete Strategy Rules to currently legal Player Actions. [Reconcile learner-facing actions with strategy grading](09-reconcile-learner-facing-actions-with-strategy-grading.md) supersedes this ticket's complete-rule controls, number-key mappings, and three-state fallback feedback.

## Answer

Use the prototype's **Focus Loop** for both practice modes: one large, centered practice surface with Scenario Practice and Chart Practice as adjacent tabs. Preserve the interaction decisions demonstrated by the reviewed [`practice-interactions`](../prototypes/practice-interactions/README.md) prototype; production code should reimplement them rather than promote the throwaway prototype.

In **Scenario Practice**, show one concrete, fresh two-card Decision Scenario at a time. Present all eight complete Strategy Rules as large two-column controls on desktop and a single column on narrow screens. Grade immediately after one selection, prevent repeat grading, then make continuation explicit with a full-width Continue control. Number keys 1–8 select rules and Enter continues; the same controls must remain comfortably touchable.

Feedback has three semantic states. A correct selection confirms the complete Strategy Rule. A selection with the correct primary action but wrong fallback explicitly says the fallback is wrong and reveals the accepted complete rule. Any other incorrect selection reveals the accepted complete rule. Each state offers a short **Why?** explanation; keep it collapsed after a correct response and open it for correction. When authoritative data declares Equivalent Actions, every accepted complete rule receives full credit and the explanation distinguishes separate equivalent rules from an ordered fallback.

In **Chart Practice**, keep the chart visible, let the learner select any cell, and grade that cell on demand using the same complete-rule controls and feedback language. After grading, Next cell and Enter advance to the next unanswered cell while still allowing manual cell selection. Mark graded cells in place without replacing the chart with a separate quiz flow.

The **Streak** belongs to Scenario Practice: increment after a correct complete rule and reset after an incorrect or incomplete rule. Escalate its animation subtly as the count grows, respect reduced-motion preferences, and use restrained typography and line treatment rather than emoji or celebratory copy.

The accepted interaction-level visual direction is a roomy surface around 980px wide on desktop, larger cards, flat backgrounds, conventional tab underlines, square-edged controls, quiet borders, and restrained feedback colors. Avoid gradients, pill-heavy styling, oversized rounding, heavy shadows, emoji, and decorative celebration. The full visual system remains the responsibility of **Choose the visual and accessibility direction**.
