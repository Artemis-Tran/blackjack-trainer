# Release checklist

Complete this checklist for the exact commit deployed to GitHub Pages. A local
green test run is implementation evidence, but it does not replace CI, live-site,
or real-device verification.

## Candidate

- [ ] Commit SHA: `________________________________________`
- [x] Required runtime: Node 24 LTS
- [x] Playwright package: 1.62.1 (lockfile pinned)
- [ ] CI run: `________________________________________`
- [ ] Deployed URL: `________________________________________`

## Strategy artifacts

Generated 2026-08-13 from the pinned solver recorded in
`data/strategy/provenance.json`; the independent oracle validator matched all
2,720 cells.

| Configuration      | Raw SHA-256                                                        |
| ------------------ | ------------------------------------------------------------------ |
| S17 / DAS / LS     | `aa28ca4fe7e693b4ae9a654cb007e4b67303ff24c36b14fafbfdabba48812e97` |
| S17 / DAS / no LS  | `9fb5d5161821699699cbd092ea57ae2dbf1680a319eff7321be1422911fa85d0` |
| S17 / NDAS / LS    | `e38398cfdcebcef5f9fc2648231ec02b068d7b70849691d02211884c3d7cba58` |
| S17 / NDAS / no LS | `9d36f10658289b49d44900172852408ddc94c7b3995822a59c7416a6508d4679` |
| H17 / DAS / LS     | `7b84c3a250d3385410abd82b4167e76c3a5af22f4b3f5a7120b36eb92e282bf3` |
| H17 / DAS / no LS  | `9e27b84f75a4b437e0d44c3c99773e62116d3707c4add238b6efd44be1a8715f` |
| H17 / NDAS / LS    | `3d45d4bfe4c426860edd967f394d62a9ad14a971b5472a37cbc612c84ab50ef9` |
| H17 / NDAS / no LS | `6105f82d2542b26aa0341767d2b815d33337b09bd9bad81d64bd072bd524aab2` |

Normalized matrix SHA-256:
`372cdd51cff9ed388a157bcf7ddd351282370329ab57145f72d5c016628470d7`.

## Automated gate

- [ ] `npm run format:check`
- [ ] `npm run lint`
- [ ] `npm run typecheck`
- [ ] `npm test`
- [ ] `npm run build`
- [ ] `npm run test:e2e`
- [ ] No serious or critical automated accessibility violations
- [ ] No unexpected page, console, promise, request, or first-party response errors

## Manual browser and accessibility gate

- [ ] Current desktop Chrome
- [ ] Current desktop Firefox
- [ ] Current desktop Safari
- [ ] Current desktop Edge
- [ ] Current iOS Safari on a real device or official simulator
- [ ] Current Android Chrome on a real device or official simulator
- [ ] Keyboard-only and screen-reader-oriented semantic passes
- [ ] 320 CSS pixel and 200% zoom passes

Record browser/device versions and notes:

```text

```

## Live-site smoke test

- [ ] Root and all recognized hash routes load under `/blackjack-trainer/`
- [ ] Unknown hash, reload, Back, and Forward behave correctly
- [ ] One correct and one incorrect Scenario Practice attempt complete
- [ ] A Chart Practice cell grades and retries
- [ ] Table Rules change without leaving the current route
- [ ] Training Progress and reload persistence work
- [ ] Reduced motion works
- [ ] Footer build identifier matches the candidate commit
