// PROTOTYPE — Three practice-interaction variants, switchable via ?variant=.

const RULES = [
  { id: "hit", label: "Hit", actions: ["hit"] },
  { id: "stand", label: "Stand", actions: ["stand"] },
  { id: "split", label: "Split", actions: ["split"] },
  { id: "double-hit", label: "Double → Hit", actions: ["double", "hit"] },
  { id: "double-stand", label: "Double → Stand", actions: ["double", "stand"] },
  { id: "surrender-hit", label: "Surrender → Hit", actions: ["surrender", "hit"] },
  { id: "surrender-stand", label: "Surrender → Stand", actions: ["surrender", "stand"] },
  { id: "surrender-split", label: "Surrender → Split", actions: ["surrender", "split"] },
];

const RULES_BY_ID = Object.fromEntries(RULES.map((rule) => [rule.id, rule]));

const SCENARIOS = [
  {
    id: "hard-11-v-6",
    eyebrow: "Hard total",
    player: ["5", "6"],
    dealer: "6",
    title: "Hard 11 against dealer 6",
    accepted: ["double-hit"],
    explanation:
      "Double is preferred when it is legal. If doubling is unavailable, take another card—so the complete Strategy Rule includes Hit as its fallback.",
  },
  {
    id: "hard-16-v-10",
    eyebrow: "Hard total · Late surrender",
    player: ["10", "6"],
    dealer: "10",
    title: "Hard 16 against dealer 10",
    accepted: ["surrender-hit"],
    explanation:
      "Surrender is the first choice under these prototype Table Rules. When surrender is unavailable, the rule falls back to Hit—not Stand.",
  },
  {
    id: "soft-18-v-6",
    eyebrow: "Soft total",
    player: ["A", "7"],
    dealer: "6",
    title: "Soft 18 against dealer 6",
    accepted: ["double-stand"],
    explanation:
      "Double is preferred against the dealer's 6. If doubling is unavailable, Stand completes the ordered Strategy Rule.",
  },
  {
    id: "pair-8-v-6",
    eyebrow: "Pair",
    player: ["8", "8"],
    dealer: "6",
    title: "Pair of 8s against dealer 6",
    accepted: ["split"],
    explanation:
      "Classify equal ranks as a pair before treating their cards as a hard total. The complete Strategy Rule is Split.",
  },
];

const CHART_ROWS = ["Hard 11", "Hard 16", "Soft 18", "Pair 8s"];
const CHART_COLUMNS = ["2", "4", "6", "10", "A"];
const CHART_FIXTURES = {
  "0-0": ["double-hit"],
  "0-1": ["double-hit"],
  "0-2": ["double-hit"],
  "0-3": ["double-hit"],
  "0-4": ["hit"],
  "1-0": ["stand"],
  "1-1": ["stand"],
  "1-2": ["stand"],
  "1-3": ["surrender-hit"],
  "1-4": ["surrender-hit"],
  "2-0": ["stand"],
  "2-1": ["stand"],
  "2-2": ["double-stand"],
  "2-3": ["hit"],
  "2-4": ["hit"],
  "3-0": ["split"],
  "3-1": ["split"],
  "3-2": ["split"],
  "3-3": ["split"],
  "3-4": ["split"],
  "tie-preview": ["hit", "stand"],
};

const CHART_CELL_KEYS = Object.keys(CHART_FIXTURES).filter((key) => key !== "tie-preview");

const VARIANTS = {
  A: "Focus loop",
  B: "Command center",
  C: "Coach workbook",
};

const state = {
  variant: readVariant(),
  mode: "scenario",
  scenarioIndex: 0,
  selectedRule: null,
  result: null,
  streak: 0,
  bestStreak: 4,
  attempts: 0,
  correct: 0,
  activeCell: "0-3",
  chartAnswers: {},
  chartResult: null,
};

const app = document.querySelector("#app");
const announcer = document.querySelector("#announcer");

function readVariant() {
  const requested = new URLSearchParams(window.location.search).get("variant")?.toUpperCase();
  return VARIANTS[requested] ? requested : "A";
}

function currentScenario() {
  return SCENARIOS[state.scenarioIndex];
}

function classifyAnswer(selected, accepted) {
  if (accepted.includes(selected)) return "correct";
  const selectedPrimary = RULES_BY_ID[selected].actions[0];
  const samePrimary = accepted.some((ruleId) => RULES_BY_ID[ruleId].actions[0] === selectedPrimary);
  return samePrimary ? "fallback" : "incorrect";
}

