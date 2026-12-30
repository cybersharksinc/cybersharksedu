# Browser investigation: shared-engine reference

**Status: verified bootstrap, not a configurable browser investigation.**

The repository's Browser Survival Skills uses `data-cs-engine="survival" data-cs-sim="browser"` and `#cs-survival-app`. The loader loads the shared `gui/survival-skills.js`, whose browser behavior is not configured by a per-lesson `scenario.json`. This starter opens the **existing browser practice**, not a new investigation.

For a multi-page fictional investigation, study `simulators/networking/security/robots-discovery/` and `simulators/networking/security/source-inspection/`. Those are specialized examples with local `lab.js` files; **they are not evidence of a general browser investigation engine**.

## Contribution approach

1. Decide whether the existing browser-skills engine or an investigation-specific scenario is appropriate.
2. For a reusable browser-investigation engine, define a JSON schema for fictional pages, allowed routes, evidence, objectives, and hints; place reusable code in `assets/simulators/browser/`.
3. Use `textContent` or sanitized rendering for user-supplied material; do not execute user input as HTML or JavaScript.
4. Keep simulated navigation on fictional/local pages. Never send discovered credentials to real sites.
5. Verify back/forward navigation, page state, multiple valid investigative paths, reset, evidence export, and Classroom navigation.

`index.html` is a working reference for the existing shared browser-skills mode, **not a complete new scenario**.
