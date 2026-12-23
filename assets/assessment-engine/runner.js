/* Assessment runner v2: investigations, scoring, feedback, timer, and autosave. */
import { dataRoot, readJson, shuffle, matchingQuestions, validateBank, validateDefinition, safeDownload } from './core.js';

const app = document.getElementById('assessment-app');
const id = app?.dataset.assessmentId;
const state = { definition: null, bankUrl: null, questions: [], responses: {}, position: 0, revealed: {}, status: 'intro', startedAt: null, finishedAt: null, attemptId: null, studentName: '', deadline: null };
const storageKey = `cybersharks-assessment-v2:${id}`;
const element = (tag, text, className) => {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
};
const appendButton = (container, label, callback, className = '') => {
  const button = element('button', label, className);
  button.type = 'button';
  button.addEventListener('click', callback);
  container.append(button);
  return button;
};
const save = () => {
  try {
    const { definition, bankUrl, ...attempt } = state;
    localStorage.setItem(storageKey, JSON.stringify(attempt));
  } catch (error) {
    console.warn('Local autosave unavailable', error);
  }
};
const feedbackTiming = () => state.definition.feedback?.timing || 'end';
const isInvestigation = () => state.definition.mode === 'investigation';

async function initialize() {
  if (!id || !/^[a-z0-9-]+$/.test(id)) return fail('Invalid assessment ID.');
  try {
    const manifest = await readJson(new URL('definitions/manifest.json', dataRoot));
    const entry = manifest.assessments.find(item => item.id === id && item.published);
    if (!entry || !/^[a-z0-9-]+\.json$/.test(entry.file)) throw new Error('Assessment is not published.');
    const definitionUrl = new URL(`definitions/${entry.file}`, dataRoot);
    state.definition = await readJson(definitionUrl);
    validateDefinition(state.definition);
    state.bankUrl = new URL(state.definition.bank, definitionUrl);
    const bank = await readJson(state.bankUrl);
    validateBank(bank);
    state.pool = matchingQuestions(bank.questions, state.definition.selection || {});
    if (!state.pool.length) throw new Error('No matching questions.');
    if (!isInvestigation() && state.pool.some(question => !question.correct?.length)) throw new Error('Scored assessments require answer keys.');
    const prior = localStorage.getItem(storageKey);
    if (prior) {
      const attempt = JSON.parse(prior);
      if (attempt.status && attempt.questions?.length && attempt.attemptId) {
        Object.assign(state, attempt);
        if (state.status === 'running' && expired()) expire();
        else render();
        return;
      }
    }
    render();
  } catch (error) {
    fail(error.message);
  }
}

function fail(message) {
  app.replaceChildren(element('p', `Assessment unavailable: ${message}`, 'panel'));
}

function expired() {
  return state.deadline !== null && Date.now() >= state.deadline;
}

function expire() {
  if (state.status !== 'running') return;
  if (state.definition.timer?.onExpiry === 'lock') {
    state.status = 'locked';
    state.finishedAt = new Date().toISOString();
    save();
    render();
  } else finish(true);
}

function start() {
  const selection = state.definition.selection || {};
  const count = Math.min(Math.max(1, selection.count || state.pool.length), state.pool.length);
  const questions = selection.shuffleQuestions ? shuffle(state.pool) : [...state.pool];
  state.questions = questions.slice(0, count).map(question => ({
    ...question,
    choices: selection.shuffleChoices ? shuffle(question.choices) : [...question.choices]
  }));
  state.responses = {};
  state.revealed = {};
  state.position = 0;
  state.status = 'running';
  state.startedAt = new Date().toISOString();
  state.finishedAt = null;
  state.attemptId = crypto.randomUUID?.() || `${Date.now()}-${Math.random()}`;
  const timer = state.definition.timer;
  state.deadline = timer?.enabled ? Date.now() + timer.durationMinutes * 60000 : null;
  save();
  render();
}

function render() {
  app.replaceChildren();
  if (state.status === 'intro') return renderIntro();
  if (state.status === 'running') return renderQuestion();
  if (state.status === 'locked') return renderLocked();
  renderResults();
}

function renderIntro() {
  const panel = element('section', undefined, 'panel');
  panel.append(element('h2', state.definition.title), element('p', state.definition.description || ''));
  const selection = state.definition.selection || {};
  const count = Math.min(selection.count || state.pool.length, state.pool.length);
  panel.append(element('p', `${count} questions • ${isInvestigation() ? 'Unscored investigation' : 'Scored assessment'} • Feedback: ${feedbackTiming()}`));
  if (state.definition.timer?.enabled) panel.append(element('p', `Time limit: ${state.definition.timer.durationMinutes} minutes.`));
  const label = element('label', 'Student name (optional for local prototype)');
  const input = element('input');
  input.value = state.studentName;
  input.addEventListener('input', () => { state.studentName = input.value; });
  label.append(input);
  panel.append(label);
  appendButton(panel, 'Start assessment', start);
  app.append(panel);
}

