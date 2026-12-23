/* Local instructor builder: exports definitions, no remote publishing. */
import { dataRoot, readJson, validateBank, matchingQuestions, safeDownload } from './core.js';

const app = document.getElementById('builder-app');
const bankPath = 'question-bank/ai/recognition.json';

async function initialize() {
  try {
    const bank = await readJson(new URL(bankPath, dataRoot));
    validateBank(bank);
    const tags = [...new Set(bank.questions.flatMap(question => question.tags))].sort();
    app.innerHTML = `
      <form id="builder-form" class="panel">
        <div class="field-grid">
          <label>Assessment ID <input name="id" value="my-assessment" pattern="[a-z0-9-]+" required></label>
          <label>Title <input name="title" value="Custom AI Assessment" required></label>
          <label>Mode <select name="mode"><option value="investigation">Investigation (unscored)</option><option value="scored">Quiz / Exam (scored)</option></select></label>
          <label>Question count <input name="count" type="number" min="1" max="500" value="4" required></label>
          <label>Feedback timing <select name="timing"><option value="immediate">After each answer</option><option value="end">At the end</option><option value="none">No feedback</option></select></label>
          <label>Time limit (minutes; 0 = off) <input name="minutes" type="number" min="0" max="1440" value="0"></label>
          <label>When time expires <select name="expiry"><option value="submit">Submit answers</option><option value="lock">Lock for review</option></select></label>
        </div>
        <fieldset><legend>Required tags (ALL)</legend><div id="required-tags"></div></fieldset>
        <fieldset><legend>Additional tags (ANY; optional)</legend><div id="optional-tags"></div></fieldset>
        <label><input type="checkbox" name="shuffle" checked> Randomize questions</label>
        <label><input type="checkbox" name="shuffleChoices" checked> Randomize answer choices</label>
        <label><input type="checkbox" name="showScore"> Show score for scored assessments</label>
        <p id="match-count" aria-live="polite"></p>
        <button type="submit">Export assessment definition</button>
      </form>`;
    for (const [container, name] of [['required-tags', 'required'], ['optional-tags', 'optional']]) {
      const node = document.getElementById(container);
      for (const tag of tags) {
        const label = document.createElement('label');
        const input = document.createElement('input');
        input.type = 'checkbox';
        input.name = name;
        input.value = tag;
        input.checked = name === 'required' && ['AI', 'AI recognition'].includes(tag);
        label.append(input, ` ${tag}`);
        node.append(label);
      }
    }
    const form = document.getElementById('builder-form');
    const checked = name => [...form.querySelectorAll(`input[name="${name}"]:checked`)].map(input => input.value);
    const getDefinition = () => {
      const data = new FormData(form);
      const minutes = Number(data.get('minutes'));
      return {
        id: data.get('id'),
        title: data.get('title'),
        description: 'Instructor-created assessment',
        mode: data.get('mode'),
        bank: '../question-bank/ai/recognition.json',
        selection: {
          includeAllTags: checked('required'),
          includeAnyTags: checked('optional'),
          count: Number(data.get('count')),
          shuffleQuestions: Boolean(data.get('shuffle')),
          shuffleChoices: Boolean(data.get('shuffleChoices'))
        },
        feedback: { timing: data.get('timing'), showScore: Boolean(data.get('showScore')), showExplanations: true },
        timer: { enabled: minutes > 0, durationMinutes: minutes, onExpiry: data.get('expiry') }
      };
    };
    const update = () => {
      const selection = getDefinition().selection;
      const count = matchingQuestions(bank.questions, selection).length;
      document.getElementById('match-count').textContent = `${count} matching questions; ${Math.min(count, selection.count)} will be selected.`;
    };
    form.addEventListener('input', update);
    form.addEventListener('change', update);
    form.addEventListener('submit', event => {
      event.preventDefault();
      const definition = getDefinition();
      if (!matchingQuestions(bank.questions, definition.selection).length) return alert('No matching questions. Adjust tags.');
      safeDownload(`${definition.id}.json`, definition);
    });
    update();
  } catch (error) {
    app.textContent = `Builder unavailable: ${error.message}`;
  }
}
initialize();
