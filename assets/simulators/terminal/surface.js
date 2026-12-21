/* Shared immersive terminal surface for Linux Administration simulators. */
(() => {
  'use strict';

  const screen = document.getElementById('screen');
  const commandBar = document.querySelector('article .commandbar');
  const input = document.getElementById('command');
  const runButton = document.getElementById('run');

  if (!screen || !commandBar || !input || screen.closest('.cs-terminal-surface')) {
    return;
  }

  const surface = document.createElement('section');
  surface.className = 'cs-terminal-surface';
  surface.setAttribute('aria-label', 'Simulated Linux terminal');

  screen.before(surface);
  surface.append(screen, commandBar);

  commandBar.classList.add('cs-integrated-prompt');

  const prompt = commandBar.querySelector('span');
  if (prompt) {
    prompt.classList.add('cs-terminal-prompt');
    prompt.textContent = 'intern@cybersharks:$';
    prompt.setAttribute('aria-hidden', 'true');
  }

  input.removeAttribute('placeholder');
  input.setAttribute('aria-label', 'Terminal command input');
  input.setAttribute('autocapitalize', 'off');
  input.setAttribute('autocorrect', 'off');


  // The prompt remains a real input. An idle overlay only indicates where to click.
  const inputArea = document.createElement('span');
  inputArea.className = 'cs-terminal-input-area';
  input.parentNode.insertBefore(inputArea, input);
  inputArea.append(input);

  const idleIndicator = document.createElement('span');
  idleIndicator.className = 'cs-terminal-idle-indicator';
  idleIndicator.setAttribute('aria-hidden', 'true');
  idleIndicator.innerHTML =
    '<span class="cs-terminal-idle-cursor"></span>' +
    '<span class="cs-terminal-idle-label">Click to type</span>';
  inputArea.append(idleIndicator);

  const updateIdleState = () => {
    const isEmpty = input.value.length === 0;
    const isFocused = document.activeElement === input;
    commandBar.classList.toggle('cs-terminal-idle', isEmpty && !isFocused);
    commandBar.classList.toggle('cs-terminal-has-text', !isEmpty);
  };

  input.addEventListener('input', updateIdleState);
  input.addEventListener('focus', updateIdleState);
  input.addEventListener('blur', updateIdleState);
  updateIdleState();

  // Keep the indicator synchronized when a scenario changes the input
  // programmatically (for example, after Enter or history navigation).
  const observer = new MutationObserver(updateIdleState);
  observer.observe(input, { attributes: true, attributeFilter: ['value'] });

  // The Enter key already submits commands in the scenario engine.
  // Keep the Run button available to assistive technology and pointer users,
  // but place it in the secondary controls outside the terminal.
  if (runButton) {
    const toolbar = document.querySelector('article .toolbar');
    if (toolbar) {
      runButton.textContent = 'Run command';
      toolbar.prepend(runButton);
    }
  }

  surface.addEventListener('click', event => {
    if (event.target === surface || event.target === commandBar ||
        event.target.closest('.cs-terminal-idle-indicator')) {
      input.focus();
    }
  });
})();