function chooseRule(rule) {
  if ((state.mode === "scenario" && state.result) || (state.mode === "chart" && state.chartResult)) return;
  state.selectedRule = rule;
  if (state.mode === "scenario") {
    const scenario = currentScenario();
    const kind = classifyAnswer(rule, scenario.accepted);
    state.result = { kind, selected: rule, accepted: scenario.accepted };
    state.attempts += 1;
    if (kind === "correct") {
      state.correct += 1;
      state.streak += 1;
      state.bestStreak = Math.max(state.bestStreak, state.streak);
    } else {
      state.streak = 0;
    }
    announce(feedbackTitle(state.result));
  } else {
    const accepted = CHART_FIXTURES[state.activeCell];
    const kind = classifyAnswer(rule, accepted);
    state.chartAnswers[state.activeCell] = { selected: rule, kind };
    state.chartResult = { kind, selected: rule, accepted };
    if (state.activeCell !== "tie-preview") {
      state.attempts += 1;
      if (kind === "correct") state.correct += 1;
    }
    announce(`${feedbackTitle(state.chartResult)} for ${cellLabel(state.activeCell)}`);
  }
  render();
}

function nextScenario() {
  state.scenarioIndex = (state.scenarioIndex + 1) % SCENARIOS.length;
  state.selectedRule = null;
  state.result = null;
  announce(`Next scenario: ${currentScenario().title}`);
  render();
}

function nextChartCell() {
  const keys = CHART_CELL_KEYS;
  const activeIndex = keys.indexOf(state.activeCell);
  const nextUnanswered = keys.find((key, index) => index > activeIndex && !state.chartAnswers[key])
    ?? keys.find((key) => !state.chartAnswers[key])
    ?? keys[(activeIndex + 1) % keys.length];
  setActiveCell(nextUnanswered);
}

function setMode(mode) {
  state.mode = mode;
  state.selectedRule = null;
  state.result = null;
  state.chartResult = null;
  announce(`${mode === "scenario" ? "Scenario" : "Chart"} Practice selected`);
  render();
}

function setActiveCell(key) {
  state.activeCell = key;
  state.chartResult = state.chartAnswers[key]
    ? { ...state.chartAnswers[key], accepted: CHART_FIXTURES[key] }
    : null;
  state.selectedRule = state.chartAnswers[key]?.selected ?? null;
  announce(`${cellLabel(key)} selected`);
  render();
}

function setVariant(variant) {
  state.variant = variant;
  const url = new URL(window.location.href);
  url.searchParams.set("variant", variant);
  window.history.replaceState({}, "", url);
  announce(`Prototype ${variant}: ${VARIANTS[variant]}`);
  render();
}

function cycleVariant(offset) {
  const keys = Object.keys(VARIANTS);
  const index = keys.indexOf(state.variant);
  setVariant(keys[(index + offset + keys.length) % keys.length]);
}

function announce(message) {
  announcer.textContent = "";
  window.setTimeout(() => {
    announcer.textContent = message;
  }, 20);
}

function feedbackTitle(result) {
  if (result.kind === "correct") return "Correct complete rule";
  if (result.kind === "fallback") return "Right first action, wrong fallback";
  return "Correction revealed";
}

function feedbackBody(result) {
  if (result.kind === "correct" && result.accepted.length > 1) {
    return `${ruleLabel(result.selected)} is one of ${result.accepted.length} Equivalent Actions. Either receives full credit.`;
  }
  if (result.kind === "correct") {
    return `${ruleLabel(result.selected)} matches the complete Strategy Rule.`;
  }
  if (result.kind === "fallback") {
    return `The primary action is right, but the complete rule is ${formatAccepted(result.accepted)}.`;
  }
  return `You chose ${ruleLabel(result.selected)}. The complete rule is ${formatAccepted(result.accepted)}.`;
}

function formatAccepted(accepted) {
  return accepted.map(ruleLabel).join(" or ");
}

function ruleLabel(ruleId) {
  return RULES_BY_ID[ruleId].label;
}

function cellLabel(key) {
  if (key === "tie-preview") return "Equivalent Actions chart-cell preview";
  const [row, column] = key.split("-").map(Number);
  return `${CHART_ROWS[row]} against dealer ${CHART_COLUMNS[column]}`;
}

