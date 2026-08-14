// PROTOTYPE — Three visual-system variants, switchable via ?variant=.

const RULES = [
  ["hit", "Hit"],
  ["stand", "Stand"],
  ["split", "Split"],
  ["double-hit", "Double → Hit"],
  ["double-stand", "Double → Stand"],
  ["surrender-hit", "Surrender → Hit"],
  ["surrender-stand", "Surrender → Stand"],
  ["surrender-split", "Surrender → Split"],
];

const SCENARIOS = [
  {
    eyebrow: "Hard total",
    title: "Hard 11 against dealer 6",
    dealer: "6",
    player: ["5", "6"],
    accepted: "double-hit",
    explanation: "Double is preferred when legal. If doubling is unavailable, Hit completes the ordered Strategy Rule.",
  },
  {
    eyebrow: "Soft total",
    title: "Soft 18 against dealer 6",
    dealer: "6",
    player: ["A", "7"],
    accepted: "double-stand",
    explanation: "Double is preferred against the dealer’s 6. If doubling is unavailable, Stand is the fallback.",
  },
  {
    eyebrow: "Pair",
    title: "Pair of 8s against dealer 10",
    dealer: "10",
    player: ["8", "8"],
    accepted: "split",
    explanation: "Equal ranks are classified as a pair before the cards are treated as a hard total.",
  },
];

const VARIANTS = {
  A: { name: "Table Ledger", className: "ledger" },
  B: { name: "Precision Trainer", className: "precision" },
  C: { name: "Study Sheet", className: "study" },
};

const state = {
  variant: readVariant(),
  scenario: 0,
  selected: null,
  result: null,
  streak: 3,
  reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
};

const app = document.querySelector("#app");
const announcer = document.querySelector("#announcer");

function readVariant() {
  const value = new URLSearchParams(window.location.search).get("variant")?.toUpperCase();
  return VARIANTS[value] ? value : "A";
}

function scenario() {
  return SCENARIOS[state.scenario];
}

function announce(message) {
  announcer.textContent = "";
  window.setTimeout(() => { announcer.textContent = message; }, 20);
}

function selectRule(id) {
  if (state.result) return;
  state.selected = id;
  state.result = id === scenario().accepted ? "correct" : "incorrect";
  state.streak = state.result === "correct" ? state.streak + 1 : 0;
  announce(state.result === "correct" ? "Correct complete rule" : `Correction: ${ruleLabel(scenario().accepted)}`);
  render();
}

function continuePractice() {
  if (!state.result) return;
  state.scenario = (state.scenario + 1) % SCENARIOS.length;
  state.selected = null;
  state.result = null;
  announce(`Next scenario: ${scenario().title}`);
  render();
}

function ruleLabel(id) {
  return RULES.find(([ruleId]) => ruleId === id)[1];
}

function setVariant(key) {
  state.variant = key;
  const url = new URL(window.location.href);
  url.searchParams.set("variant", key);
  window.history.replaceState({}, "", url);
  announce(`${key}: ${VARIANTS[key].name}`);
  render();
}

function cycleVariant(direction) {
  const keys = Object.keys(VARIANTS);
  const current = keys.indexOf(state.variant);
  setVariant(keys[(current + direction + keys.length) % keys.length]);
}

function toggleMotion() {
  state.reducedMotion = !state.reducedMotion;
  announce(`Motion ${state.reducedMotion ? "reduced" : "enabled"}`);
  render();
}

function cards() {
  return `
    <div class="card-stage" aria-label="${scenario().title}">
      <div class="card-group">
        <span class="card-label">Dealer</span>
        <span class="playing-card dealer-card"><span>${scenario().dealer}</span><small>♠</small></span>
      </div>
      <span class="versus" aria-hidden="true">against</span>
      <div class="card-group">
        <span class="card-label">Player</span>
        <div class="player-cards">
          ${scenario().player.map((rank, index) => `<span class="playing-card"><span>${rank}</span><small>${index ? "♣" : "♥"}</small></span>`).join("")}
        </div>
      </div>
    </div>`;
}

