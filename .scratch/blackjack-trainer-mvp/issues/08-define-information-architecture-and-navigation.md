# Define information architecture and navigation

Type: grilling
Status: resolved
Blocked by: 03

## Question

How should the static MVP organize and navigate among Scenario Practice, Chart Practice, Table Rules, and Training Progress across mobile and desktop, including its initial route, mode switching, settings access, browser history, and return behavior, without interrupting the approved Focus Loop?

## Comments

- During navigation review, the learner-facing response model changed: practice will show only currently legal Player Actions and grade the action chosen for the exact situation. Ordered fallback Strategy Rules remain internal. This conflicts with the resolved grading and interaction decisions and must be reconciled in a separate ticket; it is not treated as part of this ticket's navigation answer.

## Answer

Organize the application around two top-level destinations: **Practice** and **Training Progress**. Practice is the primary workspace and contains **Scenario Practice** and **Chart Practice** as adjacent mode tabs. Training Progress is a separate destination. **Table Rules** configure both destinations and do not become a destination of their own.

Use these hash routes:

- `#/practice/scenario` for Scenario Practice
- `#/practice/chart` for Chart Practice
- `#/progress` for Training Progress

Normalize the application root and unknown hashes to Scenario Practice with history replacement so they do not create a phantom Back entry. A direct load or reload of any recognized route stays on that route. Fresh root loads always begin in Scenario Practice; the active mode is not persisted.

Provide the same information architecture at every viewport. The worksheet header contains the two global navigation choices, Practice and Training Progress, plus a compact summary of the active Table Rules and a **Change Table Rules** control. Inside Practice, conventional underlined tabs switch between Scenario Practice and Chart Practice. Desktop lays these controls out inline; narrow screens wrap them into a compact header rather than introducing a hamburger menu or bottom navigation. The compact Training Progress summary already specified for the practice worksheet links to the full Training Progress route.

Every deliberate destination or practice-mode change pushes a history entry, except selecting the already-active item, which does nothing. Browser Back and Forward therefore retrace mode and destination changes. The Practice navigation item returns to the last practice mode visited during the current page lifetime; when there is no in-memory practice route, including a direct load of Training Progress, it leads to Scenario Practice. This return preference is transient and is not restored after reload.

Leaving Scenario Practice for either Chart Practice or Training Progress ends the Scenario Run. Returning creates a fresh Decision Scenario with Streak zero and no prior feedback. Leaving Chart Practice clears its selected cell and open feedback; returning shows the persisted Chart Progress for the active Table Rules without restoring transient navigation state. Route changes move focus to the destination or mode heading and expose an updated document title, while visible active states and `aria-current` identify the selected destination and practice mode.

The **Change Table Rules** control opens a modal dialog on desktop and a full-screen dialog on narrow screens. It is available from both top-level destinations, does not have its own route, and does not add history entries. Changes remain staged until **Apply**; Cancel and dismissal leave the active configuration untouched and return focus to the invoking control.

Applying Table Rules ends any Scenario Run, resets Streak, and discards the current scenario and feedback in favor of a fresh valid scenario. Chart Practice switches to the separately persisted Chart Progress for the newly active configuration. Training Progress switches to that configuration's measurements and Recent Mistakes. Applying rules keeps the current route, does not add a history entry, and moves focus to a concise change confirmation or the refreshed route heading.

Do not add a landing page, dashboard, onboarding route, standalone settings page, nested progress routes, or viewport-specific navigation hierarchy. These would add steps around the approved Focus Loop without serving another MVP destination.
