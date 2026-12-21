/* Linux terminal clipboard conventions (Ubuntu GNOME-style). */
(() => {
  'use strict';

  const input = document.getElementById('command');
  if (!input) return;
  let clipboard = '';

  document.addEventListener('keydown', async event => {
    const key = event.key.toLowerCase();
    if (!event.ctrlKey) return;

    if (event.target === input && key === 'v' && !event.shiftKey) {
      event.preventDefault();
      event.stopImmediatePropagation();
      input.placeholder = 'Use Ctrl+Shift+V in Ubuntu Terminal';
    }

    if (key === 'c' && event.shiftKey) {
      const selection = window.getSelection()?.toString() || '';
      if (selection) {
        clipboard = selection;
        event.preventDefault();
        try { await navigator.clipboard.writeText(selection); } catch { /* local fallback */ }
      }
    }

    if (event.target === input && key === 'v' && event.shiftKey) {
      event.preventDefault();
      event.stopImmediatePropagation();
      let value = clipboard;
      try { value = await navigator.clipboard.readText() || clipboard; } catch { /* fallback */ }
      input.setRangeText(value, input.selectionStart, input.selectionEnd, 'end');
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }
  }, true);

  input.addEventListener('paste', event => {
    if (!event.ctrlKey && !event.shiftKey) {
      // Browser paste events do not consistently expose modifiers.
      // Keyboard Ctrl+V is blocked in keydown; context-menu paste remains available.
    }
  });
})();
