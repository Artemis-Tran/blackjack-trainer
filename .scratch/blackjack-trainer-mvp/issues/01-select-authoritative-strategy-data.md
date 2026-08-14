# Select the authoritative strategy-data approach

Type: research
Status: resolved

## Question

For the supported Table Rules, should the application use validated static Basic Strategy matrices, compute expected values, or use another approach? Identify primary sources, licensing/provenance constraints, a trustworthy test oracle, and the smallest maintainable approach that can grade every supported configuration correctly.

## Comments

## Answer

Use a hybrid pipeline: generate the eight supported total-dependent Basic Strategy variants offline with a pinned exact EV solver, validate every normalized cell against an independent published calculator, and ship only compact checked-in matrices. Runtime grading should be deterministic lookup shared by scenario and chart modes; it should not recompute EV or apply composition-dependent deviations to the displayed cards.

Use Eric Farmer's GPL-3.0-or-later `possibly-wrong/blackjack` v7.6 as the pinned offline generator and Wizard of Odds' independently implemented Basic Strategy Calculator as the whole-matrix oracle. Do not embed the GPL solver or copy Wizard's copyrighted chart presentation. Store the complete rule manifest, solver SHA, generation inputs/date, output hashes, normalization policy, oracle settings, tie policy, and reviewed discrepancies with the matrices.

“Mathematically preferred” therefore means the EV-maximizing **total-dependent** action for the selected rules from a fresh six-deck shoe. The next representation/grading decision must specify ordered fallback actions and tied-action handling.

Context: [`research/strategy-data` at `3c398d0`](../../../docs/research/authoritative-strategy-data.md) contains the sourced findings, comparison, licensing analysis, and verification contract. The committed artifact lives on the research branch and is intentionally not merged into the planning workspace.
