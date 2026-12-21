/*
 * Experimental C-subset runner using the JSCPP educational interpreter.
 * JSCPP is a C++ interpreter, not a conforming C interpreter or compiler.
 * Load it in a disposable worker so long-running code can be terminated.
 */
(() => {
  'use strict';

  const interpreterURL =
    'https://felixhao28.github.io/JSCPP/dist/JSCPP.es5.min.js';

  let loaded = false;

  self.addEventListener('message', event => {
    const { id, source, stdin } = event.data || {};
    if (!id || typeof source !== 'string') {
      return;
    }

    try {
      if (!loaded) {
        importScripts(interpreterURL);
        loaded = true;
      }

      if (!self.JSCPP || typeof self.JSCPP.run !== 'function') {
        throw new Error('The JSCPP interpreter could not initialize.');
      }

      let output = '';
      const exitCode = self.JSCPP.run(source, String(stdin ?? '') + '\n', {
        stdio: {
          write: text => {
            output += String(text);
            if (output.length > 100000) {
              throw new Error('Output exceeded the 100 KB safety limit.');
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
