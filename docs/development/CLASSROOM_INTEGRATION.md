# Classroom integration: technical reference

## Purpose and privacy model

Anyone can host a temporary classroom or study session; no school-managed sign-in or permanent student accounts. Students enter a display name or, optionally, a host-assigned passcode from a CSV roster. Questions are semi-anonymous to classmates; the host can identify the participant. Host exports are local CSV files. Do not add permanent student progress storage or identity collection without an explicit project decision.

## Components

- `classroom/index.html`: host/join UI, shared learning view, roster and responses.
- `assets/classroom/classroom.js`: session lifecycle, iframe listener, response display, CSV export, navigation.
- `assets/classroom/classroom-api.js`: client wrapper for the Supabase Edge Function.
- `assets/classroom/config.js`: public project URL and **public anon key only**. Never commit service-role keys or host tokens.
- Cross-tab bridge (`assets/classroom/site-bridge.js` in later patches): forwards events between lesson tabs and the joined Classroom tab.
- Supabase `classroom-api` Edge Function: trusted operations, session-specific host authorization, participant verification, temporary data.

**Important baseline difference:** The inspected website ZIP predates the final cross-tab lesson-loader restoration and may not contain `site-bridge.js`. The user subsequently confirmed cross-tab answers working after a two-file lesson-loader patch. Compare the deployed lesson loader, bridge, and Classroom scripts before changing them.

## API client actions (verified in `assets/classroom/classroom-api.js`)

`create_session`, `join_session`, `update_resource`, `participant_resource`, `update_slide`, `submit_answer`, `heartbeat`, `submit_question`, `instructor_snapshot`, `remove_participant`, `end_session`, and `leave_session`.

The client sends POST requests to `${supabaseUrl}/functions/v1/${functionName}` with JSON `{action, ...payload}`. It uses the public key in `apikey` and `Authorization`, and an `X-Classroom-Token` header for host/participant authorization. The backend's source is not included in the inspected website ZIP; review the latest deployment package for exact server-side request and response schemas.

The client normalizes session-creation results such as `id`/`sessionId`, `session_code`/`sessionCode`, and `instructor_token`/`instructorToken`. Keep frontend and backend contracts synchronized.

## Session and navigation behavior

- Host creates a session and shares a join code.
- Participants join and are taken to the host's current resource.
- The host can navigate lessons and simulators; the Classroom bridge must publish deliberate resource changes.
- Within lessons, `cs:lesson:slideChanged` can drive slide synchronization; students should be allowed to interact with simulators independently.
- Cross-tab communication requires both the lesson-side event forwarder and the joined Classroom tab's receiver. Both must remain present when modifying `classroom.js`, `lesson.js`, or `loader.js`.
- The original Classroom tab may need to stay open for cross-tab relay in the current design. Do not claim fully independent tabs unless tested.

## Answer flow

`cs:lesson:answerSubmitted` → embedded listener **or** cross-tab bridge → participant Classroom tab → `submit_answer` → temporary Supabase record → `instructor_snapshot` → host aggregate and named individual responses → CSV export.

Revisions should replace the latest answer for that participant/question/phase. Host-only retrieval must be enforced by the backend. Avoid exposing participant names to other students.

## Known failure modes and lessons learned

| Symptom | Check |
| --- | --- |
| Classroom card gives 404 | `.github/workflows/publish.yml` includes `classroom` in `_site` copy loop |
| `Failed to fetch` | Function URL, CORS, browser Network tab, deployment |
| Session code `undefined` | Backend/frontend field-name mismatch |
| SQL `42501` | Missing `service_role` table grants; do not disable RLS |
| Host authorization fails | Missing/wrong per-session management token or ID |
| Old session blocks new join | Stale `sessionStorage` and expiration handling |
| Embedded answers work, separate-tab answers do not | Missing `site-bridge.js`, listener, cross-tab receiver, or lesson loader reference |
| `lesson is undefined` on slide navigation | Slide command sent before lesson JSON initialized |
| CSV has questions but no answers | Verify live host snapshot first; inspect `submit_answer` and export snapshot separately |

## Backend and data safety

Do not grant direct anonymous table access. Keep privileged credentials inside the Edge Function. The public website's anon key is not a substitute for server-side authorization. Verify temporary record cleanup is scheduled, not merely defined. Do not assume browser/sessionStorage cleanup deletes server-side records. Host management credentials must never be placed in share URLs or public code.
