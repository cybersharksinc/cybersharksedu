/* Shared security-lab extension of the Cybersharks practice-browser visual language.
   The existing browser.js and browser.css remain unchanged. */
(() => {
  'use strict';
  if (window.CS_SECURITY_BROWSER) return;
  const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const panels = ['Website', 'Elements', 'Console', 'Sources', 'Network', 'Application'];
  function render({title, url, panel='Website', website='', content='', note=''}) {
    return `<section class="cs-browser cs-security-browser" aria-label="Fictional browser with developer tools">
      <div class="cs-browser-titlebar"><span>Cybersharks Practice Browser · isolated simulation</span><span aria-hidden="true">− □ ×</span></div>
      <div class="cs-browser-tabs"><div class="cs-browser-tab active"><span class="cs-security-tab-title">◉ ${escape(title)}</span></div><span class="cs-security-tab-add">＋</span></div>
      <div class="cs-browser-navigation"><span aria-hidden="true">← → ↻</span><div class="cs-security-address">🔒 ${escape(url)}</div><span aria-hidden="true">☆ ⋮</span></div>
      <div class="cs-security-webpage">${website}</div>
      <div class="cs-security-devtools"><div class="cs-security-devtools-head"><strong>Developer Tools</strong><span>F12 · Simulated</span></div>
      <div class="cs-security-panel-tabs" role="tablist" aria-label="Developer Tools panels">${panels.map(p=>`<button type="button" role="tab" aria-selected="${panel===p}" data-act="panel" data-value="${p}">${escape(p)}</button>`).join('')}</div>
      <div class="cs-security-panel" aria-live="polite">${content}</div></div>
      ${note ? `<p class="cs-security-note">${escape(note)}</p>` : ''}</section>`;
  }
  function code(lines) {
    return `<pre class="cs-security-code">${String(lines).split('\n').map((line,i)=>`<span class="cs-security-line"><span class="cs-security-number">${i+1}</span><span>${escape(line)}</span></span>`).join('')}</pre>`;
  }
  function logRows(rows) {
    return `<div class="cs-security-requests">${rows.map((row,i)=>`<div class="cs-security-request"><span>${i+1}</span><code>${escape(row)}</code></div>`).join('')}</div>`;
  }
  window.CS_SECURITY_BROWSER = { render, code, logRows, escape };
})();
