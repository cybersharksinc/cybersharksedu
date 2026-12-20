# Contributing to Cybersharks

## What you can build
- **Walk simulators:** Browser-only scenarios with objectives, realistic command behavior, optional hints/explanations, and evidence export.
- **Command/code references:** Searchable structured databases with examples and option descriptions.
- **Glossary terms:** IT terminology, including aliases and older industry terminology.
- **Technical references:** Articles, protocols, diagrams, and tool-specific documentation.

## Workflow
1. Fork the GitHub repository or create an instructor-approved feature branch.
2. Copy a starter template into a suitable location under `simulators/` or `resources/`.
3. Keep the starter's metadata in the same folder as its `index.html`.
4. Set `published: false` until the instructor approves it. **This hides the catalog card only, not the public URL.** Use a branch for private drafts.
5. Test every supported action, alternative command, hint, and reference link.
6. Run the validation script, review the generated catalog locally, and submit a pull request describing the scenario, learning objectives, and testing performed.

## Rules
- Never copy shared toolbar implementation into a simulator. Load it using the existing site-root bootstrap.
- Never hardcode breadcrumbs or assume a fixed folder depth.
- Never include real malware, unapproved targets, credentials, student records, or dangerous network connections in browser simulations.
- Keep command output and filesystem state internally consistent; support multiple correct methods where practical.
- Keep instructional **Crawl** lessons separate from **Walk** simulators and authentic **Run** labs.
- Preserve accessible labels, keyboard support, and high-contrast text.

## Pull request description
Include: content type, path, intended audience, learning objectives, reference dataset, local test URL, tests performed, and any limitations. Do not include student submissions or secrets.
