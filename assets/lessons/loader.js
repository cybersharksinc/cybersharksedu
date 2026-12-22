/* Cybersharks lesson framework: depth-independent asset loader. */
(() => {
  'use strict';

  const currentScript = document.currentScript;
  if (!currentScript) return;

  // Resolve relative to this script, never relative to the lesson's folder.
  const frameworkRoot = new URL('./', currentScript.src);
  const css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = new URL('lesson.css', frameworkRoot).href;
  document.head.append(css);

  const renderer = document.createElement('script');
  renderer.src = new URL('lesson.js', frameworkRoot).href;
  renderer.defer = true;
  document.head.append(renderer);
})();
