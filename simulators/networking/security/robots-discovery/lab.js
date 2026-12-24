(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const safe = value => String(value ?? '').replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[character]));
  const tasks = [{"label": "Open the public website and inspect its navigation.", "hint": "Start at the homepage.", "why": "Establish what ordinary visitors can see."}, {"label": "Find and read robots.txt.", "hint": "Try /robots.txt in the address bar.", "why": "Robots directives are public crawler guidance, not security controls."}, {"label": "Follow an unlinked path revealed by robots.txt.", "hint": "Look for a Disallow path.", "why": "An unlinked URL can still be publicly reachable."}, {"label": "Locate the exposed internal document.", "hint": "Explore the directory and its linked files.", "why": "Sensitive information should be protected by authentication."}, {"label": "Demonstrate that access control is missing.", "hint": "Try opening the file without logging in.", "why": "A robots.txt rule does not prevent unauthorized access."}];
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
    let visited = new Set(), history = [], current = '/', finding = false;
  const pages = {
    '/': '<h2>Harbor Public Library</h2><p>Welcome to the public catalog.</p><p><a data-path="/events">Events</a> · <a data-path="/hours">Hours</a></p>',
    '/events': '<h2>Events</h2><p>Community technology workshops, Saturdays at 10 AM.</p>',
    '/hours': '<h2>Hours</h2><p>Monday–Friday, 9 AM–6 PM.</p>',
    '/robots.txt': '<pre>User-agent: *\nDisallow: /archive/\nDisallow: /staff-preview/</pre><p>These are crawler preferences, not access restrictions.</p>',
    '/archive/': '<h2>Public Archive</h2><p>Old newsletters and event flyers.</p>',
    '/staff-preview/': '<h2>Staff Preview</h2><p>Unlinked preview directory.</p><p><a data-path="/staff-preview/renovation-plan.html">renovation-plan.html</a></p>',
    '/staff-preview/renovation-plan.html': '<h2>Internal Renovation Plan</h2><p>INTERNAL DRAFT: Staff access was intended. This preview includes an unreleased contractor schedule.</p><p>No login was required to view this document.</p>'
  };
  const checks = [() => visited.has('/'), () => visited.has('/robots.txt'), () => visited.has('/staff-preview/'), () => visited.has('/staff-preview/renovation-plan.html'), () => finding];
  function navigate(path) {
    if (!(path in pages)) { $('page').innerHTML = '<h2>404</h2><p>Page not found in this fictional site.</p>'; return; }
    history.push(current); current = path; visited.add(path);
    $('address').value = 'https://harbor-library.test' + path;
    $('page').innerHTML = pages[path];
    $('page').querySelectorAll('[data-path]').forEach(link => link.onclick = () => navigate(link.dataset.path));
    $('trail').textContent = 'Pages visited: ' + [...visited].join(', ');
    refresh();
  }
  function reset() { visited = new Set(); history = []; current = '/'; finding = false; navigate('/'); report('Investigation restarted.'); }
  function start() {
    $('go').onclick = () => { try { const url = new URL($('address').value); if (url.hostname !== 'harbor-library.test') return report('Only harbor-library.test exists in this simulation.'); navigate(url.pathname); } catch { report('Enter a valid fictional URL.'); } };
    $('address').onkeydown = event => { if (event.key === 'Enter') $('go').click(); };
    $('back').onclick = () => { if (history.length) navigate(history.pop()); };
    $('record').onclick = () => { finding = visited.has('/staff-preview/renovation-plan.html'); report(finding ? 'Finding recorded: unlinked internal document accessible without authentication.' : 'Find the exposed document before recording the issue.'); };
    reset();
  }
  initialize();
})();
