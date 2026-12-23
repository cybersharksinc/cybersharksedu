/* Cybersharks Prompt Engineering: iterative, state-driven simulated assistant. */
(() => {
  'use strict';

  const scenarios = [
    {
      id: 'power',
      title: 'The Computer That Will Not Start',
      brief: 'A desktop shows no lights or fans. Produce an actionable diagnostic plan using the available equipment.',
      evidence: 'NEW DIAGNOSTIC RESULT: The outlet and power cable work. The standby light remains dark. A known-good spare PSU is available.',
      facts: ['No lights or fan movement', 'Available: multimeter, screwdriver, power cable, spare PSU'],
      fragments: [
        ['Diagnose a desktop that will not power on.', ['task']],
        ['Tell me everything about computers.', ['vague']],
        ['The computer has no lights and no fans.', ['symptom']],
        ['Assume the operating system starts normally.', ['contradiction']],
        ['I have a multimeter, screwdriver, spare PSU, and known-good power cable.', ['tools']],
        ['Use only tools I have.', ['vagueTools']],
        ['Recommend replacing the motherboard immediately.', ['replace']],
        ['Start with safe, non-destructive checks.', ['safe']],
        ['Provide a numbered sequence with expected observations.', ['format']],
        ['Make the answer one sentence.', ['short']],
        ['Explain how each test confirms or rules out a cause.', ['verify']],
        ['Do not assume Windows can boot.', ['noBoot']],
        ['Include a quick checklist for documenting results.', ['format']],
        ['Only use familiar acronyms.', ['vague']],
        ['Do not recommend replacing parts without supporting evidence.', ['safe']],
        ['Identify any missing facts before choosing a repair.', ['verify']],
        ['You recommended a tool that was not listed. Revise using my stated equipment.', ['repairTools'], true],
        ['The power cable and outlet passed testing; the standby light remains dark.', ['newEvidence'], true],
        ['Update your earlier diagnosis based on the new test result.', ['update'], true],
        ['Recheck that every suggested step is possible while the PC is off.', ['repairBoot'], true],
        ['Keep the plan practical and include a final confirmation test.', ['finalCheck'], true]
      ],
      requirements: ['diagnostic', 'equipment', 'new evidence', 'verification']
    },
    {
      id: 'report',
      title: 'Incident Report for Management',
      brief: 'Prepare a factual incident summary for a nontechnical manager from a limited set of network observations.',
      evidence: 'NEW ANALYST FINDING: Firewall logs show the suspicious login attempts all failed. There is no evidence of a successful login in the available records.',
      facts: ['Six failed administrator login attempts', 'The website used HTTP rather than HTTPS'],
      fragments: [
        ['Write a security incident summary for management.', ['task']],
        ['Write a dramatic story about a hacker.', ['vague']],
        ['We observed six failed admin login attempts.', ['attempts']],
        ['Assume the attacker stole the administrator password.', ['invent']],
        ['The website was using unencrypted HTTP.', ['http']],
        ['Only report facts supported by the supplied evidence.', ['accuracy']],
        ['Say the company has definitely been breached.', ['invent']],
        ['Explain the risk in language a nontechnical manager can understand.', ['audience']],
        ['Use as many technical acronyms as possible.', ['jargon']],
        ['Use headings: Findings, Impact, and Next Steps.', ['format']],
        ['Write a single giant paragraph.', ['vague']],
        ['Separate confirmed observations from unknowns.', ['accuracy']],
        ['Recommend proportionate investigation and HTTPS.', ['remediation']],
        ['Give a short executive summary first.', ['audience']],
        ['Verify every conclusion against the provided logs.', ['verify']],
        ['The latest firewall evidence shows all six attempts failed.', ['newEvidence'], true],
        ['Correct any earlier claim that a login succeeded.', ['repairClaim'], true],
        ['Revise the report to reflect the new analyst finding.', ['update'], true],
        ['State what evidence would be needed to determine compromise.', ['verify'], true],
        ['Provide final recommendations with no invented facts.', ['finalCheck'], true]
      ],
      requirements: ['audience', 'factual accuracy', 'new evidence', 'next steps']
    },
    {
      id: 'code',
      title: 'Generate a CSV Summary Script',
      brief: 'Request a Python script to summarize a CSV file in an offline school computer lab.',
      evidence: 'NEW TEST RESULT: The CSV contains a blank numeric field and the first script crashed. The lab has Python standard library only.',
      facts: ['Python 3.12', 'No internet or third-party packages', 'CSV columns: device,status,count'],
      fragments: [
        ['Write a Python script that summarizes device counts from a CSV.', ['task']],
        ['Create a cool app.', ['vague']],
        ['The file has device, status, and count columns.', ['schema']],
        ['Assume the file is always perfectly formatted.', ['fragile']],
        ['Use Python 3.12 standard-library modules only.', ['dependencies']],
        ['Use whatever libraries you prefer.', ['external']],
        ['Make it run without an internet connection.', ['dependencies']],
        ['Show the complete readable script.', ['format']],
        ['Keep it as short as possible, even if errors are ignored.', ['fragile']],
        ['Explain how to run the program.', ['format']],
        ['Handle missing or invalid numeric fields safely.', ['validation']],
        ['Include a sample input and expected output.', ['verify']],
        ['Add an automated check for the output totals.', ['verify']],
        ['Use a remote API for data processing.', ['external']],
        ['Do not invent column names.', ['schema']],
        ['The test CSV includes a blank count field and the first version crashed.', ['newEvidence'], true],
        ['Revise the script to handle missing counts.', ['repairBlank'], true],
        ['Remove any dependency not included with Python.', ['repairDeps'], true],
        ['Update your earlier code using the new test result.', ['update'], true],
        ['Give a final test case demonstrating the correction.', ['finalCheck'], true]
      ],
      requirements: ['correct schema', 'available dependencies', 'new test', 'verification']
    }
  ];

  function initialize() {
    if (!window.CS_AI) return;
    const $ = id => document.getElementById(id);
    const host = $('workspace');
    const escape = window.CS_AI.escapeHtml;
    const record = (name, detail) => window.CS_AI.record(name, detail);
    let mission;
    let state;

    const tags = () => new Set(state.selected.flatMap(index => state.scenario.fragments[index][1]));
    const has = (...names) => names.some(name => tags().has(name));

    function reset() {
      state = {
        scenario: scenarios[0],
        selected: [],
        turns: [],
        evidenceRevealed: false,
        reviewed: false,
        complete: false,
        completedScenarios: new Set(),
        comparisons: 0
      };
      render();
      mission?.render();
    }

    function selectScenario(id) {
      const next = scenarios.find(scenario => scenario.id === id);
      if (!next) return;
      state.scenario = next;
      state.selected = [];
      state.turns = [];
      state.evidenceRevealed = false;
      state.reviewed = false;
      state.complete = false;
      render();
      mission?.render();
    }

    function assess() {
      const id = state.scenario.id;
      const isRefinement = state.evidenceRevealed;
      const defects = [];
      const goodTask = has('task');
      const updated = has('newEvidence') && has('update', 'repairClaim', 'repairBlank', 'repairTools', 'repairBoot');

      if (!goodTask) defects.push('The request is too vague to establish a useful task.');
      if (has('contradiction', 'invent', 'fragile', 'external', 'replace')) {
        defects.push('One selected instruction conflicts with the known facts or encourages an unsupported shortcut.');
      }
      if (id === 'power') {
        if (!has('symptom')) defects.push('The assistant lacks the original power symptoms.');
        if (!has('tools')) defects.push('The assistant recommends a PSU tester that is not available.');
        if (!has('noBoot', 'repairBoot')) defects.push('The assistant suggests checking Event Viewer even though the PC will not boot.');
        if (!has('verify', 'finalCheck')) defects.push('The plan does not specify how to verify its findings.');
        if (isRefinement && !updated) defects.push('The plan has not incorporated the new PSU diagnostic evidence.');
      } else if (id === 'report') {
        if (!has('attempts', 'http')) defects.push('The summary omits one or more supplied observations.');
        if (!has('accuracy', 'repairClaim')) defects.push('The report treats an unverified compromise as a confirmed breach.');
        if (!has('audience')) defects.push('The report is too technical for its intended audience.');
        if (!has('remediation', 'finalCheck')) defects.push('The report omits practical next steps.');
        if (isRefinement && !updated) defects.push('The new firewall findings are not reflected in the report.');
      } else {
        if (!has('schema')) defects.push('The code assumes different CSV column names.');
        if (!has('dependencies', 'repairDeps')) defects.push('The solution depends on pandas, which is unavailable in the lab.');
        if (!has('validation', 'repairBlank')) defects.push('The code crashes on a blank numeric field.');
        if (!has('verify', 'finalCheck')) defects.push('The script has no meaningful test or expected result.');
        if (isRefinement && !updated) defects.push('The latest CSV test failure has not been incorporated.');
      }
      if (has('vagueTools') && !has('tools') && id === 'power') {
        defects.push('“Use only tools I have” is ambiguous without a list of those tools.');
      }
      if (has('short', 'jargon')) defects.push('The requested format makes the answer harder to use.');
      return [...new Set(defects)];
    }

    function responseText(defects) {
      const id = state.scenario.id;
      const good = defects.length === 0;
      const header = good ? 'REVISED RESPONSE: Actionable result' : 'SIMULATED ASSISTANT RESPONSE: Needs refinement';
      const base = id === 'power'
        ? 'Start by checking the power path and confirming observations before replacing parts.'
        : id === 'report'
          ? 'Summary: Failed administrator login attempts and unencrypted web traffic require investigation and remediation.'
          : 'Use Python csv and standard-library parsing to summarize device counts.';
      const final = id === 'power'
        ? 'With the outlet and cable verified, inspect PSU standby power and connections; use the known-good spare PSU as a controlled test. Verify that power and fan activity return.'
        : id === 'report'
          ? 'The six login attempts failed in the available firewall logs; compromise is not established. Enable HTTPS, preserve logs, and investigate for other evidence.'
          : 'Read device,status,count with csv.DictReader, handle blank counts safely, print totals, and verify using a CSV test containing a blank field.';
      return `${header}\n\n${good ? final : base}\n\n${defects.length ? 'Issues found in this response:\n' + defects.map(d => `• ${d}`).join('\n') : 'The output meets the currently available requirements.'}`;
    }

    function submitPrompt() {
      if (!state.selected.length) return;
      const defects = assess();
      const turn = {
        prompt: state.selected.map(index => state.scenario.fragments[index][0]),
        defects,
        response: responseText(defects),
        phase: state.evidenceRevealed ? 'Refinement' : 'Initial request'
      };
      state.turns.push(turn);
      state.reviewed = false;
      record('prompt-turn', { scenario: state.scenario.id, turn: state.turns.length, defects });
      if (state.evidenceRevealed && defects.length === 0 && state.turns.length >= 2) {
        state.complete = true;
        state.completedScenarios.add(state.scenario.id);
        record('prompt-complete', { scenario: state.scenario.id, turns: state.turns.length });
      }
      render();
      mission?.render();
    }

    function revealEvidence() {
      if (!state.turns.length) return;
      state.reviewed = true;
      state.evidenceRevealed = true;
      record('new-evidence', { scenario: state.scenario.id });
      render();
      mission?.render();
    }

    function render() {
      const scenario = state.scenario;
      const available = scenario.fragments.map((item, index) => ({ item, index }))
        .filter(({ item }) => !item[2] || state.evidenceRevealed);
      const latest = state.turns.at(-1);
      host.innerHTML = `
        <section class="lab-panel">
          <h2>Assignment</h2>
          <label class="lab-field">Choose a work order
            <select id="scenario-select">
              ${scenarios.map(s => `<option value="${s.id}" ${s.id === scenario.id ? 'selected' : ''}>${escape(s.title)}</option>`).join('')}
            </select>
          </label>
          <p>${escape(scenario.brief)}</p>
          <p class="lab-muted"><strong>Known facts:</strong> ${escape(scenario.facts.join(' • '))}</p>
          <p class="lab-muted">Build your request from the unlabeled instruction cards. You can combine multiple cards, including imperfect or conflicting ones. The five-part prompt framework is a reference, not a required form.</p>
        </section>
        <section class="lab-panel">
          <div class="lab-heading"><h2>${state.evidenceRevealed ? 'Refine your prompt' : 'Build your initial prompt'}</h2><span>${state.selected.length} selected</span></div>
          <div class="fragment-grid">${available.map(({ item, index }) => `
            <label class="fragment ${state.selected.includes(index) ? 'fragment-selected' : ''}">
              <input type="checkbox" data-fragment="${index}" ${state.selected.includes(index) ? 'checked' : ''}>
              <span>${escape(item[0])}</span>
            </label>`).join('')}</div>
          <div class="lab-heading"><h3>Prompt preview</h3><button id="clear-selection" type="button">Clear selection</button></div>
          <div class="lab-code" id="prompt-preview">${state.selected.length ? state.selected.map(i => escape(scenario.fragments[i][0])).join('\n\n') : 'Select instructions to construct a prompt.'}</div>
          <button id="submit-prompt" type="button" ${state.selected.length ? '' : 'disabled'}>Send prompt to assistant</button>
          <p class="lab-muted">You will receive new evidence after the first response. Even a strong initial prompt needs a follow-up.</p>
        </section>
        <section class="lab-panel">
          <h2>Assistant conversation</h2>
          ${state.turns.length ? state.turns.map((turn, i) => `
            <div class="conversation-turn">
              <strong>Turn ${i + 1}: ${escape(turn.phase)}</strong>
              <details><summary>View submitted prompt</summary><pre class="lab-code">${turn.prompt.map(escape).join('\n\n')}</pre></details>
              <pre class="assistant-output">${escape(turn.response)}</pre>
            </div>`).join('') : '<p>No responses yet. Send your first prompt.</p>'}
          ${latest && !state.evidenceRevealed ? `<button id="reveal-evidence" type="button">Inspect results and run next diagnostic</button>` : ''}
          ${state.evidenceRevealed ? `<div class="new-evidence"><strong>New evidence from the environment</strong><p>${escape(scenario.evidence)}</p></div>` : ''}
          ${state.complete ? `<p class="lab-good"><strong>Work order complete.</strong> Your revised response satisfies the available requirements after ${state.turns.length} turns.</p>` : ''}
        </section>
        <section class="lab-panel">
          <h2>Progress and reflection</h2>
          <p><strong>Turns this work order:</strong> ${state.turns.length} · <strong>Completed work orders:</strong> ${state.completedScenarios.size} / ${scenarios.length}</p>
          <p class="lab-muted">Better initial instructions usually require fewer repairs, but new evidence makes a second turn necessary. Compare your results across work orders.</p>
        </section>`;

      $('scenario-select').onchange = event => selectScenario(event.target.value);
      host.querySelectorAll('[data-fragment]').forEach(input => {
        input.onchange = () => {
          const index = Number(input.dataset.fragment);
          state.selected = input.checked
            ? [...state.selected, index].sort((a, b) => a - b)
            : state.selected.filter(value => value !== index);
          render();
        };
      });
      $('clear-selection').onclick = () => {
        state.selected = [];
        render();
      };
      $('submit-prompt').onclick = submitPrompt;
      if ($('reveal-evidence')) $('reveal-evidence').onclick = revealEvidence;
    }

    reset();
    mission = window.CS_AI.createMission([
      { label: 'Construct and submit an initial prompt', hint: 'Choose several instructions that describe the task and known facts.', why: 'A prompt is a request shaped by the information and constraints you provide.' },
      { label: 'Inspect the response and obtain new evidence', hint: 'After sending a prompt, inspect the result and run the next diagnostic.', why: 'Prompt refinement responds to actual output and changing information.' },
      { label: 'Revise your prompt using the new evidence', hint: 'Add the newly revealed facts and correct specific limitations in the first response.', why: 'Targeted revisions are more reliable than repeating the same vague request.' },
      { label: 'Produce a usable revised response', hint: 'Check for unsupported assumptions, missing constraints, and absent verification.', why: 'Completion depends on the quality of the output, not on filling predetermined prompt boxes.' }
    ], index => [state.turns.length >= 1, state.evidenceRevealed, state.turns.length >= 2, state.complete][index], reset);
    render();
  }

  if (window.CS_AI) initialize();
  else document.addEventListener('cs:framework-ready', initialize, { once: true });
})();
