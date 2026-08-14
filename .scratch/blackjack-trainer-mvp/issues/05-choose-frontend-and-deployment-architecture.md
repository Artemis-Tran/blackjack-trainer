# Choose the frontend and deployment architecture

Type: grilling
Status: resolved
Assignee: Codex

## Question

Which dependency-light frontend, testing, state-management, persistence, routing, and GitHub Pages deployment approach best fits this static MVP while keeping the strategy engine testable and the interface easy to maintain?

## Comments

## Answer

Build the MVP as a client-only React application using TypeScript and Vite. Use npm with a committed lockfile, strict TypeScript checking, ESLint with the TypeScript and React rules, and Prettier. Pin the supported Node major to an active LTS release. Do not add server rendering, a backend, a service worker, or a PWA layer.

Keep the Strategy Rule lookup, Player Hand normalization, grading, scenario selection, progress calculations, and persistence transformations in framework-independent TypeScript modules. Treat React as the view and interaction layer rather than the owner of domain behavior. Inject randomness into scenario selection and inject persistence behind a small repository interface so both remain deterministic in tests. Import the checked-in strategy matrices at build time and expose them through one shared lookup API; do not fetch them at runtime or duplicate lookup logic between practice modes.

Use React's built-in state primitives. Reducer-style modules own transitions for each cohesive workflow, local component state owns transient presentation details, and narrowly scoped Context providers expose only cross-route Table Rules, Training Progress, and persistence status. Do not add Redux, Zustand, or another state-management dependency for the MVP. Derived values such as accuracy and chart counts are calculated from canonical state rather than stored independently in UI state.

Persist settings and Training Progress in a single namespaced, schema-versioned `localStorage` envelope. Validate and normalize the entire payload before it enters application state, support explicit migrations for compatible older versions, and reject invalid or unsupported payloads without counting their data. A repository implementation performs atomic whole-envelope writes; clearing Training Progress replaces only the progress portion and preserves settings. If storage access or writes fail, switch to an in-memory repository for the page lifetime and show the previously agreed concise warning. The bounded data set does not justify IndexedDB or a validation-library dependency.

Use React Router with hash-based routing. This preserves linkability and browser back/forward behavior while allowing direct loads and refreshes on GitHub Pages without server rewrites. The route names, initial route, and navigation/return behavior remain for **Define information architecture and navigation**; this decision only fixes the routing mechanism.

Use Vitest for pure domain, reducer, and persistence tests, plus React Testing Library and `user-event` for component interactions and semantic accessibility checks. Use Playwright for a deliberately small suite of critical browser journeys at desktop and mobile viewports, including keyboard input, practice-mode flows, reload persistence, unavailable-storage behavior, hash navigation, and the production base path. Most combinations of Strategy Situations, Table Rules, fallbacks, Equivalent Actions, and malformed persisted data belong in fast parameterized unit tests rather than browser tests.

Build and deploy with GitHub Actions and the official GitHub Pages artifact actions. Pull requests run formatting checks, linting, strict type checking, unit/component tests, a production build, and the small Playwright suite without deploying. A successful run on the default branch uploads only `dist` and deploys it to the `github-pages` environment; manual dispatch is also supported and concurrent deployments are serialized. Configure Vite's production base as `/blackjack-trainer/`. Do not commit generated output or maintain a deployment branch.
