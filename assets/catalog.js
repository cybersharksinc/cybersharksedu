/* Cybersharks catalog: shared folder-first browser for all public resource kinds. */
(() => {
  'use strict';

  const kind = document.body.dataset.catalogKind;
  const list = document.getElementById('catalog-results');
  const search = document.getElementById('catalog-search');
  const category = document.getElementById('catalog-category');
  if (!kind || !list || !search || !category) return;

  const esc = value => String(value ?? '').replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);
  const pretty = value => {
    try { value = decodeURIComponent(value); } catch (_) { /* Keep original text. */ }
    return String(value).replace(/[-_]/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  };
  const root = new URL('../', location.href);
  const site = path => new URL(path, root).href;
  const singular = { simulators: 'simulator', lessons: 'lesson', resources: 'resource', projects: 'project', blog: 'post', about: 'about' };
  const noun = singular[kind] || 'resource';
  const sectionTitle = { simulators: 'Simulations', lessons: 'Lessons', resources: 'Resources', projects: 'Projects', blog: 'Blog', about: 'About' }[kind] || pretty(kind);

  if (!document.querySelector('link[data-cs-catalog-icons]')) {
    const css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = site('assets/catalog-icons.css');
    css.dataset.csCatalogIcons = '';
    document.head.append(css);
  }

  // Each resource's parent directory is the folder containing its HTML file.
  // For an index.html resource, the final directory is the resource itself;
  // its parent is the navigation folder where its card belongs.
  const partsOf = item => {
    const path = String(item.url || '').split('?')[0].split('#')[0];
    const parts = path.split('/').filter(Boolean);
    return parts[0] === kind ? parts.slice(1, -1) : [];
  };
  const parentOf = item => {
    const parts = partsOf(item);
    const file = String(item.url || '').split('/').pop().split('?')[0];
    return (file === 'index.html' ? parts.slice(0, -1) : parts).join('/');
  };
  const folderPath = item => partsOf(item).join('/');
  const navHref = path => '#' + new URLSearchParams({ path }).toString();
  const card = (title, subtitle, label, href, tags = [], icon = '') =>
    `<a class="card card-link${icon ? ' card-has-icon' : ''}" href="${esc(href)}">` +
    (icon ? `<img class="catalog-card-icon" src="${esc(site(icon))}" alt="" loading="lazy" decoding="async">` : '') +
    `<h3>${esc(title)}</h3>` +
    (subtitle ? `<p>${esc(subtitle)}</p>` : '') +
    (tags.length ? `<p class="catalog-tags">${tags.map(t => `<span class="tag">${esc(t)}</span>`).join('')}</p>` : '') +
    `<span class="card-action">${esc(label)} &rarr;</span></a>`;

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
      const crumb = document.createElement('nav');
      crumb.className = 'catalog-breadcrumb';
      crumb.setAttribute('aria-label', 'Library navigation');
      list.before(crumb);

      const allFolders = new Set(['']);
      for (const item of items) {
        const parts = partsOf(item);
        for (let n = 1; n <= parts.length; n++) {
          allFolders.add(parts.slice(0, n).join('/'));
        }
      }

      function render() {
        const query = search.value.trim().toLowerCase();
        const selected = category.value;
        const matching = items.filter(item =>
          (!selected || item.category === selected) &&
          [item.title, item.description, item.category, folderPath(item), ...(item.tags || []), ...(item.courses || [])]
            .join(' ').toLowerCase().includes(query)
        );

        // Searching or filtering deliberately shows matching resources directly.
        // Normal browsing always preserves the actual folder hierarchy.
        if (query || selected) {
          crumb.innerHTML = `<a href="${esc(navHref(''))}">All ${esc(sectionTitle)}</a> / Search results`;
          list.innerHTML = matching.map(item =>
            card(item.title,
              `${item.category || ''} / ${folderPath(item)}${item.description ? ' / ' + item.description : ''}`,
              `Open ${noun}`, site(item.url), item.tags || [], item.icon || '')
          ).join('') || '<p>No matching published content.</p>';
          return;
        }

        const params = new URLSearchParams(location.hash.replace(/^#/, ''));
        let path = params.get('path') || '';
        // Preserve existing links created by the older simulator browser.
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
        const links = [`<a href="${esc(navHref(''))}">All ${esc(sectionTitle)}</a>`];
        for (let n = 1; n <= chain.length; n++) {
          links.push(`<a href="${esc(navHref(chain.slice(0, n).join('/')))}">${esc(pretty(chain[n - 1]))}</a>`);
        }
        crumb.innerHTML = links.join(' / ');

        const children = new Map();
        const files = [];
        for (const item of items) {
          const parent = parentOf(item);
          if (parent === path) {
            files.push(item);
            continue;
          }
          if ((!path || parent.startsWith(path + '/')) && parent.split('/').filter(Boolean).length > chain.length) {
            const sub = parent.split('/').slice(0, chain.length + 1).join('/');
            children.set(sub, (children.get(sub) || 0) + 1);
          }
        }
        const folders = [...children.entries()]
          .sort((a, b) => a[0].localeCompare(b[0]))
          .map(([folder, count]) => card(
            pretty(folder.split('/').at(-1)),
            `${count} ${noun}${count === 1 ? '' : 's'}`,
            'Browse', navHref(folder), [], icons.get(`${kind}/${folder}`) || ''
          ));
        list.innerHTML = folders.concat(files.map(item =>
          card(item.title, item.description, `Open ${noun}`, site(item.url), item.tags || [], item.icon || '')
        )).join('') || `<p>No ${esc(noun)}s in this folder.</p>`;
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
