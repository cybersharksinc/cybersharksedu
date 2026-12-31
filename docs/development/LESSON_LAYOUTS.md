# Shared lesson layouts

The lesson engine supports an optional `layout` property on `diagram`, `evidence`, and `concept-cards` slides. No extra CSS file is required.

| Value | Behavior |
| --- | --- |
| `standard` | Existing default layout (also used when the property is omitted). |
| `two-column` | Two equal columns. |
| `quad` | Two columns, usually two rows for four items. |
| `three-column` | Three equal columns; extra items wrap to a new row. |
| `auto` | Chooses two columns for two or four items, three for three or five, otherwise standard. |

Example for a four-step diagram:

```json
{
  "id": "example-diagram",
  "type": "diagram",
  "layout": "quad",
  "title": "Four steps",
  "body": "Explore the sequence.",
  "steps": [
    { "title": "Prepare", "detail": "Define the goal." },
    { "title": "Collect", "detail": "Gather evidence." },
    { "title": "Analyze", "detail": "Interpret the evidence." },
    { "title": "Verify", "detail": "Check the outcome." }
  ]
}
```

Layouts automatically collapse on narrow screens. For long text, prefer `standard` or split the slide rather than shrinking type. The shared CSS lives at `assets/lessons/lesson.css`, and the renderer is `assets/lessons/lesson.js`.

The AI Tokenization lesson has been migrated to shared layouts; its former `layout.css` is no longer loaded and can be deleted from the repository.
