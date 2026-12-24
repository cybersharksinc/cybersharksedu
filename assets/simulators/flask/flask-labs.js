/* Shared Cybersharks Flask learning utilities: no remote requests or arbitrary code execution. */
window.CS_FLASK = Object.freeze({
  escape(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[char]);
  },
  emit(lab, action, detail = {}) {
    document.dispatchEvent(new CustomEvent('cs:simulator:activity', {
      detail: {lab, action, ...detail}
    }));
  },
  sourceLines(source, activeLine) {
    return String(source).split('\n').map((line, index) =>
      `<span class="code-line ${index + 1 === activeLine ? 'active' : ''}">${this.escape(String(index + 1).padStart(2, ' ') + '  ' + line)}</span>`
    ).join('');
  }
});
