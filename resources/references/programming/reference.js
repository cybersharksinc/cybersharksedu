/* Searchable programming reference; all displayed data is rendered as text. */
(() => {
  'use strict';

  const search = document.getElementById('query');
  const language = document.getElementById('language');
  const results = document.getElementById('results');
  const count = document.getElementById('count');

  let entries = [];
  const tabHost = document.getElementById('language-tabs');
  const languageNames = [
    ['', 'All'], ['python', 'Python'], ['javascript', 'JavaScript'],
    ['c', 'C'], ['r', 'R'], ['bash', 'Bash'],
    ['powershell', 'PowerShell'], ['sql', 'SQL'],
    ['html', 'HTML'], ['css', 'CSS']
  ];

  function renderTabs() {
    tabHost.replaceChildren();
    for (const [id, name] of languageNames) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = name;
      button.setAttribute('aria-pressed', String(language.value === id));
      button.addEventListener('click', () => {
        language.value = id;
        render();
      });
      tabHost.append(button);
    }
  }


  function createEntry(entry) {
    const article = document.createElement('article');
    article.className = 'entry';

    const label = document.createElement('small');
    label.textContent = entry.category;

    const heading = document.createElement('h2');
    heading.textContent = entry.topic;

    const description = document.createElement('p');
    description.textContent = entry.definition;

    const pre = document.createElement('pre');
    const code = document.createElement('code');
    code.textContent = entry.example;
    pre.append(code);

    const copy = document.createElement('button');
    copy.type = 'button';
    copy.textContent = 'Copy example';
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(entry.example);
        copy.textContent = 'Copied';
      } catch {
        copy.textContent = 'Copy unavailable';
      }
    });

    article.append(label, heading, description, pre, copy);
    return article;
  }

  function render() {
    const query = search.value.trim().toLowerCase();
    const selected = language.value;

    const matching = entries
      .filter(entry => !selected || entry.language === selected)
      .filter(entry => {
        const searchable = [
          entry.term,
          entry.topic,
          entry.definition,
          entry.example,
          ...entry.aliases
        ].join(' ').toLowerCase();

        return searchable.includes(query);
      });

    renderTabs();
    count.textContent = `${matching.length} reference entries`;
    results.replaceChildren(...matching.map(createEntry));
  }

  fetch('programming.json')
    .then(response => {
      if (!response.ok) {
        throw new Error('Reference data could not be loaded.');
      }

      return response.json();
    })
    .then(data => {
      entries = data.entries;
      const requested = new URLSearchParams(location.search).get('language');
      if (requested && languageNames.some(([id]) => id === requested)) {
        language.value = requested;
      }
      render();
    })
    .catch(error => {
      count.textContent = error.message;
    });

  search.addEventListener('input', render);
  language.addEventListener('change', render);
})();
