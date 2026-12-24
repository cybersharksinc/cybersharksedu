(() => {
  'use strict';
  const {escape: esc, emit} = window.CS_FLASK;
  const mount = document.querySelector('#lab');
  const tasks = [
    {
      id: 'route', title: 'Route and GET response',
      objective: 'Create a /status route that returns the string "Ready" for GET requests.',
      starter: '@app.route("/status")\ndef status():\n    # Return the status message.\n    pass',
      tests: [
        {method: 'GET', path: '/status', expected: 'Ready', status: 200},
        {method: 'GET', path: '/missing', expected: '404 Not Found', status: 404}
      ],
      hints: [
        'A route decorator connects a URL to a function.',
        'The function must return the text the browser should receive.',
        'Use a Python return statement with a string.',
        'Example pattern: return "Hello". Adapt the string to the requested status message.'
      ]
    },
    {
      id: 'post', title: 'GET and POST',
      objective: 'Implement /greet: GET returns "Enter name"; POST reads the name field and returns "Hello, <name>".',
      starter: '@app.route("/greet", methods=["GET", "POST"])\ndef greet():\n    # Check request.method and read request.form.\n    pass',
      tests: [
        {method: 'GET', path: '/greet', expected: 'Enter name', status: 200},
        {method: 'POST', path: '/greet', fields: {name: 'Alex'}, expected: 'Hello, Alex', status: 200},
        {method: 'POST', path: '/greet', fields: {name: 'Morgan'}, expected: 'Hello, Morgan', status: 200}
      ],
      hints: [
        'GET and POST are different HTTP methods handled by the same route.',
        'Branch on request.method; POST needs to read a submitted form field.',
        'request.form.get("name") reads the name field. An f-string can build a greeting.',
        'Example: if request.method == "POST":\n    name = request.form.get("name")\n    return f"Hello, {name}"\nAdd a GET return after the branch.'
      ]
    },
    {
      id: 'validate', title: 'Validate a form',
      objective: 'Implement /register: reject an empty name with "Name required" and status 400; otherwise return "Saved".',
      starter: '@app.route("/register", methods=["POST"])\ndef register():\n    name = request.form.get("name", "")\n    # Reject empty names before saving.\n    pass',
      tests: [
        {method: 'POST', path: '/register', fields: {name: ''}, expected: 'Name required', status: 400},
        {method: 'POST', path: '/register', fields: {name: '  '}, expected: 'Name required', status: 400},
        {method: 'POST', path: '/register', fields: {name: 'Taylor'}, expected: 'Saved', status: 200}
      ],
      hints: [
        'Validation should happen before any action that saves data.',
        'Whitespace-only names should count as empty.',
        'Use not name.strip() to detect empty or whitespace-only values.',
        'Example: if not name.strip():\n    return "Name required", 400\nThen return the success message outside that branch.'
      ]
    },
    {
      id: 'template', title: 'Template variables',
      objective: 'Implement /profile: render profile.html with a name variable set to "Ari".',
      starter: '@app.route("/profile")\ndef profile():\n    name = "Ari"\n    # Render profile.html with the name variable.\n    pass',
      tests: [{method: 'GET', path: '/profile', expected: '<h1>Ari</h1>', status: 200}],
      hints: [
        'Templates separate HTML presentation from Python application logic.',
        'render_template takes a template filename and named values.',
        'The fictional profile.html contains <h1>{{ name }}</h1>.',
        'Example pattern: return render_template("page.html", name=name). Use the specified template name.'
      ]
    },
    {
      id: 'redirect', title: 'Redirect after POST',
      objective: 'Implement POST /submit so it redirects the browser to /done.',
      starter: '@app.route("/submit", methods=["POST"])\ndef submit():\n    # Redirect to the confirmation page.\n    pass',
      tests: [{method: 'POST', path: '/submit', expected: 'Location: /done', status: 302}],
      hints: [
        'A redirect is an HTTP response, not HTML for the final page.',
        'Flask provides redirect() to build a redirect response.',
        'The Location header tells the browser where to request next.',
        'Example pattern: return redirect("/next"). Change the path to the required destination.'
      ]
    }
  ];
  const state = {task: 0, code: tasks[0].starter, hints: {}, completed: new Set(), results: null};
  // A deliberately restricted, inspectable teaching evaluator. It does NOT execute arbitrary Python.
  // It recognizes the Flask patterns taught in this lab and evaluates simulated HTTP behavior.
  function evaluate(source, test) {
    const decorator = source.match(/@app\.route\(\s*["']([^"']+)["']([^)]*)\)/);
    if (!decorator || decorator[1] !== test.path) return {status: 404, body: '404 Not Found'};
    const methods = decorator[2].match(/methods\s*=\s*\[([^\]]+)\]/);
    const allowed = methods ? [...methods[1].matchAll(/["'](GET|POST)["']/g)].map(x => x[1]) : ['GET'];
    if (!allowed.includes(test.method)) return {status: 405, body: '405 Method Not Allowed'};
    const task = tasks[state.task].id;
    if (task === 'route') {
      const result = source.match(/return\s+["']([^"']+)["']/);
      return {status: 200, body: result ? result[1] : '(no response)'};
    }
    if (task === 'post') {
      if (test.method === 'GET') {
        const afterPost = source.split(/if\s+request\.method\s*==\s*["']POST["']\s*:/)[1] || '';
        const lines = afterPost.split('\n');
        const getLine = lines.find(x => /^\s{4}return\s+/.test(x));
        const match = getLine?.match(/return\s+["']([^"']+)["']/);
        return {status: 200, body: match?.[1] || '(no GET response)'};
      }
      const field = source.match(/request\.form\.get\(\s*["']([^"']+)["']/)?.[1];
      const hasBranch = /if\s+request\.method\s*==\s*["']POST["']/.test(source);
      const fstring = /return\s+f["']Hello,\s*\{\s*name\s*\}["']/.test(source);
      return {status: 200, body: hasBranch && fstring && field === 'name' ? `Hello, ${test.fields?.name || ''}` : '(missing POST handling)'};
    }
    if (task === 'validate') {
      const field = source.match(/request\.form\.get\(\s*["']([^"']+)["']/)?.[1];
      const guards = /if\s+not\s+name\.strip\(\)/.test(source);
      const rejects = /return\s*["']Name required["']\s*,\s*400/.test(source);
      const saves = /return\s*["']Saved["']/.test(source);
      if (field !== 'name') return {status: 200, body: '(wrong form field)'};
      if (!test.fields?.name?.trim() && guards && rejects) return {status: 400, body: 'Name required'};
      return {status: 200, body: saves ? 'Saved' : '(no success response)'};
    }
    if (task === 'template') {
      const name = source.match(/name\s*=\s*["']([^"']+)["']/)?.[1];
      const render = source.match(/return\s+render_template\(\s*["']([^"']+)["']\s*,\s*name\s*=\s*name\s*\)/);
      return {status: 200, body: render?.[1] === 'profile.html' && name ? `<h1>${esc(name)}</h1>` : '(template not rendered)'};
    }
    if (task === 'redirect') {
      const path = source.match(/return\s+redirect\(\s*["']([^"']+)["']\s*\)/)?.[1];
      return path ? {status: 302, body: `Location: ${path}`} : {status: 200, body: '(no redirect)'};
    }
    return {status: 500, body: 'Unsupported teaching scenario'};
  }
  function testCode() {
    const task = tasks[state.task];
    state.results = task.tests.map(test => {
      const actual = evaluate(state.code, test);
      return {...test, actual, pass: actual.status === test.status && actual.body === test.expected};
    });
    if (state.results.every(x => x.pass)) state.completed.add(task.id);
    emit('flask-route-builder', 'testRun', {task: task.id, passed: state.results.filter(x => x.pass).length, total: state.results.length});
    render();
  }
  function render() {
    const task = tasks[state.task];
    const hintCount = state.hints[task.id] || 0;
    mount.innerHTML = `
      <div class="kicker">CYBERSHARKS // CS50x // CODE PRACTICE</div>
      <h1>Flask: Route Builder</h1>
      <p class="muted">Write small Flask route patterns, test HTTP behavior, and learn from failures. This is a restricted teaching evaluator, not a full Python/Flask runtime.</p>
      <div class="layout">
        <aside>
          <section class="panel"><h2>Work orders</h2>${tasks.map((t, i) => `<button class="${i === state.task ? 'selected' : ''}" data-task="${i}" style="display:block;width:100%;text-align:left;margin:6px 0">${state.completed.has(t.id) ? '✓ ' : '○ '}${esc(t.title)}</button>`).join('')}</section>
          <section class="panel"><h2>Progressive hints</h2><p class="muted">Hints build from a concept to a usable code pattern.</p><button id="hint" ${hintCount >= 4 ? 'disabled' : ''}>Reveal next hint (${hintCount}/4)</button>${task.hints.slice(0, hintCount).map((h, i) => `<div class="status"><strong>Hint ${i + 1}</strong><pre>${esc(h)}</pre></div>`).join('')}</section>
          <section class="panel"><h2>Next step</h2><p>Once you understand the route patterns, implement the real CS50x Birthdays and Finance applications in Codespaces.</p><a href="https://cs50.harvard.edu/x/2026/psets/9/" target="_blank" rel="noopener">Official PSet 9</a><p><a href="../flask-lifecycle-debugger/">Review Request Lifecycle Debugger</a></p></section>
        </aside>
        <section>
          <div class="panel"><h2>${esc(task.title)}</h2><p>${esc(task.objective)}</p><label for="source">Flask route code</label><textarea id="source" spellcheck="false"></textarea><div class="row"><button class="primary" id="run">Run behavioral tests</button><button id="reset">Reset starter code</button></div></div>
          <div class="panel"><h2>Test results</h2>${state.results ? state.results.map((r, i) => `<div class="check ${r.pass ? 'done' : ''}"><strong class="${r.pass ? 'good' : 'bad'}">${r.pass ? '✓ PASS' : '✕ RETRY'}</strong> Test ${i + 1}: ${esc(r.method + ' ' + r.path)}<br><small>Expected HTTP ${r.status}: ${esc(r.expected)}</small><br><small>Observed HTTP ${r.actual.status}: ${esc(r.actual.body)}</small></div>`).join('') : '<p class="muted">Write code and run the tests. Tests evaluate observable responses, not just whether a keyword appears.</p>'}</div>
        </section>
      </div>`;
    const source = mount.querySelector('#source');
    source.value = state.code;
    source.oninput = e => {state.code = e.target.value;};
    mount.querySelector('#run').onclick = testCode;
    mount.querySelector('#reset').onclick = () => {state.code = task.starter; state.results = null; render();};
    mount.querySelector('#hint').onclick = () => {state.hints[task.id] = Math.min(4, hintCount + 1); render();};
    mount.querySelectorAll('[data-task]').forEach(button => {
      button.onclick = () => {state.task = Number(button.dataset.task); state.code = tasks[state.task].starter; state.results = null; render();};
    });
  }
  render();
})();
