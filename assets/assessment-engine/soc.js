/* Shared Cybersharks assessment application: SOC scenario runner.
   No student data is sent to a server. Dispatches stable events for future classroom transport. */
const root = document.getElementById('soc-root');
const bankUrl = new URL('../assessment-data/soc/scenarios.json', import.meta.url);
const storageKey = 'cybersharks:assessment:soc:v1';
const randomId = () => (globalThis.crypto?.randomUUID?.() || `attempt-${Date.now()}`);
const emit = (name, detail) => window.dispatchEvent(new CustomEvent(`cs:assessment:${name}`, { detail }));
const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
let bank = [];
let attempt = null;
let tab = 'Alerts';
let search = '';
let selectedId = '';

function persist() {
  try { localStorage.setItem(storageKey, JSON.stringify(attempt)); } catch (error) { console.warn('Autosave unavailable', error); }
}
function recordEvent(kind, payload = {}) {
  emit(kind, { assessmentId: 'soc-analyst', attemptId: attempt.id, scenarioId: attempt.scenarioId, timestamp: new Date().toISOString(), ...payload });
}
function scenario() { return bank.find(item => item.id === attempt.scenarioId); }
function start() {
  const choice = bank[Math.floor(Math.random() * bank.length)];
  attempt = { version: 1, id: randomId(), scenarioId: choice.id, startedAt: new Date().toISOString(), completedAt: null, status: 'running', seen: [], pinned: [], classification: '', confidence: '', sourceIp: '', targetIp: '', action: '', summary: '', score: null };
  tab = 'Alerts'; search = ''; selectedId = '';
  persist(); recordEvent('started'); render();
}
function updateField(key, value) {
  if (!attempt || attempt.status !== 'running') return;
  attempt[key] = value;
  persist();
}
function renderIntro() {
  root.innerHTML = `<section class="soc-panel"><h2>Assessment instructions</h2><p>Investigate one randomly assigned fictional SOC incident. Inspect alerts, network records, and host evidence. Pin supporting records and submit a defensible conclusion. The assessment scores your structured findings and evidence choices; the written explanation remains available for instructor review.</p><p class="soc-note">No hints are provided. Your progress is saved in this browser. This is a locally scored practice assessment: browser source code is inspectable and cannot provide tamper-resistant grading.</p><button class="primary" id="start">Start new assessment</button></section>`;
  root.querySelector('#start').addEventListener('click', start);
}
function render() {
  if (!attempt) return renderIntro();
  const item = scenario();
  if (!item) { attempt = null; return renderIntro(); }
  const finished = attempt.status === 'complete';
  const visible = item.records.filter(record => record.source === tab && [record.id, record.event, record.detail].join(' ').toLowerCase().includes(search));
  const selected = item.records.find(record => record.id === selectedId);
  root.innerHTML = `
    <section class="soc-panel"><div class="soc-toolbar"><strong>Incident ${escapeHtml(item.id)}</strong><span class="soc-note">Attempt ${escapeHtml(attempt.id)}</span><button id="restart">New randomized attempt</button><button id="export">Download report JSON</button><button id="print">Print report</button></div><p>${escapeHtml(item.ticket)}</p><div class="soc-grid"><div class="soc-metric"><strong>${item.records.length}</strong>Available records</div><div class="soc-metric"><strong>${attempt.pinned.length}</strong>Pinned evidence items</div></div></section>
    <div class="soc-layout"><div>
      <section class="soc-panel"><h2>Security telemetry</h2><div class="soc-toolbar soc-tabs">${['Alerts','Network','Host'].map(value => `<button data-tab="${value}" class="${tab === value ? 'active' : ''}">${value}</button>`).join('')}</div><div class="soc-toolbar"><input id="search" type="search" placeholder="Filter IP, event, record..." value="${escapeHtml(search)}"><button id="clear">Clear</button></div><div class="soc-table-wrap"><table><thead><tr><th>ID</th><th>Time</th><th>Event</th><th>Details</th></tr></thead><tbody>${visible.map(record => `<tr data-id="${record.id}" class="${record.id === selectedId ? 'selected' : ''}"><td>${record.id}</td><td>${record.time}</td><td>${escapeHtml(record.event)}</td><td>${escapeHtml(record.detail)}</td></tr>`).join('')}</tbody></table></div><h2>Selected evidence</h2><div class="soc-detail">${selected ? escapeHtml(`${selected.id} · ${selected.source} · ${selected.time}\n${selected.event}\n${selected.detail}`) : 'Select a record to inspect its details.'}</div><div class="soc-toolbar"><button id="pin" ${!selected || finished ? 'disabled' : ''}>${selected && attempt.pinned.includes(selected.id) ? 'Remove pin' : 'Pin evidence'}</button></div></section>
      <section class="soc-panel"><h2>Evidence board</h2>${attempt.pinned.length ? attempt.pinned.map(id => { const r = item.records.find(x => x.id === id); return `<div class="soc-pin"><strong>${r.id} · ${r.source}</strong><div>${escapeHtml(r.event)}</div><div class="soc-note">${escapeHtml(r.detail)}</div></div>`; }).join('') : '<p class="soc-note">Select records and pin the evidence you believe supports your findings.</p>'}</section>
    </div><div>
      <section class="soc-panel"><h2>Incident report</h2><div class="soc-grid"><label>Activity classification<select id="classification" ${finished ? 'disabled' : ''}>${options(['','reconnaissance','authentication','phishing','malware','exfiltration','authorized','benign'], attempt.classification)}</select></label><label>Confidence in compromise<select id="confidence" ${finished ? 'disabled' : ''}>${options(['','not-confirmed','attempted','suspected','confirmed'], attempt.confidence)}</select></label><label>Source IP<input id="sourceIp" value="${escapeHtml(attempt.sourceIp)}" ${finished ? 'disabled' : ''}></label><label>Target or affected IP<input id="targetIp" value="${escapeHtml(attempt.targetIp)}" ${finished ? 'disabled' : ''}></label></div><label>Recommended next action<select id="action" ${finished ? 'disabled' : ''}>${options(['','Investigate source and confirm whether scanning was authorized.','Review authentication controls and monitor the suspicious source.','Isolate suspicious attachment and verify endpoint status.','Isolate endpoint and preserve evidence.','Check approved transfers and investigate data access logs.','Verify change ticket and close as authorized if evidence aligns.','Confirm ticket and ensure expected scope.','Document benign alert and tune detection after review.','Immediately wipe all affected systems without review.'], attempt.action)}</select></label><label>Evidence-based incident summary<textarea id="summary" ${finished ? 'disabled' : ''} placeholder="What was observed? What remains uncertain? Why do your evidence records matter?">${escapeHtml(attempt.summary)}</textarea></label><p class="soc-note">The written summary is included in your report for instructor review. Automated scoring does not judge its factual quality.</p>${finished ? '<p class="soc-success">Assessment submitted.</p>' : '<button class="primary" id="submit">Submit assessment</button>'}</section>
      ${finished ? resultsHtml(item) : ''}
    </div></div>`;
  root.querySelector('#restart').onclick = () => { if (confirm('Start a new attempt? Download the current report first if needed.')) start(); };
  root.querySelector('#export').onclick = downloadReport;
  root.querySelector('#print').onclick = () => window.print();
  root.querySelectorAll('[data-tab]').forEach(button => button.onclick = () => { tab = button.dataset.tab; selectedId = ''; render(); });
  root.querySelector('#search').oninput = event => { search = event.target.value.toLowerCase(); render(); const field = root.querySelector('#search'); field.focus(); field.setSelectionRange(field.value.length, field.value.length); };
  root.querySelector('#clear').onclick = () => { search = ''; render(); };
  root.querySelectorAll('tr[data-id]').forEach(row => row.onclick = () => { selectedId = row.dataset.id; if (!attempt.seen.includes(selectedId)) attempt.seen.push(selectedId); persist(); recordEvent('evidenceViewed', { recordId: selectedId }); render(); });
  root.querySelector('#pin').onclick = () => { if (!selectedId || finished) return; attempt.pinned = attempt.pinned.includes(selectedId) ? attempt.pinned.filter(id => id !== selectedId) : [...attempt.pinned, selectedId]; persist(); recordEvent('evidencePinned', { recordId: selectedId, pinned: attempt.pinned.includes(selectedId) }); render(); };
  for (const key of ['classification','confidence','sourceIp','targetIp','action','summary']) root.querySelector(`#${key}`).onchange = event => updateField(key, event.target.value);
  if (!finished) root.querySelector('#submit').onclick = submit;
}
function options(values, chosen) { return values.map(value => `<option value="${escapeHtml(value)}" ${value === chosen ? 'selected' : ''}>${escapeHtml(value || 'Select...')}</option>`).join(''); }
function score(item) {
  const relevant = new Set(item.keyEvidence);
  const correctPins = attempt.pinned.filter(id => relevant.has(id));
  const incorrectPins = attempt.pinned.filter(id => !relevant.has(id));
  const sources = new Set(correctPins.map(id => item.records.find(r => r.id === id)?.source));
  const evidence = Math.max(0, Math.round(25 * correctPins.length / relevant.size) - 4 * incorrectPins.length);
  const breakdown = {
    classification: attempt.classification === item.classification ? 20 : 0,
    evidence,
    correlation: sources.size === 3 ? 20 : sources.size === 2 ? 10 : 0,
    uncertainty: attempt.confidence === item.confidence ? 15 : 0,
    response: attempt.action === item.recommendedAction ? 10 : 0,
    reporting: attempt.summary.trim().length >= 80 ? 10 : attempt.summary.trim().length >= 30 ? 5 : 0
  };
  const identification = (attempt.sourceIp.trim() === item.sourceIp ? 5 : 0) + (attempt.targetIp.trim() === item.targetIp ? 5 : 0);
  // Identification is included in classification's 20-point category; no points are added beyond 100.
  breakdown.classification = Math.round(breakdown.classification / 2) + identification;
  return { breakdown, total: Object.values(breakdown).reduce((a,b) => a+b,0), instructorReviewRequired: true };
}
function submit() {
  for (const key of ['classification','confidence','sourceIp','targetIp','action','summary']) updateField(key, root.querySelector(`#${key}`).value);
  if (!attempt.classification || !attempt.confidence || !attempt.action || !attempt.sourceIp.trim() || !attempt.targetIp.trim() || attempt.summary.trim().length < 30 || attempt.pinned.length === 0) {
    alert('Complete the structured report, include a meaningful summary, and pin at least one evidence record.'); return;
  }
  if (!confirm('Submit and lock this attempt?')) return;
  attempt.score = score(scenario()); attempt.completedAt = new Date().toISOString(); attempt.status = 'complete';
  persist(); recordEvent('submitted', { score: attempt.score.total, breakdown: attempt.score.breakdown }); render();
}
function resultsHtml(item) {
  return `<section class="soc-panel"><h2>Assessment results</h2><div class="soc-score">${attempt.score.total} / 100</div><p class="soc-note">Provisional automatic score. Written evidence and reasoning require instructor review.</p><table>${Object.entries(attempt.score.breakdown).map(([name,value]) => `<tr><td>${escapeHtml(name)}</td><td>${value} points</td></tr>`).join('')}</table><h3>Investigation reference</h3><p>${escapeHtml(item.interpretation)}</p><p><strong>Recommended action:</strong> ${escapeHtml(item.recommendedAction)}</p></section>`;
}
function downloadReport() {
  if (!attempt) return;
  const report = { schema: 'cybersharks.assessment-report.v1', assessmentId: 'soc-analyst', attempt: structuredClone(attempt), source: 'local-browser', generatedAt: new Date().toISOString() };
  const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob); const link = document.createElement('a'); link.href = url; link.download = `soc-assessment-${attempt.id}.json`; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  recordEvent('reportExported');
}
async function initialize() {
  try {
    const response = await fetch(bankUrl);
    if (!response.ok) throw new Error(`Unable to load scenario bank: ${response.status}`);
    const json = await response.json(); bank = json.scenarios;
    if (!Array.isArray(bank) || !bank.length) throw new Error('No scenarios available');
    const saved = localStorage.getItem(storageKey);
    if (saved) { const prior = JSON.parse(saved); if (prior.version === 1 && bank.some(item => item.id === prior.scenarioId)) attempt = prior; }
    render();
  } catch (error) { root.textContent = `Assessment unavailable: ${error.message}`; }
}
initialize();