function responseFor(question) {
  state.responses[question.id] ||= { answer: '', confidence: '', rationale: '' };
  return state.responses[question.id];
}

function renderQuestion() {
  const question = state.questions[state.position];
  const response = responseFor(question);
  const panel = element('section', undefined, 'panel');
  panel.append(element('p', `Question ${state.position + 1} of ${state.questions.length}`, 'eyebrow'));
  const progress = element('progress');
  progress.max = state.questions.length;
  progress.value = state.position + 1;
  panel.append(progress);
  if (state.deadline !== null) {
    const timer = element('p', '', 'muted');
    timer.id = 'assessment-timer';
    panel.append(timer);
    updateTimer();
  }
  panel.append(element('h2', question.prompt));
  if (question.media) {
    panel.append(renderMedia(question.media));
  }
  const fieldset = element('fieldset');
  fieldset.append(element('legend', 'Your judgment'));
  const locked = Boolean(state.revealed[question.id]);
  for (const choice of question.choices) {
    const label = element('label', undefined, 'choice');
    const input = element('input');
    input.type = 'radio';
    input.name = 'answer';
    input.value = choice.id;
    input.checked = response.answer === choice.id;
    input.disabled = locked;
    input.addEventListener('change', () => { response.answer = choice.id; save(); });
    label.append(input, element('span', choice.text));
    fieldset.append(label);
  }
  panel.append(fieldset);
  const confidenceLabel = element('label', 'Confidence (optional)');
  const confidence = element('select');
  for (const [value, text] of [['', 'Not specified'], ['low', 'Low'], ['medium', 'Medium'], ['high', 'High']]) {
    const option = element('option', text);
    option.value = value;
    confidence.append(option);
  }
  confidence.value = response.confidence;
  confidence.disabled = locked;
  confidence.addEventListener('change', () => { response.confidence = confidence.value; save(); });
  confidenceLabel.append(confidence);
  panel.append(confidenceLabel);
  const rationaleLabel = element('label', 'What evidence influenced your judgment? (optional)');
  const rationale = element('textarea');
  rationale.rows = 3;
  rationale.value = response.rationale;
  rationale.disabled = locked;
  rationale.addEventListener('input', () => { response.rationale = rationale.value; save(); });
  rationaleLabel.append(rationale);
  panel.append(rationaleLabel);
  if (locked) panel.append(makeExplanation(question));
  if (feedbackTiming() === 'immediate' && !locked) {
    appendButton(panel, 'Commit judgment and reveal evidence', () => {
      if (!response.answer) return alert('Choose a judgment before revealing the evidence.');
      state.revealed[question.id] = true;
      save();
      render();
    });
  }
  const navigation = element('div');
  if (state.position > 0) appendButton(navigation, 'Previous', () => move(-1), 'secondary');
  const last = state.position === state.questions.length - 1;
  const next = appendButton(navigation, last ? 'Submit assessment' : 'Next question', () => {
    if (last) finish(false);
    else move(1);
  });
  if (feedbackTiming() === 'immediate') next.disabled = !locked;
  panel.append(navigation);
  app.append(panel);
  if (state.deadline !== null) updateTimer();
}


function renderMedia(media) {
  const container = element('section', undefined, 'assessment-media');
  if (media.type === 'image') {
    const link = element('a');
    link.href = new URL(media.src, state.bankUrl).href;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.setAttribute('aria-label', 'Open image at full resolution');
    const image = element('img', undefined, 'question-media');
    image.src = link.href;
    image.alt = media.alt;
    image.loading = 'lazy';
    link.append(image);
    container.append(link, element('p', 'Select image to inspect at full resolution.', 'muted'));
  } else if (media.type === 'text') {
    const passage = element('blockquote', media.content, 'assessment-passage');
    container.append(passage);
  } else if (media.type === 'code') {
    const pre = element('pre', undefined, 'assessment-code');
    const code = element('code', media.content);
    pre.append(code);
    container.append(pre);
    if (media.language) container.append(element('p', `Language: ${media.language}`, 'muted'));
  }
  return container;
}

function renderEvidenceComparison(comparison) {
  const section = element('section', undefined, 'evidence-comparison');
  section.append(element('h4', 'Source comparison'));
  const grid = element('div', undefined, 'comparison-grid');
  for (const imageData of comparison) {
    const figure = element('figure');
    const image = element('img');
    image.src = new URL(imageData.src, state.bankUrl).href;
    image.alt = imageData.alt || imageData.label || 'Comparison image';
    image.loading = 'lazy';
    const link = element('a');
    link.href = image.src;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.append(image);
    figure.append(link, element('figcaption', imageData.label || 'Comparison'));
    grid.append(figure);
  }
  section.append(grid);
  return section;
}

