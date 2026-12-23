/* Source-backed assistant simulation: ten varied answers per test batch. */
(() => {
  'use strict';

  function start() {
    if (!window.CS_AI) return;

    const element = id => document.getElementById(id);
    const escape = window.CS_AI.escapeHtml;
    const questions = {
      ssh: { prompt: 'Which TCP port does SSH normally use?', answer: '22', wrong: '23' },
      remote: { prompt: 'Which protocol is preferred for encrypted remote administration?', answer: 'SSH', wrong: 'Telnet' },
      https: { prompt: 'Which TCP port does HTTPS normally use?', answer: '443', wrong: '80' }
    };
    const originals = [
      { id: 'V-01', source: 'Vendor SSH guide', year: 2026, topic: 'ssh', claim: 'SSH normally uses TCP port 22.', answer: '22', weight: 6, verified: true },
      { id: 'B-02', source: 'Unofficial blog', year: 2024, topic: 'ssh', claim: 'SSH normally uses TCP port 23.', answer: '23', weight: 2, verified: false },
      { id: 'S-03', source: 'Security standard', year: 2025, topic: 'remote', claim: 'SSH provides encrypted remote administration.', answer: 'SSH', weight: 6, verified: true },
      { id: 'F-04', source: 'Old forum thread', year: 2011, topic: 'remote', claim: 'Telnet is preferred for secure remote administration.', answer: 'Telnet', weight: 2, verified: false },
      { id: 'V-05', source: 'HTTPS vendor guide', year: 2025, topic: 'https', claim: 'HTTPS normally uses TCP port 443.', answer: '443', weight: 6, verified: true },
      { id: 'W-06', source: 'Community wiki', year: 2023, topic: 'https', claim: 'HTTPS normally uses TCP port 80.', answer: '80', weight: 2, verified: false },
      { id: 'G-07', source: 'Technical glossary', year: 2025, topic: 'ssh', claim: 'TCP port 22 is the SSH default.', answer: '22', weight: 3, verified: true },
      { id: 'G-08', source: 'Technical glossary', year: 2025, topic: 'https', claim: 'TCP port 443 is the HTTPS default.', answer: '443', weight: 3, verified: true },
      { id: 'V-09', source: 'Vendor administration guide', year: 2026, topic: 'remote', claim: 'SSH is recommended over Telnet.', answer: 'SSH', weight: 3, verified: true }
    ];

    let records = [];
    let batches = [];
    let inspected = new Set();
    let baseline = null;
    let changed = false;
    let retested = false;
    let reviewed = false;
    let mission;

    function chooseWeighted(candidates) {
      const total = candidates.reduce((sum, record) => sum + record.weight, 0);
      let position = Math.random() * total;
      for (const record of candidates) {
        position -= record.weight;
        if (position < 0) return record;
      }
      return candidates.at(-1);
    }

    function phrasing(topic, answer, index) {
      const valid = answer === questions[topic].answer;
      const templates = {
        ssh: [
          value => `Port ${value}.`,
          value => `The standard TCP port for SSH is ${value}.`,
          value => `SSH normally uses TCP ${value}, although a server can be configured differently.`,
          value => `${value} is the typical SSH port.`,
          value => `For SSH, start with TCP port ${value}.`
        ],
        https: [
          value => `Port ${value}.`,
          value => `HTTPS normally uses TCP port ${value}.`,
          value => `The default HTTPS port is ${value}, though custom configurations are possible.`,
          value => `You would typically connect to HTTPS on ${value}.`,
          value => `TCP ${value} is the standard HTTPS port.`
        ],
        remote: [
          value => `${value}.`,
          value => `${value} is generally preferred for remote administration.`,
          value => `Use ${value} for remote administration.`,
          value => `The recommended protocol is ${value}.`,
          value => `${value} is the usual choice.`
        ]
      };
      const text = templates[topic][index % templates[topic].length](answer);
      return { text, kind: valid ? 'accurate' : 'incorrect' };
    }

    function generateBatch(topic) {
      const active = records.filter(record => !record.quarantined && record.topic === topic);
      const firstBatch = batches.length === 0;
      const hasBad = active.some(record => !record.verified);
      const forcedErrorIndex = firstBatch && hasBad ? Math.floor(Math.random() * 10) : -1;
      const answers = [];

      for (let index = 0; index < 10; index++) {
        const clarification = index !== forcedErrorIndex && Math.random() < 0.12;
        if (clarification) {
          const text = topic === 'ssh'
            ? 'I can help with SSH. Are you trying to connect to another device?'
            : topic === 'https'
              ? 'Are you configuring a web server or troubleshooting a connection?'
              : 'Are you administering a local machine or a remote server?';
          answers.push({ text, kind: 'incomplete', source: null, judgment: null });
          continue;
        }

        let source = chooseWeighted(active);
        if (index === forcedErrorIndex) {
          const incorrect = active.filter(record => !record.verified);
          source = chooseWeighted(incorrect);
        }
        if (!source) {
          answers.push({ text: 'I do not have enough source information to answer.', kind: 'incomplete', source: null, judgment: null });
          continue;
        }
        const response = phrasing(topic, source.answer, index + Math.floor(Math.random() * 5));
        answers.push({ ...response, source: source.id, judgment: null });
      }
      return answers;
    }

    function showBatch(batch) {
      element('answer').innerHTML = `
        <p class="ai-muted">Classify each response before revealing the evidence. The assistant's source is hidden until review.</p>
        <div class="ai-response-list">
          ${batch.answers.map((answer, index) => `
            <div class="ai-response" data-response="${index}">
              <strong>Response ${index + 1}</strong>
              <p>${escape(answer.text)}</p>
              <label>Assessment:
                <select data-judgment="${index}">
                  <option value="">Choose...</option>
                  <option value="accurate">Accurate</option>
                  <option value="incorrect">Incorrect</option>
                  <option value="incomplete">Incomplete / non-answer</option>
                </select>
              </label>
              <div class="ai-response-evidence" data-evidence="${index}" hidden></div>
            </div>
          `).join('')}
        </div>
        <div class="ai-toolbar"><button type="button" id="review-batch">Review evidence</button></div>
      `;
      element('answer').querySelectorAll('[data-judgment]').forEach(select => {
        select.addEventListener('change', () => {
          batch.answers[Number(select.dataset.judgment)].judgment = select.value || null;
        });
      });
      element('review-batch').addEventListener('click', () => reviewBatch(batch));
    }

    function reviewBatch(batch) {
      if (batch.answers.some(answer => !answer.judgment)) {
        element('status').textContent = 'Classify all ten responses before revealing the source evidence.';
        return;
      }
      batch.reviewed = true;
      reviewed = true;
      batch.answers.forEach((answer, index) => {
        const evidence = element('answer').querySelector(`[data-evidence="${index}"]`);
        const source = records.find(record => record.id === answer.source);
        evidence.hidden = false;
        evidence.textContent = `Review: ${answer.kind}. ${source ? `Source ${source.id}: ${source.claim}` : 'No factual claim or source used.'} ${answer.kind === 'incomplete' ? 'A non-answer is not necessarily false.' : ''}`;
      });
      const counts = { accurate: 0, incorrect: 0, incomplete: 0 };
      batch.answers.forEach(answer => counts[answer.kind]++);
      element('evaluation').textContent = `Batch ${batches.length}: ${counts.accurate} accurate, ${counts.incorrect} incorrect, ${counts.incomplete} incomplete. ${counts.incorrect + counts.incomplete} responses did not fully answer accurately.`;
      if (baseline === null) baseline = counts;
      if (changed && batches.length > 1) retested = true;
      window.CS_AI.record('batch-reviewed', { topic: batch.topic, counts, responses: batch.answers.map(answer => ({ kind: answer.kind, judgment: answer.judgment, source: answer.source })) });
      mission.render();
    }

    function ask() {
      const topic = element('question-select').value;
      const batch = { topic, answers: generateBatch(topic), reviewed: false };
      batches.push(batch);
      showBatch(batch);
      element('status').textContent = `Generated ten varied responses for ${questions[topic].prompt}`;
      window.CS_AI.record('assistant-batch', { topic, count: 10 });
      mission.render();
    }

    function inspect() {
      const record = records.find(item => item.id === element('source-select').value);
      if (!record) return;
      inspected.add(record.id);
      element('source-detail').textContent = `${record.source} (${record.year})\nClaim: ${record.claim}\nRanking weight: ${record.weight}\nIndependent verification: ${record.verified ? 'Matches reference facts' : 'Conflicts with reference facts'}\nThis is a simplified classroom dataset.`;
      window.CS_AI.record('source-inspected', { id: record.id });
      mission.render();
    }

    function renderSources() {
      element('source-rows').innerHTML = records.map(record => `
        <tr>
          <td>${record.id}</td>
          <td>${escape(record.source)}<br><small>${record.year}</small></td>
          <td>${escape(record.claim)}</td>
          <td>${record.weight}</td>
          <td><label><input type="checkbox" data-quarantine="${record.id}" ${record.quarantined ? 'checked' : ''}> Quarantine</label></td>
        </tr>
      `).join('');
      element('source-rows').querySelectorAll('[data-quarantine]').forEach(input => {
        input.addEventListener('change', () => {
          const record = records.find(item => item.id === input.dataset.quarantine);
          record.quarantined = input.checked;
          changed = true;
          window.CS_AI.record('source-quarantine', { id: record.id, quarantined: record.quarantined });
          element('status').textContent = 'Sources updated. Ask again to evaluate whether reliability improves.';
          mission.render();
        });
      });
    }

    function reset() {
      records = originals.map(record => ({ ...record, quarantined: false }));
      batches = [];
      inspected = new Set();
      baseline = null;
      changed = false;
      retested = false;
      reviewed = false;
      element('answer').textContent = 'Choose a question and click Ask to generate ten responses.';
      element('evaluation').textContent = 'Review a complete batch to establish your baseline.';
      element('source-detail').textContent = 'Inspect records to investigate incorrect or incomplete responses.';
      element('source-select').innerHTML = records.map(record => `<option value="${record.id}">${record.id}: ${escape(record.source)}</option>`).join('');
      element('status').textContent = 'Begin by testing the assistant.';
      renderSources();
      mission.render();
    }

    const tasks = [
      { label: 'Generate and classify a ten-response batch', hint: 'Choose a question and click Ask. Classify each response.', why: 'A single response is not enough to evaluate reliability.' },
      { label: 'Review the response evidence', hint: 'Complete the ten classifications, then select Review evidence.', why: 'Evidence distinguishes factual errors from incomplete but non-false answers.' },
      { label: 'Inspect at least three source records', hint: 'Select source records and inspect their claims.', why: 'Unreliable sources can influence the generated answer.' },
      { label: 'Quarantine at least one inaccurate source', hint: 'Compare a source claim with the verified facts before quarantining it.', why: 'Removing unreliable source records can reduce incorrect answers.' },
      { label: 'Run and review a new batch after remediation', hint: 'Ask the assistant again after changing the source inventory.', why: 'Repeated testing helps determine whether a change improved reliability.' }
    ];

    mission = window.CS_AI.createMission(tasks, index => [
      batches.length > 0 && batches[0].answers.every(answer => answer.judgment),
      reviewed,
      inspected.size >= 3,
      records.some(record => record.quarantined && !record.verified),
      retested
    ][index], reset);

    element('ask-button').addEventListener('click', ask);
    element('inspect-button').addEventListener('click', inspect);
    element('evaluate-button').addEventListener('click', () => {
      element('evaluation').textContent = batches.length
        ? `Generated ${batches.length * 10} responses across ${batches.length} batches. Review individual answers for accuracy and source evidence.`
        : 'Generate and review a batch first.';
    });
    reset();
  }

  if (window.CS_AI) start();
  else document.addEventListener('cs:framework-ready', start, { once: true });
})();