function ruleButtons(context = "panel") {
  const isGraded = state.mode === "scenario" ? Boolean(state.result) : Boolean(state.chartResult);
  return `
    <div class="rule-grid rule-grid--${context}" aria-label="Choose the complete Strategy Rule">
      ${RULES.map(
        (rule, index) => `
          <button
            class="rule-button ${state.selectedRule === rule.id ? "is-selected" : ""}"
            data-action="choose-rule"
            data-rule="${rule.id}"
            aria-keyshortcuts="${index + 1}"
            ${isGraded ? "disabled" : ""}
          >
            <span class="rule-key">${index + 1}</span>
            <span>${rule.label.replace(" → ", '<span class="fallback-arrow"> → </span>')}</span>
          </button>`,
      ).join("")}
    </div>`;
}

function cardsMarkup() {
  const scenario = currentScenario();
  return `
    <div class="table-cards" aria-label="${scenario.title}">
      <div class="hand-zone">
        <span class="zone-label">Dealer</span>
        <span class="playing-card playing-card--dealer">${scenario.dealer}</span>
      </div>
      <div class="versus" aria-hidden="true">vs</div>
      <div class="hand-zone">
        <span class="zone-label">Player</span>
        <div class="player-cards">
          ${scenario.player.map((card) => `<span class="playing-card">${card}</span>`).join("")}
        </div>
      </div>
    </div>`;
}

function feedbackMarkup(result, layout = "card") {
  if (!result) {
    return `
      <section class="feedback feedback--waiting feedback--${layout}">
        <span class="feedback-icon" aria-hidden="true">?</span>
        <div><strong>Choose the complete rule</strong><p>Fallbacks are part of the answer.</p></div>
      </section>`;
  }
  const scenarioExplanation = state.mode === "scenario"
    ? currentScenario().explanation
    : state.activeCell === "tie-preview"
      ? "This abstract preview has no Strategy Situation and is excluded from metrics. In authoritative data, each equivalent complete rule would receive full credit."
      : "Chart entries use the same complete-rule grading as isolated scenarios.";
  return `
    <section class="feedback feedback--${result.kind} feedback--${layout}" aria-live="polite">
      <span class="feedback-icon" aria-hidden="true">${result.kind === "correct" ? "OK" : "Review"}</span>
      <div>
        <strong>${feedbackTitle(result)}</strong>
        <p>${feedbackBody(result)}</p>
        <details ${result.kind === "correct" ? "" : "open"}>
          <summary>Why?</summary>
          <p>${scenarioExplanation}</p>
        </details>
      </div>
    </section>`;
}

function modeSwitch(style = "tabs") {
  return `
    <div class="mode-switch mode-switch--${style}" role="group" aria-label="Practice mode">
      <button data-action="set-mode" data-mode="scenario" class="${state.mode === "scenario" ? "is-active" : ""}">Scenario Practice</button>
      <button data-action="set-mode" data-mode="chart" class="${state.mode === "chart" ? "is-active" : ""}">Chart Practice</button>
    </div>`;
}

function chartMarkup() {
  return `
    <div class="chart-wrap">
      <table class="strategy-chart">
        <caption class="sr-only">Illustrative strategy chart practice fixture</caption>
        <thead>
          <tr><th scope="col">Player</th>${CHART_COLUMNS.map((column) => `<th scope="col">${column}</th>`).join("")}</tr>
        </thead>
        <tbody>
          ${CHART_ROWS.map(
            (row, rowIndex) => `
              <tr>
                <th scope="row">${row}</th>
                ${CHART_COLUMNS.map((_, columnIndex) => {
                  const key = `${rowIndex}-${columnIndex}`;
                  const answer = state.chartAnswers[key];
                  const display = answer ? shortRule(answer.selected) : "";
                  return `<td><button
                    class="chart-cell ${state.activeCell === key ? "is-active" : ""} ${answer ? `is-${answer.kind}` : ""}"
                    data-action="select-cell"
                    data-cell="${key}"
                    aria-label="${cellLabel(key)}${answer ? `, answered ${ruleLabel(answer.selected)}` : ", unanswered"}"
                  >${display || '<span aria-hidden="true">·</span>'}</button></td>`;
                }).join("")}
              </tr>`,
          ).join("")}
        </tbody>
      </table>
      <div class="fixture-note">
        <span>Illustrative cells only · select any cell to grade it on demand</span>
        <button data-action="select-cell" data-cell="tie-preview">Preview an abstract tied cell</button>
      </div>
    </div>`;
}

