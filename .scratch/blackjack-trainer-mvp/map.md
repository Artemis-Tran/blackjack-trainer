# Map: Specify the Blackjack Trainer MVP

Label: `wayfinder:map`

## Destination

An implementation-ready MVP specification for a minimal, responsive blackjack Basic Strategy trainer that can be built as a static site and deployed to GitHub Pages.

## Notes

- This map plans the product; it does not implement the production application.
- Use the `grilling` and `domain-modeling` skills for product decisions, `prototype` for interaction and visual questions, and `research` for externally sourced facts.
- Confirmed scope: isolated, balanced decision scenarios; an on-demand-graded chart-filling mode; six decks, 3:2 blackjack, dealer peek, double on any initial two cards, up to four split hands, and one card on split aces; configurable S17/H17, double after split, and late surrender.
- Training Progress is stored locally without accounts. Scenario mode includes an animated Streak.
- The canonical vocabulary is in [`CONTEXT.md`](../../CONTEXT.md).

## Decisions so far

<!-- Closed ticket resolutions are indexed here. -->

- [Select the authoritative strategy-data approach](issues/01-select-authoritative-strategy-data.md) — Generate eight total-dependent matrices offline from a pinned exact solver, exhaustively validate them against an independent calculator, and use shared static lookup at runtime.
- [Define strategy representation and grading](issues/02-define-strategy-representation-and-grading.md) — Grade complete ordered Strategy Rules by exact lookup, with normalized two-card situations, explicit fallbacks, and full credit for declared equivalent rules.
- [Prototype the two practice interactions](issues/03-prototype-practice-interactions.md) — Use a roomy, restrained Focus Loop with immediate complete-rule grading, contextual correction, explicit continuation, chart-cell filling, keyboard/touch input, and subtle Scenario Streak feedback.

## Not yet specified

<!-- No in-scope fog currently identified. -->

## Out of scope

- Full-hand simulation, dealer play, betting, bankroll management, and outcome-based gameplay.
- Accounts, cloud synchronization, social features, leaderboards, and multiplayer.
- Card counting, deviations from Basic Strategy, and advantage-play instruction.
- Additional table-rule dimensions such as deck count, payout, peek behavior, resplitting aces, and custom split limits.
- Native mobile applications and backend services.
