# Cybersharks Inc. Portal

## Publishing

This site is designed for GitHub Pages with **GitHub Actions** as the Pages source. Go to **Settings > Pages > Build and deployment > Source: GitHub Actions**. Commit this site to the repository root on `main`.

Every push runs `python scripts/build_catalog.py`, generates `assets/catalog.json`, and deploys the site. Do not use **Deploy from a branch** for this version: that would skip automatic catalog generation.

## Adding content

Create folders inside `simulators/`, `blog/`, `lessons/`, `projects/`, or `resources/`. Folder depth is flexible. Place an `index.html` or `index.md` in each content folder. For older standalone HTML simulators, you can also place a named `.html` file inside a module folder. The generator finds those automatically.

For Markdown articles, the generator supports headings, paragraphs, bullet lists, bold text, and ordinary HTTPS links. More advanced Markdown requires an HTML article instead.

Optional `metadata.json` in a content folder:

```json
{
  "title": "Service Troubleshooting",
  "description": "Investigate a broken Linux service.",
  "category": "Linux Administration",
  "tags": ["Services", "Troubleshooting"],
  "courses": ["Linux", "Cyber II"],
  "difficulty": "Beginner",
  "date": "2026-12-06",
  "published": true
}
```

Folders with `published: false` are excluded from the catalog, **but their files are still public if committed to the GitHub Pages deployment**. Never commit unpublished student work, student personal information, secrets, or internal school details to a public repository. Use private drafts and instructor review before merging to `main`.

For a quick local catalog rebuild:

```bash
python scripts/build_catalog.py
```

Open the site through a local HTTP server (`python -m http.server 8000`) because `fetch()` of catalog JSON may be blocked from `file://` pages. Navigate to http://localhost:8000/.

The published website is static. AI features and account-backed progress will need a separately secured backend.
