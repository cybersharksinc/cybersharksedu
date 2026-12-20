# Cybersharks Inc.: Contributor Development Kit

Think Critically. Act Technically.

This kit lives at the **repository root**. Its `docs/`, `templates/`, and `examples/` folders are not scanned by the current catalog builder, which scans only `simulators`, `blog`, `lessons`, `projects`, and `resources`.

## Start here
1. Read [docs/contributing.md](docs/contributing.md).
2. Choose a starter under `templates/` and **copy** it into an appropriate published-content folder. Do not move the original.
3. Edit the content and its `metadata.json` and set `published: false` while drafting.
4. Serve the repository locally with `python3 -m http.server 8000` from the repository root; use a browser, not only a `file://` preview.
5. Run `python3 scripts/validate_contributions.py --root .` from the repository root.
6. Submit a pull request for instructor review. Only after approval should `published` be set to `true`.

## Existing infrastructure, not replaced
This kit **does not overwrite** `assets/catalog.js`, `assets/simulator-toolbar.js`, `assets/glossary.json`, or `scripts/build_catalog.py`. The templates are designed around the current shared toolbar metadata and catalog generator. Test them against the deployed version before mass conversion.

**Privacy:** Never commit real student names, credentials, personal evidence reports, school records, or instructor-only answers. Exported simulator evidence belongs in the LMS.

**Scope:** Simulator, command reference, glossary entry, and general technical reference templates are included. Interactive lesson templates are deliberately deferred until the lesson framework is validated.
