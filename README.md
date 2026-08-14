# Blackjack Trainer

A responsive, client-only blackjack Basic Strategy trainer. It provides focused
two-card scenarios, an on-demand fillable strategy chart, local lifetime
progress, and eight combinations of S17/H17, DAS/NDAS, and late surrender.

The fixed table is six decks, 3:2 blackjack, dealer peek, double on any initial
two cards, up to four split hands, no resplitting aces, and one card on split
aces. This is a training tool, not a blackjack game or wagering simulator.

## Run locally

Node 24 LTS is required.

```bash
nvm use
npm ci
npm run dev
```

Create a production build with:

```bash
npm run build
```

The output is written to `dist/` with the GitHub Pages base path
`/blackjack-trainer/`.

## Verification

```bash
npm run format:check
npm run lint
npm run typecheck
npm test
npm run test:e2e
```

The Playwright suite builds the production app and exercises Chromium, Firefox,
and WebKit at desktop and mobile viewports. Install its pinned browsers once
with `npx playwright install chromium firefox webkit`.

## Strategy data

The eight runtime matrices in `src/data/strategy-matrices.json` are generated
offline from Eric Farmer's `possibly-wrong/blackjack` v7.6 exact solver. The GPL
solver is not included or linked into the application. Raw factual outputs,
hashes, rules, reviewed discrepancies, and the normalized hash are recorded
under `data/strategy/`.

Regenerate normalized data after replacing the raw solver outputs:

```bash
npm run strategy:generate
```

To repeat the independent whole-matrix check, download the Wizard of Odds Basic
Strategy Calculator page and pass it to the validator:

```bash
node scripts/validate-strategy-oracle.mjs /path/to/calculator-page.html
```

The validator extracts the public calculator data at runtime; it does not copy
the calculator's chart into this repository.

## Architecture

- Pure TypeScript domain modules own normalization, lookup, grading, scenario
  selection, progress calculations, and persistence validation.
- React owns the routed Study Sheet interface and transient practice state.
- One versioned `localStorage` envelope stores settings and Training Progress;
  storage failures fall back to in-memory practice with a visible warning.
- Hash routing keeps direct loads and refreshes compatible with GitHub Pages.

## Deployment

`.github/workflows/pages.yml` verifies pull requests. Successful runs on
`master` or manual dispatch build and deploy only `dist/` through GitHub's
official Pages artifact actions. Enable GitHub Pages with **GitHub Actions** as
the source before the first deployment.

Physical-device smoke checks for current iOS Safari and Android Chrome remain a
manual release step. Record CI, browser, accessibility, artifact, and live-site
evidence in [`RELEASE_CHECKLIST.md`](RELEASE_CHECKLIST.md).
