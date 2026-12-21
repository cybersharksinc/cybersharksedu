/* Cybersharks Code Lab v2: real Python/JavaScript execution and behavior-based tests. */
(() => {
  'use strict';

  const mount = document.getElementById('cs-code-lab');
  if (!mount) return;

  const scriptURL = document.currentScript?.src || '';
  const runtimeBase = new URL('./runtimes/', scriptURL);
  const state = {
    scenario: null,
    language: '',
    code: {},
    hints: 0,
    help: '',
    results: {},
    output: '',
    running: false,
    student: '',
    attempt: crypto.randomUUID(),
    completedAt: null,
    completionCode: '',
    history: [],
    runtimeWorker: null,
    pending: null
  };

  const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);

  const languageNames = { python: 'Python', javascript: 'JavaScript', c: 'C', sql: 'SQL', r: 'R', html: 'HTML', css: 'CSS' };
  const executable = new Set(['python', 'javascript']);
  const record = action => state.history.push({ at: new Date().toISOString(), action });
  const currentEntry = () => state.scenario.languages[state.language];
  const currentCode = () => state.code[state.language];

  function getTests() {
    const objective = state.scenario.objectives[0];
    return currentEntry().tests || objective.tests || [
      { name: 'Expected output', input: '', expected: objective.expectedOutput }
    ];
  }

  function helpHTML() {
    const objective = state.scenario.objectives[0];
    if (state.help === 'why') {
      return `<div class="cs-code-help" role="status"><strong>Why?</strong><p>${escapeHTML(objective.why)}</p></div>`;
    }
    if (state.help !== 'hints') return '';
    const hints = objective.hints.slice(0, state.hints).map((hint, index) =>
      `<p><strong>Hint ${index + 1}:</strong> ${escapeHTML(hint)}</p>`
    ).join('');
    const solution = state.hints === 3
      ? `<p><strong>Example solution (${escapeHTML(languageNames[state.language])})</strong></p><pre>${escapeHTML(currentEntry().solution)}</pre><button class="cs-code-button" data-action="copy-solution">Copy example</button>`
      : '';
    return `<div class="cs-code-help" role="status">${hints}${solution}</div>`;
  }

  function render() {
    if (!state.scenario) return;
    const scenario = state.scenario;
    const objective = scenario.objectives[0];
    const entry = currentEntry();
    const results = state.results[state.language] || [];
    const passed = results.length > 0 && results.every(result => result.passed);
    const supportMessage = executable.has(state.language)
      ? 'Real runtime. Python uses Pyodide in a time-limited Web Worker; JavaScript uses a sandboxed iframe.'
      : `${languageNames[state.language]} editing is available, but real execution is not yet configured. No simulated or pattern-matched results are reported.`;

    mount.innerHTML = `
      <main class="cs-code-root">
        <p class="cs-code-overline">CYBERSHARKS / PROGRAMMING / CODE LAB V2</p>
        <div class="cs-code-grid">
          <aside class="cs-code-panel">
            <h1>${escapeHTML(scenario.title)}</h1>
            <p>${escapeHTML(scenario.description)}</p>
            <p class="cs-code-progress">${passed ? '✓ Tests passed' : '○ Exercise in progress'}</p>
            <h2>Objective</h2>
            <p>${escapeHTML(objective.title)}</p>
            <div class="cs-code-actions">
              <button class="cs-code-button" data-action="hint">${state.hints === 3 ? 'Review Hints (3/3)' : `Hint (${state.hints}/3)`}</button>
              <button class="cs-code-button" data-action="why">Why?</button>
            </div>
            ${helpHTML()}
            <div class="cs-code-actions">
              <button class="cs-code-button" data-action="export">Export evidence</button>
              <button class="cs-code-button cs-code-secondary" data-action="reset">Reset attempt</button>
            </div>
            <p class="cs-code-note">No login needed. Your name is requested only when exporting evidence, then locked to the attempt.</p>
          </aside>
          <section class="cs-code-panel">
            <h2>Programming workspace</h2>
            <div class="cs-code-tabs" role="tablist" aria-label="Programming language">
              ${Object.keys(scenario.languages).map(language => `
                <button class="cs-code-button" role="tab" aria-selected="${language === state.language}" data-language="${escapeHTML(language)}">
                  ${escapeHTML(languageNames[language] || language)}
                </button>
              `).join('')}
            </div>
            <p class="cs-code-note"><strong>${escapeHTML(entry.filename)}</strong> · ${escapeHTML(supportMessage)}</p>
            <label for="cs-code-editor">Source code</label>
            <textarea id="cs-code-editor" class="cs-code-editor" spellcheck="false" aria-label="Source code editor">${escapeHTML(currentCode())}</textarea>
            <div class="cs-code-actions">
              <button class="cs-code-button" data-action="run" ${state.running || !executable.has(state.language) ? 'disabled' : ''}>${state.running ? 'Running…' : 'Run & Check'}</button>
              <button class="cs-code-button cs-code-secondary" data-action="reset-code">Reset code</button>
              <button class="cs-code-button cs-code-secondary" data-action="download">Download source</button>
            </div>
            <h2>Program output</h2>
            <pre class="cs-code-output" aria-live="polite">${escapeHTML(state.output || 'Run your program to view its actual output.')}</pre>
            <h2>Test results</h2>
            <div class="cs-code-tests" aria-live="polite">
              ${results.length ? results.map(result => `
                <div class="cs-code-test ${result.passed ? 'pass' : 'fail'}">
                  <strong>${result.passed ? '✓' : '✗'} ${escapeHTML(result.name)}</strong>
                  <div class="cs-code-note">${result.passed ? 'Expected output matched.' : 'Output did not match the expected result.'}</div>
                </div>
              `).join('') : '<p>No tests run for this language yet.</p>'}
            </div>
          </section>
        </div>
      </main>
    `;
  }

  function runPython(source, stdin) {
    return new Promise((resolve, reject) => {
      // Reuse the loaded runtime between test cases. Terminate a hung worker.
      const worker = state.runtimeWorker || new Worker(runtimeBase.href + 'python-worker.js');
      state.runtimeWorker = worker;
      const id = crypto.randomUUID();
      let settled = false;
      const timeout = setTimeout(() => finish(new Error('Python execution timed out after 25 seconds.'), true), 25000);

      function finish(value, failed) {
        if (settled) return;
        settled = true;
        clearTimeout(timeout);
        worker.removeEventListener('message', onMessage);
        worker.removeEventListener('error', onError);
        if (failed) {
          worker.terminate();
          state.runtimeWorker = null;
          reject(value);
        } else {
          resolve(value);
        }
      }

      function onMessage(event) {
        if (event.data?.id === id) finish(event.data, false);
      }

      function onError(event) {
        finish(new Error(event.message || 'Python runtime unavailable.'), true);
      }

      worker.addEventListener('message', onMessage);
      worker.addEventListener('error', onError);
      worker.postMessage({ id, source, stdin });
    });
  }

  function runJavaScript(source, stdin) {
    return new Promise((resolve, reject) => {
      const frame = document.createElement('iframe');
      frame.setAttribute('sandbox', 'allow-scripts');
      frame.style.display = 'none';
      const token = crypto.randomUUID();
      let settled = false;
      const timeout = setTimeout(() => finish(new Error('JavaScript execution timed out after 4 seconds.'), true), 4000);

      function finish(value, failed) {
        if (settled) return;
        settled = true;
        clearTimeout(timeout);
        window.removeEventListener('message', onMessage);
        frame.remove();
        if (failed) reject(value);
        else resolve(value);
      }

      function onMessage(event) {
        if (event.source !== frame.contentWindow || event.data?.token !== token) return;
        finish(event.data, false);
      }

      window.addEventListener('message', onMessage);
      const payload = JSON.stringify({ token, source, stdin }).replace(/</g, '\\u003c');
      frame.srcdoc = `<!doctype html><meta charset="utf-8"><script>
        const payload = ${payload};
        const output = [];
        const inputs = payload.stdin.split('\\n');
        console.log = (...args) => output.push(args.map(String).join(' '));
        window.prompt = () => inputs.shift() || '';
        try {
          new Function(payload.source)();
          parent.postMessage({ token: payload.token, output: output.join('\\n'), error: false }, '*');
        } catch (error) {
          parent.postMessage({ token: payload.token, output: String(error), error: true }, '*');
        }
      <\/script>`;
      document.body.append(frame);
    });
  }

  async function execute(source, input) {
    if (state.language === 'python') return runPython(source, input);
    if (state.language === 'javascript') return runJavaScript(source, input);
    throw new Error(`No real ${state.language} runtime has been configured.`);
  }

  async function runTests() {
    if (state.running || !executable.has(state.language)) return;
    state.running = true;
    state.output = 'Running actual program and checking output…';
    render();
    const results = [];
    const tests = getTests();
    try {
      for (const test of tests) {
        const result = await execute(currentCode(), test.input || '');
        const actual = String(result.output || '').trim();
        const expected = String(test.expected || '').trim();
        results.push({ name: test.name || 'Output test', passed: !result.error && actual === expected });
        if (results.length === 1) state.output = actual || '(no output)';
        if (result.error) break;
      }
      state.results[state.language] = results;
      const passed = results.length === tests.length && results.every(result => result.passed);
      if (passed) {
        state.completedAt ||= new Date().toISOString();
        record(`Passed ${tests.length} real-output test(s) in ${state.language}`);
      } else {
        record(`Ran tests in ${state.language}: ${results.filter(result => result.passed).length}/${tests.length} passed`);
      }
    } catch (error) {
      state.output = `Runtime error: ${error.message}`;
      state.results[state.language] = [];
      record(`Runtime error in ${state.language}`);
    } finally {
      state.running = false;
      render();
    }
  }

  function download(filename, content, type = 'text/plain') {
    const url = URL.createObjectURL(new Blob([content], { type }));
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function evidenceExport() {
    if (!state.student) {
      const overlay = document.createElement('div');
      overlay.className = 'cs-code-dialog';
      overlay.innerHTML = `
        <form class="cs-code-dialog-inner" role="dialog" aria-modal="true" aria-labelledby="cs-export-title">
          <h2 id="cs-export-title">Export evidence</h2>
          <p>Enter your first and last name. This identity locks after export.</p>
          <label for="cs-student-name">Student name</label>
          <input id="cs-student-name" autocomplete="name" required>
          <div class="cs-code-actions">
            <button class="cs-code-button" type="submit">Export</button>
            <button class="cs-code-button cs-code-secondary" type="button" data-cancel>Cancel</button>
          </div>
        </form>`;
      document.body.append(overlay);
      const field = overlay.querySelector('input');
      field.focus();
      overlay.querySelector('[data-cancel]').onclick = () => overlay.remove();
      overlay.querySelector('form').onsubmit = event => {
        event.preventDefault();
        const name = field.value.trim().replace(/\s+/g, ' ');
        if (name.split(' ').length < 2) return;
        state.student = name;
        overlay.remove();
        evidenceExport();
      };
      return;
    }

    const completed = Object.values(state.results).some(results => results.length && results.every(result => result.passed));
    if (completed && !state.completionCode) {
      const initials = state.student.split(' ').map(part => part[0].toUpperCase());
      const bytes = crypto.getRandomValues(new Uint8Array(4));
      const random = Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('').toUpperCase();
      state.completionCode = `${initials[0]}${initials.at(-1)}-${state.completedAt.slice(0, 16).replace(/[-:T]/g, '')}-${random}`;
    }

    const report = {
      format: 'cybersharks-code-lab-v2',
      simulator: state.scenario.title,
      student: state.student,
      attempt: state.attempt,
      completed,
      completedAt: state.completedAt,
      completionCode: state.completionCode || null,
      hintsRevealed: state.hints,
      testResults: state.results,
      sourceFiles: state.code,
      activity: state.history
    };
    download(`cybersharks-${state.scenario.id}-evidence.json`, JSON.stringify(report, null, 2), 'application/json');
  }

  mount.addEventListener('input', event => {
    if (event.target.id === 'cs-code-editor') {
      state.code[state.language] = event.target.value;
      state.results[state.language] = [];
    }
  });

  mount.addEventListener('click', async event => {
    const tab = event.target.closest('[data-language]');
    if (tab) {
      state.language = tab.dataset.language;
      state.output = '';
      render();
      return;
    }
    const action = event.target.closest('[data-action]')?.dataset.action;
    if (!action) return;
    if (action === 'run') return runTests();
    if (action === 'hint') {
      if (state.hints < 3) { state.hints++; record(`Revealed hint ${state.hints}`); }
      state.help = 'hints';
      return render();
    }
    if (action === 'why') { state.help = 'why'; return render(); }
    if (action === 'export') return evidenceExport();
    if (action === 'copy-solution') return navigator.clipboard.writeText(currentEntry().solution);
    if (action === 'download') return download(currentEntry().filename, currentCode());
    if (action === 'reset-code') {
      state.code[state.language] = currentEntry().starter;
      state.results[state.language] = [];
      return render();
    }
    if (action === 'reset' && confirm('Reset all code, progress, and identity?')) location.reload();
  });

  document.addEventListener('cybersharks:export-evidence', event => {
    event.preventDefault();
    evidenceExport();
  });

  async function initialize() {
    const response = await fetch('scenario.json', { cache: 'no-store' });
    if (!response.ok) throw new Error('Scenario data unavailable');
    state.scenario = await response.json();
    state.language = Object.keys(state.scenario.languages)[0];
    for (const [language, entry] of Object.entries(state.scenario.languages)) {
      state.code[language] = entry.starter;
    }
    render();
  }

  initialize().catch(error => {
    mount.textContent = `Could not load Code Lab: ${error.message}`;
  });
})();
