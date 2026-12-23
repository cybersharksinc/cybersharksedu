/* Curated Cybersharks education links: data-driven directory. */
(() => {
  'use strict';

  const searchInput = document.getElementById('directory-search');
  const categorySelect = document.getElementById('directory-category');
  const results = document.getElementById('directory-results');
  const status = document.getElementById('directory-status');

  if (!searchInput || !categorySelect || !results || !status) {
    return;
  }

  function renderLinks(entries) {
    const query = searchInput.value.trim().toLowerCase();
    const category = categorySelect.value;
    const matches = entries.filter(entry => {
      const searchableText = [
        entry.name,
        entry.description,
        entry.category,
        ...(entry.tags || [])
      ].join(' ').toLowerCase();

      return (!category || entry.category === category) &&
        (!query || searchableText.includes(query));
    });

    results.replaceChildren();

    for (const entry of matches) {
      const card = document.createElement('a');
      card.className = 'card card-link';
      card.href = entry.url;
      card.target = '_blank';
      card.rel = 'noopener noreferrer';

      const categoryLabel = document.createElement('span');
      categoryLabel.className = 'directory-category';
      categoryLabel.textContent = entry.category;

      const title = document.createElement('h3');
      title.textContent = entry.name;

      const description = document.createElement('p');
      description.textContent = entry.description;

      const tags = document.createElement('div');
      tags.className = 'directory-tags';

      for (const tagName of entry.tags || []) {
        const tag = document.createElement('span');
        tag.className = 'directory-tag';
        tag.textContent = tagName;
        tags.append(tag);
      }

      const action = document.createElement('span');
      action.className = 'card-action';
      action.textContent = 'Visit official site ↗';

      card.append(categoryLabel, title, description, tags, action);
      results.append(card);
    }

    status.textContent = `${matches.length} resource${matches.length === 1 ? '' : 's'} found`;
  }

  fetch('links.json', { cache: 'no-cache' })
    .then(response => {
      if (!response.ok) {
        throw new Error('Resource list unavailable');
      }
      return response.json();
    })
    .then(entries => {
      const categories = [...new Set(entries.map(entry => entry.category))].sort();

      for (const category of categories) {
        const option = document.createElement('option');
        option.value = category;
        option.textContent = category;
        categorySelect.append(option);
      }

      searchInput.addEventListener('input', () => renderLinks(entries));
      categorySelect.addEventListener('change', () => renderLinks(entries));
      renderLinks(entries);
    })
    .catch(error => {
      status.textContent = 'Resources unavailable. Please try again later.';
      console.error(error);
    });
})();
