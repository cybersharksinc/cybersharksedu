# Coding lab: data-driven working starter

This is a functional starter for the existing shared Code Lab v2 engine. Copy all three files into a new folder under `simulators/programming/` and replace IDs, metadata, code, tests, objectives, and hints.

The browser runs the shared `assets/simulators/coding/code-lab.js` and loads `scenario.json` from the same folder. This example uses Python and two output-based tests. Supported executable languages in this snapshot are Python, JavaScript, and C; the engine lists other languages but does not execute them. Do not promise execution for SQL, HTML, CSS, Bash, or PowerShell.

The template deliberately has a TODO and does not supply a completed program. Hints show a related syntax example, then state what remains. Each objective needs a stable ID and a clear explanation. The engine's completion indicator currently reflects whole-program test success, **not independent per-objective verification**.

## Test

1. Serve the repository over HTTP (not a `file://` URL).
2. Open the copied `index.html`; confirm the scenario loads and both tests initially fail.
3. Implement `return "Hello, " + name + "!"` in the example function; verify both tests pass.
4. Verify progressive hints, evidence export, reset, and the absence of console errors.
5. For C, verify CS50 compatibility against the bundled runtime and official assignment requirements before publishing.
