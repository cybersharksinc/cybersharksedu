# Assessments, catalogs, and content contributions

## Catalog publishing

`scripts/build_catalog.py` scans the public content roots `simulators`, `blog`, `lessons`, `projects`, `resources`, `about`, `assessments`, and `case-studies`. It builds `assets/catalog.json` and converts supported Markdown pages to HTML. **Do not manually replace the generated catalog with an old copy.** Rebuild it after merging content.

Common `metadata.json` fields: `title`, `description`, `category`, `tags`, `courses`, `difficulty`, `date`, `published`. The site README includes a working example. `published: false` hides a catalog entry but does not make its files private.

## Assessments

The inspected repository includes `assessments/index.html`, `assessments/builder.html`, `assessments/ai/recognition/`, `assessments/security/soc-analyst/`, and `assets/assessment-engine/`. The SOC engine (`assets/assessment-engine/soc.js`) dispatches `cs:assessment:*` events. Its stock scenario bank and assessment export can be inspected under `assets/assessment-data/` and the assessment engine files in the current checkout.

Do not assume the assessment builder provides fully integrated instructor-authored assessments or that client-side grading is tamper-resistant. Inspect the actual engine before promising a capability. Assessment answer keys embedded in public JavaScript can be viewed by users.

## Adding a lesson or simulator

1. Locate a similar existing resource and reuse its shared loader, metadata, and scenario format.
2. Add a stable resource ID and meaningful tags/courses.
3. Place reusable scripts/styles in `assets/`, not inside a subject-specific folder.
4. Confirm all links and script paths work on the GitHub Pages project subpath `/cybersharksedu/`.
5. Rebuild catalogs and check the new card appears.
6. Run the resource, test interactions, and verify exported evidence where applicable.
7. Confirm no secrets, student data, instructor-only keys, or unlicensed imagery are published.

## Code review questions

- Is this feature already provided by a shared engine?
- Does the change preserve Classroom's embedded and cross-tab answer paths?
- Are resource/question IDs stable?
- Does it work with browser refresh and multiple tabs?
- Is the generated catalog up to date?
- Is the page actually included in the Pages deployment?