function shortRule(ruleId) {
  const abbreviations = {
    Hit: "H",
    Stand: "S",
    Split: "P",
    "Double → Hit": "D/H",
    "Double → Stand": "D/S",
    "Surrender → Hit": "R/H",
    "Surrender → Stand": "R/S",
    "Surrender → Split": "R/P",
  };
  return abbreviations[ruleLabel(ruleId)];
}

function progressMarkup() {
  const accuracy = state.attempts ? Math.round((state.correct / state.attempts) * 100) : 0;
  const streakLevel = state.streak >= 5 ? "is-hot" : state.streak >= 3 ? "is-warm" : "";
  const streakLabel = "correct in a row";
  return `
    <div class="progress-stats" aria-label="Current practice progress">
      <span><strong>${state.attempts}</strong> attempts</span>
      <span><strong>${accuracy}%</strong> accuracy</span>
      <span class="streak ${state.streak ? "is-live" : ""} ${streakLevel}"><strong>${state.streak}</strong> ${streakLabel}</span>
    </div>`;
}

function scenarioHeader() {
  const scenario = currentScenario();
  return `
    <div class="scenario-heading">
      <span class="eyebrow">${scenario.eyebrow}</span>
      <h2>${scenario.title}</h2>
    </div>`;
}

function nextButton(label = "Next scenario") {
  return state.mode === "scenario" && state.result
    ? `<button class="next-button" data-action="next-scenario">${label}<span aria-hidden="true"> →</span></button>`
    : "";
}

function chartNextButton(label = "Next cell") {
  return state.mode === "chart" && state.chartResult
    ? `<button class="next-button" data-action="next-chart-cell">${label}<span aria-hidden="true"> →</span></button>`
    : "";
}

function renderVariantA() {
  const practice = state.mode === "scenario"
    ? `
      <article class="focus-card">
        ${scenarioHeader()}
        ${cardsMarkup()}
        <div class="prompt-copy">What is the complete Strategy Rule?</div>
        ${ruleButtons("focus")}
        ${feedbackMarkup(state.result)}
        ${nextButton("Continue")}
      </article>`
    : `
      <article class="focus-card focus-card--chart">
        <div class="scenario-heading"><span class="eyebrow">On-demand grading</span><h2>${cellLabel(state.activeCell)}</h2></div>
        ${chartMarkup()}
        ${ruleButtons("focus")}
        ${feedbackMarkup(state.chartResult)}
        ${chartNextButton()}
      </article>`;
  return `
    <div class="variant variant-a">
      <header class="focus-header">
        <a class="brand" href="#">Blackjack Training <span>Prototype</span></a>
        ${progressMarkup()}
      </header>
      <section class="focus-shell">
        ${modeSwitch("tabs")}
        ${practice}
      </section>
    </div>`;
}

function renderVariantB() {
  const result = state.mode === "scenario" ? state.result : state.chartResult;
  return `
    <div class="variant variant-b">
      <aside class="command-sidebar">
        <div class="command-logo"><span>BT</span><strong>Practice<br />Console</strong></div>
        ${modeSwitch("vertical")}
        <div class="session-block">
          <span class="eyebrow">Session</span>
          ${progressMarkup()}
        </div>
        <p class="key-hint"><kbd>1</kbd>–<kbd>8</kbd> answer<br /><kbd>Enter</kbd> advance</p>
      </aside>
      <section class="command-main">
        <header class="command-header">
          <div><span class="status-dot"></span> Recall session active</div>
          <div>Rules: S17 · DAS · Surrender</div>
        </header>
        <div class="command-workspace">
          <div class="command-prompt">
            ${state.mode === "scenario" ? `${scenarioHeader()}${cardsMarkup()}` : `<div class="scenario-heading"><span class="eyebrow">Active chart cell</span><h2>${cellLabel(state.activeCell)}</h2></div>${chartMarkup()}`}
          </div>
          <aside class="command-rules">
            <span class="eyebrow">Complete Strategy Rule</span>
            ${ruleButtons("command")}
          </aside>
        </div>
        <footer class="command-feedback">
          ${feedbackMarkup(result, "ticker")}
          ${state.mode === "scenario" ? nextButton("Next") : chartNextButton("Next cell")}
        </footer>
      </section>
    </div>`;
}

