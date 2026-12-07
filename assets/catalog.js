/* Cybersharks catalog: three-level simulator navigation; other catalogs unchanged. */
(() => {
  'use strict';
  const kind = document.body.dataset.catalogKind;
  const list = document.getElementById('catalog-results');
  const search = document.getElementById('catalog-search');
  const category = document.getElementById('catalog-category');
  if (!kind || !list || !search || !category) return;
  const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const pretty = value => String(value || '').replace(/[-_]/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  const hrefFor = item => item.kind === 'simulators' ? 'launch/?sim=' + encodeURIComponent(item.url) : '../' + item.url.split('/').map(encodeURIComponent).join('/');
  const card = (title, subtitle, label, href, tags = []) => `<a class="card card-link" href="${escapeHtml(href)}"><h3>${escapeHtml(title)}</h3>${subtitle ? `<p>${escapeHtml(subtitle)}</p>` : ''}${tags.length ? `<p class="catalog-tags">${tags.map(t => `<span class="tag">${escapeHtml(t)}</span>`).join('')}</p>` : ''}<span class="card-action">${escapeHtml(label)} &rarr;</span></a>`;
  const urlState = () => {
    const p = new URLSearchParams(location.hash.replace(/^#/, ''));
    return { group: p.get('group') || '', module: p.get('module') || '' };
  };
  const navHref = (group = '', module = '') => {
    const p = new URLSearchParams();
    if (group) p.set('group', group);
    if (module) p.set('module', module);
    return p.toString() ? '#' + p.toString() : '#';
  };
  const moduleFor = item => {
    if (item.module) return String(item.module);
    const segments = String(item.url).split('/').filter(Boolean);
    // simulators / group / module / simulator / index.html
    // When there is no module folder, use a neutral catch-all module.
    return segments.length >= 5 ? pretty(segments[2]) : 'General';
  };
  fetch('../assets/catalog.json', {cache: 'no-cache'})
    .then(response => { if (!response.ok) throw Error('Catalog unavailable'); return response.json(); })
    .then(all => {
      const items = all.filter(item => item.kind === kind);
      const groups = [...new Set(items.map(item => item.category || 'Uncategorized'))].sort();
      groups.forEach(group => { const option = document.createElement('option'); option.value = group; option.textContent = group; category.append(option); });
      const breadcrumb = document.createElement('nav');
      breadcrumb.className = 'catalog-breadcrumb';
      breadcrumb.setAttribute('aria-label', 'Simulator library navigation');
      list.before(breadcrumb);
      function render() {
        const query = search.value.trim().toLowerCase();
        const selected = category.value;
        const state = kind === 'simulators' ? urlState() : {group:'', module:''};
        const matching = items.filter(item => (!selected || item.category === selected) && [item.title, item.description, item.category, moduleFor(item), ...(item.tags || []), ...(item.courses || [])].join(' ').toLowerCase().includes(query));
        if (kind !== 'simulators') {
          breadcrumb.hidden = true;
          list.innerHTML = matching.map(item => card(item.title, item.description, 'Open content', hrefFor(item), [...(item.tags || []), ...(item.courses || [])])).join('') || '<p>No matching published content yet.</p>';
          return;
        }
        const searching = !!query || !!selected;
        if (searching) {
          breadcrumb.innerHTML = `<a href="#">All simulations</a><span> / Search results</span>`;
          list.innerHTML = matching.map(item => card(item.title, `${item.category} / ${moduleFor(item)}${item.description ? ' / ' + item.description : ''}`, 'Open simulator', hrefFor(item), item.tags || [])).join('') || '<p>No matching simulators.</p>';
          return;
        }
        const group = groups.includes(state.group) ? state.group : '';
        const groupItems = items.filter(item => item.category === group);
        const modules = [...new Set(groupItems.map(moduleFor))].sort();
        const module = modules.includes(state.module) ? state.module : '';
        breadcrumb.innerHTML = `<a href="#">All simulations</a>${group ? ` <span aria-hidden="true">/</span> <a href="${escapeHtml(navHref(group))}">${escapeHtml(group)}</a>` : ''}${module ? ` <span aria-hidden="true">/</span> <span aria-current="page">${escapeHtml(module)}</span>` : ''}`;
        if (!group) {
          list.innerHTML = groups.map(g => card(g, `${items.filter(item => item.category === g).length} simulators`, 'Browse modules', navHref(g))).join('') || '<p>No simulators published yet.</p>';
        } else if (!module) {
          list.innerHTML = modules.map(m => card(m, `${groupItems.filter(item => moduleFor(item) === m).length} simulators`, 'Browse simulators', navHref(group, m))).join('');
        } else {
          list.innerHTML = groupItems.filter(item => moduleFor(item) === module).map(item => card(item.title, item.description, 'Launch simulator', hrefFor(item), item.tags || [])).join('');
        }
      }
      search.addEventListener('input', render);
      category.addEventListener('change', render);
      window.addEventListener('hashchange', render);
      render();
    })
    .catch(error => { list.textContent = 'Catalog unavailable. Check the GitHub Actions catalog build and deployment.'; console.error(error); });
})();
