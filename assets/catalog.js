/* Cybersharks catalog: folder-first browser for public resource kinds. */
(() => {
  'use strict';

  const kind = document.body.dataset.catalogKind;
  const results = document.getElementById('catalog-results');
  const searchInput = document.getElementById('catalog-search');
  const categorySelect = document.getElementById('catalog-category');

  if (!kind || !results || !searchInput || !categorySelect) {
    return;
  }

  const scope = (document.body.dataset.catalogPath || '').replace(/^\/+|\/+$/g, '');
  const depth = Number(document.body.dataset.depth || 0);
  const siteRoot = new URL('../'.repeat(Math.max(0, depth)) || './', location.href);
  const siteUrl = path => new URL(path, siteRoot).href;
  const labels = {
    simulators: ['simulator', 'Simulations'],
    lessons: ['lesson', 'Lessons'],
    resources: ['resource', 'Resources'],
    projects: ['project', 'Projects'],
    blog: ['post', 'Blog'],
    about: ['page', 'About'],
    assessments: ['assessment', 'Assessments'],
    'case-studies': ['case study', 'Case Studies']
  };
  const [noun, sectionTitle] = labels[kind] || ['resource', kind];

  const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, character => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[character]);

  const prettyName = value => {
    let decoded = value;
    try {
      decoded = decodeURIComponent(value);
    } catch (_) {
      // Retain the original folder name if decoding fails.
    }
    return String(decoded).replace(/[-_]/g, ' ').replace(/\b\w/g, letter => letter.toUpperCase());
  };

  const pathParts = item => {
    const urlPath = String(item.url || '').split(/[?#]/)[0];
    const parts = urlPath.split('/').filter(Boolean);
    return parts[0] === kind ? parts.slice(1, -1) : [];
  };

  // Shared natural ordering: Week 2 precedes Week 10, while unnumbered
  // resources sort alphabetically. Keep catalog ordering in one place.
  const resourceCollator = new Intl.Collator('en', {
    numeric: true,
    sensitivity: 'base'
  });
  const compareLabels = (left, right) => resourceCollator.compare(
    String(left ?? ''), String(right ?? '')
  );
  const compareResources = (left, right) =>
    compareLabels(left.title || left.name, right.title || right.name) ||
    compareLabels(left.url, right.url);

  const folderPath = item => pathParts(item).join('/');
  const isIndex = item => String(item.url || '').split(/[?#]/)[0].split('/').pop() === 'index.html';
  const hashFor = path => `#${new URLSearchParams({ path })}`;
  const withinScope = path => !scope || path === scope || path.startsWith(`${scope}/`);
  const isDescendant = (path, parent) => parent ? path.startsWith(`${parent}/`) : Boolean(path);

  const card = (title, description, action, href, tags = [], icon = '') => `
    <a class="card card-link${icon ? ' card-has-icon' : ''}" href="${escapeHtml(href)}">
      ${icon ? `<img class="catalog-card-icon" src="${escapeHtml(siteUrl(icon))}" alt="" loading="lazy" decoding="async">` : ''}
      <h3>${escapeHtml(title)}</h3>
      ${description ? `<p>${escapeHtml(description)}</p>` : ''}
      ${tags.length ? `<p class="catalog-tags">${tags.map(tag => `<span class="tag">${escapeHtml(tag)}</span>`).join('')}</p>` : ''}
      <span class="card-action">${escapeHtml(action)} &rarr;</span>
    </a>
  `;

  if (!document.querySelector('link[data-cs-catalog-icons]')) {
    const stylesheet = document.createElement('link');
    stylesheet.rel = 'stylesheet';
    stylesheet.href = siteUrl('assets/catalog-icons.css');
    stylesheet.dataset.csCatalogIcons = '';
    document.head.append(stylesheet);
  }

  fetch(siteUrl('assets/catalog.json'), { cache: 'no-cache' })
    .then(response => {
      if (!response.ok) {
        throw new Error('Catalog unavailable');
      }
      return response.json();
    })
    .then(records => {
      const items = records.filter(item => item.kind === kind && withinScope(folderPath(item)));
      const folderIcons = new Map();
      const landingPages = new Map();
      const allFolders = new Set([scope]);

      for (const item of items) {
        const folder = folderPath(item);
        if (isIndex(item) && folder) {
          landingPages.set(folder, item);
        }

        for (const [path, icon] of Object.entries(item.folder_icons || {})) {
          folderIcons.set(path, icon);
        }

        const parts = folder.split('/').filter(Boolean);
        for (let length = 1; length <= parts.length; length++) {
          const path = parts.slice(0, length).join('/');
          if (withinScope(path)) {
            allFolders.add(path);
          }
        }
      }

      const categories = [...new Set(items.map(item => item.category || 'Uncategorized'))].sort(compareLabels);
      for (const name of categories) {
        const option = document.createElement('option');
        option.value = name;
        option.textContent = name;
        categorySelect.append(option);
      }

      const breadcrumbs = document.createElement('nav');
      breadcrumbs.className = 'catalog-breadcrumb';
      breadcrumbs.setAttribute('aria-label', 'Library navigation');
      results.before(breadcrumbs);

      function render() {
        const query = searchInput.value.trim().toLowerCase();
        const selectedCategory = categorySelect.value;
        const matching = items.filter(item =>
          (!selectedCategory || item.category === selectedCategory) &&
          [item.title, item.description, item.category, folderPath(item), ...(item.tags || []), ...(item.courses || [])]
            .join(' ').toLowerCase().includes(query)
        );

        matching.sort(compareResources);

        if (query || selectedCategory) {
          breadcrumbs.innerHTML = `<a href="${escapeHtml(hashFor(scope))}">All ${escapeHtml(sectionTitle)}</a> / Search results`;
          results.innerHTML = matching.map(item => card(
            item.title,
            `${item.category || ''} / ${folderPath(item)}${item.description ? ` / ${item.description}` : ''}`,
            `Open ${noun}`,
            siteUrl(item.url),
            item.tags || [],
            item.icon || ''
          )).join('') || '<p>No matching published content.</p>';
          return;
        }

        const params = new URLSearchParams(location.hash.replace(/^#/, ''));
        let path = params.get('path') || scope;

        if (!params.has('path') && params.has('group')) {
          const match = items.find(item => item.category === params.get('group'));
          if (match) {
            const first = pathParts(match)[0];
            path = params.get('module') ? `${first}/${params.get('module')}` : first;
          }
        }

        if (!withinScope(path) || !allFolders.has(path)) {
          path = scope;
        }

        const chain = path.split('/').filter(Boolean);
        const scopeParts = scope.split('/').filter(Boolean);
        const crumbLinks = [
          `<a href="${escapeHtml(hashFor(scope))}">All ${escapeHtml(scope ? prettyName(scopeParts.at(-1)) : sectionTitle)}</a>`
        ];

        for (let length = scopeParts.length + 1; length <= chain.length; length++) {
          const folder = chain.slice(0, length).join('/');
          crumbLinks.push(`<a href="${escapeHtml(hashFor(folder))}">${escapeHtml(prettyName(chain[length - 1]))}</a>`);
        }
        breadcrumbs.innerHTML = crumbLinks.join(' / ');

        // A folder's index.html is its landing page, never an extra file card.
        // Build child folders from ALL resource locations, including landing pages.
        const childFolders = new Map();
        const directFiles = [];

        for (const item of items) {
          const itemFolder = folderPath(item);

          if (itemFolder === path) {
            if (!isIndex(item)) {
              directFiles.push(item);
            }
            continue;
          }

          if (!isDescendant(itemFolder, path)) {
            continue;
          }

          const child = itemFolder.split('/').slice(0, chain.length + 1).join('/');
          childFolders.set(child, (childFolders.get(child) || 0) + 1);
        }

        const folderCards = [...childFolders.entries()]
          .sort(([left], [right]) => compareLabels(
            landingPages.get(left)?.title || prettyName(left.split('/').at(-1)),
            landingPages.get(right)?.title || prettyName(right.split('/').at(-1))
          ) || compareLabels(left, right))
          .map(([folder, count]) => {
            const landing = landingPages.get(folder);
            const title = landing?.title || prettyName(folder.split('/').at(-1));
            const description = landing?.description || `${count} ${noun}${count === 1 ? '' : 's'}`;
            const icon = landing?.icon || folderIcons.get(`${kind}/${folder}`) || '';
            return card(
              title,
              description,
              landing ? `Open ${noun}` : 'Browse',
              landing ? siteUrl(landing.url) : hashFor(folder),
              landing?.tags || [],
              icon
            );
          });

        const fileCards = directFiles.sort(compareResources).map(item => card(
          item.title,
          item.description,
          `Open ${noun}`,
          siteUrl(item.url),
          item.tags || [],
          item.icon || ''
        ));

        results.innerHTML = folderCards.concat(fileCards).join('') || `<p>No ${escapeHtml(noun)}s in this folder.</p>`;
      }

      searchInput.addEventListener('input', render);
      categorySelect.addEventListener('change', render);
      window.addEventListener('hashchange', render);
      render();
    })
    .catch(error => {
      results.textContent = 'Catalog unavailable. Check the GitHub Actions catalog build.';
      console.error(error);
    });
})();
