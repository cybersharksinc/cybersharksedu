# Contributing lessons, simulators, and assessments

## Choose the correct resource

- **Lesson:** Instructor-led Crawl instruction with a guiding question, explicit explanations, examples, checks on learning, and closing synthesis. Start with `docs/templates/lesson/`.
- **Simulator:** Independent Walk practice, progressively revealed hints, meaningful evidence-based objectives, and evidence export. Start with `docs/templates/simulator/` only for a choice-driven `cyber` scenario; other engines need an existing matching example.
- **Assessment:** Stock or custom scenario-driven evaluation. Begin with an existing assessment engine; `docs/templates/assessment/` is metadata and a checklist, not a universal runner.
- **Other material:** For articles and case studies, follow the existing `index.md` + `metadata.json` conventions and the catalog builder; for references and tools, inspect an existing item in the same category.

## Folder structure and shared assets

Put content under the relevant course/topic folder. Reusable JS/CSS belongs in `assets/lessons/`, `assets/simulators/`, or `assets/assessment-engine/` and related shared directories. Do not introduce standalone frameworks in subject subfolders. Use readable two-space indentation.

## Lesson implementation

Copy the lesson starter to `lessons/<track>/<topic>/<slug>/`. The `index.html` loader locates the shared lesson engine by looking for `/lessons/` in the URL; keep that pattern. Update the lesson ID, title, warmup ID, slide IDs, answer indices, and metadata. For more slide types, inspect the current `assets/lessons/lesson.js` and an existing real lesson. The engine emits `cs:lesson:answerSubmitted` and `cs:lesson:slideChanged`; don't write per-lesson Supabase calls.

## Simulator implementation

The provided starter uses `body[data-cs-engine="cyber"]`, `#cs-cyber-app`, and `scenario.json`. Its `choices`, `objectives`, and `answer` fields match an existing subnet-planning scenario. Other simulator engines have different data shapes. Reuse `assets/simulators/loader.js` and shared toolbar/evidence handling. Verify the Export Evidence button actually generates meaningful work evidence.

## Assessment implementation

Inspect `assessments/security/soc-analyst/` and `assets/assessment-data/soc/` for a complete stock assessment. Avoid copying that engine into an unrelated assessment without checking its data model. Distinguish automated checks from instructor-reviewed written reasoning.

## Publishing and verification

`python3 scripts/build_catalog.py` discovers published resource folders. Metadata `published: false` prevents discovery. The publishing workflow must copy the relevant top-level directory into `_site`. Run JSON parsing checks, JS syntax checks where applicable, and a local HTTP smoke test before committing. Check the GitHub Pages deployment and catalog after publishing.

## Classroom compatibility

Use the existing lesson events rather than duplicating answer handling. Test an embedded answer, a separate-tab answer, the instructor aggregate, the named individual response, and the exported CSV. Keep session data temporary and don't embed secrets in public source.

## Reference files

- `docs/development/LESSON_FRAMEWORK.md`
- `docs/development/SIMULATOR_FRAMEWORK.md`
- `docs/development/ASSESSMENTS_AND_CONTENT.md`
- `docs/development/CLASSROOM_INTEGRATION.md`
- `docs/templates/README.md`
