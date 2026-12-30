# Cybersharks contributor templates

Templates are examples of **existing shared framework contracts**, not new standalone frameworks. The three specialized starters below differ in configurability.

| Starter | Status | Shared engine |
| --- | --- | --- |
| [Coding Lab](coding-lab/) | Functional data-driven example | `assets/simulators/coding/code-lab.js` |
| [Terminal Lab](terminal-lab/) | Bootstrap/reference only; existing fixed lesson | `assets/simulators/terminal/terminal-survival.js` |
| [Browser Investigation](browser-investigation/) | Bootstrap/reference only; existing browser-skills mode | `assets/simulators/gui/survival-skills.js` |

The generic [lesson](lesson/), [choice-driven simulator](simulator/), and [assessment](assessment/) templates remain available. For specialized terminal and browser investigations, use the READMEs and working reference implementations. A new data-driven engine should be designed and tested centrally rather than copied into each simulator directory.

**Publishing:** Copy a starter under `simulators/`, change metadata and IDs, test locally, then run `python3 scripts/build_catalog.py` from the repository root. Templates use `published: false` to avoid accidental catalog publication. Check `.github/workflows/publish.yml` and verify evidence export, responsive layout, and accessibility.
