/* Cybersharks Simulator Framework v2: shared asset loader. */
(() => {
  'use strict';

  const currentScript = document.currentScript;
  if (!currentScript) return;

  const frameworkRoot = new URL('./', currentScript.src);
  const siteRoot = new URL('../../', frameworkRoot);
  window.CYBERSHARKS_SITE_ROOT = siteRoot.href;

  const styles = [
    'core/core.css',
    'sidebar/help.css',
    'toolbar/toolbar.css',
    'evidence/evidence.css',
    'preferences/preferences.css'
  ];

  const engine = document.body.dataset.csEngine || 'linux';
  if (engine === 'linux') styles.push('terminal/terminal.css');
  if (engine === 'survival') {
    styles.push('gui/survival-skills.css');
    if (document.body.dataset.csSim === 'browser') {
      styles.push('browser/browser.css');
    }
  }
  if (engine === 'terminal') styles.push('terminal/terminal-survival.css');

  for (const path of styles) {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = new URL(path, frameworkRoot).href;
    document.head.append(link);
  }

  const scripts = [
    'core/core.js',
    'evidence/evidence.js',
    'sidebar/help.js',
    ...(engine === 'linux' ? ['terminal/clipboard.js'] : []),
    'toolbar/toolbar.js',
    'preferences/preferences.js'
  ];
  if (engine === 'survival') {
    if (document.body.dataset.csSim === 'browser') {
      scripts.push('browser/browser.js');
    }
    scripts.push('gui/survival-skills.js');
  }
  if (engine === 'terminal') scripts.push('terminal/terminal-survival.js');

  async function load() {
    for (const path of scripts) {
      await new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = new URL(path, frameworkRoot).href + '?fresh=' + Date.now();
        script.onload = resolve;
        script.onerror = () => reject(new Error('Could not load ' + path));
        document.head.append(script);
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', load, { once: true });
  } else {
    load();
  }
})();
