# Project status and source-of-truth rules

## Snapshot audited

`cybersharksedu-main(2).zip`, repository archive supplied in the conversation, with a December 30, 2026 file snapshot. This documentation is based on direct inspection of the archive, plus explicitly reported later Classroom test results. The uploaded ZIP is **not guaranteed to be the latest deployed state** after subsequent incremental patches.

## Confirmed by repository inspection

- Static GitHub Pages publishing via `.github/workflows/publish.yml`.
- Catalog generation via `scripts/build_catalog.py`.
- Shared lesson renderer and `cs:lesson:*` browser events.
- Shared simulator loader and `cybersharks:export-evidence` event.
- Classroom frontend and Supabase Edge Function API client.
- Stock assessments and a browser assessment builder entry point.

## Reported live Classroom tests (not independently reproduced here)

- Session creation, participant joining, submitted questions, and attendance export succeeded.
- Lesson responses and named host-only response views succeeded in the Classroom view.
- Cross-tab answer forwarding repeatedly regressed after file replacements; the user reported it restored after the most recent lesson-loader patch.
- CSV export successfully included answers when they reached the host dashboard.
- Slide synchronization had an initialization race (`lesson is undefined`) addressed by a later patch; latest live retest not independently verified.

## Deferred by design

- Student accounts and permanent cloud progress tracking.
- AI tutoring integration.
- Mandatory offline operation.
- Fully verified cross-device continuation.

## Development handoff checklist

1. Obtain the newest repository archive or checkout and inspect it; do not assume an older conversation's patch is current.
2. Check the latest deployed Supabase Edge Function and migrations separately: they are not in the inspected website ZIP.
3. Compare current files against these docs and update the status when behavior changes.
4. Run the regression checklist in `DECISIONS_AND_TESTS.md` before shipping.
5. Document what was tested, what was only statically validated, and what remains unverified.

**Principle:** The repository and running deployment are authoritative. Conversation summaries and this document are navigation aids, not substitutes for inspecting source.
