# Practice interactions prototype

> PROTOTYPE — throw this code away after the interaction decision is captured.

Three variants of Scenario Practice and Chart Practice, switchable with
`?variant=A`, `?variant=B`, or `?variant=C` on one route.

Run from the repository root:

```sh
python3 -m http.server 4173 --directory .scratch/blackjack-trainer-mvp/prototypes/practice-interactions
```

Then open <http://localhost:4173/?variant=A>.

The examples are illustrative fixtures, not authoritative strategy data. Equivalent
Actions previews deliberately omit a real Strategy Situation, do not affect metrics,
and exist only to exercise that interaction without asserting an unvalidated rule.

## What differs

- **A — Focus loop:** one decision at a time, then explicit feedback and continuation.
- **B — Command center:** keyboard-first, dense, with controls and feedback kept in view.
- **C — Coach workbook:** practice and explanation share the screen for deliberate study.

Use the floating prototype bar or the left/right arrow keys to change variants. Within
the practice UI, number keys select Strategy Rules and Enter advances after grading.
