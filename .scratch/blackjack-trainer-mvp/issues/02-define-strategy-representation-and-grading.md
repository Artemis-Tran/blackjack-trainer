# Define strategy representation and grading

Type: grilling
Status: resolved
Blocked by: 01

## Question

How should player hands, dealer upcards, legal actions, conditional actions such as “double otherwise hit,” and equivalent correct choices be represented and graded across isolated scenarios and chart cells?

## Comments

- The later navigation review changed learner-facing responses from complete Strategy Rules to currently legal Player Actions. [Reconcile learner-facing actions with strategy grading](09-reconcile-learner-facing-actions-with-strategy-grading.md) preserves this ticket's ordered internal representation while superseding its learner-facing controls, records, and feedback semantics.

## Answer

Represent every answer as a complete **Strategy Rule**: one of Hit, Stand, Split, Double → Hit, Double → Stand, Surrender → Hit, Surrender → Stand, or Surrender → Split. Both isolated scenarios and chart cells require the complete rule; answering only the primary action is incorrect when a fallback exists.

Normalize each concrete two-card **Player Hand** into a **Strategy Situation** keyed by hand class/value and dealer upcard. Classify equal-rank pairs first, then soft totals, then hard totals. Mixed ten-valued ranks are hard 20, while equal ten-valued ranks share the pair-of-10s rule. Normalize dealer 10/J/Q/K to 10. Include hard 5–20, soft 13–20, pairs 2–Ace, and dealer upcards 2–Ace. Exclude natural blackjack and other automatic terminal states.

Every prompt represents a fresh initial two-card decision with no hidden split history. The selected Table Rules choose one of the eight validated matrices, but runtime grading never calculates EV and displayed card composition never causes a composition-dependent deviation.

Encode a cell as a set of accepted ordered action sequences using stable identifiers, for example `[["double", "hit"]]`. A genuine tie contains multiple complete sequences, for example `[["hit"], ["stand"]]`. Only equivalences explicitly established by the offline generated data qualify; numerical tie detection and its provenance belong to generation, not runtime grading.

Grade by exact semantic membership in that accepted set, not by display text. Grading is binary: every accepted equivalent rule receives full credit and preserves Streak, while an incomplete or incorrect fallback receives no credit even if its first action is correct. Feedback may explain partial understanding without changing the grade. Insurance and Even Money are outside the action vocabulary.
