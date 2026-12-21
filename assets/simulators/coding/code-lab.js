/* Cybersharks Code Lab: shared language tabs and browser runtimes. */
(() => {
  'use strict';

  const mount = document.getElementById('cs-code-lab');
  if (!mount) return;

  const state = {
    scenario: null,
    language: 'javascript',
    code: {},
    hints: 0,
    help: '',
    passed: false,
    history: [],
    output: '',
    identity: '',
    attempt: crypto.randomUUID(),
    completedAt: null,
    completionCode: '',
    running: false
  };

  const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);

  function record(message) {
    state.history.push({ at: new Date().toISOString(), action: message });
  }

  function getCode() {
    return state.code[state.language];
  }

  function render() {
    const scenario = state.scenario;
    const objective = scenario.objectives[0];
    const languageOptions = Object.keys(scenario.languages);
    const entry = scenario.languages[state.language];
    const help = state.help === 'why'
      ? `<strong>Why?</strong><p>${escapeHTML(objective.why)}</p>`
      : state.help === 'hints'
        ? `<strong>Hints revealed: ${state.hints}/3</strong>${objective.hints.slice(0, state.hints).map((hint, index) => `<p>${index + 1}. ${escapeHTML(hint)}</p>`).join('')}${state.hints === 3 ? `<pre>${escapeHTML(entry.solution)}</pre><button class="cs-code-button" data-action="copy-solution">Copy solution</button>` : ''}`
        : '';

    mount.innerHTML = `
      <p class="cs-code-label">Cybersharks / Programming / Code Lab</p>
      <div class="cs-code-grid">
        <aside class="cs-code-panel">
          <h1>${escapeHTML(scenario.title)}</h1>
          <p>${escapeHTML(scenario.description)}</p>
          <p class="cs-code-progress">${state.passed ? '✓ Objective completed' : '○ Objective in progress'}</p>
          <p>${escapeHTML(objective.title)}</p>
          <div class="cs-code-actions">
            <button class="cs-code-button" data-action="hint">${state.hints === 3 ? 'Review Hints (3/3)' : `Hint (${state.hints}/3)`}</button>
            <button class="cs-code-button" data-action="why">Why?</button>
          </div>
          ${help ? `<div class="cs-code-help" role="status">${help}</div>` : ''}
          <div class="cs-code-actions">
            <button class="cs-code-button" data-action="export">Export evidence</button>
            <button class="cs-code-button" data-action="reset">Reset attempt</button>
          </div>
          <p class="cs-code-note">Try the exercise without signing in. A name is requested only when exporting evidence.</p>
        </aside>
        <section class="cs-code-panel">
          <h2>Programming workspace</h2>
          <div class="cs-code-tabs" role="tablist" aria-label="Programming language">
            ${languageOptions.map(language => `<button class="cs-code-button" role="tab" aria-selected="${language === state.language}" data-language="${language}">${language === 'python' ? 'Python' : 'JavaScript'}</button>`).join('')}
          </div>
          <p class="cs-code-note">${escapeHTML(entry.filename)} · Each language keeps its own code. Python requires an internet connection to load Pyodide.</p>
          <label for="cs-code-editor" class="cs-code-label">Source code</label>
          <textarea id="cs-code-editor" class="cs-code-editor" spellcheck="false" aria-label="Source code editor">${escapeHTML(getCode())}</textarea>
          <div class="cs-code-actions">
            <button class="cs-code-button" data-action="run" ${state.running ? 'disabled' : ''}>${state.running ? 'Running…' : 'Run & Check'}</button>
            <button class="cs-code-button" data-action="reset-code">Reset code</button>
            <button class="cs-code-button" data-action="download">Download source</button>
          </div>
          <h2>Program output</h2>
          <pre class="cs-code-output" aria-live="polite">${escapeHTML(state.output || 'Run your program to see output.')}</pre>
        </section>
      </div>
    `;
  }

  function switchLanguage(language) {
    if (!state.scenario.languages[language]) return;
    state.language = language;
    state.output = '';
    state.help = '';
    render();
  }

  function runJavaScript(source) {
    return new Promise((resolve, reject) => {
      const token = crypto.randomUUID();
      const frame = document.createElement('iframe');
      frame.sandbox = 'allow-scripts';
      frame.style.display = 'none';
      const timeout = setTimeout(() => finish('Execution timed out.', true), 4000);
      let finished = false;

      function finish(value, error = false) {
        if (finished) return;
        finished = true;
        clearTimeout(timeout);
        window.removeEventListener('message', onMessage);
        frame.remove();
        if (error) reject(new Error(value));
        else resolve(value);
      }

      function onMessage(event) {
        if (event.source !== frame.contentWindow || event.data?.token !== token) return;
        finish(event.data.output, !!event.data.error);
      }

      window.addEventListener('message', onMessage);
      const payload = JSON.stringify({ token, source }).replace(/</g, '\\u003c');
      frame.srcdoc = `<script>
        const payload = ${payload};
        const output = [];
        console.log = (...args) => output.push(args.map(String).join(' '));
        try {
          new Function(payload.source)();
          parent.postMessage({token: payload.token, output: output.join('\\n')}, '*');
        } catch (error) {
          parent.postMessage({token: payload.token, output: String(error), error: true}, '*');
        }
      <\/script>`;
      document.body.append(frame);
    });
  }

  let pyodidePromise;

  async function runPython(source) {
    if (!pyodidePromise) {
      pyodidePromise = (async () => {
        const module = await import('https://cdn.jsdelivr.net/pyodide/v0.27.7/full/pyodide.mjs');
        return module.loadPyodide();
      })();
    }
    const pyodide = await pyodidePromise;
    pyodide.globals.set('cybersharks_source', source);
    return pyodide.runPython(`
import contextlib
import io
_buffer = io.StringIO()
try:
    with contextlib.redirect_stdout(_buffer):
        exec(cybersharks_source, {'__name__': '__main__'})
    _buffer.getvalue().rstrip()
except Exception as error:
    str(type(error).__name__) + ': ' + str(error)
`);
  }

  async function run() {
    if (state.running) return;
    state.running = true;
    state.output = 'Running…';
    render();
    try {
      const output = state.language === 'python'
        ? await runPython(getCode())
        : await runJavaScript(getCode());
      state.output = String(output || '(no output)');
      record(`Ran ${state.language} program`);
      if (String(output).trim() === state.scenario.objectives[0].expectedOutput.trim()) {
        state.passed = true;
        state.completedAt ||= new Date().toISOString();
        record('Passed expected-output check');
      }
    } catch (error) {
      state.output = `Execution unavailable: ${error.message}`;
      record(`Runtime error in ${state.language}`);
    } finally {
      state.running = false;
      render();
    }
  }

  function hint() {
    if (state.hints < 3) {
      state.hints += 1;
      record(`Revealed hint ${state.hints}`);
    }
    state.help = 'hints';
    render();
  }

  function download(name, content, type = 'text/plain') {
    const url = URL.createObjectURL(new Blob([content], { type }));
    const link = document.createElement('a');
    link.href = url;
    link.download = name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function exportEvidence() {
    if (!state.identity) {
      const dialog = document.createElement('div');
      dialog.className = 'cs-code-dialog';
      dialog.innerHTML = `
        <form class="cs-code-dialog-inner">
          <h2>Export evidence</h2>
          <p>Enter your first and last name. Your name locks after the first export.</p>
          <label for="cs-student-name">Student name</label>
          <input id="cs-student-name" required autocomplete="name">
          <div class="cs-code-actions">
            <button class="cs-code-button" type="submit">Export</button>
            <button class="cs-code-button" type="button" data-cancel>Cancel</button>
          </div>
        </form>`;
      document.body.append(dialog);
      dialog.querySelector('input').focus();
      dialog.querySelector('[data-cancel]').onclick = () => dialog.remove();
      dialog.querySelector('form').onsubmit = event => {
        event.preventDefault();
        const name = dialog.querySelector('input').value.trim().replace(/\s+/g, ' ');
        if (name.split(' ').length < 2) return;
        state.identity = name;
        dialog.remove();
        exportEvidence();
      };
      return;
    }

    if (state.passed && !state.completionCode) {
      const initials = state.identity.split(' ').map(part => part[0].toUpperCase());
      const random = Array.from(crypto.getRandomValues(new Uint8Array(4)), byte => byte.toString(16).padStart(2, '0')).join('').toUpperCase();
      state.completionCode = `${initials[0]}${initials.at(-1)}-${state.completedAt.slice(0, 16).replace(/[-:T]/g, '')}-${random}`;
    }

    const report = {
      simulator: state.scenario.title,
      student: state.identity,
      attempt: state.attempt,
      complete: state.passed,
      completedAt: state.completedAt,
      completionCode: state.completionCode || null,
      hintsRevealed: state.hints,
      activity: state.history,
      language: state.language,
      source: state.code
    };
    download(`cybersharks-${state.scenario.id}-evidence.json`, JSON.stringify(report, null, 2), 'application/json');
  }

  mount.addEventListener('input', event => {
    if (event.target.id === 'cs-code-editor') {
      state.code[state.language] = event.target.value;
    }
  });

  mount.addEventListener('click', async event => {
    const tab = event.target.closest('[data-language]');
    if (tab) return switchLanguage(tab.dataset.language);
    const action = event.target.closest('[data-action]')?.dataset.action;
    if (!action) return;
    if (action === 'run') return run();
    if (action === 'hint') return hint();
    if (action === 'why') { state.help = 'why'; return render(); }
    if (action === 'export') return exportEvidence();
    if (action === 'copy-solution') {
      return navigator.clipboard.writeText(state.scenario.languages[state.language].solution);
    }
    if (action === 'reset-code') {
      state.code[state.language] = state.scenario.languages[state.language].starter;
      return render();
    }
    if (action === 'download') return download(state.scenario.languages[state.language].filename, getCode());
    if (action === 'reset' && confirm('Reset all progress, code, and evidence for this attempt?')) location.reload();
  });

  document.addEventListener('cybersharks:export-evidence', event => {
    event.preventDefault();
    exportEvidence();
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
