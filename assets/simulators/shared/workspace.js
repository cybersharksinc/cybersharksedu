/* Shared simulator workspace utilities; never duplicates toolbar, hints, or evidence controls. */
(() => {
  'use strict';
  if (window.CS_SIMULATOR_WORKSPACE) return;
  const escape = value => String(value ?? '').replace(/[&<>"']/g, character => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character]));
  function start(tasks, createState, renderWorkspace, verify) {
    let state = createState();
    const host = document.getElementById('workstation');
    const status = document.getElementById('status');
    const events = [];
    let mission;
    function record(type, detail) {
      events.unshift({ type, detail });
      window.CS_AI.record(type, detail);
    }
    function draw() {
      host.innerHTML = renderWorkspace(state, { escape, events });
      host.querySelectorAll('[data-act]').forEach(element => element.addEventListener('click', () => {
        const action = element.dataset.act;
        const value = element.dataset.value || '';
        const outcome = state.act(action, value, host);
        record(action, { value, outcome });
        draw();
        mission.render();
      }));
      host.querySelectorAll('[data-field]').forEach(element => element.addEventListener('input', () => {
        state[element.dataset.field] = element.value;
      }));
      status.textContent = state.message || 'Inspect the application and complete the mission objectives.';
    }
    mission = window.CS_AI.createMission(tasks, index => verify(state, index), () => {
      state = createState();
      events.length = 0;
      draw();
    });
    draw();
    mission.render();
  }
  window.CS_SIMULATOR_WORKSPACE = { start, escape };
})();
