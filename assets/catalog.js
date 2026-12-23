/* Cybersharks catalog: folder-first browser for public resource collections. */
(() => {
  'use strict';

  const body = document.body;
  const kind = body.dataset.catalogKind;
  const catalogPath = (body.dataset.catalogPath || '').replace(/^\/+|\/+$/g, '');
  const results = document.getElementById('catalog-results');
  const search = document.getElementById('catalog-search');
  const category = document.getElementById('catalog-category');

  if (!kind || !results || !search || !category) {
    return;
  }

  const depth = Math.max(0, Number(body.dataset.depth) || 0);
  const siteRoot = new URL('../'.repeat(depth) || './', location.href);
  const siteUrl = path => new URL(path, siteRoot).href;
  const nouns = {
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
  const noun = nouns[kind] || 'resource';

  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, character => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    })[character]);
  }

  function prettyName(value) {
    let name = value;
    try {
      name = decodeURIComponent(value);
    } catch (_) {
      // Preserve names that contain invalid percent escapes.
    }
    return String(name).replace(/[-_]/g, ' ').replace(/\b\w/g, letter => letter.toUpperCase());
  }

  const sectionTitle = sectionTitles[kind] || prettyName(kind);
  const scopeTitle = catalogPath ? prettyName(catalogPath.split('/').at(-1)) : sectionTitle;

  if (!document.querySelector('link[data-cs-catalog-icons]')) {
    const iconStyles = document.createElement('link');
    iconStyles.rel = 'stylesheet';
    iconStyles.href = siteUrl('assets/catalog-icons.css');
    iconStyles.dataset.csCatalogIcons = '';
    document.head.append(iconStyles);
  }

  function resourceParts(item) {
    const path = String(item.url || '').split(/[?#]/)[0];
    const segments = path.split('/').filter(Boolean);
    return segments[0] === kind ? segments.slice(1, -1) : [];
  }

  function resourceParent(item) {
    const segments = resourceParts(item);
    const filename = String(item.url || '').split(/[?#]/)[0].split('/').at(-1);
    return (filename === 'index.html' ? segments.slice(0, -1) : segments).join('/');
  }

  function resourceFolder(item) {
    return resourceParts(item).join('/');
  }

  function withinScope(path) {
    return !catalogPath || path === catalogPath || path.startsWith(`${catalogPath}/`);
  }

  function navigationHref(path) {
    return `#${new URLSearchParams({ path }).toString()}`;
  }

  function createCard(title, description, action, href, tags = [], icon = '') {
    const classes = `card card-link${icon ? ' card-has-icon' : ''}`;
    const image = icon
      ? `<img class="catalog-card-icon" src="${escapeHtml(siteUrl(icon))}" alt="" loading="lazy" decoding="async">`
      : '';
    const subtitle = description ? `<p>${escapeHtml(description)}</p>` : '';
    const tagMarkup = tags.length
      ? `<p class="catalog-tags">${tags.map(tag => `<span class="tag">${escapeHtml(tag)}</span>`).join('')}</p>`
      : '';

    return [
      `<a class="${classes}" href="${escapeHtml(href)}">`,
      image,
      `<h3>${escapeHtml(title)}</h3>`,
      subtitle,
      tagMarkup,
      `<span class="card-action">${escapeHtml(action)} &rarr;</span>`,
      '</a>'
    ].join('\n');
  }

  fetch(siteUrl('assets/catalog.json'), { cache: 'no-cache' })
    .then(response => {
      if (!response.ok) {
        throw new Error('Catalog unavailable');
      }
      return response.json();
    })
    .then(all => {
      const items = all.filter(item => item.kind === kind && withinScope(resourceFolder(item)));
      const folderIcons = new Map();

      for (const item of items) {
        for (const [folder, icon] of Object.entries(item.folder_icons || {})) {
          folderIcons.set(folder, icon);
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
      results.before(breadcrumbs);

      const folders = new Set([catalogPath]);
      for (const item of items) {
        const segments = resourceParts(item);
        for (let count = 1; count <= segments.length; count++) {
          const path = segments.slice(0, count).join('/');
          if (withinScope(path)) {
            folders.add(path);
          }
        }
      }

      function render() {
        const query = search.value.trim().toLowerCase();
        const selectedCategory = category.value;
        const matching = items.filter(item =>
          (!selectedCategory || item.category === selectedCategory) &&
          [item.title, item.description, item.category, resourceFolder(item),
            ...(item.tags || []), ...(item.courses || [])]
            .join(' ').toLowerCase().includes(query)
        );

        const homeCrumb = `<a href="${escapeHtml(navigationHref(catalogPath))}">All ${escapeHtml(scopeTitle)}</a>`;
        if (query || selectedCategory) {
          breadcrumbs.innerHTML = `${homeCrumb} / Search results`;
          results.innerHTML = matching.map(item => createCard(
            item.title,
            `${item.category || ''} / ${resourceFolder(item)}${item.description ? ` / ${item.description}` : ''}`,
            `Open ${noun}`,
            siteUrl(item.url),
            item.tags || [],
            item.icon || ''
          )).join('') || '<p>No matching published content.</p>';
          return;
        }

        const parameters = new URLSearchParams(location.hash.replace(/^#/, ''));
        let path = parameters.get('path') || catalogPath;

        // Preserve legacy simulator group links at the top-level catalog.
        if (!catalogPath && !parameters.has('path') && parameters.has('group')) {
          const match = items.find(item => item.category === parameters.get('group'));
          if (match) {
            const firstFolder = resourceParts(match)[0];
            path = parameters.get('module')
              ? `${firstFolder}/${parameters.get('module')}`
              : firstFolder;
          }
        }

        if (!withinScope(path) || !folders.has(path)) {
          path = catalogPath;
        }

        const pathSegments = path ? path.split('/') : [];
        const scopeSegments = catalogPath ? catalogPath.split('/').length : 0;
        const crumbs = [homeCrumb];
        for (let count = scopeSegments + 1; count <= pathSegments.length; count++) {
          const currentPath = pathSegments.slice(0, count).join('/');
          crumbs.push(`<a href="${escapeHtml(navigationHref(currentPath))}">${escapeHtml(prettyName(pathSegments[count - 1]))}</a>`);
        }
        breadcrumbs.innerHTML = crumbs.join(' / ');

        const childFolders = new Map();
        const directFiles = [];
        for (const item of items) {
          const parent = resourceParent(item);
          if (parent === path) {
            directFiles.push(item);
            continue;
          }
          if (parent.startsWith(path ? `${path}/` : '') && parent.split('/').filter(Boolean).length > pathSegments.length) {
            const child = parent.split('/').slice(0, pathSegments.length + 1).join('/');
            childFolders.set(child, (childFolders.get(child) || 0) + 1);
          }
        }

        const folderCards = [...childFolders.entries()]
          .sort((left, right) => left[0].localeCompare(right[0]))
          .map(([folder, count]) => createCard(
            prettyName(folder.split('/').at(-1)),
            `${count} ${noun}${count === 1 ? '' : 's'}`,
            'Browse',
            navigationHref(folder),
            [],
            folderIcons.get(`${kind}/${folder}`) || ''
          ));
        const fileCards = directFiles.map(item => createCard(
          item.title, item.description, `Open ${noun}`,
          siteUrl(item.url), item.tags || [], item.icon || ''
        ));
        results.innerHTML = folderCards.concat(fileCards).join('') || `<p>No ${escapeHtml(noun)}s in this folder.</p>`;
      }

      search.addEventListener('input', render);
      category.addEventListener('change', render);
      window.addEventListener('hashchange', render);
      render();
    })
    .catch(error => {
      results.textContent = 'Catalog unavailable. Check the GitHub Actions catalog build.';
      console.error(error);
    });
})();
