# Cybersharks CSF Linux Simulator Pack: Noir Pulse Theme

This is a restyling of the **17 original interactive simulators in nine modules**. Their inline JavaScript, scenario JSON, task logic, hint logic, and command handling have been retained. No simulator engines were rewritten.

## Centralized theme

- `assets/simulator-theme.css`: **single shared stylesheet for all 17 simulators**.
- `assets/collection-theme.css`: shared collection-index stylesheet.
- Each module simulator loads `../assets/simulator-theme.css` from its module folder.
- The collection index loads `assets/collection-theme.css`.

Edit those CSS files to change colors, typography, panels, and buttons across the entire pack. No per-simulator CSS changes are needed.

## Installation and paths

The ZIP root is `Cybersharks_CSF_Linux_Simulators/`. Keep the `assets/` folder adjacent to the nine module folders. You can place the **whole pack** under a site directory, and its relative CSS references will continue working.

For GitHub Pages, avoid overwriting existing website `assets/style.css`, `assets/site.js`, `assets/catalog.js`, or `assets/simulator-toolbar.*`. The theme CSS is **pack-local**.

The pack's `index.html` is an optional collection landing page. Your site's automatic catalog may discover it and also discover standalone module HTML files; check for duplicate listings before publishing. Existing site navigation and shared toolbar are not added to these legacy simulator pages in this theme-only pass.

## Testing

Open the pack `index.html` and navigate into several activities. Test command input, hints, reset, state completion, editor, and mobile layouts. Fonts load from Google when online, with system fallbacks offline.

## Future integration

For a later pass, we can integrate the site's shared toolbar, reference popups, student identification, evidence export, and catalog-friendly metadata into these 17 simulators. Those features are **not claimed as present** in this visual redesign.
