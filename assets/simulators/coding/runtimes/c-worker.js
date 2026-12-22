/* Cybersharks C runtime: compile once, execute each test in a fresh WASI instance. */
import { runClang } from './vendor/bundle.js';
import { runWasi } from './wasi-runner.js';

self.addEventListener('message', async event => {
  const { id, source, tests } = event.data;
  const decoder = new TextDecoder();
  let diagnostics = '';

  try {
    const response = await fetch(new URL('./cs50-compat.h', import.meta.url));
    if (!response.ok) throw new Error('CS50 compatibility header unavailable.');
    const compatHeader = await response.text();
    self.postMessage({ id, type: 'status', message: 'Loading C compiler and compiling...' });
    const files = await runClang(
      ['clang', '-std=c11', '-Wall', '-Wextra', '-I.', 'main.c', '-o', 'main.wasm'],
      { 'main.c': source, 'cs50.h': compatHeader },
      {
        stdout: chunk => {
          if (chunk) diagnostics += decoder.decode(chunk, { stream: true });
        },
        stderr: chunk => {
          if (chunk) diagnostics += decoder.decode(chunk, { stream: true });
        },
        fetchProgress: ({ totalLength, doneLength }) => {
          if (totalLength) {
            const percentage = Math.round(doneLength / totalLength * 100);
            self.postMessage({
              id,
              type: 'status',
              message: `Loading C compiler: ${percentage}%`
            });
          }
        }
      }
    );

    if (!files['main.wasm']) {
      throw new Error('Compilation failed or produced no executable.');
    }

    self.postMessage({ id, type: 'compiled', diagnostics });
    const results = [];

    for (let index = 0; index < tests.length; index += 1) {
      const test = tests[index];
      const result = await runWasi(files['main.wasm'], String(test.input ?? ''));
      results.push({
        name: test.name || `Test ${index + 1}`,
        output: result.stdout,
        stderr: result.stderr,
        exitCode: result.exitCode
      });
    }

    self.postMessage({ id, type: 'result', diagnostics, results });
  } catch (error) {
    self.postMessage({
      id,
      type: 'error',
      diagnostics,
      message: error?.message || String(error)
    });
  }
});
