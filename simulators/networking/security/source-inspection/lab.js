(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const safe = value => String(value ?? '').replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[character]));
  const tasks = [{"label": "Open the fictional website and inspect the public login page.", "hint": "The login form is shown on the right.", "why": "Observe what the application exposes to visitors."}, {"label": "Inspect the real HTML source or Developer Tools.", "hint": "Use Ctrl+U or F12; inspect the hidden demo configuration in this HTML file.", "why": "Anything delivered to a browser is visible to its user."}, {"label": "Locate the client-side demo credential.", "hint": "Search page source for training-only-config.", "why": "Credentials embedded in client-side files are not secret."}, {"label": "Sign in to the fictional admin area using the discovered credential.", "hint": "Enter the username and password found in the page source.", "why": "Hardcoded credentials can compromise access controls."}, {"label": "Identify the secure design principle.", "hint": "Authentication secrets belong on the server, never in client-side HTML.", "why": "A browser cannot protect secrets that it receives."}];
  let mission;
  function refresh() { mission?.render(); }
  function report(message) { $('status').textContent = message; refresh(); }
  function initialize() {
    if (!window.CS_AI || !window.CS_HELP) {
      setTimeout(initialize, 60);
      return;
    }
    mission = CS_AI.createMission(tasks, index => checks[index](), reset);
    $('reset').onclick = reset;
    start();
    refresh();
  }
    let inspected = false, located = false, logged = false, principle = false;
  const checks = [() => true, () => inspected, () => located, () => logged, () => principle];
  function reset() { inspected = false; located = false; logged = false; principle = false; ['inspected','located','principle'].forEach(id => $(id).checked = false); $('username').value = ''; $('password').value = ''; $('loginResult').textContent = ''; report('Use View Source or Developer Tools to inspect the page.'); }
  function start() {
    ['inspected','located','principle'].forEach(id => $(id).onchange = () => { inspected = $('inspected').checked; located = $('located').checked && inspected; principle = $('principle').checked; refresh(); });
    $('login').onclick = () => { logged = $('username').value === 'siteadmin' && $('password').value === 'demo-owl-47'; $('loginResult').textContent = logged ? 'Demo admin dashboard unlocked. This illustrates the risk of exposed client-side secrets.' : 'Incorrect demo credentials.'; refresh(); };
    reset();
  }
  initialize();
})();
