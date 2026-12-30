# Simulator framework and shared assets

## Organization

Simulators live under `simulators/` in subject/topic folders. A common simulator contains `index.html`, `metadata.json`, and scenario data such as `scenario.json`. Example: `simulators/networking/ip-addressing/subnet-planning/`.

The shared loader is `assets/simulators/loader.js`. It loads common styles and scripts, then engine-specific assets selected with `body[data-cs-engine]`. Observed engines include `linux`, `survival`, `terminal`, and `ai`; other scenarios may load their own shared engines (`cyber`, `coding`, `browser`, `flask`) separately. The loader emits `cs:framework-ready` on `document` after its scripts load.

Shared assets include `core/`, `toolbar/`, `sidebar/`, `evidence/`, `preferences/`, `terminal/`, `gui/`, `browser/`, `cyber/`, `coding/`, `flask/`, `networking/`, and `ai/`. Put reusable features here, not in nested simulator folders.

## Minimal example

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Subnet Planning | Cybersharks</title>
    <meta name="cs-simulator-title" content="Subnet Planning">
  </head>
  <body data-cs-engine="cyber">
    <main id="cs-cyber-app" data-scenario="scenario.json"></main>
    <!-- Load the shared simulator loader using the site's resolved base URL. -->
  </body>
</html>
```

For a complete working loader snippet, copy the one in the actual `subnet-planning/index.html` rather than hardcoding a GitHub Pages root path.

## Student workflow and evidence

The shared toolbar provides **Export Evidence**. `assets/simulators/toolbar/toolbar.js` dispatches a cancelable `cybersharks:export-evidence` event on `document`; shared or simulator-specific evidence handlers listen for it. Some engines generate their own reports. Test each simulator's exported file rather than assuming all engines use identical formats.

A completed checklist is not automatically proof of every learning objective; verify scenario-specific completion criteria and the exported evidence. Completed checklist checkmarks should be distinctly acid lime/green, consistent with the Cybersharks visual standard.

## Instructional rules

- Walk simulators are independent practice with progressive hints, explanations, and meaningful state checks; Crawl and Run are lesson-level phases, **not** a simulator mode selector.
- Accept multiple common valid commands/approaches where the task permits them.
- Avoid fake progress buttons that mark analysis complete without evidence.
- Keep all shared styling/logic in `assets/simulators/`.
- Avoid shipping real secrets, unsafe target URLs, or student data.
- For CS50x companions, follow official assignment requirements, demonstrate new syntax in code-level hints, and do not substitute full solutions for scaffolding.
