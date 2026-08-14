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
- [Define strategy representation and grading](issues/02-define-strategy-representation-and-grading.md) — Use normalized two-card situations, ordered internal rules with explicit fallbacks, and full credit for declared equivalence.
- [Prototype the two practice interactions](issues/03-prototype-practice-interactions.md) — Use a roomy, restrained Focus Loop with immediate grading, contextual correction, explicit continuation, chart-cell filling, keyboard/touch input, and subtle Scenario Streak feedback.
- [Define progress and persistence semantics](issues/04-define-progress-and-persistence.md) — Keep rule- and mode-partitioned lifetime accuracy, bounded mistake history, reusable per-rule chart state, persistent settings, and a run-scoped non-persistent Streak with explicit reset boundaries.
- [Choose the frontend and deployment architecture](issues/05-choose-frontend-and-deployment-architecture.md) — Use a client-only React, TypeScript, and Vite app with pure domain modules, built-in React state, versioned local storage, hash routing, layered tests, and gated GitHub Pages deployment.
- [Choose the visual and accessibility direction](issues/06-choose-visual-and-accessibility-direction.md) — Use the Study Sheet's monochrome paper-grid aesthetic and worksheet structure, with accessible semantics, restrained motion, strong focus treatment, and responsive reflow.
- [Define information architecture and navigation](issues/08-define-information-architecture-and-navigation.md) — Use Practice and Training Progress as the two destinations, routed practice-mode tabs, contextual modal Table Rules, transient mode return, and browser-native history without interrupting the Focus Loop.
- [Reconcile learner-facing actions with strategy grading](issues/09-reconcile-learner-facing-actions-with-strategy-grading.md) — Resolve internal fallback rules at one domain boundary so both practice modes present, grade, explain, and persist only currently legal Player Actions.
- [Define the MVP acceptance boundary](issues/07-define-mvp-acceptance-boundary.md) — Require a strict, auditable release gate covering all promised behavior, exhaustive strategy correctness, responsive WCAG 2.2 AA usability, the supported browser matrix, automated checks, and the live Pages deployment.

## Not yet specified

<!-- No in-scope fog currently identified. -->

## Out of scope

- Full-hand simulation, dealer play, betting, bankroll management, and outcome-based gameplay.
- Accounts, cloud synchronization, social features, leaderboards, and multiplayer.
- Card counting, deviations from Basic Strategy, and advantage-play instruction.
- Additional table-rule dimensions such as deck count, payout, peek behavior, resplitting aces, and custom split limits.
- Native mobile applications and backend services.