function makeExplanation(question) {
  const article = element('article', undefined, 'review-item');
  article.append(element('h3', 'Evidence and explanation'));
  if (question.provenance?.certainty) {
    article.append(element('p', `Provenance confidence: ${question.provenance.certainty}`));
  }
  const evidence = question.evidence;
  if (evidence) {
    const sections = [
      ['observations', 'What we can observe'],
      ['alternatives', 'Alternative explanations'],
      ['verified', 'What is documented'],
      ['limitations', 'What remains uncertain']
    ];
    for (const [key, heading] of sections) {
      if (!evidence[key]) continue;
      article.append(element('h4', heading));
      article.append(element('p', evidence[key]));
    }
    if (Array.isArray(evidence.comparison) && evidence.comparison.length) {
      article.append(renderEvidenceComparison(evidence.comparison));
    }
    if (evidence.sourceUrl) {
      const link = element('a', 'Review source documentation');
      link.href = evidence.sourceUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      article.append(link);
    }
  } else {
    article.append(element('p', question.explanation || 'No explanation has been provided.'));
  }
  return article;
}

function move(delta) {
  state.position = Math.max(0, Math.min(state.questions.length - 1, state.position + delta));
  save();
  render();
}

function finish(automatic) {
  if (state.status !== 'running') return;
  if (!automatic && feedbackTiming() !== 'immediate') {
    const unanswered = state.questions.filter(question => !state.responses[question.id]?.answer).length;
    if (unanswered && !confirm(`${unanswered} unanswered question(s). Submit anyway?`)) return;
  }
  state.status = 'finished';
  state.finishedAt = new Date().toISOString();
  save();
  render();
}

function renderLocked() {
  const panel = element('section', undefined, 'panel');
  panel.append(element('h2', 'Time expired: Assessment locked'));
  panel.append(element('p', 'Your saved answers are preserved for instructor review. This local prototype does not transmit them automatically.'));
  appendButton(panel, 'Download response record', exportResult);
  app.append(panel);
}

function resultData() {
  const investigation = isInvestigation();
  const responses = state.questions.map(question => {
    const response = state.responses[question.id] || {};
    return {
      questionId: question.id,
      prompt: question.prompt,
      answer: response.answer || null,
      confidence: response.confidence || null,
      rationale: response.rationale || '',
      ...(investigation ? {} : { correct: response.answer === question.correct?.[0] })
    };
  });
  return {
    schemaVersion: 2,
    assessmentId: id,
    attemptId: state.attemptId,
    studentName: state.studentName,
    startedAt: state.startedAt,
    finishedAt: state.finishedAt,
    status: state.status,
    mode: state.definition.mode,
    score: investigation ? null : responses.filter(item => item.correct).length,
    possible: investigation ? null : responses.length,
    responses,
    note: 'Browser-generated results are not authenticated or tamper-resistant.'
  };
}

function exportResult() {
  safeDownload(`${id}-${state.attemptId}.json`, resultData());
}

function renderResults() {
  const panel = element('section', undefined, 'panel');
  panel.append(element('h2', 'Assessment complete'));
  if (isInvestigation()) panel.append(element('p', `You investigated ${state.questions.length} examples. No right-or-wrong score is assigned.`));
  else if (state.definition.feedback?.showScore) {
    const data = resultData();
    panel.append(element('p', `${data.score} of ${data.possible} correct.`));
  } else panel.append(element('p', 'Responses submitted. Score is hidden.'));
  appendButton(panel, 'Download response record', exportResult);
  appendButton(panel, 'Start a new attempt', () => {
    localStorage.removeItem(storageKey);
    state.status = 'intro';
    state.questions = [];
    state.responses = {};
    state.revealed = {};
    render();
  }, 'secondary');
  if (feedbackTiming() !== 'none') {
    for (const question of state.questions) {
      const response = state.responses[question.id] || {};
      const article = element('article', undefined, 'review-item');
      article.append(element('h3', question.prompt));
      article.append(element('p', `Your response: ${question.choices.find(choice => choice.id === response.answer)?.text || 'Not answered'}`));
      if (!isInvestigation()) article.append(element('p', `Answer: ${question.choices.find(choice => choice.id === question.correct?.[0])?.text || 'Not available'}`));
      if (state.definition.feedback?.showExplanations !== false) article.append(makeExplanation(question));
      panel.append(article);
    }
  }
  app.append(panel);
}

function updateTimer() {
  if (state.status !== 'running' || state.deadline === null) return;
  if (expired()) return expire();
  const node = document.getElementById('assessment-timer');
  if (!node) return;
  const remaining = Math.ceil((state.deadline - Date.now()) / 1000);
  node.textContent = `Time remaining: ${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, '0')}`;
}

setInterval(updateTimer, 1000);
window.addEventListener('pagehide', save);
initialize();
