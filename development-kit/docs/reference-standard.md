# Reference standards

## Command and code references
A searchable command reference consists of `index.html` plus a structured `commands.json` in the same folder. Each `entries[]` item includes `id`, `term`, `category`, `definition`, `example`, `options`, and `aliases`. The toolbar reads the JSON directly, while the standalone page can present richer search and filtering. Name matches should outrank matches in examples.

Example:
```json
{"version":1,"entries":[{"id":"example-tool","term":"example-tool","category":"Diagnostics","definition":"Describe what this command does.","example":"example-tool --help","options":"--help displays usage.","aliases":[]}]}
```

Only document commands for the appropriate platform. A Linux lesson should load a Linux command dataset; a Windows lesson should load a Windows reference. Never automatically mix them.

## Glossary
The canonical glossary is **`assets/glossary.json`**. Add new entries to its `entries` array; do not create a second authoritative glossary database. Each entry has a stable `id`, `term`, `category`, `definition`, and optional `aliases` (older names, acronyms, or alternate spelling). The standalone glossary and toolbar read the same dataset. Verify ambiguous aliases before adding them.

## General technical references
Use an HTML page with clear title, scope, prerequisite knowledge, examples, references/sources, and date of last review. These may include protocols, troubleshooting guides, and tool concepts that don't fit command syntax. A general article does **not** automatically become a searchable toolbar database; to make it searchable, provide a compatible JSON dataset and explicitly configure the consuming simulator.

## Automatic inline definitions in lessons
Only lessons explicitly marked for contextual references should enable popups, and only within marked instructional prose. Do not scan navigation, existing links, buttons, multiple-choice controls, terminal windows, simulated GUIs, or code blocks. This feature is not enabled in simulators.
