/* A transparent trigram language-model exercise, not a transformer model. */
(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const escapeHtml = value => window.CS_AI.escapeHtml(value);
  const starterSentences = [
    'The shark swims near the reef.',
    'The shark hunts small fish.',
    'The fish swims near the reef.',
    'The shark swims in the ocean.',
    'The fish hides in the coral.',
    'The shark hunts near the reef.'
  ];
  const state = {
    sentences: [...starterSentences],
    trained: false,
    model: new Map(),
    inspected: false,
    generated: 0,
    compared: false,
    lastOutput: '',
    temperature: 1
  };
  let mission;

  function tokenize(sentence) {
    return sentence.toLowerCase().match(/[a-z0-9']+|[.!?]/g) || [];
  }

  function buildModel() {
    state.model = new Map();
    for (const sentence of state.sentences) {
      const tokens = ['<start>', '<start>', ...tokenize(sentence), '<end>'];
      for (let i = 2; i < tokens.length; i++) {
        const key = `${tokens[i - 2]}|${tokens[i - 1]}`;
        if (!state.model.has(key)) state.model.set(key, new Map());
        const counts = state.model.get(key);
        counts.set(tokens[i], (counts.get(tokens[i]) || 0) + 1);
      }
    }
    state.trained = true;
    state.inspected = false;
    state.lastOutput = '';
    window.CS_AI.record('trigram-trained', { sentences: state.sentences.length, contexts: state.model.size });
    mission.render();
    showStatus(`Trained on ${state.sentences.length} sentences and ${state.model.size} two-token contexts.`);
    showPredictions();
  }

  function probabilities(counts, temperature) {
    if (!counts) return [];
    const entries = [...counts.entries()];
    const weights = entries.map(([, count]) => Math.pow(count, 1 / temperature));
    const total = weights.reduce((sum, weight) => sum + weight, 0);
    return entries.map(([token, count], index) => ({ token, count, probability: weights[index] / total }));
  }

  function sample(options) {
    let draw = Math.random();
    for (const option of options) {
      draw -= option.probability;
      if (draw <= 0) return option.token;
    }
    return options.at(-1)?.token;
  }

  function contextFrom(text) {
    const tokens = tokenize(text);
    return [...['<start>', '<start>', ...tokens]].slice(-2).join('|');
  }

  function showPredictions() {
    const context = contextFrom($('seed').value);
    const options = probabilities(state.model.get(context), state.temperature)
      .sort((left, right) => right.probability - left.probability);
    const host = $('probabilities');
    host.replaceChildren();
    if (!state.trained) {
      host.textContent = 'Train the model to inspect next-token predictions.';
      return;
    }
    if (!options.length) {
      host.textContent = 'This two-token context was not present in training. Try a phrase from the dataset.';
      return;
    }
    for (const option of options) {
      const row = document.createElement('div');
      row.className = 'ai-prob-row';
      row.innerHTML = `<span>${escapeHtml(option.token)}</span><div class="ai-prob-track"><div style="width:${(option.probability * 100).toFixed(1)}%"></div></div><strong>${(option.probability * 100).toFixed(0)}%</strong>`;
      host.append(row);
    }
    state.inspected = true;
    mission.render();
  }

  function generate() {
    if (!state.trained) return;
    const seed = $('seed').value.trim();
    const words = tokenize(seed);
    const tokens = ['<start>', '<start>', ...words];
    const decisions = [];
    for (let step = 0; step < 24; step++) {
      const context = tokens.slice(-2).join('|');
      const options = probabilities(state.model.get(context), state.temperature);
      if (!options.length) break;
      const next = sample(options);
      decisions.push({ context, token: next });
      if (next === '<end>') break;
      tokens.push(next);
    }
    const result = tokens.slice(2).filter(token => token !== '<end>')
      .join(' ').replace(/\s+([.!?])/g, '$1');
    $('generated-text').textContent = result || '(No output for this context.)';
    $('token-trace').textContent = decisions.map(item => `${item.context.replace('|', ' + ')} → ${item.token}`).join('\n');
    if (state.lastOutput && state.lastOutput !== result) state.compared = true;
    state.lastOutput = result;
    state.generated++;
    window.CS_AI.record('trigram-generated', { seed, result, temperature: state.temperature });
    mission.render();
  }

  function showStatus(text) {
    $('status').textContent = text;
  }

  function renderDataset() {
    const host = $('sentences');
    host.innerHTML = state.sentences.map((sentence, index) => `
      <div class="ai-sentence-row">
        <span>${escapeHtml(sentence)}</span>
        <button type="button" data-remove="${index}" aria-label="Remove sentence ${index + 1}">Remove</button>
      </div>
    `).join('');
    host.querySelectorAll('[data-remove]').forEach(button => {
      button.addEventListener('click', () => {
        state.sentences.splice(Number(button.dataset.remove), 1);
        state.trained = false;
        renderDataset();
        showStatus('Dataset changed. Retrain before generating.');
        mission.render();
      });
    });
  }

  function initialize() {
    if (!window.CS_AI || !window.CS_HELP) return;
    $('workspace').innerHTML = `
      <h2>Build a miniature language model</h2>
      <p class="ai-muted">A trigram model counts which token follows each pair of tokens. It is a transparent teaching model, not a modern transformer LLM.</p>
      <section class="ai-panel">
        <h3>1. Training sentences</h3>
        <div id="sentences"></div>
        <label for="new-sentence">Add your own sentence</label>
        <div class="ai-toolbar"><input id="new-sentence" type="text" placeholder="The shark ..." maxlength="180"><button id="add-sentence" type="button">Add sentence</button></div>
        <button id="train-model" type="button">Train / retrain model</button>
      </section>
      <section class="ai-panel">
        <h3>2. Inspect predictions</h3>
        <label for="seed">Starting phrase (try "the shark")</label>
        <input id="seed" type="text" value="the shark" maxlength="120">
        <label for="temperature">Temperature: <strong id="temp-value">1.0</strong></label>
        <input id="temperature" type="range" min="0.25" max="2.5" step="0.25" value="1">
        <p class="ai-muted">Lower temperatures favor common continuations. Higher temperatures make rare continuations more likely.</p>
        <div id="probabilities" class="ai-probabilities" aria-live="polite"></div>
        <div class="ai-toolbar"><button id="generate" type="button">Generate text</button><button id="generate-five" type="button">Generate five samples</button></div>
      </section>
      <section class="ai-panel">
        <h3>3. Model output</h3>
        <div id="generated-text" class="ai-output" aria-live="polite"></div>
        <details><summary>Inspect token-by-token decisions</summary><pre id="token-trace" class="ai-output"></pre></details>
      </section>
      <p id="status" class="ai-status" role="status">Edit the data or train the starter sentences.</p>
    `;
    const tasks = [
      { label: 'Train on a collection of sentences', hint: 'Press Train / retrain model.', why: 'The model must count transitions before it can predict tokens.' },
      { label: 'Inspect a next-token probability distribution', hint: 'Use a starting phrase that appears in the training data.', why: 'A distribution shows alternatives rather than a single fixed answer.' },
      { label: 'Generate at least five text samples', hint: 'Use Generate five samples or generate repeatedly.', why: 'Repeated samples reveal variation in probabilistic generation.' },
      { label: 'Change the training data and retrain', hint: 'Add a new sentence, then train again.', why: 'The model behavior depends on the examples it learned from.' }
    ];
    let initialTrain = false;
    let changedAndRetrained = false;
    mission = window.CS_AI.createMission(tasks, index => [
      state.trained || state.generated > 0,
      state.inspected,
      state.generated >= 5,
      changedAndRetrained
    ][index], () => {
      Object.assign(state, { sentences: [...starterSentences], trained: false, model: new Map(), inspected: false, generated: 0, compared: false, lastOutput: '', temperature: 1 });
      initialTrain = false;
      changedAndRetrained = false;
      renderDataset();
      $('seed').value = 'the shark';
      $('temperature').value = '1';
      $('temp-value').textContent = '1.0';
      $('generated-text').textContent = '';
      $('token-trace').textContent = '';
      $('probabilities').textContent = '';
      showStatus('Reset. Train the starter sentences.');
    });
    renderDataset();
    $('add-sentence').addEventListener('click', () => {
      const sentence = $('new-sentence').value.trim();
      if (!sentence) return;
      state.sentences.push(sentence);
      state.trained = false;
      $('new-sentence').value = '';
      renderDataset();
      showStatus('Sentence added. Retrain to include it.');
      window.CS_AI.record('trigram-sentence-added', { sentence });
    });
    $('train-model').addEventListener('click', () => {
      if (!state.sentences.length) return showStatus('Add at least one sentence.');
      if (initialTrain && !state.trained) changedAndRetrained = true;
      buildModel();
      initialTrain = true;
      mission.render();
    });
    $('seed').addEventListener('input', showPredictions);
    $('temperature').addEventListener('input', () => {
      state.temperature = Number($('temperature').value);
      $('temp-value').textContent = state.temperature.toFixed(2);
      showPredictions();
    });
    $('generate').addEventListener('click', generate);
    $('generate-five').addEventListener('click', () => {
      const samples = [];
      for (let i = 0; i < 5; i++) {
        generate();
        samples.push($('generated-text').textContent);
      }
      $('generated-text').textContent = samples.map((sample, index) => `${index + 1}. ${sample}`).join('\n');
    });
  }

  if (window.CS_AI && window.CS_HELP) initialize();
  else document.addEventListener('cs:framework-ready', initialize, { once: true });
})();
