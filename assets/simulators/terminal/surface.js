/* Shared immersive terminal presentation. Scenario engines own command execution. */
(() => {
  'use strict';

  if (window.CS_TERMINAL_SURFACE) return;

  function attach({ getCwd, input, screen, commandBar, runButton }) {
    if (!input || !screen || !commandBar) return null;

    const surface = document.createElement('section');
    surface.className = 'cs-terminal-surface';
    surface.setAttribute('aria-label', 'Simulated Ubuntu terminal');
    screen.before(surface);
    surface.append(screen, commandBar);

    commandBar.classList.add('cs-integrated-prompt');
    const prompt = commandBar.querySelector('span');
    prompt.classList.add('cs-terminal-prompt');
    prompt.setAttribute('aria-hidden', 'true');

    const indicator = document.createElement('span');
    indicator.className = 'cs-idle-indicator';
    indicator.setAttribute('aria-hidden', 'true');
    indicator.innerHTML = '<span class="cs-idle-cursor"></span><span class="cs-idle-label">Click to type</span>';
    commandBar.append(indicator);

    input.removeAttribute('placeholder');
    input.setAttribute('aria-label', 'Terminal command input');
    input.setAttribute('autocapitalize', 'off');
    input.setAttribute('autocorrect', 'off');
    input.setAttribute('autocomplete', 'off');
    input.setAttribute('spellcheck', 'false');

    if (runButton) {
      const toolbar = document.querySelector('article .toolbar');
      if (toolbar) {
        runButton.textContent = 'Run command';
        toolbar.prepend(runButton);
      }
    }

    function update() {
      const cwd = typeof getCwd === 'function' ? getCwd() : '/home/intern';
      const display = cwd === '/home/intern' ? '~' :
        cwd.startsWith('/home/intern/') ? `~${cwd.slice('/home/intern'.length)}` : cwd;
      prompt.textContent = input.dataset.passwordMode === 'true'
        ? '[sudo] password:' : `student@cybersharks:${display}$`;
      commandBar.style.setProperty('--cs-prompt-width', `${prompt.getBoundingClientRect().width + 8}px`);
      const idle = document.activeElement !== input && !input.value && input.dataset.passwordMode !== 'true';
      commandBar.classList.toggle('cs-idle', idle);
    }

    function passwordMode(enabled) {
      input.dataset.passwordMode = String(enabled);
      input.type = enabled ? 'password' : 'text';
      input.setAttribute('aria-label', enabled ? 'Sudo password (input is not displayed)' : 'Terminal command input');
      input.value = '';
      update();
      input.focus();
    }

    for (const event of ['input', 'focus', 'blur']) input.addEventListener(event, update);
    commandBar.addEventListener('click', event => {
      if (event.target !== input) input.focus();
    });
    update();
    return { update, passwordMode };
  }

  window.CS_TERMINAL_SURFACE = { attach };
})();