function rules() {
  return `
    <fieldset class="rule-fieldset" ${state.result ? "disabled" : ""}>
      <legend>Choose the complete Strategy Rule</legend>
      <div class="rule-grid">
        ${RULES.map(([id, label], index) => `
          <button
            type="button"
            class="rule ${state.selected === id ? "selected" : ""}"
            data-action="rule"
            data-rule="${id}"
            aria-keyshortcuts="${index + 1}"
          ><kbd>${index + 1}</kbd><span>${label}</span></button>
        `).join("")}
      </div>
    </fieldset>`;
}

function feedback() {
  if (!state.result) {
    return `<section class="feedback waiting"><strong>Ready for your decision</strong><p>Fallbacks are part of the rule.</p></section>`;
  }
  const correct = state.result === "correct";
  return `
    <section class="feedback ${state.result}" aria-live="polite">
      <div class="feedback-heading"><span aria-hidden="true">${correct ? "✓" : "!"}</span><strong>${correct ? "Correct complete rule" : "Correction revealed"}</strong></div>
      <p>${correct ? `${ruleLabel(state.selected)} matches the complete Strategy Rule.` : `You chose ${ruleLabel(state.selected)}. The complete rule is ${ruleLabel(scenario().accepted)}.`}</p>
      <details ${correct ? "" : "open"}><summary>Why?</summary><p>${scenario().explanation}</p></details>
    </section>`;
}

function headerControls() {
  return `
    <nav class="practice-tabs" aria-label="Practice mode">
      <a href="#" aria-current="page">Scenario Practice</a>
      <a href="#" data-action="chart">Chart Practice</a>
    </nav>
    <button class="motion-control" type="button" data-action="motion" aria-pressed="${state.reducedMotion}">
      <span aria-hidden="true">${state.reducedMotion ? "–" : "~"}</span> ${state.reducedMotion ? "Reduced motion" : "Motion on"}
    </button>`;
}

function stats() {
  return `
    <dl class="stats">
      <div><dt>Streak</dt><dd class="streak ${state.result === "correct" ? "advanced" : ""}">${state.streak}</dd></div>
      <div><dt>Accuracy</dt><dd>84%</dd></div>
      <div><dt>Attempt</dt><dd>${state.scenario + 12}</dd></div>
    </dl>`;
}

function actionFooter() {
  return `
    <div class="action-footer">
      ${feedback()}
      <button class="continue" type="button" data-action="continue" ${state.result ? "" : "disabled"}>Continue <span aria-hidden="true">→</span></button>
    </div>`;
}

function renderLedger() {
  return `
    <div class="candidate candidate-ledger ${state.reducedMotion ? "reduce-motion" : ""}">
      <header class="ledger-header">
        <a class="wordmark" href="#">Blackjack <span>Trainer</span></a>
        ${headerControls()}
        ${stats()}
      </header>
      <div class="ledger-shell">
        <div class="section-marker"><span>Scenario ${state.scenario + 1}</span><span>Six decks · S17 · DAS · LS</span></div>
        <article class="practice-surface">
          <header class="prompt-heading"><span>${scenario().eyebrow}</span><h1>${scenario().title}</h1></header>
          ${cards()}
          ${rules()}
          ${actionFooter()}
        </article>
      </div>
      ${prototypeChrome()}
    </div>`;
}

