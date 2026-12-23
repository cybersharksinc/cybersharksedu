(() => {
  'use strict';

  function start() {
    const host = document.getElementById('workspace');
    const $ = id => document.getElementById(id);
    const escape = window.CS_AI.escapeHtml;
    const record = (name, detail = {}) => window.CS_AI.record(name, detail);
    let mission;

    function missionFor(tasks, checks, reset) {
      mission = window.CS_AI.createMission(tasks.map(task => ({
        label: task[0],
        hint: task[1],
        why: task[2]
      })), index => checks()[index], reset);
    }

    function refresh() {
      mission?.render();
    }

    function result(message, bad = false) {
      const output = $('lab-feedback');
      output.textContent = message;
      output.classList.toggle('bad', bad);
    }

    function button(label, action) {
      const element = document.createElement('button');
      element.type = 'button';
      element.textContent = label;
      element.addEventListener('click', action);
      return element;
    }


    const steps = [
      ['Identify the problem', 'The desktop has no power lights or fans.'],
      ['Establish a theory', 'Suspect power delivery rather than operating-system software.'],
      ['Test the theory', 'Use a known-good cable and spare PSU.'],
      ['Plan and implement', 'Replace the failed PSU only after testing.'],
      ['Verify functionality', 'Confirm POST and normal operation.'],
      ['Document findings', 'Record symptoms, evidence, corrective action, and outcome.']
    ];
    const options = [
      ['Open Event Viewer', 'Cannot work: the computer is not powered on.', false],
      ['Check outlet and known-good cable', 'Feasible non-destructive diagnostic.', true],
      ['Reinstall Windows', 'Premature: no indication of an OS problem.', false],
      ['Test a spare PSU', 'Feasible after power-cable verification.', true]
    ];
    let state;
    const tasks = [
      ['Reject an impossible AI recommendation', 'Try Event Viewer, then explain why it cannot work.', 'The AI may overlook physical constraints.'],
      ['Perform feasible diagnostics', 'Use the known-good cable and then the spare PSU.', 'Evidence should guide the next step.'],
      ['Complete all six CompTIA troubleshooting stages', 'Advance each stage after its corresponding observation.', 'A standard process keeps AI-assisted troubleshooting accountable.'],
      ['Document the verified outcome', 'Finish with a tested fix and written report.', 'Documentation prevents repeated troubleshooting and preserves evidence.']
    ];
    function render() {
      host.innerHTML = `<section class="lab-panel"><h2>Ticket: Desktop will not power on</h2><p>Available tools: known-good cable, multimeter, spare PSU, screwdriver. The computer cannot boot.</p><h3>CompTIA process: ${escape(steps[state.step][0])}</h3><p>${escape(steps[state.step][1])}</p><div class="lab-row"><button id="advance" ${(state.step === 0 && !state.rejected) || (state.step === 2 && !state.psu) || (state.step === 4 && !state.psu) ? 'disabled' : ''}>Record stage and continue</button></div></section><section class="lab-panel"><h3>AI suggests: "Check Event Viewer for system errors."</h3><div class="lab-row">${options.map((option, i) => `<button data-option="${i}">${escape(option[0])}</button>`).join('')}</div><div class="lab-result" id="lab-feedback">Select a diagnostic and examine the result.</div></section><section class="lab-panel"><h3>Investigation log</h3><ol>${state.log.map(line => `<li>${escape(line)}</li>`).join('')}</ol><label class="lab-field">Technician report<textarea id="report" placeholder="Document cause, evidence, action and verification">${escape(state.report)}</textarea></label><button id="save-report">Save report</button></section>`;
      host.querySelectorAll('[data-option]').forEach(button => button.onclick = () => {
        const option = options[Number(button.dataset.option)];
        if (Number(button.dataset.option) === 0) state.rejected = true;
        if (Number(button.dataset.option) === 1) state.cable = true;
        if (Number(button.dataset.option) === 3 && state.cable) state.psu = true;
        const message = Number(button.dataset.option) === 3 && !state.cable ? 'First verify the cable and outlet.' : option[1];
        state.log.push(message);
        record('diagnostic', { choice: option[0], message });
        render();
        result(message, !option[2]);
        refresh();
      });
      $('advance').onclick = () => {
        if (state.step < 5) state.step++;
        else state.finished = true;
        state.log.push(`Completed: ${steps[Math.min(state.step,5)][0]}`);
        record('troubleshooting-stage', {step:state.step});
        render();
        refresh();
      };
      $('save-report').onclick = () => {
        state.report = $('report').value;
        record('report', {length:state.report.length});
        refresh();
      };
    }
    function reset() { state = {step:0, rejected:false, cable:false, psu:false, finished:false, report:'', log:[]}; render(); }
    reset();
    missionFor(tasks, () => [state.rejected, state.cable && state.psu, state.finished, state.finished && state.report.trim().length >= 35], reset);
  }

  if (window.CS_AI) {
    start();
  } else {
    document.addEventListener('cs:framework-ready', start, { once: true });
  }
})();
