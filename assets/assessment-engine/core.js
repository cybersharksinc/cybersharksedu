/* Shared assessment data and selection utilities. */
export const dataRoot = new URL('../assessment-data/', import.meta.url);

export async function readJson(url) {
  const response = await fetch(url, { cache: 'no-cache' });
  if (!response.ok) throw new Error(`Unable to load ${url}`);
  return response.json();
}

export function shuffle(values) {
  const copy = [...values];
  for (let index = copy.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[other]] = [copy[other], copy[index]];
  }
  return copy;
}

/** Choose at most one question per source group for an assessment attempt. */
export function selectDistinctQuestions(pool, selection = {}) {
  const ordered = selection.shuffleQuestions ? shuffle(pool) : [...pool];
  const selected = [];
  const usedGroups = new Set();
  const requested = Math.max(1, selection.count || pool.length);

  for (const question of ordered) {
    // Ungrouped questions remain independent; an ID is a safe fallback.
    const group = question.source_group || question.id;
    if (usedGroups.has(group)) continue;
    usedGroups.add(group);
    selected.push(question);
    if (selected.length >= requested) break;
  }

  return selected;
}

export function matchingQuestions(questions, selection = {}) {
  return questions.filter(question => {
    const tags = new Set(question.tags || []);
    const required = selection.includeAllTags || [];
    const optional = selection.includeAnyTags || [];
    return required.every(tag => tags.has(tag)) &&
      (!optional.length || optional.some(tag => tags.has(tag))) &&
      (!(selection.difficulty || []).length || selection.difficulty.includes(question.difficulty)) &&
      (!(selection.requiredKnowledge || []).length ||
        (question.requiredKnowledge || ['general']).some(value => selection.requiredKnowledge.includes(value)));
  });
}

export function validateBank(bank) {
  if (!bank || !Array.isArray(bank.questions)) throw new Error('Question bank must contain questions array.');
  const ids = new Set();
  for (const question of bank.questions) {
    if (!question.id || ids.has(question.id)) throw new Error(`Missing or duplicate question ID: ${question.id}`);
    if (question.source_group !== undefined && (typeof question.source_group !== 'string' || !question.source_group.trim())) throw new Error(`Invalid source group: ${question.id}`);
    ids.add(question.id);
    if (!question.prompt || !Array.isArray(question.tags) || !question.tags.length) throw new Error(`Invalid question metadata: ${question.id}`);
    if (!['single-choice', 'media-classification', 'text-classification', 'code-classification'].includes(question.type)) throw new Error(`Unsupported type: ${question.id}`);
    if (!Array.isArray(question.choices) || question.choices.length < 2) throw new Error(`Invalid choices: ${question.id}`);
    const choiceIds = question.choices.map(choice => choice.id);
    if (new Set(choiceIds).size !== choiceIds.length || question.choices.some(choice => !choice.id || !choice.text)) throw new Error(`Duplicate or incomplete choices: ${question.id}`);
    if (question.correct && (!Array.isArray(question.correct) || question.correct.length !== 1 || !choiceIds.includes(question.correct[0]))) throw new Error(`Invalid answer key: ${question.id}`);
    if (question.media) {
      if (!['image', 'text', 'code'].includes(question.media.type)) {
        throw new Error(`Unsupported media type: ${question.id}`);
      }
      if (question.media.type === 'image' && (!question.media.src || !question.media.alt)) {
        throw new Error(`Invalid image media: ${question.id}`);
      }
      if (['text', 'code'].includes(question.media.type) && typeof question.media.content !== 'string') {
        throw new Error(`Invalid text or code media: ${question.id}`);
      }
    }
    if (question.evidence && (typeof question.evidence !== 'object' || Array.isArray(question.evidence))) {
      throw new Error(`Invalid evidence object: ${question.id}`);
    }
  }
}

export function validateDefinition(definition) {
  if (!definition.id || !definition.title || !definition.bank) throw new Error('Assessment definition missing required fields.');
  if (!['scored', 'investigation'].includes(definition.mode || 'scored')) throw new Error('Invalid assessment mode.');
  if (!['immediate', 'end', 'none'].includes(definition.feedback?.timing || 'end')) throw new Error('Invalid feedback timing.');
  if (definition.timer?.enabled && (!(definition.timer.durationMinutes > 0) || !['submit', 'lock'].includes(definition.timer.onExpiry))) throw new Error('Invalid timer settings.');
}

export function safeDownload(name, value) {
  const blob = new Blob([JSON.stringify(value, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
