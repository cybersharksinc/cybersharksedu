/* Shared, framework-independent bit editor for Cybersharks Walk simulators. */
(() => {
  'use strict';
  const weights = [128, 64, 32, 16, 8, 4, 2, 1];
  const bit = (value, weight) => Boolean(value & weight);
  const format = value => value.toString(2).padStart(8, '0');

  function octetEditor(value, onChange, options = {}) {
    const wrapper = document.createElement('div');
    wrapper.className = 'octet';
    const heading = document.createElement('div');
    heading.className = 'octet-heading';
    heading.innerHTML = `<strong>${options.label || 'Byte'}</strong><span>${value} decimal · 0x${value.toString(16).toUpperCase().padStart(2, '0')}</span>`;
    wrapper.append(heading);
    const row = document.createElement('div');
    row.className = 'bit-row';
    weights.forEach((weight, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `bit ${bit(value, weight) ? 'on' : ''}`;
      if (typeof options.prefix === 'number') button.classList.add(index + options.octetIndex * 8 < options.prefix ? 'network' : 'host');
      button.textContent = bit(value, weight) ? '1' : '0';
      button.setAttribute('aria-label', `Toggle ${weight} bit in ${options.label || 'byte'}`);
      button.setAttribute('aria-pressed', String(bit(value, weight)));
      button.addEventListener('click', () => onChange(value ^ weight));
      row.append(button);
    });
    wrapper.append(row);
    const labels = document.createElement('div');
    labels.className = 'weights';
    weights.forEach(weight => {
      const span = document.createElement('span');
      span.textContent = weight;
      labels.append(span);
    });
    wrapper.append(labels);
    return wrapper;
  }

  window.CSBinary = Object.freeze({ octetEditor, format, weights });
})();
