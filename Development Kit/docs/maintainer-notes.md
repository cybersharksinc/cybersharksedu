# Maintainer notes

The current catalog builder supplied by the project scans `simulators`, `blog`, `lessons`, `projects`, and `resources`; it skips `published: false` in catalog generation but does not prevent GitHub Pages from serving those files. It also creates HTML from `index.md` using a limited Markdown converter. Avoid running the catalog generator against the templates themselves.

The kit's validator is deliberately read-only and does not replace manual review. It does not prove that a simulator's simulated commands are correct or that every internal link resolves. Before approving a large batch, test it with the actual GitHub Actions workflow and current toolbar.

Recommended future framework improvements: a shared scenario engine, automated internal-link checks, richer Markdown rendering, centralized asset cache invalidation, and a site-wide contributor landing page. These are not required to use this kit and are not implemented here.
