/* Miniature supervised classifier: predictions are derived from student labels. */
(() => {
  'use strict';

  function start() {
    if (!window.CS_AI) return;
    const $ = id => document.getElementById(id);
    const colors = ['Red', 'Blue', 'Green'];
    const shapes = ['Circle', 'Square', 'Triangle'];
    const tags = [...colors, ...shapes];
    const samples = [];
    const testSet = [];
    const state = { index: 0, trained: false, tests: 0, errorsViewed: false, improved: false, baseline: null, rounds: [] };
    let mission;

    function sample(index) {
      // A deterministic sequence ensures broad coverage without external images.
      return {
        color: colors[(index * 2 + Math.floor(index / 3)) % 3],
        shape: shapes[(index + Math.floor(index / 2)) % 3],
        id: index
      };
    }

    function drawing(item) {
      const color = { Red: '#ff5a70', Blue: '#4d9fff', Green: '#b8ff36' }[item.color];
      const element = item.shape === 'Circle'
        ? `<circle cx="100" cy="100" r="66" fill="${color}"/>`
        : item.shape === 'Square'
          ? `<rect x="37" y="37" width="126" height="126" rx="4" fill="${color}"/>`
          : `<polygon points="100,25 177,169 23,169" fill="${color}"/>`;
      return `<svg viewBox="0 0 200 200" role="img" aria-label="A colored shape">${element}</svg>`;
    }

    function model() {
      // For each feature/tag pair, estimate P(tag | feature) with Laplace smoothing.
      const counts = {};
      for (const tag of tags) {
        counts[tag] = {};
        for (const feature of [...colors, ...shapes]) {
          const relevant = samples.filter(entry => entry.item.color === feature || entry.item.shape === feature);
          const positive = relevant.filter(entry => entry.labels.includes(tag)).length;
          counts[tag][feature] = (positive + 1) / (relevant.length + 2);
        }
      }
      return item => tags.filter(tag => {
        const colorEvidence = counts[tag][item.color];
        const shapeEvidence = counts[tag][item.shape];
        // Both features contribute. This intentionally simple model can learn spurious correlations.
        return (colorEvidence + shapeEvidence) / 2 >= 0.51;
      });
    }

    function renderSample() {
      const item = sample(state.index);
      $('sample-number').textContent = `Training example ${state.index + 1}`;
      $('shape-display').innerHTML = drawing(item);
      $('tag-controls').innerHTML = tags.map(tag => `
        <label><input type="checkbox" value="${tag}"> ${tag}</label>
      `).join('');
      $('training-count').textContent = String(samples.length);
      $('train-button').disabled = samples.length < 6;
      $('run-button').disabled = !state.trained;
      $('repair-button').disabled = !state.errorsViewed;
      mission.render();
    }

    function labelSample() {
      const labels = [...$('tag-controls').querySelectorAll('input:checked')].map(input => input.value);
      samples.push({ item: sample(state.index), labels });
      window.CS_AI.record('training-label', { sample: state.index, labels });
      state.index++;
      state.trained = false;
      $('status').textContent = `Saved ${labels.length} labels. These become training data, even when incorrect.`;
      renderSample();
    }

    function train() {
      state.trained = true;
      window.CS_AI.record('model-trained', { examples: samples.length });
      $('status').textContent = `Model trained on ${samples.length} student-labeled examples.`;
      renderSample();
    }

    function test() {
      const predict = model();
      testSet.length = 0;
      for (let i = 0; i < 12; i++) {
        const item = { color: colors[i % 3], shape: shapes[Math.floor(i / 3) % 3], id: `test-${i}` };
        const predicted = predict(item);
        const actual = [item.color, item.shape];
        const correct = tags.every(tag => predicted.includes(tag) === actual.includes(tag));
        testSet.push({ item, predicted, actual, correct });
      }
      const accurate = testSet.filter(entry => entry.correct).length;
      state.tests++;
      state.errorsViewed = false;
      if (state.baseline === null) state.baseline = accurate;
      if (state.rounds.length && samples.length > state.rounds.at(-1).trainingCount) state.improved = true;
      state.rounds.push({ trainingCount: samples.length, accurate });
      $('results').innerHTML = `
        <h3>Test run ${state.tests}: ${accurate} / 12 fully correct</h3>
        <p class="ai-muted">All color and shape tags must match to count as fully correct.</p>
        <div class="ai-scroll"><table class="ai-table"><thead><tr><th>Sample</th><th>Model labels</th><th>Actual labels</th><th>Result</th></tr></thead><tbody>
          ${testSet.map((entry, index) => `<tr><td>${index + 1}: ${entry.item.color} ${entry.item.shape}</td><td>${entry.predicted.join(', ') || '(none)'}</td><td>${entry.actual.join(', ')}</td><td>${entry.correct ? 'Match' : 'Mismatch'}</td></tr>`).join('')}
        </tbody></table></div>
      `;
      window.CS_AI.record('classifier-tested', { accurate, total: 12, trainingCount: samples.length });
      $('status').textContent = 'Review the test results to investigate errors.';
      mission.render();
    }

    function inspect() {
      if (!state.tests) return;
      state.errorsViewed = true;
      const errors = testSet.filter(entry => !entry.correct);
      $('status').textContent = errors.length
        ? `${errors.length} mismatches. Look for incorrect labels, missing combinations, and repeated color/shape associations.`
        : 'No mismatches in this test. Try training with deliberately inconsistent labels to explore failure modes.';
      window.CS_AI.record('errors-reviewed', { mismatches: errors.length });
      renderSample();
    }

    function repair() {
      // Students inspect and correct their actual recorded labels; no automatic repair.
      $('training-records').innerHTML = samples.map((entry, index) => `
        <tr><td>${index + 1}</td><td>${entry.item.color} ${entry.item.shape}</td><td>${tags.map(tag => `
          <label><input type="checkbox" data-row="${index}" value="${tag}" ${entry.labels.includes(tag) ? 'checked' : ''}>${tag}</label>
        `).join(' ')}</td></tr>
      `).join('');
      $('repair-panel').hidden = false;
      $('status').textContent = 'Edit labels in the training table, then save and retrain.';
    }

    function saveRepairs() {
      for (let index = 0; index < samples.length; index++) {
        samples[index].labels = [...$('training-records').querySelectorAll(`input[data-row="${index}"]:checked`)]
          .map(input => input.value);
      }
      state.trained = false;
      $('repair-panel').hidden = true;
      $('status').textContent = 'Corrections saved. Train again, then run another test.';
      window.CS_AI.record('training-records-edited', { count: samples.length });
      renderSample();
    }

    function reset() {
      samples.length = 0;
      testSet.length = 0;
      Object.assign(state, { index: 0, trained: false, tests: 0, errorsViewed: false, improved: false, baseline: null, rounds: [] });
      $('results').replaceChildren();
      $('repair-panel').hidden = true;
      $('status').textContent = 'Start by labeling the displayed shape.';
      renderSample();
    }

    const tasks = [
      { label: 'Label at least six training examples', hint: 'Choose all tags that describe each shape.', why: 'A supervised model learns from the labels supplied by people.' },
      { label: 'Train a model using your labels', hint: 'After six examples, use Train model.', why: 'Training summarizes patterns in the examples, including mistakes.' },
      { label: 'Run a test on unseen combinations', hint: 'Train first, then use Run test.', why: 'A separate test set checks generalization rather than memorization.' },
      { label: 'Inspect the model predictions and mismatches', hint: 'Select Inspect errors after a test.', why: 'Error analysis identifies gaps or misleading associations.' },
      { label: 'Edit training labels, retrain, and test again', hint: 'Open training records, save corrections, train, and run another test.', why: 'Improving the training dataset can change what the model learns.' }
    ];

    mission = window.CS_AI.createMission(tasks, index => [
      samples.length >= 6,
      state.rounds.length > 0 || state.trained,
      state.tests >= 1,
      state.errorsViewed || state.improved,
      state.improved && state.tests >= 2
    ][index], reset);

    $('save-label').addEventListener('click', labelSample);
    $('train-button').addEventListener('click', train);
    $('run-button').addEventListener('click', test);
    $('inspect-button').addEventListener('click', inspect);
    $('repair-button').addEventListener('click', repair);
    $('save-repairs').addEventListener('click', saveRepairs);
    renderSample();
  }

  if (window.CS_AI) start();
  else document.addEventListener('cs:framework-ready', start, { once: true });
})();
