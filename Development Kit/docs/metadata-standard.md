# Metadata standard

Place `metadata.json` next to a content folder's `index.html`.

```json
{
  "title": "Service & Script Troubleshooting",
  "description": "Diagnose a failing backup service in a simulated Linux environment.",
  "category": "Linux Administration",
  "tags": ["Linux", "Troubleshooting"],
  "courses": ["Linux"],
  "difficulty": "Beginner",
  "date": "",
  "published": false
}
```

`title`, `description`, `category`, `difficulty`, and `date` are strings. `tags` and `courses` must be arrays of strings. `published` is a boolean. A missing `published` field is treated as published by the current generator. Use `false` for drafts.

The generator derives a category from the first folder below the content root if not overridden. For stable, readable categories, set metadata deliberately. The current catalog navigation may use folder paths, while category labels can be metadata overrides; keep the two consistent when possible.
