# Reconcile learner-facing actions with strategy grading

Type: grilling
Status: resolved

## Question

How should the strategy-data boundary, legality resolution, grading records, Chart Practice cells, response controls, keyboard mappings, correction feedback, explanations, and Equivalent Actions be revised so learners choose only currently legal Player Actions—Hit, Stand, Double, Split, or Surrender—while ordered fallback Strategy Rules remain internal?

## Comments

## Answer

Keep complete ordered **Strategy Rules** as authoritative internal data, including rules declared equivalent by the offline generator. Place a single domain boundary between that data and both practice modes: derive the currently legal **Player Actions** for the exact Strategy Situation and Table Rules, resolve each accepted Strategy Rule to its first legal action, and deduplicate the results into a nonempty accepted-action set. The UI, grading workflow, and persistence model consume that resolved set and do not expose ordered fallbacks.

For the MVP's fresh two-card situations, Hit and Stand are legal; Double is legal under the fixed double-on-any-initial-two-cards rule; Split is legal only for an eligible equal-rank pair; and Surrender is legal only when late surrender is enabled. Dealer peek is already complete before a late-surrender decision is presented. Split limits, split-ace restrictions, and double-after-split affect strategy generation but do not create hidden hand history in these isolated prompts. Treat a generated rule with no legal resolution, an accepted action outside the legal-action set, or an empty accepted-action set as invalid strategy data rather than as a learner error.

Present only currently legal actions as response controls; do not render unavailable actions as disabled controls. Use the same conventional action order wherever controls appear: Hit, Stand, Double, Split, Surrender, omitting inapplicable entries without leaving gaps. Provide stable mnemonic keyboard shortcuts—H, S, D, P, and R respectively—with the shortcut visible in each control; R avoids the Stand/Surrender collision. Enter continues after grading or advances to the next unanswered chart cell. Ignore practice shortcuts while a dialog is open, while focus is in an editable control, or when the action is unavailable.

Grade the submitted Player Action by exact membership in the resolved accepted-action set. There is no learner-facing concept of a correct primary action with a wrong fallback, no partial-credit state, and no repeat grading for one presentation. Every accepted action receives full credit and preserves Streak; every other submitted legal action is incorrect and resets it. UI state should make an illegal programmatic submission impossible to count as an Attempt.

Revise records consistently: an **Attempt** stores the submitted Player Action and correctness; a **Recent Mistake** stores the submitted action and the accepted action or Equivalent Actions; and **Chart Progress** stores the latest submitted Player Action and correctness without copying authoritative accepted actions. All retain the already specified situation, practice-mode, and Table Rules context. Replace prior references to submitted or accepted Strategy Rules in these records with Player Actions.

In **Chart Practice**, a selected cell resolves against its Strategy Situation and the active Table Rules, then uses the same legal-action controls and grading function as Scenario Practice. A graded cell displays the learner's latest submitted action with correct/incorrect state; correction feedback supplies the accepted action or Equivalent Actions. Retrying creates a new Attempt and replaces the cell's latest displayed state as already specified.

Feedback now has two grading states. Correct feedback confirms the selected action. Incorrect feedback identifies the selected action and reveals the accepted action or Equivalent Actions. Keep **Why?** collapsed after correct answers and open after corrections. Explanations describe why the resolved action fits the hand, dealer upcard, and active Table Rules; they may explain that an action is unavailable under those rules, but must never display an ordered fallback as an answer or memorization target.

Use **Equivalent Actions** only when authoritative equivalence resolves to two or more distinct currently legal Player Actions. Show each accepted action once, give each full credit, and explain that they are separately equal choices rather than steps in an order. If multiple internal equivalent Strategy Rules resolve to the same Player Action, expose one accepted action and do not label it as learner-visible equivalence.
