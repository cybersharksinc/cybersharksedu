# Classroom: host and participant guide

## What Classroom does

Anyone can host a temporary lesson or study session. Participants join with a code and name, follow the host's selected resource, submit questions, and answer checks on learning. Hosts can see attendance and individual answers, then download a CSV. No school Google sign-in or student account is needed.

## Start a session

1. Open **Classroom** from the Cybersharks homepage or `/classroom/`.
2. Choose **Create a session** and select a duration.
3. Leave **Require individual passcodes** off for ordinary joining. If needed, enable it and upload a CSV with headers `passcode,student_name` (one unique passcode per student).
4. Start the session and display the join code or share the join link.
5. Keep the Classroom host tab open. Open a lesson or simulator in the shared learning view or a separate tab, according to the currently deployed version's supported navigation behavior.
6. Verify participants have followed to the correct resource.

Anyone can be a host; the session creator receives a private, session-specific management token. Never share host tokens or browser developer-tools credentials.

## Join as a participant

1. Open Classroom and enter the code shown by the host (or use the join link).
2. Enter a recognizable display name. If the host provided an individual passcode, enter it.
3. Join and follow the host's resource. Use the lesson's built-in answer controls for checks on learning.
4. Use **Submit question** for questions you want the host to see. Questions are not fully anonymous: the host can associate them with your session name.

## Host dashboard

- View the live roster, join status, and submitted questions.
- Review response aggregates and named individual answers for embedded lesson questions.
- Remove disruptive participants. Name-only joining does not verify identity; use passcodes if needed.
- The join code should remain visible in supported navigation views for late arrivals; verify the deployed shared navigation behavior.

## Export attendance and responses

1. Before ending the session, select the Classroom **Export session CSV** control (older deployments may label it **Export attendance CSV**).
2. Open the downloaded `.csv` in a spreadsheet program.
3. In newer deployments, records may include `attendance`, `student_question`, and `lesson_answer`; inspect the `record_type` column. Earlier deployments may export attendance only.
4. Verify answers and questions actually appear before assigning participation credit. If the host dashboard lacks an answer, the export may lack it too.
5. Save the file in an approved instructor location. The export contains identifiable student names and answers, so handle it according to your school's rules.
6. End the session when finished. Do not assume a browser reset deletes Supabase records; expired sessions need server-side cleanup.

## Troubleshooting

- **Student stays on old page:** Verify host navigation was sent to Classroom; keep original Classroom tabs open during cross-tab operation.
- **Answers appear only inside Classroom:** Verify the shared lesson bridge and Classroom cross-tab receiver are loaded. This has been a recurring regression.
- **No answers in CSV:** First confirm answers appear in the host dashboard; then check export snapshot.
- **Expired session appears active:** Use the local reset/leave control; confirm the backend cleanup and end-session action separately.
- **404 on Classroom:** Verify GitHub Actions copied `classroom/` into `_site`.
- **Cannot create/join:** Use browser Network tab and Supabase Edge Function logs; never publish API secrets in screenshots.

The Classroom feature is intended for temporary participation and is **not** a gradebook or a secure identity-verification service.
