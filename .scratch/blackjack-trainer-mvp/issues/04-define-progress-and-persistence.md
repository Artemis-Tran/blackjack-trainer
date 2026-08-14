# Define progress and persistence semantics

Type: grilling
Status: resolved

## Question

Exactly which attempts, accuracy breakdowns, recent mistakes, chart progress, settings, and Streak values should persist locally; when should they reset; and how should users inspect or clear them?

## Comments

- The learner-action reconciliation supersedes record fields that name submitted or accepted Strategy Rules: Attempts, Recent Mistakes, and Chart Progress store submitted and accepted Player Actions as specified in [Reconcile learner-facing actions with strategy grading](09-reconcile-learner-facing-actions-with-strategy-grading.md).

## Answer

Treat **Training Progress** as one lifetime history stored locally until the learner explicitly clears it. The MVP has no separate practice-period statistics. An **Attempt** is the first graded submission for one presented Decision Scenario or selected chart cell; duplicate input on that presentation does not count, while presenting or selecting the same Strategy Situation again creates a new Attempt. Abandoned or merely viewed prompts do not count.

Partition performance history by the exact Table Rules configuration and then by practice mode. Do not publish a combined cross-configuration or cross-mode accuracy because correct Strategy Rules and prompt-selection behavior differ. Within each configuration and mode, retain Attempts and correct count overall and for hard totals, soft totals, and pairs; accuracy is `correct / Attempts`. An accepted Equivalent Action is correct. When a bucket has no Attempts, display it as having no data rather than as 0% accuracy. Do not add dealer-upcard, action-type, or per-cell accuracy analytics in the MVP.

Keep the 20 most recent **Recent Mistakes** per Table Rules configuration, newest first and across both modes. Repeated mistakes remain separate events, and a later correct Attempt does not remove an earlier mistake. Each entry retains the practice mode, concrete Player Hand, dealer upcard, submitted Strategy Rule, accepted Strategy Rule or Equivalent Actions, and exact Table Rules. Ordering is required; a user-visible timestamp is not. The progress view shows mistakes for the currently selected configuration and labels their mode.

Persist **Chart Progress** separately for every Table Rules configuration. For each Strategy Situation cell, retain whether it has been graded, the most recently submitted Strategy Rule, and whether that submission was correct; do not duplicate authoritative accepted rules in progress data. A learner may retry any cell, producing a new Attempt and replacing that cell's displayed state. **Clear chart** removes only the current configuration's cell markings and does not alter lifetime statistics or Recent Mistakes.

Persist the selected Table Rules across visits. The current scenario, selected chart cell, open feedback, active tab, and navigation position are transient interface state, not settings. If a later visual/accessibility decision introduces an explicit accessibility preference, persist it as a setting.

Keep **Streak** in memory for the current Scenario Run only. It starts at zero on entry, increments after each correct Attempt, resets after an incorrect Attempt, and ends on leaving Scenario Practice, reloading, or changing Table Rules. It is not restored across visits.

For the currently selected Table Rules, the Training Progress view shows separate Scenario Practice and Chart Practice totals, the agreed overall and category breakdowns, Chart Progress as graded cells out of total cells with current correct/incorrect counts, and Recent Mistakes with their modes. Other configurations are inspected by selecting those Table Rules; the MVP has no cross-configuration dashboard.

Provide one confirmed **Clear all Training Progress** action. It deletes performance aggregates, Recent Mistakes, and Chart Progress for every configuration and resets the current Streak, while preserving selected Table Rules and other settings. Do not add separate clearing controls for accuracy or mistakes, nor import/export, cloud synchronization, or retention beyond the fixed mistake history.

Persistence is best-effort: if local storage is unavailable or a saved payload is unreadable, practice and grading must remain usable for the current page lifetime, the learner must receive a concise warning that progress will not be saved, and invalid data must not be counted. Storage mechanism, schema/version migration, and failure implementation belong to **Choose the frontend and deployment architecture**.
