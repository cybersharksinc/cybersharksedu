/* Cybersharks browser simulation: reusable Firefox-inspired practice browser. */
(() => {
  'use strict';

  const pageDefinitions = {
    'https://cybersharks.example/': {
      title: 'Cybersharks Portal',
      kind: 'home'
    },
    'https://learn.cybersharks.example/security': {
      title: 'Security Fundamentals',
      kind: 'article'
    },
    'https://docs.cybersharks.example/guide': {
      title: 'Technical Documentation',
      kind: 'docs'
    },
    'https://files.cybersharks.example/downloads': {
      title: 'Training Downloads',
      kind: 'downloads'
    }
  };

  const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);

  const icon = (name, label, disabled = false) => `
    <button type="button" class="cs-browser-icon" data-browser="${name}"
      aria-label="${label}" title="${label}" ${disabled ? 'disabled' : ''}>
      ${{
        back: '&#8592;', forward: '&#8594;', reload: '&#8635;', new: '+',
        bookmark: '&#9734;', downloads: '&#8595;', history: '&#9776;',
        restore: '&#8634;', find: '&#8981;'
      }[name] || '&#8226;'}
    </button>`;

  const pages = {
    home: `
      <div class="cs-web-hero">
        <div class="cs-web-eyebrow">CYBERSHARKS INC. / TRAINING PORTAL</div>
        <h2>Think Critically.<br>Act Technically.</h2>
        <p>Explore practical cybersecurity training, technical resources, and student projects.</p>
      </div>
      <div class="cs-web-grid">
        <a href="https://learn.cybersharks.example/security" data-browser-link>
          <span class="cs-web-illustration" aria-hidden="true">&#9888;</span>
          <strong>Security Fundamentals</strong><span>Learn about authentication and safe browsing.</span>
        </a>
        <a href="https://docs.cybersharks.example/guide" data-browser-link>
          <span class="cs-web-illustration" aria-hidden="true">{ }</span>
          <strong>Documentation</strong><span>Find step-by-step technical guidance.</span>
        </a>
        <a href="https://files.cybersharks.example/downloads" data-browser-link>
          <span class="cs-web-illustration" aria-hidden="true">&#8681;</span>
          <strong>Downloads</strong><span>Download the sample training guide.</span>
        </a>
      </div>`,
    article: `
      <div class="cs-web-article">
        <div class="cs-web-eyebrow">LEARNING CENTER / SECURITY</div>
        <h2>Security Fundamentals</h2>
        <p class="cs-web-lead">Small habits can make a big difference in protecting accounts and devices.</p>
        <div class="cs-web-banner" aria-hidden="true">&#9678; &nbsp; IDENTITY &nbsp; / &nbsp; TRUST &nbsp; / &nbsp; ACCESS</div>
        <h3>What is authentication?</h3>
        <p>Authentication is the process of verifying that a person or system is who it claims to be.</p>
        <p>Multi-factor authentication uses two or more independent factors to increase confidence in identity.</p>
        <h3>Safer browsing habits</h3>
        <p>Check website addresses carefully. Unexpected login requests and unfamiliar downloads deserve extra scrutiny.</p>
        <p>Keep your browser updated and use bookmarks for important websites you visit frequently.</p>
        <a href="https://docs.cybersharks.example/guide" data-browser-link>Read the technical guide</a>
      </div>`,
    docs: `
      <div class="cs-web-article">
        <div class="cs-web-eyebrow">TECHNICAL DOCUMENTATION / GUIDE 01</div>
        <h2>Getting Started</h2>
        <p class="cs-web-lead">Use these steps to find and organize the information you need.</p>
        <ol>
          <li>Open the training portal and follow a link to the security article.</li>
          <li>Use Back and Forward to revisit pages in your tab's history.</li>
          <li>Use the address bar to visit a known practice URL.</li>
          <li>Bookmark useful pages for quick access later.</li>
        </ol>
        <div class="cs-web-callout">Tip: The address bar is different from a search field inside a webpage.</div>
        <a href="https://files.cybersharks.example/downloads" data-browser-link>Go to training downloads</a>
      </div>`,
    downloads: `
      <div class="cs-web-article">
        <div class="cs-web-eyebrow">RESOURCES / DOWNLOAD CENTER</div>
        <h2>Training Downloads</h2>
        <p class="cs-web-lead">Sample materials for browser practice.</p>
        <div class="cs-web-download-row">
          <span class="cs-web-file-icon" aria-hidden="true">PDF</span>
          <div><strong>Cybersharks Training Guide</strong><p>Practice document · simulated download</p></div>
          <button type="button" data-browser="download">Download guide</button>
        </div>
        <p>Use the Downloads button in the browser toolbar to locate the file afterward.</p>
      </div>`
  };

  function createBrowser(onAction) {
    let nextTabId = 2;
    const makeTab = (url, id) => ({ id, entries: [url], position: 0 });
    const state = {
      tabs: [makeTab('https://cybersharks.example/', 1)],
      activeId: 1,
      closed: [],
      bookmarks: [],
      downloads: [],
      panel: '',
      findText: ''
    };

    const activeTab = () => state.tabs.find(tab => tab.id === state.activeId);
    const currentUrl = tab => tab.entries[tab.position];
    const currentPage = () => pageDefinitions[currentUrl(activeTab())];
    const notify = (name, detail) => onAction(name, detail);

    function navigate(value) {
      const trimmed = String(value || '').trim();
      const url = trimmed.startsWith('https://') ? trimmed :
        'https://' + trimmed.replace(/^http:\/\//, '');
      if (!pageDefinitions[url]) {
        return { message: 'This practice browser only opens its four built-in training websites.' };
      }
      const tab = activeTab();
      tab.entries = tab.entries.slice(0, tab.position + 1);
      tab.entries.push(url);
      tab.position += 1;
      notify('visit', 'Visited ' + url);
      return { message: 'Opened ' + pageDefinitions[url].title };
    }

    function execute(action, value) {
      const tab = activeTab();
      const url = currentUrl(tab);
      switch (action) {
        case 'new': {
          const newTab = makeTab('https://cybersharks.example/', nextTabId++);
          state.tabs.push(newTab);
          state.activeId = newTab.id;
          notify('newtab', 'Opened a new practice tab');
          break;
        }
        case 'close-tab': {
          const requested = state.tabs.find(item => item.id === Number(value));
          if (requested) state.activeId = requested.id;
          return execute('close');
        }
        case 'close': {
          if (state.tabs.length === 1) {
            return { message: 'Keep one practice tab open. Open a second tab before closing one.' };
          }
          const index = state.tabs.findIndex(item => item.id === tab.id);
          state.closed.push(structuredClone(tab));
          state.tabs.splice(index, 1);
          state.activeId = state.tabs[Math.max(0, index - 1)].id;
          notify('closetab', 'Closed practice tab');
          break;
        }
        case 'restore': {
          const restored = state.closed.pop();
          if (!restored) return { message: 'No recently closed practice tabs.' };
          state.tabs.push(restored);
          state.activeId = restored.id;
          notify('reopentab', 'Restored practice tab');
          break;
        }
        case 'back':
          if (tab.position > 0) tab.position -= 1;
          break;
        case 'forward':
          if (tab.position < tab.entries.length - 1) tab.position += 1;
          break;
        case 'reload':
          break;
        case 'bookmark':
          if (!state.bookmarks.includes(url)) state.bookmarks.push(url);
          notify('bookmark', 'Bookmarked ' + url);
          break;
        case 'download':
          state.downloads.push('cybersharks-guide.pdf');
          notify('download', 'Saved simulated guide to Downloads');
          break;
        case 'find':
          state.panel = 'find';
          break;
        case 'find-answer':
          if (String(value || '').trim().toLowerCase() === 'authentication' &&
              currentPage().kind === 'article') {
            notify('pagefind', 'Identified authentication in the article');
            state.findText = 'authentication';
          } else {
            return { message: 'Find the term in the Security Fundamentals article and enter it here.' };
          }
          break;
        case 'downloads':
        case 'history':
          state.panel = state.panel === action ? '' : action;
          break;
        case 'tab':
          state.activeId = Number(value);
          state.panel = '';
          break;
        case 'link':
        case 'visit':
          return navigate(value);
        default:
          break;
      }
      return { message: '' };
    }

    function render() {
      const tab = activeTab();
      const url = currentUrl(tab);
      const page = currentPage();
      return `
        <section class="cs-browser" aria-label="Simulated Firefox-style browser">
          <div class="cs-browser-titlebar">
            <span class="cs-browser-brand">Practice Browser · Firefox-style</span>
            <span class="cs-browser-window-controls" aria-hidden="true">&#8211; &nbsp; &#9633; &nbsp; &#215;</span>
          </div>
          <div class="cs-browser-tabs" role="tablist" aria-label="Practice browser tabs">
            ${state.tabs.map(item => `
              <div class="cs-browser-tab ${item.id === tab.id ? 'active' : ''}">
                <button type="button" role="tab" aria-selected="${item.id === tab.id}"
                  data-browser="tab" data-value="${item.id}">
                  <span aria-hidden="true">&#9673;</span>
                  ${escapeHtml(pageDefinitions[currentUrl(item)].title)}
                </button>
                <button type="button" class="cs-browser-close" data-browser="close-tab"
                  data-value="${item.id}" aria-label="Close ${escapeHtml(pageDefinitions[currentUrl(item)].title)} tab"
                  title="Close tab">&#215;</button>
              </div>`).join('')}
            ${icon('new', 'New tab')}
          </div>
          <div class="cs-browser-navigation">
            ${icon('back', 'Back', tab.position === 0)}
            ${icon('forward', 'Forward', tab.position === tab.entries.length - 1)}
            ${icon('reload', 'Reload page')}
            <form class="cs-browser-address-form" data-browser-form="address">
              <span aria-hidden="true">&#128274;</span>
              <input aria-label="Practice browser address" name="address" value="${escapeHtml(url)}"
                autocomplete="off" spellcheck="false">
            </form>
            ${icon('bookmark', 'Bookmark this page')}
            ${icon('downloads', 'Show downloads')}
            ${icon('history', 'Show history and recently closed tabs')}
          </div>
          ${state.panel ? `
            <div class="cs-browser-panel" aria-live="polite">
              ${state.panel === 'downloads' ? `<strong>Downloads</strong><p>${state.downloads.length ? escapeHtml(state.downloads.join(', ')) : 'No downloads yet.'}</p>` : ''}
              ${state.panel === 'history' ? `<strong>Recent history</strong><p>${escapeHtml(tab.entries.map(item => pageDefinitions[item].title).join(' → '))}</p>${icon('restore', 'Reopen closed tab')}` : ''}
              ${state.panel === 'find' ? `<strong>Find information</strong><p>Find the word describing identity verification in the Security Fundamentals article.</p>
                <form data-browser-form="find"><input name="answer" aria-label="Term found in article" placeholder="Enter the term you found"><button>Check answer</button></form>` : ''}
            </div>` : ''}
          <div class="cs-browser-webpage" tabindex="0" aria-label="Simulated webpage content">
            ${pages[page.kind]}
          </div>
          <div class="cs-browser-status">Practice-only websites · ${state.bookmarks.length} bookmarks · ${state.downloads.length} downloads</div>
        </section>`;
    }

    return { execute, render, state };
  }

  window.CybersharksBrowser = { createBrowser };
})();
