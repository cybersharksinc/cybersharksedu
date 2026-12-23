/* Shared AI lab checklist, progressive assistance, and evidence integration. */
(() => {
  'use strict';

  if (window.CS_AI) return;

  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, character => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[character]);
  }

  function createMission(tasks, check, resetScenario) {
    const host = document.getElementById('tasks');
    const progress = document.getElementById('progress');
    const bar = document.getElementById('bar');
    const success = document.getElementById('success');
    const assistance = window.CS_HELP.create(tasks, event => {
      if (event.type === 'hint') {
        window.CS_EVIDENCE?.recordHint(event.index, event.level);
      } else {
        window.CS_EVIDENCE?.recordExplanation(event.index);
      }
    });
    const completed = new Set();

    function render() {
      tasks.forEach((task, index) => {
        if (check(index)) completed.add(index);
      });
      host.innerHTML = tasks.map((task, index) => `
        <section class="task ${completed.has(index) ? 'done' : ''}">
          <div class="taskline">
            <span class="tick" aria-hidden="true">${completed.has(index) ? '✓' : '○'}</span>
            <span>${escapeHtml(task.label)}</span>
          </div>
          ${assistance.buttons(index)}
        </section>
      `).join('');
      assistance.bind(host, render);
      const count = completed.size;
      progress.textContent = `${count} / ${tasks.length} objectives`;
      bar.style.width = `${100 * count / tasks.length}%`;
      success.hidden = count !== tasks.length;
      window.CS_EVIDENCE?.updateObjectives(tasks.map((task, index) => ({
        label: task.label,
        completed: completed.has(index),
        hints: assistance.count(index),
        explanationViewed: assistance.explained(index)
      })));
    }

    function reset() {
      completed.clear();
      assistance.reset();
      resetScenario();
      render();
      window.CS_EVIDENCE?.recordAction('lab-reset', {});
    }

    document.getElementById('reset').addEventListener('click', reset);
    document.getElementById('check').addEventListener('click', render);
    render();
    return { render, reset };
  }

  window.CS_AI = {
    createMission,
    escapeHtml,
    record: (type, detail) => window.CS_EVIDENCE?.recordAction(type, detail)
  };
})();
