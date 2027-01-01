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
    const headingLabel = document.createElement('strong');
    headingLabel.textContent = options.label || 'Byte';
    heading.append(headingLabel);
    if (options.showValue !== false) {
      const readout = document.createElement('span');
      readout.textContent = `${value} decimal · 0x${value.toString(16).toUpperCase().padStart(2, '0')}`;
      heading.append(readout);
    }
    wrapper.append(heading);
    const row = document.createElement('div');
    row.className = options.bitLabels ? 'bit-row bit-row-named' : 'bit-row';
    weights.forEach((weight, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `bit ${bit(value, weight) ? 'on' : ''}`;
      if (typeof options.prefix === 'number') button.classList.add(index + options.octetIndex * 8 < options.prefix ? 'network' : 'host');
      const digit = bit(value, weight) ? '1' : '0';
      const namedBit = options.bitLabels?.[index];
      if (namedBit) {
        const name = document.createElement('span');
        name.className = 'bit-name';
        name.textContent = namedBit.name;
        const valueDisplay = document.createElement('strong');
        valueDisplay.className = 'bit-digit';
        valueDisplay.textContent = digit;
        const position = document.createElement('small');
        position.className = 'bit-position';
        position.textContent = 'b' + (7 - index) + ' · ' + weight;
        button.append(name, valueDisplay, position);
        button.title = namedBit.description;
        button.setAttribute('aria-label', namedBit.name + ', bit ' + (7 - index) + ', value ' + digit);
      } else {
        button.textContent = digit;
        button.setAttribute('aria-label', `Toggle ${weight} bit in ${options.label || 'byte'}`);
      }
      button.setAttribute('aria-pressed', String(bit(value, weight)));
      button.disabled = options.readOnly === true;
      button.addEventListener('click', () => onChange(value ^ weight));
      row.append(button);
    });
    wrapper.append(row);
    if (!options.bitLabels) {
      const labels = document.createElement('div');
      labels.className = 'weights';
      weights.forEach(weight => {
        const span = document.createElement('span');
        span.textContent = weight;
        labels.append(span);
      });
      wrapper.append(labels);
    }
    return wrapper;
  }

  window.CSBinary = Object.freeze({ octetEditor, format, weights });
})();
