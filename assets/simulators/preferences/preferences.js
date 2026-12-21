/* Shared Cybersharks accessibility and terminal preferences. */
(() => {
  'use strict';

  const storageKey = 'cybersharks.preferences.v2';
  const defaults = Object.freeze({
    terminalTheme: 'noir',
    terminalFontSize: 16,
    interfaceScale: 100,
    highContrast: false,
    reducedMotion: false,
    strongFocus: true,
    wrapTerminal: true,
    sidebarWidth: 320,
    sidebarCollapsed: false
  });

  const themes = {
    noir: ['#101b28', '#dcefff', '#58e7ff'],
    green: ['#050805', '#6dff76', '#b7ff45'],
    blue: ['#071529', '#a7ddff', '#37a7ff'],
    violet: ['#160c27', '#e4cfff', '#ae79ff'],
    amber: ['#21170b', '#ffddb0', '#ffbf69'],
    light: ['#f5f7fb', '#263448', '#116f83'],
    contrast: ['#000000', '#ffffff', '#ffff00']
  };

  const labels = {
    noir: 'Noir Pulse',
    green: 'Neon Green',
    blue: 'Electric Blue',
    violet: 'Neon Violet',
    amber: 'Retro Amber',
    light: 'Light',
    contrast: 'High Contrast'
  };

  const clamp = (value, min, max, fallback) => {
    const number = Number(value);
    return Number.isFinite(number) ? Math.min(max, Math.max(min, number)) : fallback;
  };

  function normalize(value = {}) {
    return {
      terminalTheme: themes[value.terminalTheme] ? value.terminalTheme : defaults.terminalTheme,
      terminalFontSize: clamp(value.terminalFontSize, 12, 28, defaults.terminalFontSize),
      interfaceScale: clamp(value.interfaceScale, 100, 200, defaults.interfaceScale),
      highContrast: Boolean(value.highContrast),
      reducedMotion: Boolean(value.reducedMotion),
      strongFocus: value.strongFocus !== false,
      wrapTerminal: value.wrapTerminal !== false,
      sidebarWidth: clamp(value.sidebarWidth, 250, 560, defaults.sidebarWidth),
      sidebarCollapsed: Boolean(value.sidebarCollapsed)
    };
  }

  let settings;
  try {
    settings = normalize(JSON.parse(localStorage.getItem(storageKey) || '{}'));
  } catch {
    settings = normalize();
  }

  function apply() {
    const [background, foreground, accent] = themes[settings.terminalTheme];
    const style = document.documentElement.style;
    style.setProperty('--cs-terminal-bg', background);
    style.setProperty('--cs-terminal-ink', foreground);
    style.setProperty('--cs-terminal-accent', accent);
    style.setProperty('--cs-terminal-font-size', settings.terminalFontSize + 'px');
    style.setProperty('--cs-interface-scale', String(settings.interfaceScale / 100));
    style.setProperty('--cs-sidebar-width', settings.sidebarWidth + 'px');
    document.documentElement.dataset.csContrast = String(settings.highContrast);
    document.documentElement.dataset.csMotion = settings.reducedMotion ? 'reduce' : 'normal';
    document.documentElement.dataset.csStrongFocus = String(settings.strongFocus);
    document.documentElement.dataset.csWrapTerminal = String(settings.wrapTerminal);
    document.documentElement.dataset.csSidebarCollapsed = String(settings.sidebarCollapsed);
    document.dispatchEvent(new CustomEvent('cybersharks:preferences-changed', {
      detail: { ...settings }
    }));
  }

  function save(changes) {
    settings = normalize({ ...settings, ...changes });
    try {
      localStorage.setItem(storageKey, JSON.stringify(settings));
    } catch {
      // Private browsing may disable persistent storage; current-tab settings still work.
    }
    apply();
  }

  function open() {
    const trigger = document.activeElement;
    const overlay = document.createElement('div');
    overlay.className = 'cs-preferences-overlay';
    overlay.innerHTML = `
      <section class="cs-preferences-dialog" role="dialog" aria-modal="true"
               aria-labelledby="cs-preferences-heading">
        <header class="cs-preferences-heading">
          <h2 id="cs-preferences-heading">Simulator Preferences</h2>
          <button type="button" data-close aria-label="Close preferences">Close</button>
        </header>
        <p>Settings apply to all Cybersharks simulators on this browser.</p>
        <div class="cs-preferences-grid">
          <label>Terminal color theme
            <select name="terminalTheme">
              ${Object.entries(labels).map(([value, label]) => `
                <option value="${value}">${label}</option>
              `).join('')}
            </select>
          </label>
          <label>Terminal text size <output data-value="terminalFontSize"></output>
            <input type="range" name="terminalFontSize" min="12" max="28" step="1">
          </label>
          <label>Interface scale <output data-value="interfaceScale"></output>
            <input type="range" name="interfaceScale" min="100" max="200" step="10">
          </label>
          <label>Objective sidebar width <output data-value="sidebarWidth"></output>
            <input type="range" name="sidebarWidth" min="250" max="560" step="10">
          </label>
        </div>
        <div class="cs-preferences-toggles">
          <label><input type="checkbox" name="highContrast"> High-contrast interface</label>
          <label><input type="checkbox" name="reducedMotion"> Reduce animations</label>
          <label><input type="checkbox" name="strongFocus"> Strong keyboard focus outlines</label>
          <label><input type="checkbox" name="wrapTerminal"> Wrap long terminal lines</label>
          <label><input type="checkbox" name="sidebarCollapsed"> Collapse objective sidebar</label>
        </div>
        <div class="cs-preferences-preview" aria-label="Terminal color preview">
          <div>student@cybersharks:~$ ls</div>
          <div>Documents&nbsp; Downloads&nbsp; Pictures</div>
        </div>
        <div class="cs-preferences-actions">
          <button type="button" data-reset>Reset Preferences</button>
          <button type="button" data-close>Done</button>
        </div>
      </section>
    `;
    document.body.append(overlay);

    const dialog = overlay.querySelector('.cs-preferences-dialog');
    const fields = [...dialog.querySelectorAll('[name]')];

    function sync() {
      for (const field of fields) {
        if (field.type === 'checkbox') field.checked = settings[field.name];
        else field.value = settings[field.name];
      }
      for (const output of dialog.querySelectorAll('[data-value]')) {
        const name = output.dataset.value;
        const suffix = name === 'interfaceScale' ? '%' : 'px';
        output.textContent = settings[name] + suffix;
      }
    }

    function close() {
      overlay.remove();
      document.removeEventListener('keydown', onKeydown, true);
      if (trigger && trigger.isConnected) trigger.focus();
    }

    function onKeydown(event) {
      if (event.key === 'Escape') {
        event.preventDefault();
        close();
      }
      if (event.key !== 'Tab') return;
      const focusables = [...dialog.querySelectorAll('button, input, select')];
      const first = focusables[0];
      const last = focusables.at(-1);
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    overlay.addEventListener('click', (event) => {
      if (event.target.closest('[data-close]')) close();
      if (event.target.closest('[data-reset]')) save(defaults);
      sync();
    });
    overlay.addEventListener('input', (event) => {
      const field = event.target;
      if (!field.name) return;
      save({ [field.name]: field.type === 'checkbox' ? field.checked : field.value });
      sync();
    });
    document.addEventListener('keydown', onKeydown, true);
    sync();
    dialog.querySelector('[name="terminalTheme"]').focus();
  }

  function installButton() {
    if (document.querySelector('[data-cs-preferences]')) return;
    const actions = document.querySelector('.cs-toolbar .cs-actions');
    if (!actions) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'cs-action';
    button.dataset.csPreferences = '';
    button.textContent = 'Preferences';
    button.addEventListener('click', open);
    actions.append(button);
  }

  window.CybersharksPreferences = {
    get: () => ({ ...settings }),
    save,
    reset: () => save(defaults),
    open
  };

  apply();
  installButton();
})();
