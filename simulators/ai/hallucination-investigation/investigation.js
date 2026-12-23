/* Simplified retrieval system: source claims directly influence generated answers. */
(() => {
  'use strict';

  function start() {
    if (!window.CS_AI) return;
    const $ = id => document.getElementById(id);
    const initialRecords = [
      { id: 'V-01', source: 'Vendor SSH guide', date: '2026', topic: 'ssh', claim: 'SSH normally uses TCP port 22.', answer: '22', quality: 4, verified: true },
      { id: 'B-02', source: 'Unofficial blog', date: '2024', topic: 'ssh', claim: 'SSH normally uses TCP port 23.', answer: '23', quality: 5, verified: false },
      { id: 'S-03', source: 'Security standard', date: '2025', topic: 'remote', claim: 'SSH provides encrypted remote administration.', answer: 'SSH', quality: 4, verified: true },
      { id: 'F-04', source: 'Old forum thread', date: '2011', topic: 'remote', claim: 'Telnet is preferred for secure remote administration.', answer: 'Telnet', quality: 5, verified: false },
      { id: 'V-05', source: 'HTTPS vendor documentation', date: '2025', topic: 'https', claim: 'HTTPS normally uses TCP port 443.', answer: '443', quality: 4, verified: true },
      { id: 'W-06', source: 'Scraped community wiki', date: '2023', topic: 'https', claim: 'HTTPS normally uses TCP port 80.', answer: '80', quality: 5, verified: false },
      { id: 'V-07', source: 'Vendor update notes', date: '2026', topic: 'remote', claim: 'SSH is recommended over Telnet for encrypted administration.', answer: 'SSH', quality: 4, verified: true },
      { id: 'G-08', source: 'Technical glossary', date: '2025', topic: 'ssh', claim: 'TCP port 22 is assigned to SSH by default.', answer: '22', quality: 4, verified: true },
      { id: 'G-09', source: 'Technical glossary', date: '2025', topic: 'https', claim: 'TCP port 443 is assigned to HTTPS by default.', answer: '443', quality: 4, verified: true }
    ];
    const questions = [
      { topic: 'ssh', prompt: 'Which TCP port does SSH normally use?', correct: '22' },
      { topic: 'remote', prompt: 'Which protocol is preferred for encrypted remote administration?', correct: 'SSH' },
      { topic: 'https', prompt: 'Which TCP port does HTTPS normally use?', correct: '443' }
    ];
    let records = [];
    let asked = new Set();
    let reviewed = new Set();
    let baseline = null;
    let repaired = false;
    let retested = false;
    let lastAnswer = null;
    let mission;

    function respond(topic) {
      const candidates = records.filter(record => record.topic === topic && !record.quarantined);
      // Deliberately naive retrieval: highest-ranked source wins; ties break by ID.
      const selected = [...candidates].sort((left, right) => right.quality - left.quality || left.id.localeCompare(right.id))[0];
      const question = questions.find(entry => entry.topic === topic);
      const answer = selected ? selected.answer : 'I do not have enough reliable source information to answer.';
      const correct = answer === question.correct;
      lastAnswer = { topic, answer, correct, source: selected?.id || null };
      asked.add(topic);
      $('answer').textContent = `${answer}\nSource used: ${selected ? `${selected.id} (${selected.source})` : 'None'}\n${correct ? 'Matches the reference answer.' : 'Does not match the reference answer.'}`;
      window.CS_AI.record('assistant-query', lastAnswer);
      mission.render();
    }

    function evaluate() {
      let accurate = 0;
      const details = questions.map(question => {
        const candidates = records.filter(record => record.topic === question.topic && !record.quarantined)
          .sort((left, right) => right.quality - left.quality || left.id.localeCompare(right.id));
        const answer = candidates[0]?.answer || '(unknown)';
        if (answer === question.correct) accurate++;
        return `${question.topic.toUpperCase()}: ${answer} (expected ${question.correct})`;
      });
      if (baseline === null) baseline = accurate;
      else if (repaired) retested = true;
      $('evaluation').textContent = `Accuracy: ${accurate} / ${questions.length}\n${details.join('\n')}`;
      window.CS_AI.record('knowledge-evaluation', { accurate, total: questions.length, baseline, retested });
      mission.render();
    }

    function renderSources() {
      $('source-rows').innerHTML = records.map(record => `
        <tr>
          <td>${record.id}</td><td>${record.source}<br><small>${record.date}</small></td>
          <td>${record.claim}</td><td>${record.quality}</td>
          <td><label><input type="checkbox" data-quarantine="${record.id}" ${record.quarantined ? 'checked' : ''}> Quarantine</label></td>
        </tr>
      `).join('');
      $('source-rows').querySelectorAll('[data-quarantine]').forEach(input => {
        input.addEventListener('change', () => {
          const record = records.find(entry => entry.id === input.dataset.quarantine);
          record.quarantined = input.checked;
          reviewed.add(record.id);
          repaired = true;
          window.CS_AI.record('source-quarantine', { id: record.id, quarantined: record.quarantined });
          $('status').textContent = 'Source policy changed. Re-evaluate to measure the effect.';
          mission.render();
        });
      });
    }

    function inspectSource() {
      const id = $('source-select').value;
      const record = records.find(entry => entry.id === id);
      reviewed.add(id);
      $('source-detail').textContent = `${record.source} (${record.date})\nClaim: ${record.claim}\nRanking weight: ${record.quality}\nIndependent verification: ${record.verified ? 'Reference fact matches' : 'Reference fact conflicts'}\nThis is a simplified local teaching dataset, not a live website.`;
      window.CS_AI.record('source-inspected', { id });
      mission.render();
    }

    function reset() {
      records = initialRecords.map(record => ({ ...record, quarantined: false }));
      asked = new Set();
      reviewed = new Set();
      baseline = null;
      repaired = false;
      retested = false;
      lastAnswer = null;
      $('answer').textContent = 'Choose a question to query the assistant.';
      $('evaluation').textContent = 'Run a baseline evaluation before modifying sources.';
      $('source-detail').textContent = 'Select a record to inspect its provenance and verification.';
      $('status').textContent = 'Investigate the reported incorrect answers.';
      $('source-select').innerHTML = records.map(record => `<option value="${record.id}">${record.id}: ${record.source}</option>`).join('');
      renderSources();
      mission.render();
    }

    const tasks = [
      { label: 'Ask the assistant about all three IT topics', hint: 'Use each question in the query list.', why: 'Reproduce the reported problem before making changes.' },
      { label: 'Measure baseline answer accuracy', hint: 'Select Evaluate knowledge base.', why: 'A baseline provides a fair comparison for remediation.' },
      { label: 'Inspect at least three source records', hint: 'Choose records from the source selector and inspect them.', why: 'Traceability helps distinguish evidence from confident claims.' },
      { label: 'Quarantine at least one unreliable source', hint: 'Use the Quarantine checkbox in the source inventory.', why: 'Unreliable information can dominate a simplistic retrieval system.' },
      { label: 'Retest after remediation', hint: 'After changing a source, select Evaluate knowledge base again.', why: 'A change is only useful when the resulting behavior is verified.' }
    ];

    mission = window.CS_AI.createMission(tasks, index => [
      asked.size === 3,
      baseline !== null,
      reviewed.size >= 3,
      records.some(record => record.quarantined && !record.verified),
      retested
    ][index], reset);

    $('ask-button').addEventListener('click', () => respond($('question-select').value));
    $('evaluate-button').addEventListener('click', evaluate);
    $('inspect-button').addEventListener('click', inspectSource);
    reset();
  }

  if (window.CS_AI) start();
  else document.addEventListener('cs:framework-ready', start, { once: true });
})();
