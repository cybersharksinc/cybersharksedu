/* Reusable Developer Tools browser component for simulated websites and investigations.
   The existing browser.js and browser.css remain unchanged. */
(() => {
  'use strict';
  if (window.CS_BROWSER_DEVTOOLS) return;
  const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const panels = ['Website', 'Elements', 'Console', 'Sources', 'Network', 'Application'];
  function render({title, url, panel='Website', website='', content='', note=''}) {
    return `<section class="cs-browser cs-devtools-browser" aria-label="Simulated browser with developer tools">
      <div class="cs-browser-titlebar"><span>Cybersharks Practice Browser · isolated simulation</span><span aria-hidden="true">− □ ×</span></div>
      <div class="cs-browser-tabs"><div class="cs-browser-tab active"><span class="cs-devtools-tab-title">◉ ${escape(title)}</span></div><span class="cs-devtools-tab-add">＋</span></div>
      <div class="cs-browser-navigation"><span aria-hidden="true">← → ↻</span><div class="cs-devtools-address">🔒 ${escape(url)}</div><span aria-hidden="true">☆ ⋮</span></div>
      <div class="cs-devtools-webpage">${website}</div>
      <div class="cs-devtools-devtools"><div class="cs-devtools-devtools-head"><strong>Developer Tools</strong><span>F12 · Simulated</span></div>
      <div class="cs-devtools-panel-tabs" role="tablist" aria-label="Developer Tools panels">${panels.map(p=>`<button type="button" role="tab" aria-selected="${panel===p}" data-act="panel" data-value="${p}">${escape(p)}</button>`).join('')}</div>
      <div class="cs-devtools-panel" aria-live="polite">${content}</div></div>
      ${note ? `<p class="cs-devtools-note">${escape(note)}</p>` : ''}</section>`;
  }
  function code(lines) {
    return `<pre class="cs-devtools-code">${String(lines).split('\n').map((line,i)=>`<span class="cs-devtools-line"><span class="cs-devtools-number">${i+1}</span><span>${escape(line)}</span></span>`).join('')}</pre>`;
  }
  function logRows(rows) {
    return `<div class="cs-devtools-requests">${rows.map((row,i)=>`<div class="cs-devtools-request"><span>${i+1}</span><code>${escape(row)}</code></div>`).join('')}</div>`;
  }
  window.CS_BROWSER_DEVTOOLS = { render, code, logRows, escape };
})();
