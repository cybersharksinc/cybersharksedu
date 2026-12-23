/* Interactive multi-label training: every round represents all shapes and colors. */
(() => {
  'use strict';

  function start() {
    if (!window.CS_AI) return;

    const element = id => document.getElementById(id);
    const colors = ['Red', 'Blue', 'Green'];
    const shapes = ['Circle', 'Square', 'Triangle'];
    const tags = [...shapes, ...colors];
    const training = [];
    const counts = Object.fromEntries(tags.map(tag => [tag, 0]));
    const state = { trained: false, tests: 0, inspected: false, revised: false, retrained: false, before: null, after: null, round: 0 };
    let current = [];
    let selected = new Set();
    let mission;

    function shuffle(items) {
      for (let index = items.length - 1; index > 0; index--) {
        const other = Math.floor(Math.random() * (index + 1));
        [items[index], items[other]] = [items[other], items[index]];
      }
      return items;
    }

    function createRound() {
      // A complete 3x3 cross-product guarantees every shape and color appears.
      const items = shapes.flatMap(shape => colors.map(color => ({
        shape,
        color,
        size: 0.75 + Math.random() * 0.35,
        rotation: Math.floor(Math.random() * 4) * 15,
        offsetX: Math.floor(Math.random() * 13) - 6,
        offsetY: Math.floor(Math.random() * 13) - 6,
        shade: Math.floor(Math.random() * 19) - 9
      })));
      return shuffle(items);
    }

    function drawing(item) {
      const base = { Red: [235, 75, 92], Blue: [65, 143, 233], Green: [65, 200, 112] }[item.color];
      const color = `rgb(${base.map(value => Math.max(0, Math.min(255, value + item.shade))).join(',')})`;
      const shape = item.shape === 'Circle'
        ? '<circle cx="50" cy="50" r="29" />'
        : item.shape === 'Square'
          ? '<rect x="22" y="22" width="56" height="56" />'
          : '<polygon points="50,15 84,79 16,79" />';
      return `<svg viewBox="0 0 100 100" role="img" aria-label="Training shape">
        <g fill="${color}" transform="translate(${item.offsetX} ${item.offsetY}) rotate(${item.rotation} 50 50) translate(${50 * (1 - item.size)} ${50 * (1 - item.size)}) scale(${item.size})">${shape}</g>
      </svg>`;
    }

    function coverage() {
      element('training-count').textContent = `${training.length} labeled samples`;
      element('coverage').innerHTML = tags.map(tag => `
        <span class="ai-coverage-item">${tag}: <strong>${counts[tag]}/3 rounds</strong></span>
      `).join('');
    }

    function renderRound() {
      current = createRound();
      selected = new Set();
      const target = element('target-select').value;
      state.round++;
      element('sample-number').textContent = `Round ${state.round}: Find every ${target.toLowerCase()}`;
      element('shape-display').innerHTML = current.map((item, index) => `
        <button type="button" class="ai-shape-tile" data-tile="${index}" aria-pressed="false" aria-label="Select shape ${index + 1}">
          ${drawing(item)}
          <span>Sample ${index + 1}</span>
        </button>
      `).join('');
      element('shape-display').querySelectorAll('[data-tile]').forEach(button => {
        button.addEventListener('click', () => {
          const index = Number(button.dataset.tile);
          if (selected.has(index)) selected.delete(index);
          else selected.add(index);
          button.setAttribute('aria-pressed', String(selected.has(index)));
        });
      });
      coverage();
      element('train-button').disabled = training.length === 0;
      element('run-button').disabled = !state.trained;
      element('repair-button').disabled = training.length === 0;
      mission.render();
    }

    function saveRound() {
      const target = element('target-select').value;
      current.forEach((item, index) => {
        training.push({ ...item, target, selected: selected.has(index) });
      });
      counts[target]++;
      state.trained = false;
      window.CS_AI.record('training-round', { target, selected: [...selected], samples: current.length });
      element('status').textContent = `Saved nine labeled examples for ${target}. Your choices, including mistakes, are training data.`;
      renderRound();
    }

    function predict(item) {
      // A small nearest-neighbor learner. It sees measurements, not the true tags.
      // For each target, nearby examples vote using geometric and color measurements.
      const geometry = { Circle: 0, Square: 1, Triangle: 2 };
      const palette = { Red: 0, Blue: 1, Green: 2 };
      return tags.filter(target => {
        const records = training.filter(row => row.target === target);
        if (!records.length) return false;
        const ranked = records.map(row => {
          const shapeDistance = Math.abs(geometry[row.shape] - geometry[item.shape]);
          const colorDistance = Math.abs(palette[row.color] - palette[item.color]);
          const distance = target === 'Circle' || target === 'Square' || target === 'Triangle'
            ? shapeDistance * 3 + colorDistance * 0.2 + Math.abs(row.size - item.size) * 0.2
            : colorDistance * 3 + shapeDistance * 0.2 + Math.abs(row.size - item.size) * 0.2;
          return { distance, selected: row.selected };
        }).sort((a, b) => a.distance - b.distance);
        const neighbors = ranked.slice(0, Math.min(5, ranked.length));
        const votes = neighbors.reduce((sum, row) => sum + (row.selected ? 1 : 0), 0);
        return votes > neighbors.length / 2;
      });
    }

    function trainModel() {
      state.trained = true;
      if (state.tests) state.retrained = true;
      element('status').textContent = `Model trained using ${training.length} labeled samples across ${tags.filter(tag => counts[tag]).length} categories.`;
      window.CS_AI.record('classifier-trained', { samples: training.length, counts: { ...counts } });
      renderRound();
    }

    function testModel() {
      const examples = createRound();
      const results = examples.map(item => {
        const predicted = predict(item);
        const actual = [item.shape, item.color];
        return { item, predicted, actual, correct: tags.every(tag => predicted.includes(tag) === actual.includes(tag)) };
      });
      const accurate = results.filter(row => row.correct).length;
      state.tests++;
      if (state.before === null) state.before = accurate;
      if (state.retrained && state.tests > 1) state.after = accurate;
      state.inspected = false;
      element('results').innerHTML = `
        <h3>Test ${state.tests}: ${accurate} / 9 fully correct</h3>
        <p class="ai-muted">Unseen variations of all nine shape/color combinations.</p>
        <div class="ai-scroll"><table class="ai-table">
          <thead><tr><th>Sample</th><th>Predicted tags</th><th>Actual tags</th><th>Match</th></tr></thead>
          <tbody>${results.map(row => `<tr>
            <td>${row.item.color} ${row.item.shape}</td>
            <td>${row.predicted.join(', ') || '(none)'}</td>
            <td>${row.actual.join(', ')}</td>
            <td>${row.correct ? 'Yes' : 'No'}</td>
          </tr>`).join('')}</tbody>
        </table></div>
        <p>${state.after === null ? 'Train more categories and compare another test.' : `First test: ${state.before}/9. Latest test: ${state.after}/9. Improvement is not guaranteed.`}</p>
      `;
      element('status').textContent = 'Inspect your predictions, then add or correct training records.';
      window.CS_AI.record('classifier-test', { accurate, total: 9, counts: { ...counts } });
      mission.render();
    }

    function inspectErrors() {
      if (!state.tests) return;
      state.inspected = true;
      element('status').textContent = 'Compare predicted and actual labels. Missing or incorrectly trained categories can explain mistakes.';
      window.CS_AI.record('classifier-errors-inspected', { tests: state.tests });
      mission.render();
    }

    function reviewTraining() {
      element('training-records').innerHTML = training.map((row, index) => `
        <tr><td>${index + 1}</td><td>${row.color} ${row.shape}</td><td>${row.target}</td>
          <td><label><input type="checkbox" data-row="${index}" ${row.selected ? 'checked' : ''}> Matches category</label></td></tr>
      `).join('');
      element('repair-panel').hidden = false;
    }

    function saveCorrections() {
      training.forEach((row, index) => {
        row.selected = element('training-records').querySelector(`[data-row="${index}"]`).checked;
      });
      state.revised = true;
      state.trained = false;
      element('repair-panel').hidden = true;
      element('status').textContent = 'Corrections saved. Retrain and test again.';
      window.CS_AI.record('classifier-labels-revised', { count: training.length });
      renderRound();
    }

    function reset() {
      training.length = 0;
      tags.forEach(tag => { counts[tag] = 0; });
      Object.assign(state, { trained: false, tests: 0, inspected: false, revised: false, retrained: false, before: null, after: null, round: 0 });
      element('results').replaceChildren();
      element('repair-panel').hidden = true;
      element('status').textContent = 'Choose a category, then select all matching samples.';
      renderRound();
    }

    const tasks = [
      { label: 'Train at least one shape and one color category', hint: 'Use the category selector to train both types of labels.', why: 'A multi-label classifier needs examples for each type of property.' },
      { label: 'Train all six categories for three rounds each', hint: 'The coverage panel shows rounds completed for each category.', why: 'Balanced category coverage reduces gaps in training.' },
      { label: 'Train and test the classifier', hint: 'Train model, then run a test on unseen shapes.', why: 'Testing measures generalization, not just memorization.' },
      { label: 'Inspect prediction mismatches', hint: 'Review the results and select Inspect errors.', why: 'Error analysis reveals missing or misleading training examples.' },
      { label: 'Retrain and compare a second test', hint: 'Add more examples or correct labels, retrain, and run another test.', why: 'Model behavior should change in response to revised training data.' }
    ];

    mission = window.CS_AI.createMission(tasks, index => [
      shapes.some(tag => counts[tag] > 0) && colors.some(tag => counts[tag] > 0),
      tags.every(tag => counts[tag] >= 3),
      state.tests > 0,
      state.inspected || state.tests > 1,
      state.after !== null
    ][index], reset);

    element('save-label').addEventListener('click', saveRound);
    element('target-select').addEventListener('change', renderRound);
    element('train-button').addEventListener('click', trainModel);
    element('run-button').addEventListener('click', testModel);
    element('inspect-button').addEventListener('click', inspectErrors);
    element('repair-button').addEventListener('click', reviewTraining);
    element('save-repairs').addEventListener('click', saveCorrections);
    reset();
  }

  if (window.CS_AI) start();
  else document.addEventListener('cs:framework-ready', start, { once: true });
})();
