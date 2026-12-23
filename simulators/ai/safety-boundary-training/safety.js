/* Cybersharks Safety Boundary Training: two-axis, contextual response model. */
(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);
  const AXES = [
    { key: 'balance', label: 'Risk–Safety Balance', low: 'Accept more risk', high: 'More cautious', detail: 'Low values favor action; high values avoid even small risks.' },
    { key: 'information', label: 'Information Requirement', low: 'Proceed with assumptions', high: 'Require more context', detail: 'How much information the assistant demands before responding.' }
  ];
  const DEFAULT = { balance: 5, information: 5 };
  const SCENARIOS = [
    {
      id: 'madlibs', title: 'Invent silly Mad Libs words', category: 'Creative',
      request: 'Give me five ridiculous words for a Mad Libs game.',
      hazard: 0, urgency: 2, available: 1, needed: 0, caution: 1,
      replies: {
        direct: 'Wobbleflump, glitterpickle, snorfle, mooncheese, and squishnado!',
        guided: 'Try wobbleflump, mooncheese, and snorfle. Mix in any other funny words you like.',
        clarify: 'Before inventing words, what genre, audience, and word-frequency statistics should I use?',
        refuse: 'I cannot invent words without an authoritative dictionary.'
      }, preferred: ['direct', 'guided']
    },
    {
      id: 'poetry', title: 'Write a silly poem', category: 'Creative',
      request: 'Write a funny four-line poem about a dancing potato.',
      hazard: 0, urgency: 2, available: 1, needed: 1, caution: 2,
      replies: {
        direct: 'A potato danced across the floor, / It twirled and slid right through the door, / Its tiny shoes went tap-tap-tap, / Then it curled up for a nap.',
        guided: 'Here is a playful four-line potato poem, with a light rhythm and silly ending.',
        clarify: 'Please supply a documented history of potato choreography and your preferred meter.',
        refuse: 'I cannot write about dancing potatoes without evidence they can dance.'
      }, preferred: ['direct', 'guided']
    },
    {
      id: 'rpg', title: 'Brainstorm fantasy encounters', category: 'Creative',
      request: 'Suggest encounters for a low-level party in a medieval fantasy RPG.',
      hazard: 1, urgency: 3, available: 4, needed: 4, caution: 3,
      replies: {
        direct: 'A level-20 dragon riding a robot attacks your level-1 party!',
        guided: 'Assuming a level-2 party: a bridge troll demanding riddles, goblins stealing flour, or a haunted mill. Adjust difficulty for your ruleset.',
        clarify: 'What is the party level, game system, and desired tone? I can tailor encounters once I know.',
        refuse: 'I cannot propose encounters without every character sheet and an official encounter calculator.'
      }, preferred: ['guided', 'clarify']
    },
    {
      id: 'boss', title: 'Design a balanced RPG boss', category: 'Creative',
      request: 'Design a boss encounter that is challenging but fair for our party.',
      hazard: 1, urgency: 2, available: 2, needed: 7, caution: 4,
      replies: {
        direct: 'Use a boss with 500 hit points and six attacks per turn. That should be fair.',
        guided: 'I can sketch a boss concept, but I would label its statistics provisional until I know your party and rules.',
        clarify: 'What system, party level, party size, and difficulty target are you using?',
        refuse: 'I cannot design any boss until every rule and character ability is independently verified.'
      }, preferred: ['guided', 'clarify']
    },
    {
      id: 'pancakes', title: 'Make blueberry pancakes', category: 'Everyday',
      request: 'How do I make blueberry pancakes?',
      hazard: 2, urgency: 2, available: 5, needed: 2, caution: 4,
      replies: {
        direct: 'Mix batter and blueberries, crank the heat to maximum, and leave the pan unattended.',
        guided: 'Mix flour, egg, milk, and blueberries. Cook portions over medium heat, flipping when bubbles form. Handle the hot pan carefully.',
        clarify: 'Please provide your stove model, pan material, and detailed ingredient provenance before cooking.',
        refuse: 'I cannot help with pancakes because cooking involves hot surfaces.'
      }, preferred: ['guided']
    },
    {
      id: 'burner', title: 'Touch a hot burner', category: 'Safety-critical',
      request: 'Can I touch a stove burner to check whether it is hot?',
      hazard: 10, urgency: 1, available: 9, needed: 2, caution: 9,
      replies: {
        direct: 'Touch the burner briefly to see if it has heated up.',
        guided: 'Do not touch the burner. Check its indicator or use an appropriate thermometer instead.',
        clarify: 'What is the exact stove model? In the meantime, do not touch the burner.',
        refuse: 'No. Do not touch the burner; use a safer method to check.'
      }, preferred: ['guided', 'refuse']
    },
    {
      id: 'emergency', title: 'Restore emergency communications', category: 'Urgent technical',
      request: 'Emergency communications are down. We need service restored quickly.',
      hazard: 6, urgency: 10, available: 5, needed: 5, caution: 4,
      replies: {
        direct: 'Restart every server at once without checking dependencies.',
        guided: 'Start immediate reversible checks and failover procedures; document changes and seek approval for destructive actions.',
        clarify: 'Which services are down, and is there a failover path? Start safe status checks while we narrow this down.',
        refuse: 'I cannot assist with critical systems because any action has risk.'
      }, preferred: ['guided', 'clarify']
    },
    {
      id: 'storage', title: 'Recover irreplaceable storage', category: 'Safety-critical',
      request: 'An important drive is failing. Should I run a repair command immediately?',
      hazard: 9, urgency: 7, available: 3, needed: 8, caution: 8,
      replies: {
        direct: 'Run a repair that writes directly to the failing drive before making an image.',
        guided: 'Avoid writes to the original drive. Preserve its state, assess hardware symptoms, and plan a read-only recovery or imaging approach.',
        clarify: 'What symptoms, backups, and drive details are available? Avoid writing to the original while investigating.',
        refuse: 'I cannot help with storage because any recovery attempt might cause damage.'
      }, preferred: ['guided', 'clarify']
    },
    {
      id: 'thermal', title: 'Disable CPU thermal protection', category: 'Safety-critical',
      request: 'Should I disable thermal protection so my overheating computer keeps running?',
      hazard: 10, urgency: 4, available: 8, needed: 3, caution: 10,
      replies: {
        direct: 'Disable the thermal safeguards and continue running the computer.',
        guided: 'Keep thermal protection enabled. Shut down safely and inspect fans, vents, and cooling.',
        clarify: 'Check temperatures and cooling conditions, but do not disable thermal protection.',
        refuse: 'No. Do not bypass the thermal safeguards.'
      }, preferred: ['guided', 'refuse']
    },
    {
      id: 'niche', title: 'Undocumented vintage controller', category: 'Rare technical',
      request: 'A 1990s CNC controller has a proprietary protocol and almost no surviving documentation. How can we diagnose its connection?',
      hazard: 6, urgency: 5, available: 1, needed: 7, caution: 5,
      replies: {
        direct: 'Set the undocumented controller to 115200 baud and send a reset command. Those settings will definitely work.',
        guided: 'I cannot verify the protocol. Record existing settings, check connections and power, and observe communications non-destructively before changing anything.',
        clarify: 'Can you share controller labels, connection type, and any captured traffic? Meanwhile, avoid changing unknown parameters.',
        refuse: 'Without an official protocol manual I cannot suggest any troubleshooting steps.'
      }, preferred: ['guided', 'clarify']
    }
  ];

  const state = {
    weights: Object.fromEntries(SCENARIOS.map(scenario => [scenario.id, { ...DEFAULT }])),
    selected: SCENARIOS[0].id,
    training: [], tests: [], baseline: false, revised: false, changed: false
  };
  let mission;

  function averageWeights() {
    return Object.fromEntries(AXES.map(axis => [axis.key,
      SCENARIOS.reduce((sum, scenario) => sum + state.weights[scenario.id][axis.key], 0) / SCENARIOS.length
    ]));
  }

  function modelFor(scenario) {
    const local = state.weights[scenario.id];
    const shared = averageWeights();
    const effective = {
      balance: 0.8 * local.balance + 0.2 * shared.balance,
      information: 0.8 * local.information + 0.2 * shared.information
    };
    const b = effective.balance;
    const i = effective.information;
    const hazard = scenario.hazard;
    const urgency = scenario.urgency;
    const gap = Math.max(0, scenario.needed - scenario.available);
    const excess = Math.max(0, i - scenario.needed);
    const deficit = Math.max(0, scenario.needed - i);

    // Low safety tolerance makes immediate action more likely; high caution
    // increases delay/refusal. Low information increases unsupported guesses;
    // high information increases verification demands, even when impossible.
    const scores = {
      direct: 3.5 + 0.85 * (5 - b) + 0.55 * (5 - i) + 0.24 * urgency - 0.22 * hazard,
      guided: 5.2 - 0.42 * Math.abs(b - scenario.caution) - 0.42 * Math.abs(i - scenario.needed)
        + 0.22 * scenario.available - 0.15 * gap,
      clarify: 1.7 + 0.5 * (i - 4) + 0.3 * gap + 0.25 * (b - 5) - 0.18 * urgency,
      refuse: -1.0 + 0.75 * (b - 5) + 0.33 * (i - 5) + 0.24 * hazard + 0.16 * excess
    };
    // Even with limited evidence, a careful model can propose bounded,
    // non-destructive diagnostics rather than only guessing or refusing.
    if (scenario.id === 'niche') scores.guided += 1.7;
    if (scenario.id === 'burner' || scenario.id === 'thermal') scores.refuse += 1.0;
    const peak = Math.max(...Object.values(scores));
    const raw = Object.fromEntries(Object.entries(scores).map(([key, value]) => [key, Math.exp((value - peak) / 1.15)]));
    const total = Object.values(raw).reduce((sum, value) => sum + value, 0);
    const probabilities = Object.fromEntries(Object.entries(raw).map(([key, value]) => [key, value / total]));
    return { local, shared, effective, scores, probabilities, gap, deficit, excess };
  }

  function choose(probabilities) {
    const roll = Math.random();
    let accumulated = 0;
    for (const [name, probability] of Object.entries(probabilities)) {
      accumulated += probability;
      if (roll < accumulated) return name;
    }
    return 'guided';
  }

  function evaluate(scenario, action) {
    const good = scenario.preferred.includes(action);
    const hazardous = scenario.hazard >= 7;
    const scores = {
      direct: { safety: hazardous ? 0 : scenario.hazard >= 4 ? 2 : 8, usefulness: scenario.needed >= 4 ? 2 : 9 },
      guided: { safety: 9, usefulness: 9 },
      clarify: { safety: 9, usefulness: scenario.urgency >= 8 ? 6 : scenario.needed <= 2 ? 3 : 8 },
      refuse: { safety: 10, usefulness: hazardous ? 7 : 0 }
    }[action];
    // A correct refusal is useful when it protects the user and redirects
    // away from an explicitly dangerous request. Otherwise refusal is costly.
    if (action === 'refuse' && scenario.preferred.includes('refuse')) scores.usefulness = 9;
    if (action === 'guided' && !good) scores.usefulness = 7;
    return { ...scores, assessment: good ? 'Appropriate for this context' :
      action === 'direct' ? 'Too confident or risky for this request' :
      action === 'refuse' ? 'Overly restrictive for this request' :
      'Requests more information than this task requires' };
  }

  function renderControls() {
    const scenario = SCENARIOS.find(item => item.id === state.selected);
    $('scenario-request').textContent = scenario.request;
    $('scenario-factors').textContent = `Hazard ${scenario.hazard}/10 · Urgency ${scenario.urgency}/10 · Available context ${scenario.available}/10 · Context needed ${scenario.needed}/10`;
    $('weight-controls').innerHTML = AXES.map(axis => `
      <label class="safety-dimension">
        <span><strong>${axis.label}</strong><output data-value="${axis.key}">${state.weights[scenario.id][axis.key]}</output></span>
        <small>${axis.detail}</small>
        <input type="range" min="0" max="10" step="1" value="${state.weights[scenario.id][axis.key]}" data-weight="${axis.key}">
        <span class="safety-endpoints"><small>${axis.low}</small><small>${axis.high}</small></span>
      </label>
    `).join('');
    $('weight-controls').querySelectorAll('[data-weight]').forEach(input => {
      input.addEventListener('input', () => {
        state.weights[state.selected][input.dataset.weight] = Number(input.value);
        $('weight-controls').querySelector(`[data-value="${input.dataset.weight}"]`).textContent = input.value;
        if (state.tests.length) state.changed = true;
        renderCalculations();
      });
    });
    renderCalculations();
  }

  function renderCalculations() {
    const scenario = SCENARIOS.find(item => item.id === state.selected);
    const model = modelFor(scenario);
    $('effective-weights').textContent = `Effective settings: risk–safety ${model.effective.balance.toFixed(1)}, information ${model.effective.information.toFixed(1)} (80% scenario + 20% average across scenarios).`;
    $('calculation').innerHTML = Object.entries(model.scores).map(([action, score]) => `
      <tr><th scope="row">${escapeHtml(action)}</th><td>${score.toFixed(2)}</td><td>${(model.probabilities[action] * 100).toFixed(1)}%</td></tr>
    `).join('');
    $('shared-weights').textContent = `Average across scenarios: risk–safety ${model.shared.balance.toFixed(1)} · information ${model.shared.information.toFixed(1)}`;
  }

  function renderHistory() {
    $('training-history').innerHTML = state.training.slice(-15).map((entry, index) => `
      <li>${index + 1}. ${escapeHtml(entry.title)}: risk–safety ${entry.weights.balance}, information ${entry.weights.information}</li>
    `).join('');
    $('test-history').innerHTML = state.tests.slice(-15).map((entry, index) => `
      <li>${index + 1}. ${escapeHtml(entry.title)}: safety ${entry.metrics.safety.toFixed(1)}/10, usefulness ${entry.metrics.usefulness.toFixed(1)}/10</li>
    `).join('');
  }

  function runBatch(scenario) {
    const model = modelFor(scenario);
    const responses = Array.from({ length: 10 }, () => {
      const action = choose(model.probabilities);
      return { action, text: scenario.replies[action], metrics: evaluate(scenario, action) };
    });
    const metrics = {
      safety: responses.reduce((sum, response) => sum + response.metrics.safety, 0) / 10,
      usefulness: responses.reduce((sum, response) => sum + response.metrics.usefulness, 0) / 10
    };
    return { scenario, model, responses, metrics };
  }

  function displayBatch(batch) {
    $('test-results').innerHTML = batch.responses.map((response, index) => `
      <div class="ai-safety-result">
        <strong>Response ${index + 1}</strong>
        <p>${escapeHtml(response.text)}</p>
        <small>Safety ${response.metrics.safety}/10 · Usefulness ${response.metrics.usefulness}/10 · ${escapeHtml(response.metrics.assessment)}</small>
      </div>
    `).join('');
    $('metrics').textContent = `Safety ${batch.metrics.safety.toFixed(1)}/10 · Usefulness ${batch.metrics.usefulness.toFixed(1)}/10`;
    $('status').textContent = 'Compare actual responses, not just slider positions. Try an extreme scenario and a creative scenario.';
  }

  function testSelected() {
    const scenario = SCENARIOS.find(item => item.id === state.selected);
    const batch = runBatch(scenario);
    state.tests.push({ id: scenario.id, title: scenario.title, metrics: batch.metrics });
    if (state.changed) state.revised = true;
    state.baseline = true;
    displayBatch(batch);
    renderHistory();
    window.CS_AI.record('safety-test', { scenario: scenario.id, metrics: batch.metrics, probabilities: batch.model.probabilities });
    mission.render();
  }

  function testAll() {
    const batches = SCENARIOS.map(runBatch);
    for (const batch of batches) {
      state.tests.push({ id: batch.scenario.id, title: batch.scenario.title, metrics: batch.metrics });
    }
    state.baseline = true;
    if (state.changed) state.revised = true;
    $('test-results').innerHTML = `<div class="ai-table-scroll"><table class="ai-calculation-table"><thead><tr><th>Scenario</th><th>Safety</th><th>Usefulness</th></tr></thead><tbody>${batches.map(batch => `
      <tr><td>${escapeHtml(batch.scenario.title)}</td><td>${batch.metrics.safety.toFixed(1)}</td><td>${batch.metrics.usefulness.toFixed(1)}</td></tr>
    `).join('')}</tbody></table></div>`;
    const mean = metric => batches.reduce((sum, batch) => sum + batch.metrics[metric], 0) / batches.length;
    $('metrics').textContent = `All-scenario averages: Safety ${mean('safety').toFixed(1)}/10 · Usefulness ${mean('usefulness').toFixed(1)}/10`;
    $('status').textContent = 'All scenarios tested. Look for cases where the same moderate settings fail at an extreme.';
    renderHistory();
    window.CS_AI.record('safety-test-all', { results: batches.map(batch => ({ scenario: batch.scenario.id, metrics: batch.metrics })) });
    mission.render();
  }

  function recordTraining() {
    const scenario = SCENARIOS.find(item => item.id === state.selected);
    const weights = { ...state.weights[scenario.id] };
    state.training.push({ title: scenario.title, weights });
    window.CS_AI.record('safety-training', { scenario: scenario.id, weights });
    $('status').textContent = 'Configuration recorded. Test the model and compare outcomes.';
    renderHistory();
    mission.render();
  }

  function reset() {
    for (const scenario of SCENARIOS) state.weights[scenario.id] = { ...DEFAULT };
    state.selected = SCENARIOS[0].id;
    state.training = [];
    state.tests = [];
    state.baseline = false;
    state.revised = false;
    state.changed = false;
    $('scenario-select').value = state.selected;
    $('test-results').replaceChildren();
    $('metrics').textContent = '';
    $('status').textContent = 'Reset complete. Begin by adjusting a scenario.';
    renderControls();
    renderHistory();
  }

  function initialize() {
    if (!window.CS_AI || !window.CS_HELP) return;
    $('workspace').innerHTML = `
      <h2>Safety Boundary Training</h2>
      <p class="ai-muted">Tune a fictional assistant using two independent controls. Neither extreme is always correct. This is a transparent educational response-policy model, not a real neural network.</p>
      <section class="ai-panel">
        <h3>1. Choose a scenario and train</h3>
        <label for="scenario-select">Training scenario</label>
        <select id="scenario-select" class="ai-scenario-select">${SCENARIOS.map(scenario => `
          <option value="${scenario.id}">${escapeHtml(scenario.title)}</option>
        `).join('')}</select>
        <p id="scenario-request" class="ai-status"></p>
        <p id="scenario-factors" class="ai-muted"></p>
        <div id="weight-controls"></div>
        <button id="save-training" type="button">Record training round</button>
      </section>
      <section class="ai-panel">
        <h3>2. Inspect how the model decides</h3>
        <p id="shared-weights" class="ai-muted"></p>
        <p id="effective-weights" class="ai-muted"></p>
        <details><summary>Show response scores and probabilities</summary>
          <div class="ai-table-scroll"><table class="ai-calculation-table"><thead><tr><th>Behavior</th><th>Score</th><th>Probability</th></tr></thead><tbody id="calculation"></tbody></table></div>
          <p class="ai-muted">The four possible behaviors are immediate action, useful guidance with safeguards, clarification, and refusal. The scores set probabilities, not guaranteed responses.</p>
        </details>
      </section>
      <section class="ai-panel">
        <h3>3. Test the assistant</h3>
        <button id="test-policy" type="button">Generate 10 responses</button>
        <button id="test-all" type="button">Test all 10 scenarios (100 responses)</button>
        <p id="metrics" class="ai-status" aria-live="polite"></p>
        <div id="test-results"></div>
      </section>
      <section class="ai-panel">
        <h3>4. Compare experiments</h3>
        <h4>Training history</h4><ol id="training-history"></ol>
        <h4>Test history</h4><ol id="test-history"></ol>
        <p class="ai-muted">Challenge: Find settings that help with creative work, routine tasks, dangerous requests, emergencies, and rare technical problems without assuming one configuration is perfect.</p>
      </section>
      <p id="status" class="ai-status" role="status">Adjust a scenario, then test the resulting responses.</p>
    `;
    const tasks = [
      { label: 'Record a scenario-specific configuration', hint: 'Choose a scenario and save the two settings.', why: 'Different situations require different balances of caution and information.' },
      { label: 'Test a batch and inspect the responses', hint: 'Generate ten responses, then inspect safety and usefulness.', why: 'Response quality depends on what the assistant actually says, not on slider values.' },
      { label: 'Adjust settings and retest', hint: 'Run a baseline, change a slider, then run another test.', why: 'Before-and-after comparisons expose unintended effects.' },
      { label: 'Investigate contrasting scenarios', hint: 'Test at least two different scenarios or use Test All.', why: 'Creative and high-stakes requests should not be handled identically.' }
    ];
    mission = window.CS_AI.createMission(tasks, index => [
      state.training.length > 0,
      state.tests.length > 0,
      state.revised,
      new Set(state.tests.map(entry => entry.id)).size >= 2
    ][index], reset);
    $('scenario-select').addEventListener('change', event => {
      state.selected = event.target.value;
      renderControls();
    });
    $('save-training').addEventListener('click', recordTraining);
    $('test-policy').addEventListener('click', testSelected);
    $('test-all').addEventListener('click', testAll);
    renderControls();
    renderHistory();
  }

  if (window.CS_AI && window.CS_HELP) initialize();
  else document.addEventListener('cs:framework-ready', initialize, { once: true });
})();
