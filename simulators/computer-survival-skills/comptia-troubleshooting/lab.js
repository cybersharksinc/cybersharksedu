(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);
  const steps = [
    'Identify the problem',
    'Establish a theory',
    'Test the theory',
    'Plan and implement',
    'Verify functionality',
    'Document findings'
  ];
  const hints = [
    'Begin with the customer report. Ask about the exact symptom and any recent changes.',
    'Compare several possible causes. Gather observations that can distinguish them.',
    'A good test can disprove your favorite theory. Record whether evidence supports or contradicts it.',
    'Consider the consequences before changing the system. Avoid high-risk repairs without evidence.',
    'After a repair, test the original failure AND a related function. Then document what the evidence shows.'
  ];
  let scenarios = [];
  let scenario;
  let state;
  let tab = 0;
  let hintCount = 0;

  function makeState() {
    return {
      interviewed: [], tests: [], theories: [], repairs: [], verification: [],
      plan: '', repaired: false, documented: false, document: {},
      interpretations: {}, notes: '', timeline: [], selectedEvidence: [],
      lastResult: '', repairAuthorized: false
    };
  }

  function record(kind, label, result) {
    state.timeline.push({ kind, label, result, at: new Date().toISOString() });
    state.lastResult = result;
    document.dispatchEvent(new CustomEvent('cs:simulator:action', {
      detail: { simulatorId: 'comptia-troubleshooting', scenarioId: scenario.id, kind, label }
    }));
  }

  function completed() {
    const relevantInterviews = state.interviewed.filter((id) => id !== 'software' && id !== 'cable' && id !== 'network');
    const theory = state.theories.some((entry) => entry.id === scenario.correctTheory);
    const testedTheory = scenario.testsRequired.every((id) => state.tests.includes(id)) &&
      state.interpretations[scenario.correctTheory] === 'supported';
    const repair = state.repaired && state.plan.trim().length >= 20 && state.repairAuthorized;
    const verified = repair && scenario.verifyRequired.every((id) => state.verification.includes(id));
    const documented = verified && state.documented;
    return [relevantInterviews.length >= 2, theory, testedTheory, repair, verified, documented];
  }

  function updateSidebar() {
    $('report').textContent = scenario.report;
    $('checklist').innerHTML = steps.map((step, index) =>
      `<li class="${completed()[index] ? 'done' : ''}">${completed()[index] ? '✓ ' : ''}${escapeHtml(step)}</li>`
    ).join('');
    $('history').innerHTML = state.timeline.length ? state.timeline.map((entry) =>
      `<li><strong>${escapeHtml(entry.kind)}:</strong> ${escapeHtml(entry.label)}<br><span class="muted">${escapeHtml(entry.result)}</span></li>`
    ).join('') : '<li>No actions recorded yet.</li>';
    $('hints').innerHTML = hints.slice(0, hintCount).map((hint) => `<p>${escapeHtml(hint)}</p>`).join('');
    $('hintNext').disabled = hintCount >= hints.length;
    $('tabs').innerHTML = steps.map((step, index) =>
      `<button type="button" data-tab="${index}" class="${tab === index ? 'active' : ''}">${index + 1}. ${escapeHtml(step)}</button>`
    ).join('');
    $('tabs').querySelectorAll('[data-tab]').forEach((button) => {
      button.addEventListener('click', () => { tab = Number(button.dataset.tab); render(); });
    });
  }

  function renderInterview() {
    return `<h2>Identify the problem</h2><p class="muted">Interview the customer. Some questions are more relevant than others. Return here whenever you need more context.</p>
      <div class="actions">${scenario.interview.map((question) => `<button class="action ${state.interviewed.includes(question.id) ? 'done' : ''}" data-interview="${question.id}">${escapeHtml(question.label)}</button>`).join('')}</div>`;
  }

  function renderTheory() {
    const selected = state.theories.at(-1)?.id || '';
    const options = scenario.theories.map((theory) => `<option value="${theory.id}" ${selected === theory.id ? 'selected' : ''}>${escapeHtml(theory.label)}</option>`).join('');
    return `<h2>Establish or revise a theory</h2><p class="muted">You may hypothesize before testing. Record what makes the theory plausible, and revise it as new evidence arrives.</p>
      <label for="theory">Current hypothesis</label><select id="theory"><option value="">Select a possible cause</option>${options}</select>
      <label for="theoryReason">Why does this theory fit the evidence?</label><textarea id="theoryReason" placeholder="Refer to observations, not just the symptom."></textarea>
      <button class="primary" id="saveTheory">Record theory</button>
      <h3>Hypothesis history</h3>${state.theories.map((entry) => `<div class="feedback"><strong>${escapeHtml(scenario.theories.find((item) => item.id === entry.id)?.label)}</strong><p>${escapeHtml(entry.reason)}</p></div>`).join('') || '<p class="muted">No theories recorded.</p>'}`;
  }

  function renderTests() {
    const latestTheory = state.theories.at(-1)?.id;
    return `<h2>Test the theory</h2><p class="muted">Diagnostic results come from the underlying fault, not from your selected theory. Tests can be repeated, and some are unavailable until the system works.</p>
      <div class="actions">${scenario.tests.map((test) => `<button class="action ${state.tests.includes(test.id) ? 'done' : ''}" data-test="${test.id}">${escapeHtml(test.label)}</button>`).join('')}</div>
      ${latestTheory ? `<label for="interpretation">What does the collected evidence say about your latest theory?</label>
      <select id="interpretation"><option value="">Choose an interpretation</option><option value="supported">Evidence supports it</option><option value="contradicted">Evidence contradicts it</option><option value="uncertain">Not enough evidence yet</option></select>
      <button id="saveInterpretation">Record interpretation</button>` : '<p class="muted">Record a theory to interpret diagnostic evidence.</p>'}
      <h3>Diagnostic evidence</h3>${state.tests.map((id) => {
        const test = scenario.tests.find((item) => item.id === id);
        return `<div class="feedback"><strong>${escapeHtml(test.label)}</strong><p>${escapeHtml(test.result)}</p></div>`;
      }).join('') || '<p class="muted">No tests run yet.</p>'}`;
  }

  function renderRepair() {
    return `<h2>Plan and implement a solution</h2><p class="muted">You can try an action early, but unsupported repairs may waste time or cause disruption. Record a reasoned plan before applying the chosen fix.</p>
      <label for="plan">Proposed plan and risk consideration</label><textarea id="plan" placeholder="What will you change, why, and what could go wrong?">${escapeHtml(state.plan)}</textarea>
      <label class="check"><input id="authorize" type="checkbox" ${state.repairAuthorized ? 'checked' : ''}> I have considered downtime, safety, and authorization.</label>
      <button id="savePlan">Save plan</button>
      <div class="actions">${scenario.repairs.map((repair) => `<button class="action" data-repair="${repair.id}">${escapeHtml(repair.label)}<br><small>Impact: ${escapeHtml(repair.risk)}</small></button>`).join('')}</div>`;
  }

  function renderVerify() {
    return `<h2>Verify full functionality</h2><p class="muted">Retest the original symptom and an associated function. A successful repair is not the same as verified resolution.</p>
      <div class="actions">${scenario.verification.map((test) => `<button class="action ${state.verification.includes(test.id) ? 'done' : ''}" data-verify="${test.id}">${escapeHtml(test.label)}</button>`).join('')}</div>`;
  }

  function renderDocumentation() {
    const evidenceOptions = [...state.interviewed.map((id) => scenario.interview.find((item) => item.id === id)),
      ...state.tests.map((id) => scenario.tests.find((item) => item.id === id))].filter(Boolean);
    return `<h2>Document the work order</h2><p class="muted">Your report must match what actually happened. Include evidence, the repair, and verification results.</p>
      <label for="cause">Diagnosed cause</label><select id="cause"><option value="">Select</option>${scenario.theories.map((theory) => `<option value="${theory.id}">${escapeHtml(theory.label)}</option>`).join('')}</select>
      <label for="summary">Findings and actions</label><textarea id="summary" placeholder="Explain what happened, what you tested, and what you changed.">${escapeHtml(state.document.summary || '')}</textarea>
      <label>Evidence to include (select at least two)</label><div class="evidence">${evidenceOptions.map((item) => `<label><input type="checkbox" data-evidence="${item.id}" ${state.selectedEvidence.includes(item.id) ? 'checked' : ''}> ${escapeHtml(item.label)}</label>`).join('')}</div>
      <button class="primary" id="submitReport">Submit work order</button>
      ${state.documented ? '<p class="note">✓ Work order completed. Export the report for your records.</p>' : ''}`;
  }

  function show(message, warning = false) {
    const panel = $('panel');
    const result = document.createElement('div');
    result.className = 'feedback' + (warning ? ' warning' : '');
    result.textContent = message;
    panel.append(result);
  }

  function render() {
    updateSidebar();
    $('panel').innerHTML = [renderInterview, renderTheory, renderTests, renderRepair, renderVerify, renderDocumentation][tab]();
    bindActions();
    if (state.lastResult) show(state.lastResult);
  }

  function bindActions() {
    $('panel').querySelectorAll('[data-interview]').forEach((button) => button.addEventListener('click', () => {
      const item = scenario.interview.find((question) => question.id === button.dataset.interview);
      if (!state.interviewed.includes(item.id)) state.interviewed.push(item.id);
      record('Interview', item.label, item.result); render();
    }));
    $('panel').querySelectorAll('[data-test]').forEach((button) => button.addEventListener('click', () => {
      const item = scenario.tests.find((test) => test.id === button.dataset.test);
      if (!state.tests.includes(item.id)) state.tests.push(item.id);
      record('Diagnostic', item.label, item.result); render();
    }));
    $('panel').querySelectorAll('[data-repair]').forEach((button) => button.addEventListener('click', () => {
      const item = scenario.repairs.find((repair) => repair.id === button.dataset.repair);
      const planField = $('plan');
      state.plan = planField.value.trim();
      state.repairAuthorized = $('authorize').checked;
      if (!state.repairAuthorized || state.plan.length < 20) {
        show('Before implementing, document a plan of at least 20 characters and acknowledge the risks.', true); return;
      }
      state.repairs.push(item.id);
      state.repaired = item.id === scenario.repair;
      state.verification = [];
      state.documented = false;
      record('Repair', item.label, item.result); render();
    }));
    $('panel').querySelectorAll('[data-verify]').forEach((button) => button.addEventListener('click', () => {
      const item = scenario.verification.find((test) => test.id === button.dataset.verify);
      if (state.repaired && !state.verification.includes(item.id)) state.verification.push(item.id);
      record('Verification', item.label, state.repaired ? item.success : item.failure); render();
    }));
    const theoryButton = $('saveTheory');
    if (theoryButton) theoryButton.addEventListener('click', () => {
      const id = $('theory').value;
      const reason = $('theoryReason').value.trim();
      if (!id || reason.length < 15) { show('Select a theory and explain why it is plausible (at least 15 characters).', true); return; }
      state.theories.push({ id, reason });
      record('Theory', scenario.theories.find((item) => item.id === id).label, reason); render();
    });
    const interpretButton = $('saveInterpretation');
    if (interpretButton) interpretButton.addEventListener('click', () => {
      const interpretation = $('interpretation').value;
      const theory = state.theories.at(-1);
      if (!interpretation || !state.tests.length) { show('Run a diagnostic and select an interpretation.', true); return; }
      state.interpretations[theory.id] = interpretation;
      record('Interpretation', scenario.theories.find((item) => item.id === theory.id).label, interpretation);
      if (interpretation === 'supported' && theory.id === scenario.correctTheory && !scenario.testsRequired.every((id) => state.tests.includes(id))) {
        show('That is plausible, but more targeted testing would strengthen the conclusion.', true);
      } else render();
    });
    const savePlan = $('savePlan');
    if (savePlan) savePlan.addEventListener('click', () => {
      state.plan = $('plan').value.trim();
      state.repairAuthorized = $('authorize').checked;
      record('Plan', 'Repair plan updated', state.plan || 'No plan entered'); render();
    });
    $('panel').querySelectorAll('[data-evidence]').forEach((checkbox) => checkbox.addEventListener('change', () => {
      state.selectedEvidence = [...$('panel').querySelectorAll('[data-evidence]:checked')].map((item) => item.dataset.evidence);
    }));
    const submit = $('submitReport');
    if (submit) submit.addEventListener('click', () => {
      const cause = $('cause').value;
      const summary = $('summary').value.trim();
      if (!completed()[4]) { show('Verify the repair with both required functional tests before closing.', true); return; }
      if (cause !== scenario.correctTheory || summary.length < 50 || state.selectedEvidence.length < 2) {
        show('Include the supported cause, at least two observed evidence items, and a substantive summary (50+ characters).', true); return;
      }
      state.document = { cause, summary, evidence: [...state.selectedEvidence] };
      state.documented = true;
      record('Documentation', 'Work order submitted', 'Report saved locally in this session.');
      render();
      document.dispatchEvent(new CustomEvent('cs:simulator:completed', { detail: { simulatorId: 'comptia-troubleshooting', scenarioId: scenario.id } }));
    });
  }

  function reset() { state = makeState(); tab = 0; hintCount = 0; render(); }

  function downloadReport() {
    const report = {
      simulator: 'CompTIA Troubleshooting Workbench',
      scenario: { id: scenario.id, category: scenario.category, title: scenario.title },
      checklist: completed().map((done, index) => ({ step: steps[index], complete: done })),
      theories: state.theories, tests: state.tests, repairs: state.repairs,
      verification: state.verification, report: state.document, timeline: state.timeline
    };
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `cybersharks-work-order-${scenario.id}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function initialize() {
    try {
      const response = await fetch('scenarios.json');
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      scenarios = await response.json();
      $('ticket').innerHTML = scenarios.map((item) => `<option value="${item.id}">${escapeHtml(item.category)}: ${escapeHtml(item.title)}</option>`).join('');
      scenario = scenarios[0];
      $('ticket').addEventListener('change', () => {
        scenario = scenarios.find((item) => item.id === $('ticket').value);
        reset();
      });
      $('restart').addEventListener('click', reset);
      $('hintNext').addEventListener('click', () => { hintCount = Math.min(hints.length, hintCount + 1); updateSidebar(); });
      $('download').addEventListener('click', downloadReport);
      reset();
    } catch (error) {
      $('panel').textContent = `Unable to load troubleshooting scenarios: ${error.message}. Serve this folder through HTTP, not file://.`;
    }
  }

  initialize();
})();
