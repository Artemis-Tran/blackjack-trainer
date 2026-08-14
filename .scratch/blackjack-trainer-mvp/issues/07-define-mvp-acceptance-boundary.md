# Define the MVP acceptance boundary

Type: grilling
Status: resolved
Assignee: Codex
Blocked by: 01, 02, 03, 04, 05, 06, 08, 09

## Question

What exact functional, correctness, usability, accessibility, browser-support, test, and deployment criteria must the implementation satisfy before the Blackjack Trainer MVP is considered complete?

## Comments

- Live review established a strict release gate, required all eight supported Table Rules configurations at launch, and required exhaustive rather than sampled strategy verification. The user accepted the recommended answers for all remaining acceptance questions.

## Answer

The MVP is complete only when every criterion below passes. This is a strict release gate for the already-decided scope, not a tiered wishlist: a known failure blocks release. Cosmetic refinements and capabilities listed in the map's **Out of scope** section do not block release.

### Functional behavior

- The production application provides the three recognized hash routes: Scenario Practice, Chart Practice, and Training Progress. Root and unknown hashes replace to Scenario Practice; recognized direct loads and reloads stay on their route; deliberate navigation and browser Back/Forward behave as specified.
- All eight combinations of S17/H17, double after split on/off, and late surrender on/off are selectable and fully functional. The remaining six-deck, 3:2, dealer-peek, double-on-any-initial-two-cards, four-split-hand, and one-card-on-split-aces rules remain fixed and are accurately disclosed.
- Applying Table Rules is staged in the modal, keeps the current route, refreshes the route's rule-dependent data, and applies the specified Scenario Run, Chart Progress, Training Progress, history, and focus behavior. Cancel or dismissal changes nothing and restores focus.
- Scenario Practice presents only actionable fresh two-card Decision Scenarios. Its selector gives hard totals, soft totals, and pairs equal long-run weight, samples valid Strategy Situations within the chosen class without making any situation unreachable, and does not immediately repeat the same Strategy Situation when another is available. A deterministic injected random source makes these properties testable.
- For each scenario, the learner sees exactly the currently legal Player Actions in the canonical order with visible H, S, D, P, and R shortcuts. The first legal submission creates one Attempt and is graded immediately; repeat input cannot create another Attempt. Feedback confirms a correct action or identifies the selected and accepted action or Equivalent Actions after an error. **Why?** follows the agreed collapsed/open behavior, and Continue or Enter advances exactly once.
- Scenario Streak starts at zero, increments only on a correct Attempt, resets on an incorrect Attempt, and ends on every specified Scenario Run boundary. It is never restored from storage.
- Chart Practice exposes every supported Strategy Situation in a semantically labelled chart, permits any cell to be selected and retried, and grades through the same action-resolution boundary as Scenario Practice. A graded cell shows the latest submitted Player Action and correct/incorrect state. Next cell or Enter selects the next unanswered cell when one exists; manual selection remains available.
- Training Progress correctly partitions lifetime Attempt totals and accuracy by exact Table Rules, practice mode, and hard/soft/pair category. Empty buckets show no data. It shows the current configuration's Chart Progress and at most its 20 newest Recent Mistakes with enough context to understand each mistake.
- **Clear chart** affects only the active configuration's Chart Progress. Confirmed **Clear all Training Progress** removes all configurations' aggregates, mistakes, and chart states and resets the current Streak while preserving settings. Cancellation leaves data unchanged.
- A valid versioned local payload restores selected Table Rules, Reduce motion, Training Progress, Recent Mistakes, and per-configuration Chart Progress after reload. Invalid, unsupported, unavailable, or write-failing storage never corrupts or counts data: practice continues in memory for the page lifetime and a concise persistence warning remains perceivable.

### Strategy and grading correctness

- The repository contains all eight generated total-dependent strategy matrices plus their pinned solver version or commit, complete generation inputs, normalization and tie policy, generation date, output hashes, oracle settings, and reviewed discrepancy record. The shipped data exactly matches the independently validated artifacts.
- An exhaustive automated contract covers every supported Strategy Situation in every Table Rules configuration. Each lookup matches its expected generated Strategy Rule set; normalization handles pair-first, then soft, then hard classification and dealer ten-valued ranks correctly; natural blackjack and terminal or out-of-domain inputs are rejected.
- For every matrix cell, resolution produces a nonempty subset of the legal Player Actions. Every resolved accepted action receives full credit, every other legal action is rejected, duplicate internal resolutions are deduplicated, and Equivalent Actions appear only when distinct legal actions remain equivalent. Illegal or empty resolutions fail validation rather than becoming learner errors.
- Scenario Practice and Chart Practice consume the same lookup, legality-resolution, and grading functions. Runtime code neither calculates expected value nor substitutes composition-dependent strategy.
- Persistence calculations are verified against the grading result: exactly one Attempt per presentation, correct partitions and counts, bounded newest-first mistakes, last-result-wins Chart Progress, and the specified clear and migration behavior.

