# Decisions, maintenance, and regression tests

## Decisions

| Decision | Rationale |
| --- | --- |
| GitHub Pages frontend | Low maintenance, public reuse, static instructional content |
| Supabase for Classroom only | Temporary multi-browser shared state without maintaining a classroom server |
| Open hosting | Anyone can teach or study; no verified instructor account |
| Display-name joins and optional passcode CSV | Minimal friction with an optional stronger attendance mechanism |
| No permanent student account or cloud progress | Minimize privacy, compatibility, and retention overhead |
| Local evidence export | Students can demonstrate completed work without server-side progress storage |
| Shared lesson/simulator engines | Avoid divergent per-resource frameworks and costly retrofits |
| Crawl/Walk/Run at lesson level | Crawl is instructor-led, Walk is guided browser practice, Run is real-tool work |
| Session-scoped host token | No global shared instructor password; only the creator manages that session |

## Regression checklist: mandatory before Classroom releases

Use two separate browser profiles/devices for host and participant. Also open a second tab in the participant's profile.

- [ ] Host creates session; code and join link are valid.
- [ ] Participant joins by display name and appears in attendance.
- [ ] Host navigates to lesson; participant follows.
- [ ] Host changes slides; participant follows after lesson readiness, without console errors.
- [ ] Participant answers inside Classroom view; host sees aggregate and named answer.
- [ ] Participant answers from separate lesson tab; host sees aggregate and named answer.
- [ ] Revise answer; aggregate respondent count remains one.
- [ ] Switch to a different lesson; answer collection still works.
- [ ] Navigate to simulator; participant follows resource but can work independently.
- [ ] Submit free-text question; host sees it, classmates do not see sender identity.
- [ ] Export session CSV; verify attendance, questions, and lesson answers.
- [ ] End session; verify old join code no longer works and both tabs clear state.
- [ ] Start new session; no stale session blocks joining.
- [ ] Restricted CSV passcode join works; invalid passcode rejected.
- [ ] Confirm no service-role key or session management token appears in public assets.

## Static checks

```bash
python3 scripts/build_catalog.py
python3 scripts/build_project_galleries.py
node --check assets/lessons/lesson.js
node --check assets/classroom/classroom.js
node --check assets/classroom/classroom-api.js
```

Check any additional bridge scripts actually present in the checkout with `node --check`. Test the site through a local HTTP server and the live hosted environment. Static syntax checks do **not** establish browser or backend correctness.

## Updating documentation

Update `PROJECT_STATUS.md` after each release, and `CLASSROOM_INTEGRATION.md` whenever the API contract or cross-tab communication changes. Record migrations and the version of the deployed Edge Function. Preserve a working release rather than applying piecemeal replacement files without regression testing.
