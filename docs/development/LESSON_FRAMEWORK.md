# Lesson framework

## Structure

A typical lesson lives at `lessons/<track>/<topic>/<lesson>/` with `index.html`, `lesson.json`, and optional `metadata.json`. The page loads `assets/lessons/loader.js`, which loads `lesson.css` and `lesson.js` using script-relative URLs. `lesson.js` reads the JSON path from `#lesson-root[data-lesson]`.

A real example is `lessons/programming/python/python-modules-files/lesson.json`.

## Lesson JSON shape (representative, not a complete schema)

```json
{
  "id": "programming-python-modules-files",
  "version": "1.0.0",
  "title": "Python Modules and File Handling",
  "category": "Programming: Python",
  "tags": ["python", "files"],
  "prerequisites": [],
  "warmup": {
    "id": "warm-python-modules-files",
    "type": "prediction",
    "title": "Warm-Up Challenge",
    "prompt": "Predict the output.",
    "choices": ["A", "B"],
    "answer": 0,
    "explanation": "Explanation here."
  },
  "slides": [
    {"id": "intro", "type": "hero", "title": "Introduction", "body": "..."},
    {"id": "check", "type": "quiz", "title": "Check on Learning", "body": "...", "choices": ["A", "B"], "answer": 0, "feedback": "..."}
  ],
  "completion": {"summary": "...", "related": [], "nextByTrack": {}}
}
```

**Use an existing lesson as the definitive template.** Slide fields vary by type. The inspected renderer recognizes `hero`, `explain`, `code`, `trace`, `underhood`, `quiz`, `warmup-review`, `construct`, `apply`, `concept-cards`, `classification`, `opinion`, `evidence`, and `diagram`. Confirm current renderer support before adding types.

## Existing events

The renderer dispatches browser `CustomEvent`s on `window` with the prefix `cs:lesson:`. Observed contracts include:

| Event | Key detail fields |
| --- | --- |
| `cs:lesson:answerSubmitted` | `lessonId`, `lessonVersion`, `questionId`, `responseType`, answer or `value`, sometimes `phase` |
| `cs:lesson:slideChanged` | `lessonId`, `lessonVersion`, `slideId`, `index` |
| `cs:lesson:constructionChecked` | `activityId`, `correct` |
| `cs:lesson:stepChanged` | `sectionId`, `step` |
| `cs:lesson:conceptOpened` | `activityId`, selected concept details |

Payloads differ by interaction; normalize in the shared Classroom bridge, **not** in each lesson. Question IDs must be stable within a lesson. Opinions are not right/wrong assessments. Revisions should replace the participant's latest answer for aggregation.

## Slide synchronization caution

`window.CybersharksLesson.goToSlide(index)` exists in the inspected snapshot, but lesson data loads asynchronously. Do not call navigation before the JSON is ready. Later patches add readiness handling; confirm the currently deployed version rather than assuming the snapshot contains the fix. If navigation fails with `lesson is undefined`, check initialization timing and pending slide updates.

## Lesson authoring standard

Crawl lessons explain concepts, include guiding questions, examples and distributed checks; Walk simulators scaffold implementation. Do not duplicate a full concept lesson inside a simulator. Keep framework connections meaningful rather than forced. Use concise slide titles, readable explanations, and existing rendering types. Test warmup, quiz, opinion, open response, answer revisions, and navigation before release.
