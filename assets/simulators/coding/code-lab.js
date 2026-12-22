/* Cybersharks Code Lab v2: real Python/JavaScript execution and behavior-based tests. */
(() => {
  'use strict';

  const mount = document.getElementById('cs-code-lab');
  const freeMode = document.body.dataset.csCodeMode === 'free';
  if (!mount) return;

  const scriptURL = document.currentScript?.src || '';
  const runtimeBase = new URL('./runtimes/', scriptURL);
  const state = {
    scenario: null,
    freeMode,
    language: '',
    code: {},
    stdin: {},
    hintLevels: {},
    explanationsViewed: {},
    completeSolutionsViewed: {},
    help: null,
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

  const languageNames = {
    python: 'Python',
    javascript: 'JavaScript',
    c: 'C',
    sql: 'SQL',
    r: 'R',
    html: 'HTML',
    css: 'CSS',
    bash: 'Bash',
    powershell: 'PowerShell'
  };
  const executable = new Set(['python', 'javascript', 'c']);
  const record = action => state.history.push({ at: new Date().toISOString(), action });
  const currentEntry = () => state.scenario.languages[state.language];
  const currentCode = () => state.code[state.language];

  function getTests() {
    const entry = currentEntry();
    return entry.tests || [];
  }

  function objectiveKey(index) {
    return `${state.language}:${state.scenario.objectives[index].id}`;
  }

  function helpHTML(index) {
    const objective = state.scenario.objectives[index];
    const key = objectiveKey(index);
    if (state.help?.index !== index) return '';

    if (state.help.type === 'why') {
      return `<div class="cs-code-help" role="status">
        <strong>Why this matters</strong>
        <p>${escapeHTML(objective.why)}</p>
      </div>`;
    }

    if (state.help.type !== 'hints') return '';
    const revealed = state.hintLevels[key] || 0;
    const hints = objective.hints[state.language] || [];
    return `<div class="cs-code-help" role="status">
      ${hints.slice(0, revealed).map((hint, position) => {
        const entry = typeof hint === 'string' ? { text: hint } : (hint || {});
        const snippet = typeof entry.snippet === 'string' ? entry.snippet : '';
        return `
          <div class="cs-code-hint">
            <strong>Hint ${position + 1}</strong>
            ${entry.text ? `<p>${escapeHTML(entry.text)}</p>` : ''}
            ${snippet ? `
              <pre>${escapeHTML(snippet)}</pre>
              <button class="cs-code-button cs-code-secondary"
                data-action="copy-hint" data-index="${index}" data-hint-index="${position}">Copy snippet</button>
            ` : ''}
          </div>
        `;
      }).join('')}
    </div>`;
  }

  function fullSolutionHTML() {
    if (state.scenario?.hideSolution || !state.help || state.help.type !== 'solution') return '';
    return `<div class="cs-code-help" role="region" aria-label="Complete solution">
      <strong>Complete example: ${escapeHTML(languageNames[state.language])}</strong>
      <p>This is one possible implementation, not the only correct answer.</p>
      <pre>${escapeHTML(currentEntry().solution)}</pre>
      <button class="cs-code-button" data-action="copy-solution">Copy complete solution</button>
    </div>`;
  }

  function objectivesHTML() {
    if (state.freeMode) return '';
    const results = state.results[state.language] || [];
    const allPassed = results.length === getTests().length &&
      results.length > 0 && results.every(result => result.passed);
    return state.scenario.objectives.map((objective, index) => {
      const key = objectiveKey(index);
      const revealed = state.hintLevels[key] || 0;
      return `<section class="cs-code-objective">
        <h3>${allPassed ? '✓' : '○'} Step ${index + 1}: ${escapeHTML(objective.title)}</h3>
        <div class="cs-code-actions">
          <button class="cs-code-button" data-action="hint" data-index="${index}">
            ${revealed === (objective.hints[state.language] || []).length ? `Review Hints (${revealed}/${(objective.hints[state.language] || []).length})` : `Hint (${revealed}/${(objective.hints[state.language] || []).length})`}
          </button>
          <button class="cs-code-button cs-code-secondary" data-action="why"
            data-index="${index}">Why?</button>
        </div>
        ${helpHTML(index)}
      </section>`;
    }).join('');
  }

  function render() {
    if (!state.scenario) return;
    const scenario = state.scenario;
    const entry = currentEntry();
    const results = state.results[state.language] || [];
    const passed = results.length === getTests().length &&
      results.length > 0 && results.every(result => result.passed);
    const supportMessage = executable.has(state.language)
      ? 'Real execution: C uses browser-hosted YoWASP Clang/WASI; Python uses Pyodide; JavaScript uses a sandboxed iframe.'
      : `${languageNames[state.language]} editing is available, but real execution is not yet configured. No simulated or pattern-matched results are reported.`;

    mount.innerHTML = `
      <main class="cs-code-root">
        <p class="cs-code-overline">CYBERSHARKS / PROGRAMMING / CODE LAB V2</p>
        <div class="cs-code-grid">
          <aside class="cs-code-panel">
            <h1>${escapeHTML(scenario.title)}</h1>
            <p style="white-space:pre-line">${escapeHTML(scenario.description)}</p>
            ${scenario.officialUrl ? `<p><a href="${escapeHTML(scenario.officialUrl)}" target="_blank" rel="noopener noreferrer">Official CS50 assignment and instructions ↗</a></p>` : ''}
            <p class="cs-code-note">${escapeHTML(scenario.validationNotice || '')}</p>
            ${state.freeMode ? '' : `<p class="cs-code-progress">${passed ? '✓ Tests passed' : '○ Exercise in progress'}</p>`}
            ${state.freeMode ? `
              <h2>Open workspace</h2>
              <p class="cs-code-note">Experiment freely. Run your code using the optional input below.
                No scenario, checklist, or grading is attached to this workspace.</p>
            ` : `
              <h2>Steps to complete</h2>
              <p class="cs-code-note">A passing test set confirms the overall output.
                Individual steps describe the intended learning process; source structure is not automatically checked.</p>
              ${objectivesHTML()}
              ${scenario.hideSolution ? '' : `<div class="cs-code-actions">
                <button class="cs-code-button cs-code-secondary" data-action="full-solution">
                  View Complete Solution
                </button>
              </div>`}
              ${fullSolutionHTML()}
              <div class="cs-code-actions">
                <button class="cs-code-button" data-action="export">Export evidence</button>
                <button class="cs-code-button cs-code-secondary" data-action="reset">Reset attempt</button>
              </div>
              <p class="cs-code-note">Your name is requested only when exporting evidence.</p>
            `}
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
            <p class="cs-code-note">Tab: indent · Shift+Tab: outdent · Enter: keep indentation · Ctrl+Enter: run · Ctrl+S: keep current edits · Escape then Tab: leave editor</p>
            <textarea id="cs-code-editor" class="cs-code-editor" spellcheck="false" aria-label="Source code editor">${escapeHTML(currentCode())}</textarea>
            ${state.freeMode ? `<label for="cs-code-stdin">Standard input (one value per line)</label>
              <textarea id="cs-code-stdin" class="cs-code-stdin" rows="3" aria-label="Standard input">${escapeHTML(state.stdin[state.language] || '')}</textarea>` : ''}
            <div class="cs-code-actions">
              ${entry.template ? `<button class="cs-code-button cs-code-secondary" data-action="paste-template">Paste Template</button>` : ''}
              <button class="cs-code-button" data-action="run" ${state.running || !executable.has(state.language) ? 'disabled' : ''}>${state.running ? 'Running…' : (state.freeMode ? 'Run' : 'Run & Check')}</button>
              <button class="cs-code-button cs-code-secondary" data-action="reset-code">Reset code</button>
              <button class="cs-code-button cs-code-secondary" data-action="download">Download source</button>
            </div>
            <h2>Program output</h2>
            <pre class="cs-code-output" aria-live="polite">${escapeHTML(state.output || 'Run your program to view its actual output.')}</pre>
            ${state.freeMode ? '' : `<h2>Test results</h2>
            <div class="cs-code-tests" aria-live="polite">
              ${results.length ? results.map(result => `
                <div class="cs-code-test ${result.passed ? 'pass' : 'fail'}">
                  <strong>${result.passed ? '✓' : '✗'} ${escapeHTML(result.name)}</strong>
                  <div class="cs-code-note">${result.passed ? 'Expected output matched.' : 'Output did not match the expected result.'}</div>
                </div>
              `).join('') : '<p>No tests run for this language yet.</p>'}
            </div>`}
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

  function runCChecks(source, tests, onStatus) {
    return new Promise((resolve, reject) => {
      // A fresh worker makes it possible to stop compilation or infinite loops.
      const worker = new Worker(runtimeBase.href + 'c-worker.js', { type: 'module' });
      const id = crypto.randomUUID();
      let settled = false;
      let timer;

      function setLimit(milliseconds, label) {
        clearTimeout(timer);
        timer = setTimeout(() => {
          finish(new Error(`${label} timed out. C worker terminated.`), true);
        }, milliseconds);
      }

      function finish(value, failed) {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        worker.terminate();
        if (failed) reject(value);
        else resolve(value);
      }

      worker.addEventListener('message', event => {
        const message = event.data;
        if (message?.id !== id) return;

        if (message.type === 'status') {
          onStatus(message.message);
        } else if (message.type === 'compiled') {
          onStatus('Compiled. Running C test cases...');
          setLimit(5000, 'C execution');
        } else if (message.type === 'result') {
          finish(message, false);
        } else if (message.type === 'error') {
          const error = new Error(message.message);
          error.diagnostics = message.diagnostics || '';
          finish(error, true);
        }
      });

      worker.addEventListener('error', event => {
        finish(new Error(event.message || 'C compiler worker failed.'), true);
      });

      setLimit(120000, 'C compilation');
      worker.postMessage({ id, source, tests });
    });
  }

  async function execute(source, input) {
    if (state.language === 'python') return runPython(source, input);
    if (state.language === 'javascript') return runJavaScript(source, input);
    throw new Error(`No real ${state.language} runtime has been configured.`);
  }

  function normalizeOutput(output, scenario) {
    // Prompt text is part of the real program output, but not of the
    // assignment's expected answer. Strip only explicitly configured prompts.
    for (const prompt of scenario.inputPrompts || []) {
      output = output.split(prompt).join('');
    }
    return output;
  }

  async function runTests() {
    if (state.freeMode) return runFree();
    if (state.running || !executable.has(state.language)) return;
    state.running = true;
    state.output = 'Running actual program and checking output…';
    render();
    const results = [];
    const tests = getTests();
    try {
      if (state.language === 'c') {
        const batch = await runCChecks(currentCode(), tests, message => {
          state.output = message;
          const outputElement = mount.querySelector('.cs-code-output');
          if (outputElement) outputElement.textContent = message;
        });
        const diagnostics = batch.diagnostics.trim();

        for (let index = 0; index < tests.length; index += 1) {
          const test = tests[index];
          const execution = batch.results[index];
          const actual = normalizeOutput(String(execution.output || ''), state.scenario).trim();
          const expected = String(test.expected || '').trim();
          results.push({
            name: test.name || 'Output test',
            passed: execution.exitCode === 0 && actual === expected,
            exitCode: execution.exitCode
          });
          if (index === 0) {
            state.output = [
              diagnostics,
              actual || '(no output)',
              execution.stderr,
              `Exit code: ${execution.exitCode}`
            ].filter(Boolean).join('\n');
          }
        }
      } else {
        for (const test of tests) {
          const result = await execute(currentCode(), test.input || '');
          const actual = String(result.output || '').trim();
          const expected = String(test.expected || '').trim();
          results.push({
            name: test.name || 'Output test',
            passed: !result.error && actual === expected
          });
          if (results.length === 1) state.output = actual || '(no output)';
          if (result.error) break;
        }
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
      state.output = [error.diagnostics, `Runtime error: ${error.message}`].filter(Boolean).join("\n");
      state.results[state.language] = [];
      record(`Runtime error in ${state.language}`);
    } finally {
      state.running = false;
      render();
    }
  }

  async function runFree() {
    if (state.running || !executable.has(state.language)) return;
    state.running = true;
    state.output = 'Running program…';
    render();

    try {
      const input = state.stdin[state.language] || '';
      if (state.language === 'c') {
        const result = await runCChecks(currentCode(), [
          { name: 'Interactive run', input, expected: '' }
        ], message => {
          const outputElement = mount.querySelector('.cs-code-output');
          if (outputElement) outputElement.textContent = message;
        });
        const execution = result.results[0];
        state.output = [
          result.diagnostics,
          execution.output || '(no output)',
          execution.stderr,
          `Exit code: ${execution.exitCode}`
        ].filter(Boolean).join('\n');
      } else {
        const result = await execute(currentCode(), input);
        state.output = String(result.output || '(no output)');
      }
    } catch (error) {
      state.output = [error.diagnostics, `Runtime error: ${error.message}`]
        .filter(Boolean).join('\n');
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

    const completed = Object.entries(state.results).some(([language, results]) => {
      const tests = state.scenario.languages[language]?.tests || [];
      return tests.length > 0 && results.length === tests.length &&
        results.every(result => result.passed);
    });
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
      hintsRevealed: state.hintLevels,
      explanationsViewed: state.explanationsViewed,
      completeSolutionsViewed: state.completeSolutionsViewed,
      testResults: state.results,
      sourceFiles: state.code,
      activity: state.history
    };
    download(`cybersharks-${state.scenario.id}-evidence.json`, JSON.stringify(report, null, 2), 'application/json');
  }

  // Native-feeling editing without trapping keyboard-only users.
  // Escape then Tab moves focus to the next control.
  let exitEditorOnTab = false;
  mount.addEventListener('keydown', event => {
    const editor = event.target;
    if (editor.id !== 'cs-code-editor') return;
    if (event.key === 'Escape') {
      exitEditorOnTab = true;
      return;
    }
    if (event.key === 'Tab' && exitEditorOnTab) {
      exitEditorOnTab = false;
      return;
    }
    exitEditorOnTab = false;
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
      event.preventDefault();
      state.code[state.language] = editor.value;
      record('Saved editor contents in current session');
      return;
    }
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
      event.preventDefault();
      state.code[state.language] = editor.value;
      return state.freeMode ? runFree() : runTests();
    }
    const start = editor.selectionStart;
    const end = editor.selectionEnd;
    const value = editor.value;
    if (event.key === 'Tab') {
      event.preventDefault();
      const lineStart = value.lastIndexOf('\n', start - 1) + 1;
      const multiLine = value.slice(start, end).includes('\n');
      if (!multiLine && !event.shiftKey) {
        editor.setRangeText('    ', start, end, 'end');
      } else {
        const last = value.indexOf('\n', end);
        const blockEnd = last < 0 ? value.length : last;
        const block = value.slice(lineStart, blockEnd);
        const lines = block.split('\n');
        const updated = lines.map(line => event.shiftKey ? line.replace(/^ {1,4}/, '') : '    ' + line).join('\n');
        editor.setRangeText(updated, lineStart, blockEnd, 'select');
      }
    } else if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      const lineStart = value.lastIndexOf('\n', start - 1) + 1;
      const indent = (value.slice(lineStart, start).match(/^\s*/) || [''])[0];
      editor.setRangeText('\n' + indent, start, end, 'end');
    } else return;
    state.code[state.language] = editor.value;
    state.results[state.language] = [];
  });

  mount.addEventListener('input', event => {
    if (event.target.id === 'cs-code-stdin') {
      state.stdin[state.language] = event.target.value;
    }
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
      state.help = null;
      render();
      return;
    }
    const action = event.target.closest('[data-action]')?.dataset.action;
    if (!action) return;
    if (action === 'run') return runTests();
    if (action === 'paste-template') {
      const template = currentEntry().template;
      if (!template) return;
      if (currentCode().trim() && !confirm('Replace existing editor contents with the documented template?')) return;
      state.code[state.language] = template;
      state.results[state.language] = [];
      record('Inserted optional starter template');
      return render();
    }
    if (action === 'hint') {
      const index = Number(event.target.closest('[data-index]')?.dataset.index);
      if (!Number.isInteger(index) || !state.scenario.objectives[index]) return;
      const key = objectiveKey(index);
      const previous = state.hintLevels[key] || 0;
      if (previous < (state.scenario.objectives[index].hints[state.language] || []).length) {
        state.hintLevels[key] = previous + 1;
        record(`Revealed hint ${previous + 1} for ${key}`);
      }
      state.help = { type: 'hints', index };
      return render();
    }
    if (action === 'why') {
      const index = Number(event.target.closest('[data-index]')?.dataset.index);
      if (!Number.isInteger(index) || !state.scenario.objectives[index]) return;
      const key = objectiveKey(index);
      if (!state.explanationsViewed[key]) {
        state.explanationsViewed[key] = true;
        record(`Viewed explanation for ${key}`);
      }
      state.help = { type: 'why', index };
      return render();
    }
    if (action === 'full-solution' && !state.scenario.hideSolution) {
      if (!state.completeSolutionsViewed[state.language]) {
        state.completeSolutionsViewed[state.language] = true;
        record(`Viewed complete solution for ${state.language}`);
      }
      state.help = { type: 'solution' };
      return render();
    }
    if (action === 'copy-hint') {
      const index = Number(event.target.closest('[data-index]')?.dataset.index);
      const hintIndex = Number(event.target.closest('[data-hint-index]')?.dataset.hintIndex);
      const snippets = state.scenario.objectives[index]?.hints[state.language];
      const revealed = state.hintLevels[objectiveKey(index)] || 0;
      if (!snippets || !Number.isInteger(hintIndex) || hintIndex < 0 || hintIndex >= revealed || hintIndex >= snippets.length) return;
      const hint = snippets[hintIndex];
      const snippet = hint && typeof hint === 'object' && typeof hint.snippet === 'string' ? hint.snippet : '';
      if (!snippet) return;
      try {
        await navigator.clipboard.writeText(snippet);
      } catch (error) {
        state.output = `Copy unavailable: ${error.message}`;
        render();
      }
      return;
    }
    if (action === 'export') return evidenceExport();
    if (action === 'copy-solution') {
      try {
        await navigator.clipboard.writeText(currentEntry().solution);
      } catch (error) {
        state.output = `Copy unavailable: ${error.message}`;
        render();
      }
      return;
    }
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
    if (state.freeMode) {
      state.scenario = {
        id: 'open-ide',
        title: 'Open Code Lab',
        description: 'Write and run code without an assigned scenario.',
        objectives: [],
        languages: {
          python: {
            filename: 'main.py',
            starter: 'print("Hello, Cybersharks!")\n',
            tests: []
          },
          javascript: {
            filename: 'main.js',
            starter: 'console.log("Hello, Cybersharks!");\n',
            tests: []
          },
          c: {
            filename: 'main.c',
            starter: '#include <stdio.h>\n\nint main(void)\n{\n  printf("Hello, Cybersharks!\\n");\n  return 0;\n}\n',
            tests: []
          }
        }
      };
    } else {
      const response = await fetch('scenario.json', { cache: 'no-store' });
      if (!response.ok) throw new Error('Scenario data unavailable');
      state.scenario = await response.json();
    }
    state.language = Object.keys(state.scenario.languages)[0];
    for (const [language, entry] of Object.entries(state.scenario.languages)) {
      state.code[language] = entry.starter;
      state.stdin[language] = '';
    }
    render();
  }

  initialize().catch(error => {
    mount.textContent = `Could not load Code Lab: ${error.message}`;
  });
})();
