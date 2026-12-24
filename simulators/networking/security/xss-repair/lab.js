(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const safe = value => String(value ?? '').replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[character]));
  const tasks = [{"label": "Submit ordinary user content to the vulnerable preview.", "hint": "Try a harmless message first.", "why": "Understand the intended application behavior."}, {"label": "Observe an unsafe interpretation of HTML content.", "hint": "Use the provided harmless example payload.", "why": "Treating untrusted text as markup can cross a security boundary."}, {"label": "Inspect the difference between unsafe and safe DOM rendering.", "hint": "Compare innerHTML with textContent.", "why": "Safe text insertion does not parse user content as HTML."}, {"label": "Apply a safe DOM-rendering repair.", "hint": "Choose the replacement assignment that uses textContent.", "why": "Repair the output sink, not just a particular payload."}, {"label": "Retest ordinary and adversarial input after the repair.", "hint": "Run both tests with the safe renderer enabled.", "why": "A fix should preserve functionality while preventing code interpretation."}];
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
    let normal = false, unsafeObserved = false, inspected = false, repaired = false, testNormal = false, testPayload = false;
  const checks = [() => normal, () => unsafeObserved, () => inspected, () => repaired, () => testNormal && testPayload];
  const demo = '<b>Welcome!</b> <img src=x onerror="alert(1)">';
  function renderMessage() {
    const message = $('message').value;
    const isDemo = message === demo;
    if (repaired) $('preview').textContent = message;
    else if (isDemo) {
      // Simulated interpretation only. Never execute or inject user-supplied markup.
      $('preview').innerHTML = '<strong>Welcome!</strong> <span class="lab-warn">[SIMULATED: image error handler would run here]</span>';
      unsafeObserved = true;
    } else $('preview').textContent = message;
    if (!isDemo) normal = true;
    inspected = true;
    refresh();
  }
  function reset() { normal = false; unsafeObserved = false; inspected = false; repaired = false; testNormal = false; testPayload = false; $('message').value = 'Welcome to the board!'; $('fix').value = ''; $('code').textContent = 'preview.innerHTML = userMessage;'; $('preview').textContent = ''; $('repairState').textContent = ''; report('Try an ordinary message, then inspect the example.'); }
  function start() {
    $('normal').onclick = () => { $('message').value = 'Welcome to the board!'; };
    $('example').onclick = () => { $('message').value = demo; };
    $('submit').onclick = renderMessage;
    $('apply').onclick = () => { repaired = $('fix').value === 'escape'; $('code').textContent = repaired ? 'preview.textContent = userMessage;' : 'preview.innerHTML = userMessage;'; $('repairState').textContent = repaired ? 'Safe text rendering applied.' : 'This does not repair the unsafe HTML sink.'; refresh(); };
    $('testNormal').onclick = () => { $('message').value = 'Hello from the help desk!'; renderMessage(); testNormal = repaired && $('preview').textContent === $('message').value; refresh(); };
    $('testPayload').onclick = () => { $('message').value = demo; renderMessage(); testPayload = repaired && $('preview').textContent === demo; refresh(); };
    reset();
  }
  initialize();
})();
