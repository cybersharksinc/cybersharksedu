/* Cybersharks Cyber I/II scenario engine: data-driven, non-destructive practice. */
(() => {
  'use strict';

  const root = document.getElementById('cs-cyber-app');
  if (!root) return;

  const state = {
    scenario: null,
    completed: new Set(),
    hints: {},
    explanations: new Set(),
    visibleHelp: null,
    events: [],
    attempt: crypto.randomUUID(),
    identity: '',
    completedAt: null,
    code: '',
    message: ''
  };

  const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);

  function record(action) {
    state.events.push({ at: new Date().toISOString(), action });
  }

  function showHint(index) {
    const count = state.hints[index] || 0;
    if (count < 3) {
      state.hints[index] = count + 1;
      record(`Hint ${count + 1}: ${state.scenario.objectives[index].title}`);
    }
    state.visibleHelp = { index, type: 'hints' };
    render();
  }

  function showWhy(index) {
    if (!state.explanations.has(index)) {
      state.explanations.add(index);
      record(`Why: ${state.scenario.objectives[index].title}`);
    }
    state.visibleHelp = { index, type: 'why' };
    render();
  }

  function choose(index, value) {
    const objective = state.scenario.objectives[index];
    if (state.completed.has(index)) return;

    if (value === objective.answer) {
      state.completed.add(index);
      record(`Completed: ${objective.title}`);
      state.message = `Objective complete: ${objective.title}`;
      if (state.completed.size === state.scenario.objectives.length) {
        state.completedAt = new Date().toISOString();
        record('All objectives completed');
      }
    } else {
      state.message = 'That selection does not satisfy the objective. Review the evidence and try again.';
      record(`Attempted: ${objective.title} (incorrect selection)`);
    }
    render();
  }

  function makeCode() {
    if (state.code || !state.completedAt || !state.identity) return;
    const initials = state.identity.split(/\s+/).map(part => part[0].toUpperCase());
    const stamp = state.completedAt.replace(/\D/g, '').slice(2, 12);
    const bytes = crypto.getRandomValues(new Uint8Array(5));
    const random = Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('').toUpperCase();
    state.code = `${initials[0]}${initials.at(-1)}-${stamp}-${random}`;
  }

  function downloadEvidence() {
    if (!state.identity) {
      const name = prompt('First and last name for this evidence report:');
      if (!name) return;
      const words = name.trim().split(/\s+/);
      if (words.length < 2) {
        state.message = 'Enter both a first and last name before exporting.';
        render();
        return;
      }
      state.identity = words.join(' ');
      record('Identity locked for evidence export');
    }

    makeCode();
    const data = {
      simulator: state.scenario.title,
      student: state.identity,
      attempt: state.attempt,
      completedAt: state.completedAt,
      status: state.completed.size === state.scenario.objectives.length ? 'COMPLETE' : 'INCOMPLETE',
      completionCode: state.code || null,
      objectives: state.scenario.objectives.map((objective, index) => ({
        title: objective.title,
        completed: state.completed.has(index),
        hintsRevealed: state.hints[index] || 0,
        explanationViewed: state.explanations.has(index)
      })),
      events: state.events
    };
    const text = [
      'CYBERSHARKS INC. | SIMULATION EVIDENCE',
      `Student: ${data.student}`,
      `Simulator: ${data.simulator}`,
      `Attempt: ${data.attempt}`,
      `Status: ${data.status}`,
      `Completion code: ${data.completionCode || 'Not issued'}`,
      '', 'OBJECTIVES',
      ...data.objectives.map(item => `${item.completed ? '[X]' : '[ ]'} ${item.title} | Hints: ${item.hintsRevealed} | Why: ${item.explanationViewed}`),
      '', 'ACTIVITY',
      ...data.events.map(event => `${event.at} | ${event.action}`)
    ].join('\n');
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `${state.scenario.id}-evidence.txt`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    render();
  }

  function render() {
    const scenario = state.scenario;
    root.innerHTML = `
      <div class="cs-cyber-heading">
        <p class="cs-cyber-eyebrow">CYBERSHARKS // ${escapeHtml(scenario.course)} // ${escapeHtml(scenario.category)}</p>
        <h1>${escapeHtml(scenario.title)}</h1>
        <p>${escapeHtml(scenario.description)}</p>
      </div>
      <div class="cs-cyber-layout">
        <aside class="cs-cyber-panel cs-cyber-sidebar" aria-label="Simulation objectives">
          <h2>Objectives <span>${state.completed.size}/${scenario.objectives.length}</span></h2>
          ${scenario.objectives.map((objective, index) => {
            const count = state.hints[index] || 0;
            const help = state.visibleHelp?.index === index ? state.visibleHelp.type : '';
            const unlocked = [objective.hint1, objective.hint2, objective.hint3].slice(0, count);
            return `
              <section class="cs-cyber-objective">
                <h3>${state.completed.has(index) ? '✓' : '○'} ${escapeHtml(objective.title)}</h3>
                <div class="cs-cyber-buttons">
                  <button type="button" data-hint="${index}">${count === 3 ? 'Review Hints' : `Hint ${count + 1}/3`}</button>
                  <button type="button" data-why="${index}">Why?</button>
                </div>
                ${help === 'hints' ? `<div class="cs-cyber-help">${unlocked.map((hint, i) => `
                  <p><strong>Hint ${i + 1}</strong> ${escapeHtml(hint)}</p>
                `).join('')}</div>` : ''}
                ${help === 'why' ? `<div class="cs-cyber-help"><strong>Why?</strong><p>${escapeHtml(objective.why)}</p></div>` : ''}
              </section>
            `;
          }).join('')}
          <div class="cs-cyber-buttons">
            <button type="button" data-export>Export Evidence</button>
            <button type="button" data-reset>Reset</button>
          </div>
          ${state.identity ? `<p class="cs-cyber-status">Evidence name locked: ${escapeHtml(state.identity)}</p>` : ''}
        </aside>
        <section class="cs-cyber-panel cs-cyber-workspace" aria-label="Scenario workspace">
          <h2>Investigation workspace</h2>
          <p class="cs-cyber-note">Fictional training environment. Select a finding or action for each objective. No real devices are affected.</p>
          <div class="cs-cyber-evidence">
            <h3>Scenario evidence</h3>
            ${scenario.id === 'incident-traffic-triage' ? '<pre>10.44.8.77 → 10.44.8.10 : TCP 21, 22, 80, 443, 3389\n10.44.8.25 → 10.44.8.10 : HTTP POST /login</pre>' : ''}
            ${scenario.id === 'subnet-planning' ? '<pre>Department: HR | Required hosts: 103\nProposed network: 172.22.3.0</pre>' : ''}
            ${scenario.id === 'ble-signal-observation' ? '<pre>BLE Beacon A | 1 m: -42 dBm | 8 m: -78 dBm</pre>' : ''}
            ${scenario.id === 'ethernet-cable-testing' ? '<pre>Cable tester wire map: 1→1, 2→2, 3→3, 4→—, 5→5, 6→6, 7→7, 8→8</pre>' : ''}
            ${scenario.id === 'security-posture-review' ? '<pre>Inventory: employee records server, lobby printer\nFinding: shared administrator account in use</pre>' : ''}
            ${scenario.id === 'attack-lifecycle-analysis' ? '<pre>Observed: public employee research → suspicious attachment → user report</pre>' : ''}
          </div>
          ${scenario.objectives.map((objective, index) => `
            <div class="cs-cyber-question">
              <h3>${index + 1}. ${escapeHtml(objective.title)}</h3>
              <div class="cs-cyber-options">
                ${scenario.choices.map(choice => `
                  <button type="button" data-choose="${index}" data-value="${escapeHtml(choice)}" ${state.completed.has(index) ? 'disabled' : ''}>${escapeHtml(choice)}</button>
                `).join('')}
              </div>
            </div>
          `).join('')}
          <p role="status" class="cs-cyber-status">${escapeHtml(state.message)}</p>
        </section>
      </div>
    `;
  }

  root.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.hasAttribute('data-hint')) showHint(Number(button.dataset.hint));
    if (button.hasAttribute('data-why')) showWhy(Number(button.dataset.why));
    if (button.hasAttribute('data-choose')) choose(Number(button.dataset.choose), button.dataset.value);
    if (button.hasAttribute('data-export')) downloadEvidence();
    if (button.hasAttribute('data-reset') && confirm('Reset this attempt and clear progress?')) {
      state.completed.clear();
      state.hints = {};
      state.explanations.clear();
      state.visibleHelp = null;
      state.events = [];
      state.identity = '';
      state.completedAt = null;
      state.code = '';
      state.attempt = crypto.randomUUID();
      state.message = '';
      render();
    }
  });

  document.addEventListener('cybersharks:export-evidence', event => {
    event.preventDefault();
    downloadEvidence();
  });

  fetch(root.dataset.scenario || 'scenario.json', { cache: 'no-cache' })
    .then(response => {
      if (!response.ok) throw new Error('Scenario unavailable');
      return response.json();
    })
    .then(scenario => {
      state.scenario = scenario;
      render();
    })
    .catch(error => {
      root.textContent = `Unable to load the scenario: ${error.message}`;
    });
})();
