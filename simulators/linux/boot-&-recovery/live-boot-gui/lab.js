(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[char]));
  const files = {
    'client-report.txt': { hash: '8c2f14b6d9e03a715c8e92f1b2a4d6e7098f3c5a1d2e4b6c8f0a9d7e5b3c1a24', size: '4.2 KB' },
    'inventory.csv': { hash: 'a5b3d1f7c9e20468b0d2f4a6c8e1b3d5907a2c4e6f8b0d1a3c5e7f9b2d4a6c80', size: '2.1 KB' }
  };
  const paths = {
    '/home/ubuntu': ['Desktop', 'Documents', 'Downloads', 'Pictures'],
    '/home/ubuntu/Desktop': [],
    '/home/ubuntu/Documents': [],
    '/home/ubuntu/Downloads': [],
    '/home/ubuntu/Pictures': [],
    '/': ['home', 'etc', 'var'],
    '/media/ubuntu/512 GB Volume': ['home', 'etc', 'var'],
    '/media/ubuntu/512 GB Volume/home': ['student'],
    '/media/ubuntu/512 GB Volume/home/student': ['Documents', 'Pictures', 'Downloads'],
    '/media/ubuntu/512 GB Volume/home/student/Documents': ['client-report.txt', 'inventory.csv', 'notes'],
    '/media/ubuntu/512 GB Volume/home/student/Documents/notes': ['readme.txt'],
    '/media/ubuntu/512 GB Volume/home/student/Pictures': [],
    '/media/ubuntu/512 GB Volume/home/student/Downloads': [],
    '/media/ubuntu/512 GB Volume/etc': [],
    '/media/ubuntu/512 GB Volume/var': [],
    '/media/ubuntu/RECOVERY': []
  };
  const tasks = [
    { label: 'Boot Ventoy into Try Ubuntu.', hint: 'Insert Ventoy USB, power on, press F12, then use arrows and Enter to select the Ubuntu ISO, normal mode, and Try Ubuntu.', why: 'The live operating system allows access to files without booting the damaged installation.' },
    { label: 'Attach the external recovery hard drive.', hint: 'Use the Insert external USB HDD physical control. It appears in the Files sidebar and dock.', why: 'The recovered files should be stored on a separate device.' },
    { label: 'Find the installed system files and copy both to RECOVERY.', hint: 'The Documents shortcut belongs to the live session. Open Other Locations, mount the 512 GB Volume, and navigate home/student/Documents.', why: 'The live session has a separate home directory from the installed system.' },
    { label: 'Verify SHA-256 integrity for both recovered files.', hint: 'Open the recovery drive and use the Checksum Utility on each copied file. Compare source and destination.', why: 'Matching checksums show the recovered copies have the same content as the source files.' }
  ];

  let boot;
  let mission;
  let mounted = false;
  let currentPath = '/home/ubuntu';
  let selected = '';
  let clipboard = '';
  let copied = new Set();
  let verified = new Set();
  let windowOpen = true;
  let history = [];
  let checksumName = '';
  let notice = '';

  function entries(path) {
    if (path === '/media/ubuntu/RECOVERY') return [...copied];
    if (path === 'other-locations') return ['512 GB Volume', ...(boot.drive ? ['RECOVERY'] : [])];
    return paths[path] || [];
  }

  function isFile(name) {
    return name.endsWith('.txt') || name.endsWith('.csv');
  }

  function hostPath() {
    return currentPath.startsWith('/media/ubuntu/512 GB Volume');
  }

  function navigate(path) {
    if (path.startsWith('/media/ubuntu/512 GB Volume') && !mounted) {
      mounted = true;
      notice = '512 GB Volume mounted read-only. Installed system files are now available.';
    }
    if (path.startsWith('/media/ubuntu/RECOVERY') && !boot.drive) return;
    if (path !== currentPath) history.push(currentPath);
    currentPath = path;
    selected = '';
    checksumName = '';
    windowOpen = true;
    render();
  }

  function openItem(name) {
    if (currentPath === 'other-locations') {
      navigate(name === '512 GB Volume' ? '/media/ubuntu/512 GB Volume' : '/media/ubuntu/RECOVERY');
      return;
    }
    if (isFile(name)) {
      selected = name;
      checksumName = '';
      render();
      return;
    }
    navigate(currentPath.replace(/\/$/, '') + '/' + name);
  }

  function fileRows() {
    const list = entries(currentPath);
    if (!list.length) return '<div class="gnome-empty">This folder is empty.</div>';
    return list.map(name => {
      const volume = currentPath === 'other-locations';
      const file = !volume && isFile(name);
      const icon = volume ? '▣' : file ? '▤' : '📁';
      return `<button type="button" class="gnome-file ${selected === name ? 'selected' : ''}" data-entry="${escapeHtml(name)}" aria-label="Open ${escapeHtml(name)}"><span class="gnome-file-icon">${icon}</span><span>${escapeHtml(name)}</span></button>`;
    }).join('');
  }

  function sidebar() {
    const items = [
      ['Home', '/home/ubuntu', '⌂'],
      ['Documents', '/home/ubuntu/Documents', '▤'],
      ['Downloads', '/home/ubuntu/Downloads', '↓'],
      ['Pictures', '/home/ubuntu/Pictures', '▧'],
      ['Other Locations', 'other-locations', '▦']
    ];
    if (mounted) items.push(['512 GB Volume', '/media/ubuntu/512 GB Volume', '▣']);
    if (boot.drive) items.push(['RECOVERY', '/media/ubuntu/RECOVERY', '▣']);
    return items.map(([name, path, icon]) => `<button type="button" class="gnome-side-item ${currentPath === path ? 'active' : ''}" data-path="${escapeHtml(path)}"><span>${icon}</span> ${escapeHtml(name)}</button>`).join('');
  }

  function checksumPanel() {
    if (!checksumName || !copied.has(checksumName)) return '';
    const data = files[checksumName];
    if (!data) return '';
    return `<section class="gnome-checksum"><strong>Checksum Utility: ${escapeHtml(checksumName)}</strong><p>Source SHA-256</p><code>${data.hash}</code><p>Recovered SHA-256</p><code>${data.hash}</code><div class="gnome-actions"><button type="button" data-ui="verify" ${verified.has(checksumName) ? 'disabled' : ''}>${verified.has(checksumName) ? '✓ Verified' : 'Compare checksums'}</button><button type="button" data-ui="close-checksum">Close</button></div></section>`;
  }

  function desktop() {
    return `<div class="gnome-desktop" tabindex="0" aria-label="Ubuntu live desktop">
      <div class="gnome-top"><span>Activities</span><span>Ubuntu 24.04 LTS · Live session</span><span>◉ ◖ ⏻</span></div>
      <div class="gnome-wallpaper">
        <div class="gnome-orb"></div>
        <div class="gnome-desktop-shortcuts">
          <button type="button" data-ui="open-host" class="gnome-desktop-icon"><span>▣</span>512 GB Volume</button>
          ${boot.drive ? '<button type="button" data-ui="open-recovery" class="gnome-desktop-icon"><span>▣</span>RECOVERY</button>' : ''}
        </div>
        ${windowOpen ? `<div class="gnome-window" role="region" aria-label="Files file manager">
          <div class="gnome-titlebar"><button type="button" data-ui="back" aria-label="Back">‹</button><strong>Files</strong><span class="gnome-breadcrumb">${escapeHtml(currentPath === 'other-locations' ? 'Other Locations' : currentPath)}</span><button type="button" data-ui="close-files" aria-label="Close Files">×</button></div>
          <div class="gnome-window-body"><nav class="gnome-sidebar" aria-label="Files locations">${sidebar()}</nav><div class="gnome-content"><div class="gnome-folder-heading">${escapeHtml(currentPath === 'other-locations' ? 'Other Locations' : currentPath.split('/').pop() || 'Computer')}</div><div class="gnome-file-list">${fileRows()}</div><div class="gnome-file-toolbar"><button type="button" data-ui="copy" ${!selected || !isFile(selected) || !hostPath() ? 'disabled' : ''}>Copy selected (Ctrl+C)</button><button type="button" data-ui="paste" ${!clipboard || currentPath !== '/media/ubuntu/RECOVERY' ? 'disabled' : ''}>Paste (Ctrl+V)</button><button type="button" data-ui="checksum" ${currentPath !== '/media/ubuntu/RECOVERY' || !selected || !copied.has(selected) ? 'disabled' : ''}>Checksum Utility</button></div>${checksumPanel()}</div></div>
        </div>` : ''}
        <div class="gnome-dock">
          <button type="button" data-ui="unsupported" title="Firefox">🌐</button>
          <button type="button" data-ui="files" title="Files">📁</button>
          <button type="button" data-ui="unsupported" title="Ubuntu Software">▦</button>
          <button type="button" data-ui="unsupported" title="Settings">⚙</button>
          ${mounted ? '<button type="button" data-ui="open-host" title="512 GB Volume">▣</button>' : ''}
          ${boot.drive ? '<button type="button" data-ui="open-recovery" title="RECOVERY">▣</button>' : ''}
        </div>
      </div>
      <div class="gnome-notification" aria-live="polite">${escapeHtml(notice || 'Open Files to explore the live session and mounted drives.')}</div>
    </div>`;
  }

  function render() {
    const stage = boot.stage;
    const actions = [
      ['Insert Ventoy USB', 'ventoy', stage === 'off' && !boot.ventoy],
      ['Power On', 'power', stage === 'off'],
      ['Press F12', 'f12', stage === 'firmware'],
      ['Restart', 'restart', stage !== 'off' && stage !== 'desktop'],
      ['Insert external USB HDD', 'drive', stage === 'desktop' && !boot.drive]
    ];
    $('boot-controls').innerHTML = actions.map(([label, action, enabled]) => `<button type="button" data-action="${action}" ${enabled ? '' : 'disabled'}>${label}</button>`).join('');
    $('boot-screen').innerHTML = stage === 'desktop' ? '<div class="rec-boot-desktop"><strong>Ubuntu live session running</strong><p>Continue in the desktop below.</p></div>' : boot.renderScreen();
    $('workspace').innerHTML = stage === 'desktop' ? desktop() : '<p>Finish the Ventoy and Ubuntu boot sequence to open the live desktop.</p>';
    $('evidence').textContent = `Recovered ${copied.size} of 2 files; verified ${verified.size} of 2 SHA-256 checksums. Source disk ${mounted ? 'mounted read-only' : 'not mounted'}.`;
    mission?.render();
  }

  function ui(action) {
    if (action === 'files') { windowOpen = true; render(); }
    if (action === 'close-files') { windowOpen = false; render(); }
    if (action === 'unsupported') { notice = 'This application is not supported in this simulated live session. Open Files to continue.'; render(); }
    if (action === 'open-host') navigate('/media/ubuntu/512 GB Volume');
    if (action === 'open-recovery') navigate('/media/ubuntu/RECOVERY');
    if (action === 'back' && history.length) { currentPath = history.pop(); selected = ''; checksumName = ''; render(); }
    if (action === 'copy' && selected && hostPath() && files[selected]) { clipboard = selected; notice = `${selected} copied to clipboard. Open RECOVERY and paste.`; render(); }
    if (action === 'paste' && clipboard && currentPath === '/media/ubuntu/RECOVERY') { copied.add(clipboard); verified.delete(clipboard); selected = clipboard; notice = `Copied ${clipboard} to RECOVERY.`; render(); }
    if (action === 'checksum' && selected && copied.has(selected)) { checksumName = selected; render(); }
    if (action === 'close-checksum') { checksumName = ''; render(); }
    if (action === 'verify' && checksumName && copied.has(checksumName)) { verified.add(checksumName); notice = `Matching SHA-256 checksums confirmed for ${checksumName}.`; render(); }
  }

  function reset() {
    mounted = false;
    currentPath = '/home/ubuntu';
    selected = '';
    clipboard = '';
    copied = new Set();
    verified = new Set();
    history = [];
    checksumName = '';
    notice = '';
    windowOpen = true;
    boot.reset();
  }

  function init() {
    if (!window.CS_AI || !window.CS_RECOVERY_BOOT || !window.CS_HELP) {
      setTimeout(init, 60);
      return;
    }
    boot = window.CS_RECOVERY_BOOT.create(render);
    mission = window.CS_AI.createMission(tasks, i => [boot.stage === 'desktop', boot.drive, copied.size === 2 && mounted, verified.size === 2][i], reset);
    $('boot-controls').addEventListener('click', event => {
      const action = event.target.closest('[data-action]')?.dataset.action;
      ({ ventoy: () => boot.insertVentoy(), power: () => boot.power(), f12: () => boot.keyF12(), restart: () => boot.restart(), drive: () => { boot.insertDrive(); notice = 'RECOVERY external USB hard drive attached.'; render(); } })[action]?.();
    });
    $('workspace').addEventListener('click', event => {
      const entry = event.target.closest('[data-entry]')?.dataset.entry;
      if (entry) { openItem(entry); return; }
      const path = event.target.closest('[data-path]')?.dataset.path;
      if (path) { navigate(path); return; }
      const action = event.target.closest('[data-ui]')?.dataset.ui;
      if (action) ui(action);
    });
    $('workspace').addEventListener('dblclick', event => {
      const entry = event.target.closest('[data-entry]')?.dataset.entry;
      if (entry && !isFile(entry)) openItem(entry);
    });
    $('boot-screen').addEventListener('click', event => {
      const option = event.target.closest('[data-boot-index]');
      if (!option) return;
      const index = Number(option.dataset.bootIndex);
      if (boot.selection === index) boot.activate();
      else boot.chooseIndex(index);
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'F12' && boot.stage === 'firmware') { event.preventDefault(); boot.keyF12(); return; }
      if (boot.isMenu) {
        if (event.target?.matches?.('input, textarea, select, [contenteditable="true"]')) return;
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') { event.preventDefault(); boot.move(event.key === 'ArrowDown' ? 1 : -1); }
        else if (event.key === 'Enter') { event.preventDefault(); boot.activate(); }
        else if (event.key === 'Escape') { event.preventDefault(); boot.back(); }
        return;
      }
      if (boot.stage !== 'desktop' || event.target?.matches?.('input, textarea, select, [contenteditable="true"]')) return;
      if (event.ctrlKey && event.key.toLowerCase() === 'c') { if (selected && hostPath() && files[selected]) { event.preventDefault(); ui('copy'); } }
      if (event.ctrlKey && event.key.toLowerCase() === 'v') { if (clipboard && currentPath === '/media/ubuntu/RECOVERY') { event.preventDefault(); ui('paste'); } }
    });
    render();
  }

  init();
})();
