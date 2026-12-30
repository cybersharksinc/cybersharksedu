/* Shared public-site navigation. Does not touch simulator toolbar or simulator windows. */
(() => {
  'use strict';

  const header = document.getElementById('site-header');
  const footer = document.getElementById('site-footer');

  if (!header && !footer) {
    return;
  }

  const depth = Number(document.body.dataset.depth || 0);
  const base = '../'.repeat(Math.max(0, depth));
  const links = [
    ['Home', ''],
    ['Simulations', 'simulators/'],
    ['Lessons', 'lessons/'],
    ['Assessments', 'assessments/'],
    ['Classroom', 'classroom/'],
    ['Case Studies', 'case-studies/'],
    ['Resources', 'resources/'],
    ['Projects', 'projects/'],
    ['Blog', 'blog/'],
    ['About', 'about/']
  ];

  const path = location.pathname.replace(/\/index\.html$/, '/');
  const current = links.find(([, target]) => target && path.includes('/' + target))?.[0] || 'Home';

  if (header) {
    const nav = document.createElement('nav');
    nav.className = 'site-nav';
    nav.setAttribute('aria-label', 'Main navigation');

    const brand = document.createElement('a');
    brand.className = 'site-brand';
    brand.href = base || './';
    brand.innerHTML = '<span class="brand-mark" aria-hidden="true">CS</span><strong>CYBER<em>SHARKS</em> INC.</strong>';

    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'site-menu-toggle';
    toggle.textContent = 'MENU';
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-controls', 'cs-main-links');

    const items = document.createElement('div');
    items.className = 'links';
    items.id = 'cs-main-links';

    for (const [name, target] of links) {
      const anchor = document.createElement('a');
      anchor.textContent = name;
      anchor.href = base + target;

      if (name === current) {
        anchor.setAttribute('aria-current', 'page');
      }

      items.append(anchor);
    }

    toggle.addEventListener('click', () => {
      const isOpen = items.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(isOpen));
      toggle.textContent = isOpen ? 'CLOSE' : 'MENU';
    });

    try {
      const host = JSON.parse(sessionStorage.getItem('cs.classroom.instructor') || 'null');
      const participant = JSON.parse(sessionStorage.getItem('cs.classroom.participant') || 'null');
      if (host?.sessionCode || participant?.sessionCode) {
        const link = document.createElement('a');
        link.href = base + 'classroom/';
        link.className = 'cs-classroom-indicator';
        link.style.cssText = 'display:inline-flex;align-items:center;padding:.45rem .7rem;border:1px solid #00c2a8;border-radius:.5rem;color:#b8ff36;font-weight:700;white-space:nowrap';
        link.textContent = host?.sessionCode ? `JOIN: ${host.sessionCode}` : 'CLASSROOM CONNECTED';
        link.title = host?.sessionCode ? 'Open Classroom to share the join code' : 'Return to Classroom';
        nav.append(link);
      }
    } catch (_) { /* Browser storage may be disabled. */ }
    nav.append(brand, toggle, items);
    header.replaceChildren(nav);
  }

  if (footer) {
    footer.textContent = '';

    const inner = document.createElement('div');
    inner.className = 'site-footer-inner';

    const label = document.createElement('span');
    label.textContent = '© ' + new Date().getFullYear() + ' Cybersharks Inc. · Think Critically. Act Technically.';

    const footerLinks = document.createElement('div');
    footerLinks.className = 'footer-links';

    const destinations = [
      ['Resources', 'resources/'],
      ['Assessments', 'assessments/'],
      ['Classroom', 'classroom/'],
      ['Case Studies', 'case-studies/'],
      ['Projects', 'projects/'],
      ['Documentation', 'docs/'],
      ['Contribute', 'https://github.com/cybersharksinc/cybersharksedu/tree/main/docs']
    ];

    for (const [name, target] of destinations) {
      const anchor = document.createElement('a');
      anchor.textContent = name;
      anchor.href = target.startsWith('https:') ? target : base + target;

      if (target.startsWith('https:')) {
        anchor.target = '_blank';
        anchor.rel = 'noopener noreferrer';
      }

      footerLinks.append(anchor);
    }

    inner.append(label, footerLinks);
    footer.append(inner);
  }
})();
