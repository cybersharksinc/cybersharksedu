/* Cybersharks shared lesson loader: folder-depth independent. */
(() => {
  'use strict';
  const currentScript = document.currentScript;
  if (!currentScript) {
    console.error('Cybersharks: lesson loader script URL unavailable.');
    return;
  }
  const frameworkRoot = new URL('./', currentScript.src);
  const siteRoot = new URL('../../', frameworkRoot);
  window.CYBERSHARKS_SITE_ROOT = siteRoot.href;

  const stylesheet = document.createElement('link');
  stylesheet.rel = 'stylesheet';
  stylesheet.href = new URL('lesson.css', frameworkRoot).href;
  document.head.append(stylesheet);

  const start = () => {
    const script = document.createElement('script');
    script.src = new URL('lesson.js?v=20261230-cross-tab-restore', frameworkRoot).href;
    script.onerror = () => console.error('Cybersharks: could not load lesson renderer', script.src);
    document.head.append(script);
  };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
})();
