# Assessment starter: reference template

The repository does **not** have a single universal assessment JSON schema. The existing stock SOC assessment uses `assessments/security/soc-analyst/index.html`, `assets/assessment-engine/soc.js`, `assets/assessment-engine/soc.css`, and `assets/assessment-data/soc/scenarios.json`. Other assessments use different engines.

1. Copy an assessment that uses the same engine and workflow you need.
2. Keep its engine assets in `assets/assessment-engine/`, not inside your assessment folder.
3. Put scenario banks under `assets/assessment-data/` and confirm the engine's schema before editing.
4. Set a unique metadata title, tags, and category. Keep `published: false` until tested.
5. Test scoring, response export, and browser-only answer-key visibility. Client-side grading is not tamper-proof.
6. Build the catalog and verify the assessment is discoverable only after publishing.

See `docs/development/ASSESSMENTS_AND_CONTENT.md` and the existing SOC assessment for real implementation examples.
