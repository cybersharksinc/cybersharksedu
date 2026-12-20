# Simulator starter: edit before publishing

This HTML is a **functional copy of the tested service-troubleshooting scenario** intended as a scaffold, not a generic simulator engine. The `metadata.json` sets `published: false`.

Before publishing, update: document title and `cs-simulator-title`, scenario description, objective names and completion conditions, simulated filesystem/services, accepted commands and their side effects, hint and explanation content, reset behavior, evidence report labels, and the three `cs-reference-*` meta tags.

The shared toolbar is **not** embedded here; keep the site-root loader. Avoid editing the toolbar to support one scenario. Test your new scenario end to end, including alternative commands and evidence export.

If you need a completely different kind of simulator (network topology, GUI malware demonstration), use the shared UI requirements from `docs/simulator-standard.md` and implement a suitable scenario engine rather than forcing it into this terminal parser.
