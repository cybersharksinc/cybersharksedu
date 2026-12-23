/* Cybersharks Case Studies: compact title-only cards with metadata filters. */
(() => {
  'use strict';

  const root = new URL('../', location.href);
  const elements = {
    search: document.getElementById('case-search'),
    tag: document.getElementById('case-tag'),
    from: document.getElementById('case-from'),
    to: document.getElementById('case-to'),
    clear: document.getElementById('case-clear'),
    count: document.getElementById('case-count'),
    results: document.getElementById('case-results')
  };

  if (Object.values(elements).some(element => !element)) return;

  const yearFromDate = value => {
    const match = String(value || '').match(/^(\d{4})(?:-|$)/);
    return match ? Number(match[1]) : null;
  };

  const addOption = (select, value, label) => {
    const option = document.createElement('option');
    option.value = String(value);
    option.textContent = String(label);
    select.append(option);
  };

  function makeCard(item) {
    const link = document.createElement('a');
    link.className = 'case-mini-card';
    link.href = new URL(item.url, root).href;
    const heading = document.createElement('h3');
    heading.textContent = item.title || 'Untitled case study';
    link.append(heading);
    return link;
  }

  fetch(new URL('assets/catalog.json', root), { cache: 'no-cache' })
    .then(response => {
      if (!response.ok) throw new Error(`Catalog request failed: ${response.status}`);
      return response.json();
    })
    .then(records => {
      const cases = records.filter(item => item.kind === 'case-studies');
      const tags = [...new Set(cases.flatMap(item => Array.isArray(item.tags) ? item.tags : []))]
        .filter(Boolean)
        .sort((a, b) => a.localeCompare(b));
      const years = cases.map(item => yearFromDate(item.date)).filter(year => year !== null);
      const firstYear = years.length ? Math.min(...years) : new Date().getFullYear();
      const lastYear = Math.max(new Date().getFullYear(), ...years);

      for (const tag of tags) addOption(elements.tag, tag, tag);
      for (let year = firstYear; year <= lastYear; year++) {
        addOption(elements.from, year, year);
        addOption(elements.to, year, year);
      }

      function render() {
        const query = elements.search.value.trim().toLowerCase();
        const tag = elements.tag.value;
        const from = elements.from.value ? Number(elements.from.value) : null;
        const to = elements.to.value ? Number(elements.to.value) : null;

        if (from !== null && to !== null && from > to) {
          elements.results.replaceChildren();
          elements.count.textContent = 'Choose a starting year no later than the ending year.';
          return;
        }

        const matches = cases.filter(item => {
          const searchText = [item.title, item.description, item.category,
            ...(item.tags || [])].join(' ').toLowerCase();
          const itemYear = yearFromDate(item.date);
          const matchesDate = (from === null && to === null) ||
            (itemYear !== null && (from === null || itemYear >= from) &&
              (to === null || itemYear <= to));
          return (!query || searchText.includes(query)) &&
            (!tag || (item.tags || []).includes(tag)) && matchesDate;
        });

        elements.results.replaceChildren();
        for (const item of matches) elements.results.append(makeCard(item));
        if (!matches.length) {
          const message = document.createElement('p');
          message.textContent = 'No case studies match these filters.';
          elements.results.append(message);
        }
        elements.count.textContent = `${matches.length} of ${cases.length} case studies`;
      }

      for (const control of [elements.search, elements.tag, elements.from, elements.to]) {
        control.addEventListener(control === elements.search ? 'input' : 'change', render);
      }
      elements.clear.addEventListener('click', () => {
        elements.search.value = '';
        elements.tag.value = '';
        elements.from.value = '';
        elements.to.value = '';
        render();
      });
      render();
    })
    .catch(error => {
      console.error('Case studies catalog error:', error);
      elements.results.textContent = 'Case studies could not be loaded. Check the catalog build.';
      elements.count.textContent = '';
    });
})();
