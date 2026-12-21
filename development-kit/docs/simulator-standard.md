# Simulator standard: Walk activities

## Required experience
- A realistic work order and meaningful objective checklist (outcomes, not a forced sequence of commands).
- Simulated system state and plausible responses to both successful and unsuccessful commands.
- Multiple common valid approaches to the same task when feasible.
- Three optional progressive hint levels per objective and a separate explanation of **why** the step matters, including diagnostic versus required actions.
- Student name, optional ticket identifier, and downloadable evidence recording objectives, commands, hints, and explanations.
- Shared site-root loader for the toolbar, dynamic breadcrumbs, glossary, and an explicitly selected reference dataset where relevant.
- A reset that restores all simulated state and activity records. No real OS commands execute in the browser.

## Reference configuration in the simulator `<head>`

```html
<meta name="cs-simulator-title" content="Example Service Work Order">
<meta name="cs-reference-label" content="Linux Command Reference">
<meta name="cs-reference-url" content="resources/references/linux-commands/index.html">
<meta name="cs-reference-data" content="resources/references/linux-commands/commands.json">
```

All three reference fields use paths relative to the repository root, **not** to the simulator folder. The toolbar must read them; do not create a second reference button.

## Bootstrap
Copy the tested site's existing site-root loader from the working simulator, which finds the `simulators/` segment in the page URL and loads `assets/simulator-toolbar.js` and `.css`. Avoid fixed `../../../` paths. If the loader is changed, test both GitHub Pages project paths and local HTTP preview.

## Implementation requirements
Use the provided working-example HTML as a starting point, then **replace scenario-specific logic** rather than merely changing its title. Ensure the objectives, hints, command parser, simulated files/services, and evidence fields agree. Do not claim a command works unless it has a simulated implementation. Never send student data to a remote endpoint.

## Instructor testing
Test happy path, alternative path, wrong commands, missing paths, reset, evidence export, reference popup, glossary popup, keyboard navigation, and folder relocation. See [testing-checklist.md](testing-checklist.md).
