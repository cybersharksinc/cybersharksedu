# Folder organization and catalog discovery

The current `scripts/build_catalog.py` scans these root folders only: `simulators/`, `blog/`, `lessons/`, `projects/`, and `resources/`. The repository-root `docs/`, `templates/`, and `examples/` folders do **not** generate cards.

Recommended structure:

```text
simulators/linux/Services & Processes/service-troubleshooting/index.html
simulators/linux/Services & Processes/service-troubleshooting/metadata.json
resources/references/linux-commands/index.html
resources/references/linux-commands/commands.json
resources/references/linux-commands/metadata.json
resources/references/glossary/index.html
assets/glossary.json
```

The catalog builder recursively scans nested folders, preferring `index.html` (or generating it from `index.md`). `metadata.json` can override title, description, category, tags, and courses. It does not automatically interpret every JSON dataset as a separate page.

Use descriptive folder names. Folder renames change URLs, so update external links and review existing bookmarks. Shared toolbar breadcrumbs derive from the simulator's location and should not be manually embedded.

**Do not place templates inside published content folders**: they could become live cards. The `published: false` metadata flag excludes a folder from the catalog, but not from GitHub Pages hosting.

`index.md` support is basic: headings, paragraphs, unordered lists, bold text, and simple external links. For tables, fenced code blocks, rich diagrams, or interactive content, use an HTML reference template until the Markdown builder is enhanced.
