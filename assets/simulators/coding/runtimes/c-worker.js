/*
 * Experimental JSCPP adapter for Cybersharks Code Lab.
 * JSCPP is a C++ interpreter with limited C compatibility.
 * This adapter runs in a disposable worker and does not compile standard C.
 */
(() => {
  'use strict';

  let interpreter;

  function initialize() {
    if (interpreter) {
      return interpreter;
    }

    // The browser distribution only exposes window.JSCPP when a document
    // exists. Supply a minimal worker-local compatibility object.
    self.window = self;
    self.document = {};

    importScripts('./vendor/JSCPP.es5.min.js');

    if (typeof self.JSCPP?.run !== 'function') {
      throw new Error('The local JSCPP library did not expose its run function.');
    }

    interpreter = self.JSCPP;
    return interpreter;
  }

  self.addEventListener('message', event => {
    const { id, source, stdin } = event.data || {};

    if (!id || typeof source !== 'string') {
      return;
    }

    try {
      const runtime = initialize();
      let output = '';

      const exitCode = runtime.run(source, String(stdin ?? '') + '\n', {
        stdio: {
          write: value => {
            output += String(value);
            if (output.length > 100000) {
              throw new Error('Output exceeded the 100 KB limit.');
            }
          }
        }
      });

      self.postMessage({
        id,
        output,
        exitCode,
        error: exitCode !== 0
      });
    } catch (error) {
      self.postMessage({
        id,
        output: String(error?.message || error),
        error: true
      });
    }
  });
})();