function renderPrecision() {
  return `
    <div class="candidate candidate-precision ${state.reducedMotion ? "reduce-motion" : ""}">
      <aside class="precision-rail">
        <a class="precision-mark" href="#"><span>BT</span><strong>Blackjack<br />Trainer</strong></a>
        ${headerControls()}
        <div class="rail-spacer"></div>
        ${stats()}
        <p class="shortcut-note"><kbd>1–8</kbd> choose<br /><kbd>Enter</kbd> continue</p>
      </aside>
      <main class="precision-main">
        <header class="precision-topline"><span>Scenario practice / ${scenario().eyebrow}</span><span>Rules: 6D · S17 · DAS · LS</span></header>
        <div class="precision-grid">
          <section class="precision-question">
            <div class="prompt-heading"><span>Decision ${String(state.scenario + 1).padStart(2, "0")}</span><h1>${scenario().title}</h1></div>
            ${cards()}
            ${feedback()}
          </section>
          <section class="precision-actions">
            ${rules()}
            <button class="continue" type="button" data-action="continue" ${state.result ? "" : "disabled"}>Continue <span aria-hidden="true">→</span></button>
          </section>
        </div>
      </main>
      ${prototypeChrome()}
    </div>`;
}

function renderStudy() {
  return `
    <div class="candidate candidate-study ${state.reducedMotion ? "reduce-motion" : ""}">
      <header class="study-header">
        <a class="study-wordmark" href="#">Blackjack Strategy / Practice Sheet</a>
        <div class="study-controls">${headerControls()}</div>
      </header>
      <main class="study-page">
        <div class="study-metadata">
          <span>Exercise ${String(state.scenario + 1).padStart(2, "0")}</span>
          <span>${scenario().eyebrow}</span>
          <span>Table Rules: 6D / S17 / DAS / LS</span>
        </div>
        <section class="study-question">
          <div class="prompt-heading"><span>Read the situation</span><h1>${scenario().title}</h1></div>
          ${cards()}
          <aside class="margin-stats">${stats()}</aside>
        </section>
        <section class="study-response">
          <div class="response-number" aria-hidden="true">01</div>
          ${rules()}
        </section>
        ${actionFooter()}
      </main>
      ${prototypeChrome()}
    </div>`;
}

function prototypeChrome() {
  const variants = Object.keys(VARIANTS);
  return `
    <aside class="prototype-note" aria-label="Candidate summary">
      <strong>${state.variant} — ${VARIANTS[state.variant].name}</strong>
      <span>${state.variant === "A" ? "Warm · editorial · table inset" : state.variant === "B" ? "Compact · systematic · status rail" : "Monochrome · instructional · grid-led"}</span>
    </aside>
    <nav class="prototype-switcher" aria-label="Prototype variants">
      <button type="button" data-action="previous" aria-label="Previous variant">←</button>
      <div><small>PROTOTYPE</small><strong>${state.variant} — ${VARIANTS[state.variant].name}</strong></div>
      <button type="button" data-action="next" aria-label="Next variant">→</button>
    </nav>
    <div class="variant-dots" aria-hidden="true">${variants.map((key) => `<span class="${key === state.variant ? "active" : ""}"></span>`).join("")}</div>`;
}

function render() {
  const renderer = state.variant === "A" ? renderLedger : state.variant === "B" ? renderPrecision : renderStudy;
  app.innerHTML = renderer();
}

document.addEventListener("click", (event) => {
  const target = event.target.closest("[data-action]");
  if (!target) return;
  event.preventDefault();
  const actions = {
    rule: () => selectRule(target.dataset.rule),
    continue: continuePractice,
    previous: () => cycleVariant(-1),
    next: () => cycleVariant(1),
    motion: toggleMotion,
    chart: () => announce("Chart Practice is represented by the same visual system; this prototype keeps the reviewed Scenario interaction in view."),
  };
  actions[target.dataset.action]?.();
});

document.addEventListener("keydown", (event) => {
  const tag = event.target.tagName;
  if (["INPUT", "TEXTAREA", "SELECT"].includes(tag) || event.target.isContentEditable) return;
  if (event.key === "ArrowLeft") cycleVariant(-1);
  if (event.key === "ArrowRight") cycleVariant(1);
  if (/^[1-8]$/.test(event.key) && !state.result) selectRule(RULES[Number(event.key) - 1][0]);
  if (event.key === "Enter" && state.result && event.target.tagName !== "BUTTON") continuePractice();
});

render();
