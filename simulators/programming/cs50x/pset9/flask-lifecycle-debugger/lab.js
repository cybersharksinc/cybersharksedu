(() => {
  'use strict';
  const {escape: esc, sourceLines, emit} = window.CS_FLASK;
  const mount = document.querySelector('#lab');
  const scenarios = [
    {
      id: 'hello', title: 'Hello: route and response', method: 'GET', path: '/hello', fields: {},
      source: '@app.route("/hello")\ndef hello():\n    return "Hello, visitor!"',
      stages: [
        [0, 'Browser sends GET /hello.', 'The browser constructs a request for the URL /hello.', 'GET /hello'],
        [1, 'Flask matches the decorator.', 'The route decorator registers the URL /hello and its allowed methods.', 'Route: /hello → hello()'],
        [2, 'Python enters hello().', 'The matching function is called. No form data is needed.', 'Function: hello()'],
        [3, 'Return value becomes a response.', 'Flask turns the returned string into an HTTP 200 response.', '200 OK: Hello, visitor!']
      ]
    },
    {
      id: 'form', title: 'POST: form data and validation', method: 'POST', path: '/greet', fields: {name: 'Alex'},
      source: '@app.route("/greet", methods=["GET", "POST"])\ndef greet():\n    if request.method == "POST":\n        name = request.form.get("name", "")\n        if not name.strip():\n            return "Name required", 400\n        return render_template("greet.html", name=name)\n    return render_template("form.html")',
      stages: [
        [0, 'Browser submits POST /greet.', 'Form fields are encoded in the request body, not automatically appended to the URL.', 'POST /greet  name=Alex'],
        [1, 'Flask matches path and method.', 'The decorator explicitly permits GET and POST. Otherwise Flask would return 405.', 'Route: /greet → greet()'],
        [2, 'Python branches on request.method.', 'The POST branch runs. The GET branch would render the form instead.', 'request.method = POST'],
        [3, 'request.form reads name.', 'The request object exposes the submitted field. The value comes from the browser.', 'name = Alex'],
        [4, 'Validation checks the value.', 'Empty or whitespace-only names receive a 400 response. Valid names continue.', 'name.strip() = Alex'],
        [6, 'render_template builds HTML.', 'The template receives name=Alex; the template engine inserts the escaped value.', '200 OK: Hello, Alex!']
      ]
    },
    {
      id: 'invalid', title: 'Invalid form: early return', method: 'POST', path: '/greet', fields: {name: ''},
      source: '@app.route("/greet", methods=["GET", "POST"])\ndef greet():\n    if request.method == "POST":\n        name = request.form.get("name", "")\n        if not name.strip():\n            return "Name required", 400\n        return render_template("greet.html", name=name)\n    return render_template("form.html")',
      stages: [
        [0, 'Browser submits an empty field.', 'The POST request contains an empty name value.', 'POST /greet  name='],
        [1, 'Flask matches the route.', 'The path and method are valid.', 'Route: /greet → greet()'],
        [2, 'POST branch executes.', 'Python enters the branch for POST requests.', 'request.method = POST'],
        [3, 'Form data is read.', 'The submitted name is an empty string.', 'name = ""'],
        [4, 'Validation fails.', 'The empty string fails the check; the function returns early.', 'not name.strip() = True'],
        [5, 'HTTP 400 is returned.', 'The template call never executes because return exits the function.', '400 Bad Request: Name required']
      ]
    },
    {
      id: 'template', title: 'GET: template rendering', method: 'GET', path: '/profile', fields: {},
      source: '@app.route("/profile")\ndef profile():\n    user = {"name": "Morgan"}\n    return render_template("profile.html", user=user)',
      stages: [
        [0, 'Browser requests a profile.', 'A GET request asks for /profile.', 'GET /profile'],
        [1, 'Flask matches the route.', 'The /profile handler is selected.', 'Route: /profile → profile()'],
        [2, 'Python creates the data.', 'A dictionary supplies values for the template.', 'user = {name: Morgan}'],
        [3, 'Template renders.', 'The template uses {{ user.name }} to display Morgan. Template output is HTML.', '200 OK: <h1>Morgan</h1>']
      ]
    },
    {
      id: 'redirect', title: 'POST → redirect → GET', method: 'POST', path: '/birthdays', fields: {name: 'Ari'},
      source: '@app.route("/birthdays", methods=["GET", "POST"])\ndef birthdays():\n    if request.method == "POST":\n        name = request.form.get("name")\n        save_record(name)\n        return redirect("/birthdays")\n    return render_template("birthdays.html")',
      stages: [
        [0, 'Browser sends POST.', 'The form submits a new record.', 'POST /birthdays  name=Ari'],
        [1, 'Route is matched.', 'Flask invokes birthdays() for POST.', 'Route: /birthdays'],
        [2, 'POST branch executes.', 'The handler enters the branch for submissions.', 'request.method = POST'],
        [3, 'Submitted name is read.', 'The server reads the field from request.form.', 'name = Ari'],
        [4, 'Record is saved.', 'Application logic writes the record. This lab models storage rather than running a database.', 'records += Ari'],
        [5, 'Server returns redirect.', 'A 302 response includes a Location header, not the final page HTML.', '302 Location: /birthdays'],
        [0, 'Browser follows redirect.', 'The browser issues a new GET /birthdays request.', 'GET /birthdays'],
        [6, 'GET branch renders a template.', 'The browser receives a new HTML page after following the redirect.', '200 OK: Birthdays page']
      ]
    },
    {
      id: 'method', title: '405: wrong HTTP method', method: 'POST', path: '/hello', fields: {},
      source: '@app.route("/hello")\ndef hello():\n    return "Hello, visitor!"',
      stages: [
        [0, 'Browser sends POST /hello.', 'The browser submits a method the route does not allow.', 'POST /hello'],
        [1, 'Flask checks route methods.', 'The route exists, but its decorator only allows GET by default.', 'Allowed: GET'],
        [1, 'Flask returns 405.', 'The function body does not run. This is different from a missing route (404).', '405 Method Not Allowed']
      ]
    }
  ];
  const state = {scenario: 0, step: -1, visited: new Set(), prediction: ''};
  function render() {
    const current = scenarios[state.scenario];
    const active = state.step >= 0 ? current.stages[state.step] : null;
    mount.innerHTML = `
      <div class="kicker">CYBERSHARKS // CS50x // TRACE LAB</div>
      <h1>Flask: Request Lifecycle Debugger</h1>
      <p class="muted">Trace what Flask does with an HTTP request. Source is read-only; the Route Builder is where you write code.</p>
      <div class="layout">
        <aside>
          <section class="panel"><h2>Choose an investigation</h2>
            <label for="scenario">Request scenario</label>
            <select id="scenario">${scenarios.map((s, i) => `<option value="${i}" ${state.scenario === i ? 'selected' : ''}>${esc(s.title)}</option>`).join('')}</select>
            <div class="check ${state.visited.has(current.id) ? 'done' : ''}">${state.visited.has(current.id) ? '✓' : '○'} Trace this request to its response</div>
            <p class="muted">Completed traces: ${state.visited.size} / ${scenarios.length}</p>
          </section>
          <section class="panel"><h2>Predict first</h2><p>What HTTP status or response do you expect?</p>
            <select id="prediction"><option value="">Choose a prediction</option>${['200','302','400','404','405'].map(x => `<option value="${x}" ${state.prediction === x ? 'selected' : ''}>${x}</option>`).join('')}</select>
            <p class="muted">Predictions are for reflection, not grades.</p>
          </section>
          <section class="panel"><h2>How to use the debugger</h2><p>Read the source, predict what will happen, then step through one operation at a time. Watch which line is active and what data changes.</p><a href="../flask-route-builder/">Open Flask Route Builder</a></section>
        </aside>
        <section>
          <div class="panels">
            <section class="panel"><h2>Browser request</h2><pre>${esc(current.method + ' ' + current.path + '\n' + Object.entries(current.fields).map(([k,v]) => `${k}=${v}`).join('&'))}</pre><h2>Browser response</h2><div class="status">${esc(active?.[3] || 'Not sent yet')}</div></section>
            <section class="panel"><h2>Python / Flask source</h2><pre>${sourceLines(current.source, active ? active[0] : -1)}</pre></section>
          </div>
          <section class="panel"><h2>Execution trace</h2><div class="row"><button id="back" ${state.step < 0 ? 'disabled' : ''}>← Previous</button><button class="primary" id="next" ${state.step >= current.stages.length - 1 ? 'disabled' : ''}>${state.step < 0 ? 'Send request' : 'Next operation →'}</button><button id="restart">Restart trace</button><small>Step ${Math.max(0, state.step + 1)} / ${current.stages.length}</small></div>
            ${active ? `<div class="status"><span class="stage">${esc(active[1])}</span><p>${esc(active[2])}</p><strong>${esc(active[3])}</strong></div>` : '<p class="muted">The trace is waiting. Predict a result before you send the request.</p>'}
            ${state.step >= current.stages.length - 1 ? `<p class="good">✓ Trace complete. Compare the response with your prediction: ${esc(state.prediction || 'none recorded')}.</p>` : ''}
          </section>
        </section>
      </div>`;
    mount.querySelector('#scenario').onchange = e => {state.scenario = Number(e.target.value); state.step = -1; state.prediction = ''; render();};
    mount.querySelector('#prediction').onchange = e => {state.prediction = e.target.value;};
    mount.querySelector('#back').onclick = () => {state.step = Math.max(-1, state.step - 1); render();};
    mount.querySelector('#next').onclick = () => {
      state.step = Math.min(current.stages.length - 1, state.step + 1);
      if (state.step === current.stages.length - 1) state.visited.add(current.id);
      emit('flask-lifecycle-debugger', 'traceStep', {scenario: current.id, step: state.step});
      render();
    };
    mount.querySelector('#restart').onclick = () => {state.step = -1; render();};
  }
  render();
})();
