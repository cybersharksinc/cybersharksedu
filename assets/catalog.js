/* Cybersharks catalog: folder-first browser for published resource types. */
(() => {
  'use strict';

  const kind = document.body.dataset.catalogKind;
  const list = document.getElementById('catalog-results');
  const search = document.getElementById('catalog-search');
  const category = document.getElementById('catalog-category');
  if (!kind || !list || !search || !category) return;

  const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, character => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[character]);

  const pretty = value => {
    try {
      value = decodeURIComponent(value);
    } catch (_) {
      // Keep original text if URL decoding fails.
    }
    return String(value).replace(/[-_]/g, ' ').replace(/\b\w/g, character => character.toUpperCase());
  };

  const root = new URL('../', location.href);
  const site = path => new URL(path, root).href;
  const singular = {
    simulators: 'simulator',
    lessons: 'lesson',
    resources: 'resource',
    projects: 'project',
    blog: 'post',
    about: 'page',
    assessments: 'assessment',
    'case-studies': 'case study'
  };
  const sectionTitles = {
    simulators: 'Simulations',
    lessons: 'Lessons',
    resources: 'Resources',
    projects: 'Projects',
    blog: 'Blog',
    about: 'About',
    assessments: 'Assessments',
    'case-studies': 'Current Events & Case Studies'
  };
  const noun = singular[kind] || 'resource';
  const sectionTitle = sectionTitles[kind] || pretty(kind);

  if (!document.querySelector('link[data-cs-catalog-icons]')) {
    const stylesheet = document.createElement('link');
    stylesheet.rel = 'stylesheet';
    stylesheet.href = site('assets/catalog-icons.css');
    stylesheet.dataset.csCatalogIcons = '';
    document.head.append(stylesheet);
  }

  const partsOf = item => {
    const path = String(item.url || '').split('?')[0].split('#')[0];
    const parts = path.split('/').filter(Boolean);
    return parts[0] === kind ? parts.slice(1, -1) : [];
  };

  const parentOf = item => {
    const parts = partsOf(item);
    const filename = String(item.url || '').split('/').pop().split('?')[0];
    return (filename === 'index.html' ? parts.slice(0, -1) : parts).join('/');
  };

  const folderPath = item => partsOf(item).join('/');
  const navHref = path => '#' + new URLSearchParams({ path }).toString();

  const card = (title, subtitle, label, href, tags = [], icon = '') => `
    <a class="card card-link${icon ? ' card-has-icon' : ''}" href="${escapeHtml(href)}">
      ${icon ? `<img class="catalog-card-icon" src="${escapeHtml(site(icon))}" alt="" loading="lazy" decoding="async">` : ''}
      <h3>${escapeHtml(title)}</h3>
      ${subtitle ? `<p>${escapeHtml(subtitle)}</p>` : ''}
      ${tags.length ? `<p class="catalog-tags">${tags.map(tag => `<span class="tag">${escapeHtml(tag)}</span>`).join('')}</p>` : ''}
      <span class="card-action">${escapeHtml(label)} &rarr;</span>
    </a>
  `;

  fetch(site('assets/catalog.json'), { cache: 'no-cache' })
    .then(response => {
      if (!response.ok) throw new Error('Catalog unavailable');
      return response.json();
    })
    .then(all => {
      const items = all.filter(item => item.kind === kind);
      const icons = new Map();
      for (const item of items) {
        for (const [folder, icon] of Object.entries(item.folder_icons || {})) {
          icons.set(folder, icon);
        }
      }

      const groups = [...new Set(items.map(item => item.category || 'Uncategorized'))].sort();
      for (const group of groups) {
        const option = document.createElement('option');
        option.value = group;
        option.textContent = group;
        category.append(option);
      }

      const breadcrumbs = document.createElement('nav');
      breadcrumbs.className = 'catalog-breadcrumb';
      breadcrumbs.setAttribute('aria-label', 'Library navigation');
      list.before(breadcrumbs);

      const allFolders = new Set(['']);
      for (const item of items) {
        const parts = partsOf(item);
        for (let index = 1; index <= parts.length; index++) {
          allFolders.add(parts.slice(0, index).join('/'));
        }
      }

      function render() {
        const query = search.value.trim().toLowerCase();
        const selected = category.value;
        const matching = items.filter(item =>
          (!selected || item.category === selected) &&
          [item.title, item.description, item.category, item.date, folderPath(item), ...(item.tags || []), ...(item.courses || [])]
            .join(' ').toLowerCase().includes(query)
        );

        if (query || selected) {
          breadcrumbs.innerHTML = `<a href="${escapeHtml(navHref(''))}">All ${escapeHtml(sectionTitle)}</a> / Search results`;
          list.innerHTML = matching.map(item => card(
            item.title,
            [item.date, item.category, item.description].filter(Boolean).join(' / '),
            `Open ${noun}`,
            site(item.url),
            item.tags || [],
            item.icon || ''
          )).join('') || '<p>No matching published content.</p>';
          return;
        }

        const params = new URLSearchParams(location.hash.replace(/^#/, ''));
        let path = params.get('path') || '';
        if (!params.has('path') && params.has('group')) {
          const group = params.get('group');
          const module = params.get('module');
          const match = items.find(item => item.category === group);
          if (match) {
            const first = partsOf(match)[0];
            path = module ? `${first}/${module}` : first;
          }
        }
        if (!allFolders.has(path)) path = '';

        const chain = path ? path.split('/') : [];
        const links = [`<a href="${escapeHtml(navHref(''))}">All ${escapeHtml(sectionTitle)}</a>`];
        for (let index = 1; index <= chain.length; index++) {
          links.push(`<a href="${escapeHtml(navHref(chain.slice(0, index).join('/')))}">${escapeHtml(pretty(chain[index - 1]))}</a>`);
        }
        breadcrumbs.innerHTML = links.join(' / ');

        const children = new Map();
        const files = [];
        for (const item of items) {
          const parent = parentOf(item);
          if (parent === path) {
            files.push(item);
            continue;
          }
          if ((!path || parent.startsWith(path + '/')) && parent.split('/').filter(Boolean).length > chain.length) {
            const subfolder = parent.split('/').slice(0, chain.length + 1).join('/');
            children.set(subfolder, (children.get(subfolder) || 0) + 1);
          }
        }

        const folders = [...children.entries()]
          .sort((first, second) => first[0].localeCompare(second[0]))
          .map(([folder, count]) => card(
            pretty(folder.split('/').at(-1)),
            `${count} ${noun}${count === 1 ? '' : 's'}`,
            'Browse',
            navHref(folder),
            [],
            icons.get(`${kind}/${folder}`) || ''
          ));

        const pages = files
          .sort((first, second) => kind === 'case-studies'
            ? String(second.date || '').localeCompare(String(first.date || ''))
            : 0)
          .map(item => card(
            item.title,
            kind === 'case-studies' && item.date
              ? `${item.date} / ${item.description || ''}`
              : item.description,
            `Open ${noun}`,
            site(item.url),
            item.tags || [],
            item.icon || ''
          ));

        list.innerHTML = folders.concat(pages).join('') || `<p>No ${escapeHtml(noun)}s in this folder.</p>`;
      }

      search.addEventListener('input', render);
      category.addEventListener('change', render);
      window.addEventListener('hashchange', render);
      render();
    })
    .catch(error => {
      list.textContent = 'Catalog unavailable. Check the GitHub Actions catalog build.';
      console.error(error);
    });
})();
