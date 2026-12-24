/* Shared Cybersharks CS50x companion interaction engine. No assignment solutions. */
(() => {
  'use strict';

  const app = document.getElementById('lab');
  if (!app) return;

  const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);

  const state = {
    tab: 0,
    plan: '',
    chosen: null,
    checked: false,
    traceIndex: 0,
    prediction: '',
    finished: new Set(),
    hintsShown: 0
  };
  let scenario;
  const tabs = ['Plan', 'Investigate', 'Trace', 'Transfer'];

  function announce(type, detail) {
    window.dispatchEvent(new CustomEvent('cs:simulator:interaction', {
      detail: { type, scenarioId: scenario.id, ...detail }
    }));
  }

  function finish(index) {
    state.finished.add(index);
    announce('objectiveCompleted', { objective: index });
  }

  function render() {
    const tab = state.tab;
    const prompt = escapeHtml(scenario.question);
    const trace = scenario.trace;
    const content = [
      `<h2>Define the problem in your own words</h2>
       <p class="muted">What information comes in? What must come out? Which boundary case might break a naive approach?</p>
       <textarea class="field" id="plan" rows="6" placeholder="Input: ...\nOutput: ...\nBoundary case: ...">${escapeHtml(state.plan)}</textarea>
       <div class="controls"><button data-action="save-plan">Save plan</button></div>`,
      `<h2>Predict before revealing</h2>
       <p>${prompt}</p>
       <div class="controls">${scenario.choices.map((choice, i) => `<button class="${state.chosen === i ? 'selected' : 'secondary'}" data-choice="${i}">${escapeHtml(choice)}</button>`).join('')}</div>
       <div class="controls"><button data-action="check" ${state.chosen === null ? 'disabled' : ''}>Check prediction</button></div>
       ${state.checked ? `<div class="feedback"><strong>${state.chosen === scenario.answer ? 'Supported prediction' : 'Revisit the mechanism'}</strong><p>${escapeHtml(scenario.explanation)}</p></div>` : ''}`,
      `<h2>Trace a separate practice example</h2>
       <p class="muted">Advance one operation at a time. Predict the next change before revealing it. This is not the official assignment solution.</p>
       <div class="readout">${trace.slice(0, state.traceIndex + 1).map((step, i) => `${i + 1}. ${escapeHtml(step)}`).join('\n')}</div>
       <p class="small muted">Operation ${state.traceIndex + 1} of ${trace.length}</p>
       <div class="controls"><button class="secondary" data-action="trace-back" ${state.traceIndex === 0 ? 'disabled' : ''}>Previous operation</button><button data-action="trace-next" ${state.traceIndex === trace.length - 1 ? 'disabled' : ''}>Reveal next operation</button></div>`,
      `<h2>Transfer your reasoning to CS50</h2>
       <p>${escapeHtml(scenario.transfer)}</p>
       <p><a href="${escapeHtml(scenario.official)}" target="_blank" rel="noopener noreferrer">Official CS50x Problem Set ${scenario.week} instructions</a></p>
       <p><a href="https://cs50.dev/" target="_blank" rel="noopener noreferrer">Open CS50 Codespaces</a></p>
       <label for="prediction"><strong>Write one test case you will use in Codespaces</strong></label>
       <textarea class="field" id="prediction" rows="4" placeholder="Input, expected behavior, and why this test matters">${escapeHtml(state.prediction)}</textarea>
       <div class="controls"><button data-action="save-transfer">Record test plan</button></div>`
    ];

    app.innerHTML = `<div class="shell">
      <header class="top"><span class="brand">CYBERSHARKS // CS50x COMPANION</span><span class="tag">PROBLEM SET ${scenario.week}</span></header>
      <section class="heading"><h1>${escapeHtml(scenario.title)}</h1><p>${escapeHtml(scenario.topic)}: practice the reasoning, then complete your own code in CS50 Codespaces.</p></section>
      <div class="layout">
        <aside class="panel"><h2>Mission objectives</h2>
          ${tabs.map((name, i) => `<div class="objective"><span style="color:${state.finished.has(i) ? '#b8ff36' : '#9bb1c4'};font-weight:800" aria-label="${state.finished.has(i) ? 'Verified' : 'Incomplete'}">${state.finished.has(i) ? '✓' : '○'}</span><span>${escapeHtml(name)} ${state.finished.has(i) ? 'verified' : ''}</span></div>`).join('')}
          <h2>Progressive hints</h2>
          <p class="muted small">Reveal only as much help as you need. Hints support reasoning, not finished code.</p>
          ${scenario.hints.map((hint, i) => `<details class="hint"><summary>Hint ${i + 1}</summary><p>${escapeHtml(hint)}</p></details>`).join('')}
        </aside>
        <main class="panel">
          <div class="steps">${tabs.map((name, i) => `<button data-tab="${i}" class="${tab === i ? 'active' : ''}">${i + 1}. ${name}</button>`).join('')}</div>
          <div class="activity"><div class="dark" style="grid-column:1/-1">${content[tab]}</div></div>
          <div class="nav"><button class="secondary" data-action="previous" ${tab === 0 ? 'disabled' : ''}>Previous</button><span class="small muted">${tab + 1} / 4</span><button data-action="next" ${tab === 3 ? 'disabled' : ''}>Next</button></div>
        </main>
      </div><footer class="footer">Independent Cybersharks practice, not an official CS50 grading or submission service. Progress remains in this page session.</footer>
    </div>`;

    app.querySelectorAll('[data-tab]').forEach((button) => button.addEventListener('click', () => {
      state.tab = Number(button.dataset.tab);
      render();
    }));
    app.querySelectorAll('[data-choice]').forEach((button) => button.addEventListener('click', () => {
      state.chosen = Number(button.dataset.choice);
      state.checked = false;
      announce('predictionSelected', { choice: state.chosen });
      render();
    }));
    app.querySelectorAll('[data-action]').forEach((button) => button.addEventListener('click', () => {
      const action = button.dataset.action;
      if (action === 'save-plan') {
        state.plan = app.querySelector('#plan').value;
        if (state.plan.trim().length >= 35 && /input|output|case|edge|boundary/i.test(state.plan)) finish(0);
        else window.alert('Describe the input, output, and a boundary case before continuing.');
      } else if (action === 'check') {
        state.checked = true;
        if (state.chosen === scenario.answer) finish(1);
        announce('predictionChecked', { correct: state.chosen === scenario.answer });
      } else if (action === 'trace-next') {
        state.traceIndex = Math.min(scenario.trace.length - 1, state.traceIndex + 1);
        if (state.traceIndex === scenario.trace.length - 1) finish(2);
      } else if (action === 'trace-back') {
        state.traceIndex = Math.max(0, state.traceIndex - 1);
      } else if (action === 'save-transfer') {
        state.prediction = app.querySelector('#prediction').value;
        if (state.prediction.trim().length >= 25) finish(3);
        else window.alert('Include a meaningful input and expected behavior.');
      } else if (action === 'next') {
        state.tab = Math.min(3, state.tab + 1);
      } else if (action === 'previous') {
        state.tab = Math.max(0, state.tab - 1);
      }
      render();
    }));
  }

  fetch(app.dataset.scenario)
    .then((response) => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json();
    })
    .then((data) => {
      scenario = data;
      render();
    })
    .catch((error) => {
      app.textContent = `Unable to load CS50x companion: ${error.message}`;
    });
})();
