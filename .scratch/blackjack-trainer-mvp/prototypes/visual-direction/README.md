# Visual and accessibility direction prototype

> PROTOTYPE — throw this code away after the visual-system decision is captured.

Three visual directions for the approved Focus Loop, switchable on one route with
`?variant=A`, `?variant=B`, or `?variant=C`.

Run from the repository root:

```sh
python3 -m http.server 4174 --directory .scratch/blackjack-trainer-mvp/prototypes/visual-direction
```

Then open <http://localhost:4174/?variant=A>.

## The decision

Choose a visual system for mobile and desktop: typography, color, playing-card and
table treatment, information density, focus states, feedback, motion, and responsive
layout. The interaction model is intentionally held constant.

## Variants

- **A — Table Ledger:** warm editorial typography, a quiet green table inset, and
  ruled controls that feel deliberate without imitating a casino.
- **B — Precision Trainer:** compact sans-serif typography, a pale neutral canvas,
  and a strong left status rail that prioritizes scanning and keyboard use.
- **C — Study Sheet:** paper-like monochrome presentation, a chart-derived grid,
  and blue instructional accents that frame the product as a learning tool.

Use the floating prototype bar or Left/Right Arrow to switch variants. Press 1–8 to
choose a Strategy Rule and Enter to continue after grading. The “Reduce motion” control
simulates the in-product override; the operating-system preference is also respected.

All hands and feedback are illustrative fixtures, not authoritative strategy data.
