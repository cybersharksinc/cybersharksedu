# Architecture and repository map

## System overview

The public portal is a static GitHub Pages website. GitHub Actions builds catalogs and deploys site files. Most lessons and simulators run in the browser. **Classroom** is an optional connected layer backed by Supabase Edge Functions and temporary database records; it does not require student accounts. The website is not a traditional server-rendered application.

## Important locations

| Path | Purpose |
| --- | --- |
| `index.html` | Main portal homepage |
| `assets/style.css`, `assets/site.js` | Shared website appearance/navigation |
| `assets/catalog.json`, `assets/catalog.js` | Generated public content index and browser catalog behavior |
| `assets/lessons/` | Shared lesson loader, renderer, styles |
| `assets/simulators/` | Shared simulator loader, engines, toolbars, evidence and help |
| `assets/classroom/` | Classroom API client, interface code, configuration, styles; cross-tab bridge may be added by later patches |
| `lessons/<track>/<topic>/<lesson>/` | Individual lesson page, `lesson.json`, optional metadata |
| `simulators/<category>/<topic>/<activity>/` | Simulator page, scenario data, metadata |
| `assessments/` and `assets/assessment-engine/` | Assessment pages and shared assessment engines |
| `assets/assessment-data/` | Stock assessment scenario banks where present |
| `classroom/index.html` | Host/student classroom entry and live dashboard |
| `scripts/build_catalog.py` | Builds content index and Markdown pages |
| `scripts/build_project_galleries.py` | Builds project galleries |
| `.github/workflows/publish.yml` | Builds and publishes `_site` to GitHub Pages |
| `supabase/` | Edge Function and SQL migration files when provided in a deployment patch; **not included in the inspected website ZIP** |

## Publishing

1. Edit in a branch or local working copy; do not replace unrelated folders.
2. Run `python3 scripts/build_catalog.py` and `python3 scripts/build_project_galleries.py` as appropriate.
3. Test via `python3 -m http.server 8000` from the repository root; `file://` may block `fetch()`.
4. Commit and push to `main` after review.
5. GitHub Actions workflow **Publish Cybersharks Portal** runs both build scripts and copies `index.html` and the listed site directories into `_site`.
6. Confirm the Actions deployment succeeded and hard-refresh browser caches.

**Deployment trap:** `classroom/` must be in the `for dir in ...` copy list in `.github/workflows/publish.yml`. A file committed to GitHub can still return 404 if the workflow omits its directory. New top-level site directories require updating this list.

## Design rules

- Reuse shared frameworks. Do not place isolated reusable CSS/JS frameworks inside individual lesson/simulator folders.
- Use descriptive names, logical sections, readable 2-space indentation; do not minify hand-authored files.
- Prefer additive patches and generated catalogs over replacing the entire homepage or catalog.
- Preserve the approved dark cyberpunk theme and technical-workspace readability.
- No AI-generated visual assets for Cybersharks; use CSS, student-created or suitably licensed non-AI art.
- Do not commit secrets, personal student records, internal answer keys, or unpublished sensitive material to the public repository.
- `published: false` removes an entry from the catalog, **not** from public GitHub Pages hosting.