function renderVariantC() {
  const result = state.mode === "scenario" ? state.result : state.chartResult;
  return `
    <div class="variant variant-c">
      <header class="workbook-header">
        <div>
          <span class="eyebrow">Study session</span>
          <h1>Basic Strategy Workbook</h1>
        </div>
        ${modeSwitch("segmented")}
        ${progressMarkup()}
      </header>
      <div class="workbook-shell">
        <section class="workbook-practice">
          <span class="page-number">Practice ${state.mode === "scenario" ? `${state.scenarioIndex + 1} / ${SCENARIOS.length}` : "chart"}</span>
          ${state.mode === "scenario" ? `${scenarioHeader()}${cardsMarkup()}` : `<div class="scenario-heading"><span class="eyebrow">Fill one cell at a time</span><h2>${cellLabel(state.activeCell)}</h2></div>${chartMarkup()}`}
          <h3>Write the complete rule</h3>
          ${ruleButtons("workbook")}
          ${state.mode === "scenario" ? nextButton("Turn the page") : chartNextButton("Next cell")}
        </section>
        <aside class="coach-panel ${result ? "has-result" : ""}">
          <div class="coach-label">Coach notes</div>
          ${feedbackMarkup(result, "coach")}
          <div class="lesson-note">
            <h3>What counts?</h3>
            <p>A fallback is part of one ordered Strategy Rule. Equivalent Actions are separate complete rules, and each earns full credit.</p>
          </div>
        </aside>
      </div>
    </div>`;
}

function stateInspector() {
  const answeredCells = Object.keys(state.chartAnswers).length;
  return `
    <details class="state-inspector">
      <summary>Prototype state</summary>
      <dl>
        <div><dt>Mode</dt><dd>${state.mode}</dd></div>
        <div><dt>Selected</dt><dd>${state.selectedRule ? ruleLabel(state.selectedRule) : "none"}</dd></div>
        <div><dt>Result</dt><dd>${state.mode === "scenario" ? state.result?.kind ?? "ungraded" : state.chartResult?.kind ?? "ungraded"}</dd></div>
        <div><dt>Streak</dt><dd>${state.streak}</dd></div>
        <div><dt>Chart cells</dt><dd>${answeredCells - Number(Boolean(state.chartAnswers["tie-preview"]))} / ${CHART_CELL_KEYS.length}</dd></div>
      </dl>
    </details>`;
}

function switcherMarkup() {
  return `
    <nav class="prototype-switcher" aria-label="Prototype variant switcher">
      <button data-action="previous-variant" aria-label="Previous variant">←</button>
      <div><span>PROTOTYPE</span><strong>${state.variant} — ${VARIANTS[state.variant]}</strong></div>
      <button data-action="next-variant" aria-label="Next variant">→</button>
    </nav>`;
}

function render() {
  const renderVariant = { A: renderVariantA, B: renderVariantB, C: renderVariantC }[state.variant];
  app.innerHTML = `${renderVariant()}${stateInspector()}${switcherMarkup()}`;
}

app.addEventListener("click", (event) => {
  const target = event.target.closest("[data-action]");
  if (!target) return;
  const actions = {
    "choose-rule": () => chooseRule(target.dataset.rule),
    "next-scenario": nextScenario,
    "next-chart-cell": nextChartCell,
    "set-mode": () => setMode(target.dataset.mode),
    "select-cell": () => setActiveCell(target.dataset.cell),
    "previous-variant": () => cycleVariant(-1),
    "next-variant": () => cycleVariant(1),
  };
  actions[target.dataset.action]?.();
});

window.addEventListener("popstate", () => {
  state.variant = readVariant();
  render();
});

window.addEventListener("keydown", (event) => {
  const tag = event.target.tagName;
  const isEditing = tag === "INPUT" || tag === "TEXTAREA" || event.target.isContentEditable;
  if (isEditing) return;

  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    event.preventDefault();
    cycleVariant(event.key === "ArrowLeft" ? -1 : 1);
    return;
  }
  const number = Number(event.key);
  if (number >= 1 && number <= RULES.length) {
    chooseRule(RULES[number - 1].id);
    return;
  }
  if (event.key === "Enter" && state.mode === "scenario" && state.result) {
    nextScenario();
  } else if (event.key === "Enter" && state.mode === "chart" && state.chartResult) {
    nextChartCell();
  }
});

render();
