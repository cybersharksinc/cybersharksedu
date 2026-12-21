# Command reference starter

Replace the sample data in `commands.json` and update metadata. Keep the `entries` format compatible with the shared toolbar. The example `index.html` loads `commands.json` through `fetch()`, so use a local HTTP server for testing.

When assigning the reference to a simulator, set `cs-reference-url` to the reference's `index.html`, `cs-reference-data` to its `commands.json`, and `cs-reference-label` to the desired button label. These paths are repository-root-relative.

The current standalone Linux reference embeds its data for offline use; this contributor starter loads external JSON for easier editing. Both are supported by the shared toolbar when configured correctly.
