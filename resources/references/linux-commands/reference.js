(() => {
  'use strict';

  const query = document.querySelector('#query');
  const category = document.querySelector('#category');
  const count = document.querySelector('#count');
  const results = document.querySelector('#results');

  function element(tag, text) {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function score(entry, search, words) {
    if (!search) return 0;

    const name = entry.term.toLowerCase();
    const aliases = (entry.aliases || []).map(alias => alias.toLowerCase());
    const description = [entry.category, entry.definition, entry.options].join(' ').toLowerCase();
    const example = (entry.example || '').toLowerCase();
    const searchable = [name, ...aliases, description, example].join(' ');
    if (!words.every(word => searchable.includes(word))) return -1;

    if (name === search) return 100;
    if (name.startsWith(search)) return 90;
    if (name.includes(search)) return 80;
    if (aliases.includes(search)) return 70;
    if (aliases.some(alias => alias.includes(search))) return 60;
    if (description.includes(search)) return 30;
    if (example.includes(search)) return 20;
    return 10;
  }

  function commandCard(entry) {
    const card = element('article');
    card.className = 'entry';
    card.id = entry.id;
    card.append(
      element('h2', entry.term),
      element('small', entry.category),
      element('p', entry.definition)
    );

    if (entry.example) {
      const pre = element('pre');
      pre.append(element('code', entry.example));
      card.append(pre);
    }
    if (entry.options) card.append(element('p', entry.options));
    if (entry.aliases?.length) card.append(element('small', 'Also: ' + entry.aliases.join(', ')));

    return card;
  }

  async function loadReference() {
    const response = await fetch('./commands.json');
    if (!response.ok) throw new Error('Could not load commands.json (HTTP ' + response.status + ')');
    const {entries} = await response.json();
    if (!Array.isArray(entries)) throw new Error('Expected a list of command entries');

    const categories = Array.from(new Set(entries.map(entry => entry.category))).sort();
    categories.forEach(name => {
      const option = element('option', name);
      option.value = name;
      category.append(option);
    });

    function render() {
      const search = query.value.trim().toLowerCase().replace(/\s+/g, ' ');
      const words = search ? search.split(' ') : [];
      const matches = entries
        .filter(entry => !category.value || entry.category === category.value)
        .map(entry => ({entry, score: score(entry, search, words)}))
        .filter(match => match.score >= 0)
        .sort((a, b) => b.score - a.score || a.entry.term.localeCompare(b.entry.term));

      count.textContent = matches.length + (matches.length === 1 ? ' command' : ' commands');
      results.replaceChildren(...matches.map(match => commandCard(match.entry)));
      if (!matches.length) results.append(element('p', 'No matches. Try a different search or category.'));
    }

    query.addEventListener('input', render);
    category.addEventListener('change', render);
    render();
  }

  loadReference().catch(error => {
    count.textContent = 'The command list could not load. Try reloading this page from the site.';
    console.error('Linux Command Reference:', error);
  });
})();
