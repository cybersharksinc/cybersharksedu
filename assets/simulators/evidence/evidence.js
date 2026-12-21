/* Shared, local-only evidence export and deferred identity locking. */
(() => {
  'use strict';

  if (window.CS_EVIDENCE) return;

  const attempt = window.CS_FRAMEWORK.attemptId;
  const startedAt = window.CS_FRAMEWORK.startedAt;
  const activity = [];
  const hints = new Map();
  let objectives = [];
  let identity = null;
  let completionTime = null;
  let completionCode = null;
  let exporting = false;

  function recordAction(type, detail) {
    activity.push({ at: new Date().toISOString(), type, detail });
  }

  function updateObjectives(items) {
    objectives = items.map(item => ({ ...item, completed: Boolean(item.completed) }));
    if (!completionTime && objectives.length && objectives.every(item => item.completed)) {
      completionTime = new Date().toISOString();
    }
  }

  function recordHint(index, level) {
    const current = hints.get(index) || 0;
    if (level > current) {
      hints.set(index, Math.min(3, level));
      recordAction('hint', { index, level: Math.min(3, level) });
    }
  }

  function dialog() {
    return new Promise(resolve => {
      const overlay = document.createElement('div');
      overlay.className = 'cs-evidence-dialog';
      overlay.innerHTML = `
        <div class="cs-evidence-dialog__content" role="dialog" aria-modal="true"
             aria-labelledby="cs-evidence-title">
          <h2 id="cs-evidence-title">Export Evidence</h2>
          <p>Enter your first and last name. Your identity will be locked after export.</p>
          <label for="cs-first">First name</label>
          <input id="cs-first" autocomplete="given-name">
          <label for="cs-last">Last name</label>
          <input id="cs-last" autocomplete="family-name">
          <label for="cs-ticket">Ticket (optional)</label>
          <input id="cs-ticket">
          <p class="cs-evidence-dialog__error" role="alert"></p>
          <button type="button" data-export="confirm">Download evidence</button>
          <button type="button" data-export="cancel">Cancel</button>
        </div>`;
      document.body.append(overlay);
      overlay.querySelector('#cs-first').focus();
      overlay.addEventListener('click', event => {
        const action = event.target.closest('[data-export]')?.dataset.export;
        if (!action) return;
        if (action === 'cancel') {
          overlay.remove();
          resolve(null);
          return;
        }
        const first = overlay.querySelector('#cs-first').value.trim();
        const last = overlay.querySelector('#cs-last').value.trim();
        if (!first || !last) {
          overlay.querySelector('[role="alert"]').textContent = 'Enter both names.';
          return;
        }
        const value = {
          name: first + ' ' + last,
          ticket: overlay.querySelector('#cs-ticket').value.trim()
        };
        overlay.remove();
        resolve(value);
      });
    });
  }

  async function digest(text) {
    const bytes = new TextEncoder().encode(text);
    const hash = await crypto.subtle.digest('SHA-256', bytes);
    return [...new Uint8Array(hash)].map(n => n.toString(16).padStart(2, '0')).join('').toUpperCase();
  }

  function dateCode(iso) {
    const date = new Date(iso);
    const two = number => String(number).padStart(2, '0');
    return String(date.getUTCFullYear()).slice(-2) +
      two(date.getUTCMonth() + 1) + two(date.getUTCDate()) + '-' +
      two(date.getUTCHours()) + two(date.getUTCMinutes());
  }

  function reportText(report, code, checksum, canonical) {
    const lines = [
      'CYBERSHARKS INC. | SIMULATOR EVIDENCE',
      'Student: ' + report.student,
      'Ticket: ' + (report.ticket || '(none)'),
      'Simulator: ' + report.simulator,
      'Attempt: ' + report.attempt,
      'Started: ' + report.startedAt,
      'Exported: ' + report.exportedAt,
      'Status: ' + report.status,
      'Completion code: ' + code,
      '', 'OBJECTIVES',
      ...report.objectives.map(item => (item.completed ? '[X] ' : '[ ] ') +
        (item.label || item.title || item.name) +
        ' | Hints: ' + (item.hints || 0)),
      '', 'ACTIVITY',
      ...report.activity.map(item => item.at + ' | ' + item.type + ' | ' + JSON.stringify(item.detail)),
      '', 'REPORT DATA (base64 JSON; used by verification tool)',
      btoa(unescape(encodeURIComponent(canonical))),
      'SHA256-12: ' + checksum
    ];
    return lines.join('\n') + '\n';
  }

  async function exportEvidence() {
    if (exporting) return false;
    exporting = true;
    try {
      const candidate = identity || await dialog();
      if (!candidate) return false;
      const now = new Date().toISOString();
      const complete = objectives.length > 0 && objectives.every(item => item.completed);
      const report = {
        format: 'Cybersharks Evidence v2',
        student: candidate.name,
        ticket: candidate.ticket,
        attempt,
        simulator: document.querySelector('meta[name="cs-simulator-title"]')?.content || document.title,
        startedAt,
        exportedAt: now,
        completedAt: complete ? completionTime : null,
        status: complete ? 'Complete' : 'Incomplete',
        objectives,
        activity
      };
      const canonical = JSON.stringify(report);
      const checksum = (await digest(canonical)).slice(0, 12);
      if (complete && !completionCode) {
        const names = candidate.name.split(/\s+/);
        const initials = (names[0][0] + names[names.length - 1][0]).toUpperCase();
        completionCode = initials + '-' + dateCode(completionTime || now) + '-' +
          attempt.replace(/-/g, '').slice(0, 6).toUpperCase();
      }
      const code = complete ? completionCode : 'INCOMPLETE';
      const contents = reportText(report, code, checksum, canonical);
      const blob = new Blob([contents], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'Cybersharks_' + candidate.name.replace(/[^a-z0-9]+/gi, '_') + '_' + attempt + '.txt';
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 3000);
      identity = candidate; // Lock only after successful export generation.
      return true;
    } catch (error) {
      console.error('Evidence export failed:', error);
      alert('Evidence export failed: ' + error.message);
      return false;
    } finally {
      exporting = false;
    }
  }

  function resetIdentity() {
    return true; // The scenario owns the confirmation and reset process.
  }

  document.addEventListener('cybersharks:export-evidence', event => {
    event.preventDefault();
    exportEvidence();
  });

  window.CS_EVIDENCE = {
    updateObjectives,
    recordAction,
    recordCommand: command => recordAction('command', command),
    recordOutput: output => recordAction('output', String(output)),
    recordHint,
    recordExplanation: index => recordAction('explanation', index),
    exportEvidence,
    requireIdentity: () => true,
    resetIdentity,
    getIdentity: () => identity,
    getAttempt: () => attempt
  };
})();