### Usability and responsive behavior

- The approved Study Sheet Focus Loop remains recognizable and task-focused at viewport widths from 320 CSS pixels upward. There is no page-level horizontal scrolling at 320 pixels; only the labelled Chart Practice region may scroll horizontally. Content remains operable at 200% browser zoom.
- Every practice, rules, navigation, progress, confirmation, and recovery workflow can be completed with both pointer/touch and keyboard alone. Interactive targets are at least 44 by 44 CSS pixels, visible controls never require hover, and grading or navigation cannot be triggered twice by rapid repeated input.
- Feedback, selected state, correctness, active route/mode, storage failure, empty progress, and destructive-action confirmation are understandable without relying on color, animation, or sound. No uncaught error, blank screen, clipped essential control, or data-loss path occurs in the acceptance journeys.

### Accessibility

- All in-scope routes, dialogs, practice states, feedback states, empty states, and storage-warning states conform to WCAG 2.2 Level AA. Text, meaningful non-text boundaries, and focus indicators meet the specified contrast ratios; information is not conveyed by color alone.
- Automated accessibility scans report no serious or critical violations on each route and on representative dialog, graded-correct, graded-incorrect, and warning states. Automated scans supplement rather than replace the manual checks below.
- A keyboard-only pass verifies logical focus order, the visible unclipped three-pixel focus treatment, action mnemonics, Enter behavior, dialog containment and focus return, non-interference while editing or using a dialog, and absence of keyboard traps.
- A screen-reader-oriented semantic pass verifies headings and landmarks, navigation and active-state naming, fieldset/legend response groups, real strategy-table semantics and headers, complete accessible card labels, dialog name and description, polite grading/route announcements, and understandable control/state names.
- At 320 CSS pixels and at 200% zoom, content reflows without loss of information or function except for the explicitly scrollable chart region. System `prefers-reduced-motion` and the persistent Reduce motion setting each remove nonessential transitions immediately; no flashing, looping, parallax, or layout-moving animation exists.

### Browser support

- The full automated unit/component suite and critical Playwright journeys pass on the lockfile-pinned current Chromium, Firefox, and WebKit engines in CI at desktop and mobile viewports.
- Before release, smoke tests pass in the current stable desktop Chrome, Firefox, Safari, and Edge, plus current iOS Safari and Android Chrome on real devices or their official simulators. A browser passes only if routing, both practice modes, keyboard where applicable, touch, the Table Rules dialog, progress clearing, reload persistence, reduced motion, and the deployed base path remain usable without uncaught errors.
- Supporting older browsers, embedded webviews, or browsers outside this matrix is non-blocking for the MVP unless a failure also reproduces in the supported matrix.

### Tests and release evidence

- The exact CI commands documented in the repository for formatting, linting, strict type checking, unit/component tests, the production build, and Playwright all exit successfully from a clean checkout with the committed lockfile and pinned Node major. There are no focused, skipped, quarantined, or silently retried failing acceptance tests.
- Tests cover all exhaustive strategy contracts and the critical workflows above, including both grading outcomes, Equivalent Actions, unavailable actions, duplicate input, all run-reset boundaries, every clear operation, valid reload, schema migration, malformed storage, unavailable storage, write failure, hash navigation, browser history, modal focus, keyboard shortcuts, reduced motion, and the production base path. An arbitrary line-coverage percentage is not a substitute for these behavior contracts.
- Critical browser journeys produce no uncaught page errors, unhandled promise rejections, failed first-party asset requests, or unexpected console errors. Any intentional warning is asserted explicitly.
- The release checklist records the commit SHA, Node and browser/test-engine versions, eight matrix hashes, CI run, accessibility results, manual browser/device matrix, and deployed URL so the gate is auditable and repeatable.

### Deployment

- Pull requests run the complete non-deploying gate. A successful default-branch workflow builds once, uploads only `dist`, and deploys through the official GitHub Pages artifact actions to the `github-pages` environment; manual dispatch works and deployment concurrency is serialized.
- The live HTTPS site loads at the repository's `/blackjack-trainer/` base path with no missing first-party assets. Root, every recognized hash route, reload, Back/Forward, and unknown-hash normalization pass against the deployed artifact, not only the development server.
- A post-deployment smoke test completes one correct and one incorrect Scenario Practice Attempt, grades and retries a Chart Practice cell, changes Table Rules, verifies Training Progress and reload persistence, and confirms the deployed commit identifier matches the release evidence. Only then is the MVP releasable.
