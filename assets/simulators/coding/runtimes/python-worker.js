/* Isolated Pyodide worker. Terminated by the host on timeout. */
let pyodidePromise;

async function getRuntime() {
  if (!pyodidePromise) {
    pyodidePromise = (async () => {
      importScripts('https://cdn.jsdelivr.net/pyodide/v0.27.7/full/pyodide.js');
      return loadPyodide({ indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.27.7/full/' });
    })();
  }
  return pyodidePromise;
}

self.onmessage = async event => {
  const { id, source, stdin = '' } = event.data;
  try {
    const runtime = await getRuntime();
    runtime.globals.set('cs_source', source);
    runtime.globals.set('cs_stdin', stdin);
    const result = await runtime.runPythonAsync(`
import contextlib
import io
import traceback

_output = io.StringIO()
_input = io.StringIO(cs_stdin)
_environment = {'__name__': '__main__'}

try:
    with contextlib.redirect_stdout(_output), contextlib.redirect_stderr(_output):
        import builtins
        _original_input = builtins.input
        builtins.input = lambda prompt='': (_output.write(str(prompt)), _input.readline().rstrip('\\n'))[1]
        try:
            exec(compile(cs_source, '<student-code>', 'exec'), _environment)
        finally:
            builtins.input = _original_input
except BaseException:
    traceback.print_exc(file=_output)
_output.getvalue()
`);
    self.postMessage({ id, output: String(result), error: /Traceback \(most recent call last\)/.test(String(result)) });
  } catch (error) {
    self.postMessage({ id, output: String(error), error: true });
  }
};
