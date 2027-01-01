/* Shared application-specific binary workspaces. All mission UI belongs to digital-labs.js. */
(() => {
  'use strict';
  const state = {
    bitmap: Array(8).fill(0), grayscale: 173, rgb: [120, 80, 200],
    segments: 63, flags: 4, gateA: 0, gateB: 0, gate: 'AND',
    clockMode: 'binary', clock: {binary: [0, 0, 0], bcd: [0, 0, 0]}
  };
  const digitPatterns = [63, 6, 91, 79, 102, 109, 125, 7, 127, 111];
  const binary = value => value.toString(2).padStart(8, '0');

  const flags = {
    shield: 1, key: 2, visible: 4, fast: 8,
    sound: 16, paused: 32, invincible: 64, connected: 128
  };
  const flagGuide = [
    ['Connected', 128, 'Turns on the finish beacon.'],
    ['Invincible', 64, 'Prevents all hazard damage.'],
    ['Paused', 32, 'Freezes the runner and the course timer.'],
    ['Sound', 16, 'Plays short cues for hits, respawns, and finishes.'],
    ['Fast', 8, 'Doubles movement speed.'],
    ['Visible', 4, 'Switches between the wizard and a faint footprint marker. The run continues either way.'],
    ['Key', 2, 'Opens the gate near the end of the course.'],
    ['Shield', 1, 'Cuts damage per hit from 2 to 1.']
  ];

  function renderFlagRunner(api, editableOctet) {
    const {workspace, panel, values, button, addFeedback, feedback, mark} = api;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      state.flags |= flags.paused;
    }
    const has = flag => Boolean(state.flags & flag);
    const p = panel(
      'One byte controls the runner',
      'Each named bit controls one part of the dungeon run. Flip a 0 or 1 and watch what changes.'
    );
    const hazardPositions = [20, 42, 63, 83];
    const gatePosition = 92;
    let position = 0;
    let nextHazard = 0;
    let health = 6;
    let outcome = '';
    let remaining = 0;
    let gatePassed = false;
    let finishes = 0;
    let lastTick;
    let audio;
    let audioBlocked = false;
    let eventText = has(flags.paused)
      ? 'The course starts paused because of your motion preference. Set Paused to 0 to start.'
      : 'The wizard starts with 6 health.';

    function part(tag, className, elementText = '') {
      const el = document.createElement(tag);
      el.className = className;
      el.textContent = elementText;
      return el;
    }

    function onTrack(el, x) {
      el.style.left = x + '%';
      track.append(el);
    }

    const track = part('div', 'cs-runner-track');
    track.setAttribute('aria-hidden', 'true');
    // Reuse the glyphs from Algorithm Dungeon's tile legend.
    onTrack(part('span', 'cs-runner-start', 'START'), 0);
    hazardPositions.forEach((x, index) => {
      const glyph = index % 2 === 0 ? '👺' : '⚠';
      onTrack(part('span', 'cs-runner-hazard', glyph), x);
    });
    const gate = part('span', 'cs-runner-gate');
    onTrack(gate, gatePosition);
    onTrack(part('span', 'cs-runner-castle', '🏰'), 100);
    const beacon = part('span', 'cs-runner-beacon', '◉');
    onTrack(beacon, 100);
    const runner = part('span', 'cs-runner-player', '🧙');
    onTrack(runner, 0);
    const scene = part('div', 'cs-runner-scene');
    scene.append(
      part('div', 'cs-runner-wall', '▧  ▧  ▧  ▧  ▧  ▧  ▧  ▧'),
      track,
      part('div', 'cs-runner-floor')
    );
    p.append(scene);
    const hud = part('p', 'readout');
    const event = part('p', 'cs-runner-event');
    event.setAttribute('role', 'status');
    p.append(hud, event);
    const editorArea = part('section', 'cs-runner-editor');
    p.append(editorArea);

    function cue(kind) {
      if (!has(flags.sound) || !audio || audio.state !== 'running') return;
      const output = audio.createGain();
      const signal = audio.createOscillator();
      const now = audio.currentTime;
      const pitch = {enabled: 620, hit: 140, absorbed: 340, blocked: 210, respawn: 410, finish: 840}[kind];
      signal.type = kind === 'hit' ? 'triangle' : 'sine';
      signal.frequency.setValueAtTime(pitch, now);
      signal.frequency.exponentialRampToValueAtTime(pitch * 0.7, now + 0.09);
      output.gain.setValueAtTime(0.045, now);
      output.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      signal.connect(output);
      output.connect(audio.destination);
      signal.start(now);
      signal.stop(now + 0.12);
    }

    const byteValues = part('div', 'cs-runner-byte');
    const changes = part('span', 'muted');
    const actions = part('div', 'controls');
    const reset = button('Restart run', () => restart('Run restarted. Flags kept their current values.'));
    const check = button('Check flags', () => {
      const tasks = [
        [has(flags.shield) && !has(flags.invincible), 'Reduced damage using shield alone'],
        [has(flags.fast) && !has(flags.paused), 'Set double speed while the runner can move'],
        [has(flags.invincible) && has(flags.key), 'Set invincibility and unlocked the gate']
      ];
      tasks.forEach(([done, description], index) => { if (done) mark(index, description); });
      if (tasks.some(([done]) => done)) {
        feedback('Matching objectives checked. You can change flags again to complete the others.', true);
      } else {
        feedback('Try one combination from the checklist, then check again.');
      }
    }, true);
    actions.append(reset, check);
    p.append(byteValues, changes, actions);
    addFeedback(p);
    workspace.append(p);

    function updateScene() {
      runner.style.left = position + '%';
      const visible = has(flags.visible);
      const glyph = visible ? '🧙' : '👣';
      if (runner.textContent !== glyph) runner.textContent = glyph;
      runner.classList.toggle('hidden-hero', !visible);
      runner.classList.toggle('fallen', outcome === 'down');
      runner.classList.toggle('moving', !has(flags.paused) && !outcome);
      runner.classList.toggle('shielded', has(flags.shield));
      runner.classList.toggle('invincible', has(flags.invincible));
      gate.classList.toggle('open', has(flags.key));
      beacon.classList.toggle('online', has(flags.connected));
      const gateText = has(flags.key) ? '🔓' : '🔒';
      if (gate.textContent !== gateText) gate.textContent = gateText;
      const status = has(flags.paused) ? 'Paused' : outcome ? 'Restarting' : 'Running';
      const display = 'Health: ' + health + '/6 · Speed: ' + (has(flags.fast) ? '2×' : '1×')
        + ' · ' + status + ' · Hero: ' + (visible ? 'Visible' : 'Hidden')
        + ' · Gate: ' + (has(flags.key) ? 'Open' : 'Locked') + ' · Finishes: ' + finishes;
      if (hud.textContent !== display) hud.textContent = display;
      if (event.textContent !== eventText) event.textContent = eventText;
    }

    function updateFlags() {
      byteValues.replaceChildren();
      values(byteValues, [
        ['Binary', binary(state.flags)],
        ['Decimal', state.flags],
        ['Hex', '0x' + state.flags.toString(16).padStart(2, '0').toUpperCase()]
      ]);
      changes.textContent = audioBlocked ? 'Audio is unavailable in this browser session.' : '';
      updateScene();
    }

    async function enableAudio() {
      try {
        const Context = window.AudioContext || window.webkitAudioContext;
        if (!Context) throw new Error('Audio unavailable');
        audio ??= new Context();
        await audio.resume();
        if (track.isConnected) cue('enabled');
      } catch {
        audioBlocked = true;
        if (track.isConnected) updateFlags();
      }
    }

    editableOctet(editorArea, () => state.flags, value => {
      const changed = state.flags ^ value;
      state.flags = value;
      const [name, , description] = flagGuide.find(([, weight]) => weight === changed);
      eventText = name + (has(changed) ? ' on. ' : ' off. ') + description;
      if (changed === flags.sound) {
        if (has(flags.sound)) void enableAudio();
        else if (audio?.state === 'running') void audio.suspend().catch(() => {});
      }
      updateFlags();
    }, 'Tap a named bit to toggle its flag', {
      bitLabels: flagGuide.map(([name, , description]) => ({name, description}))
    });

    function restart(message) {
      position = 0;
      nextHazard = 0;
      health = 6;
      outcome = '';
      remaining = 0;
      gatePassed = false;
      eventText = message;
      updateScene();
    }

    function endRun(result, message, sound) {
      outcome = result;
      remaining = 1.2;
      eventText = message;
      cue(sound);
    }

    function tick(now) {
      if (!track.isConnected) {
        if (audio && audio.state !== 'closed') void audio.close().catch(() => {});
        return;
      }
      const elapsed = lastTick === undefined ? 0 : Math.min(0.05, (now - lastTick) / 1000);
      lastTick = now;
      if (!has(flags.paused)) {
        if (outcome) {
          remaining -= elapsed;
          if (remaining <= 0) {
            restart('Back at the start with 6 health. The flags are unchanged.');
            cue('respawn');
          }
        } else {
          position = Math.min(100, position + elapsed * (has(flags.fast) ? 34 : 17));
          if (nextHazard < hazardPositions.length && position >= hazardPositions[nextHazard]) {
            nextHazard++;
            const damage = has(flags.invincible) ? 0 : has(flags.shield) ? 1 : 2;
            health = Math.max(0, health - damage);
            if (!health) {
              endRun('down', 'Out of health. The runner will respawn at the start.', 'hit');
            } else {
              eventText = damage ? 'Hit a hazard: lost ' + damage + ' health.' : 'Hit a hazard: invincibility prevented damage.';
              cue(damage ? 'hit' : 'absorbed');
            }
          }
          if (!outcome && !gatePassed && position >= gatePosition) {
            if (has(flags.key)) {
              gatePassed = true;
              eventText = 'The key opened the gate.';
            } else {
              position = gatePosition;
              endRun('blocked', 'Locked gate: the runner will restart. Turn on Key to open it.', 'blocked');
            }
          }
          if (!outcome && position >= 100) {
            finishes++;
            endRun('finished', 'Course complete. A new run will start shortly.', 'finish');
          }
        }
      }
      updateScene();
      requestAnimationFrame(tick);
    }

    updateFlags();
    requestAnimationFrame(tick);
  }

  const referenceBytes = [33, 117, 126];
  const vividColorBytes = [20, 217, 244];
  const interpretationTypes = [
    {key: 'numbers', header: 1, label: 'Unsigned numbers', description: 'Read each byte as an integer from 0 to 255.'},
    {key: 'ascii', header: 2, label: 'ASCII text', description: 'Look up each byte in the ASCII character table.'},
    {key: 'gray', header: 3, label: 'Grayscale', description: 'Read each byte as a separate pixel brightness: 0 is black and 255 is white.'},
    {key: 'rgb', header: 4, label: 'RGB color', description: 'Read the three bytes together as red, green, and blue for one pixel.'},
    {key: 'unknown', header: null, label: 'Unknown format', description: 'Keep the bytes as data. Do not guess how to decode them.'}
  ];
  const interpretationState = {
    record: 'explore',
    decoder: 'numbers',
    payloads: new Map()
  };
  const formatCases = [
    ['explore', 'Explore: no header', null],
    ['record-a', 'Record A', 3],
    ['record-b', 'Record B', 1],
    ['record-c', 'Record C', 4],
    ['record-d', 'Record D', 2],
    ['record-e', 'Record E', 255]
  ];
  const hexByte = byte => byte.toString(16).toUpperCase().padStart(2, '0');

  function renderInterpretation(api, editableOctet, swatch) {
    const {workspace, panel, values, button, addFeedback, feedback, mark} = api;
    const lesson = panel(
      'Same bytes, different meanings',
      'Bytes store patterns. The program decides how to read those patterns. A file format or protocol can tell it which decoder to use through a header: extra bytes that describe the data that follows.'
    );
    const state = interpretationState;
    const record = formatCases.find(([id]) => id === state.record);
    const exploration = record[2] === null;
    if (!state.payloads.has(record[0])) {
      state.payloads.set(record[0], [...referenceBytes]);
    }
    const bytes = state.payloads.get(record[0]);
    const modes = interpretationTypes.filter(type => !exploration || type.header !== null);

    function make(tag, text = '', className = '') {
      const el = document.createElement(tag);
      el.textContent = text;
      el.className = className;
      return el;
    }

    const label = make('label', 'Activity: ');
    const selector = make('select');
    formatCases.forEach(([id, title]) => selector.add(new Option(title, id, false, state.record === id)));
    selector.addEventListener('change', () => {
      state.record = selector.value;
      state.decoder = state.record === 'explore' ? 'numbers' : null;
      workspace.replaceChildren();
      renderInterpretation(api, editableOctet, swatch);
      workspace.querySelector('select').focus();
    });
    label.append(selector);
    lesson.append(label);

    const context = exploration
      ? 'Explore: choose different decoders for the same three bytes. You can also flip the bits and see how each decoder responds.'
      : 'Practice: use the one-byte header to choose a decoder. You can flip any payload bit to change the output; the header stays fixed.';
    lesson.append(make('p', context));
    if (!exploration) {
      lesson.append(make('p', 'Header: ' + binary(record[2]) + ' (hex ' + hexByte(record[2]) + ')', 'readout'));
    }

    const reference = make('details', '', 'cs-interpretation-reference');
    reference.open = !exploration;
    reference.append(
      make('summary', 'Reference: bit weights, ASCII, and header codes'),
      make('p', 'Bit weights, left to right: 128, 64, 32, 16, 8, 4, 2, 1. Add the weights under the 1s to get the unsigned value.'),
      make('p', 'A header is separate from the payload. These header codes belong to this lab’s fictional protocol; real formats have their own rules.')
    );
    const codes = make('ul');
    interpretationTypes.filter(type => type.header !== null).forEach(type => {
      codes.append(make('li', binary(type.header) + ' (hex ' + hexByte(type.header) + ') = ' + type.label));
    });
    reference.append(codes, make('p', 'Headers outside this list are unsupported.'));
    const lookupLabel = make('label', 'Look up an ASCII value (0–127): ');
    const lookup = make('input');
    lookup.type = 'number';
    lookup.min = '0';
    lookup.max = '127';
    const lookupResult = make('output', ' Try 33, 117, or 126 for the starter sample.');
    function ascii(byte) {
      if (byte === 32) return 'SPACE';
      if (byte >= 33 && byte <= 126) return String.fromCharCode(byte);
      if (byte === 127) return 'DEL';
      if (byte >= 128) return 'not ASCII';
      const special = {0: 'NUL', 9: 'TAB', 10: 'LF', 13: 'CR'};
      return special[byte] || 'control character';
    }
    lookup.addEventListener('input', () => {
      const entered = lookup.value.trim();
      const value = Number(entered);
      lookupResult.textContent = entered && Number.isInteger(value) && value >= 0 && value <= 127
        ? ' ' + binary(value) + ' (hex ' + hexByte(value) + ') → ' + ascii(value)
        : ' Enter a whole number from 0 to 127.';
    });
    lookupLabel.append(lookup);
    reference.append(lookupLabel, lookupResult);
    lesson.append(reference);

    const decoderBar = make('div', '', 'controls');
    decoderBar.setAttribute('role', 'group');
    decoderBar.setAttribute('aria-label', 'Choose an interpretation');
    const decoderButtons = new Map();
    modes.forEach(type => {
      const toggle = button(type.label, () => {
        state.decoder = type.key;
        refreshPreview();
      });
      decoderButtons.set(type.key, toggle);
      decoderBar.append(toggle);
    });
    lesson.append(decoderBar);

    const payload = make('div', '', 'cs-interpretation-payload');
    const preview = make('section', '', 'cs-interpretation-preview');
    preview.setAttribute('aria-label', 'Decoded preview');
    preview.setAttribute('aria-live', 'polite');
    lesson.append(payload, preview);
    const stream = make('section', '', 'cs-interpretation-stream');
    stream.setAttribute('aria-label', 'Full binary record');
    stream.setAttribute('aria-live', 'polite');

    function refreshBitStream() {
      const bitCount = exploration ? 24 : 32;
      const layout = exploration ? 'cs-interpretation-record' : 'cs-interpretation-record has-header';
      const live = make('div', '', layout + ' readout');
      const digits = make('code', '', 'cs-interpretation-record-bits');
      const labels = make('div', '', 'cs-interpretation-record-labels');
      if (!exploration) {
        digits.append(make('span', binary(record[2]), 'cs-interpretation-header'));
        labels.append(make('small', 'Reference byte: format header'));
      }
      digits.append(make('span', bytes.map(binary).join(' '), 'cs-interpretation-current'));
      labels.append(make('small', 'Payload bytes: the data being interpreted'));
      live.append(digits, labels);
      stream.replaceChildren(make('h3', 'Full bit stream (' + bitCount + ' bits)'), live);
    }

    const redraw = bytes.map((_, index) => editableOctet(
      payload,
      () => bytes[index],
      value => {
        bytes[index] = value;
        refreshPreview();
      },
      'Payload byte ' + (index + 1)
    ));

    function refreshPreview() {
      decoderButtons.forEach((toggle, key) => {
        const selected = key === state.decoder;
        toggle.setAttribute('aria-pressed', String(selected));
        toggle.classList.toggle('primary', selected);
      });
      refreshBitStream();
      preview.replaceChildren();
      const type = interpretationTypes.find(item => item.key === state.decoder);
      if (!type) {
        preview.append(make('p', 'Choose a decoder to preview an interpretation.'));
        return;
      }
      preview.append(make('h3', type.label), make('p', type.description));
      if (type.key === 'numbers') {
        values(preview, [['Byte 1', bytes[0]], ['Byte 2', bytes[1]], ['Byte 3', bytes[2]]]);
      } else if (type.key === 'ascii') {
        values(preview, bytes.map((byte, i) => ['Byte ' + (i + 1), ascii(byte)]));
      } else if (type.key === 'gray' || type.key === 'rgb') {
        const pixels = make('div', '', 'cs-interpretation-pixels');
        if (type.key === 'gray') {
          bytes.forEach(value => swatch(pixels, `rgb(${value}, ${value}, ${value})`, 'Grayscale brightness ' + value));
          preview.append(pixels);
          values(preview, bytes.map((byte, i) => ['Pixel ' + (i + 1), byte]));
        } else {
          const color = '#' + bytes.map(hexByte).join('');
          swatch(pixels, color, 'One RGB pixel ' + color);
          preview.append(pixels);
          values(preview, [['Red', bytes[0]], ['Green', bytes[1]], ['Blue', bytes[2]], ['Hex color', color]]);
        }
      }
    }

    const actions = make('div', '', 'controls');
    function setPayload(sample) {
      sample.forEach((value, index) => { bytes[index] = value; });
      redraw.forEach(update => update());
      refreshPreview();
    }

    actions.append(button('Reset payload', () => setPayload(referenceBytes)));
    if (exploration) {
      actions.append(button('Try vivid cyan bytes', () => setPayload(vividColorBytes)));
    } else {
      actions.append(button('Check header interpretation', () => {
        if (!state.decoder) {
          feedback('Choose an interpretation first.');
          return;
        }
        const correct = interpretationTypes.find(type => type.header === record[2]);
        const expected = correct?.key ?? 'unknown';
        if (state.decoder !== expected) {
          feedback('That interpretation can show a preview, but it does not match the header. Check the format reference.');
          return;
        }
        const index = formatCases.indexOf(record) - 1;
        const header = binary(record[2]);
        const answer = correct?.label ?? 'Unsupported format';
        mark(index, 'Read the header ' + header + ' as ' + answer + '.');
        feedback(correct
          ? 'Correct. The header specifies ' + answer + '. Editing the payload changes the output, but does not change which decoder the header specifies.'
          : 'Correct. This header has no defined decoder, so the program should report an unsupported format.', true);
      }, true));
    }
    lesson.append(actions);
    addFeedback(lesson, exploration ? 'Try switching interpretations without changing any bits.' : 'Check your decoder against the header.');
    lesson.append(stream);
    workspace.append(lesson);
    refreshPreview();
  }

  function render(mode, api) {
    const {workspace, panel, editor, values, button, addFeedback, feedback, mark} = api;
    const refresh = () => renderAgain();
    function renderAgain() {
      workspace.replaceChildren();
      render(mode, api);
    }
    function controls(parent, buttons) {
      const bar = document.createElement('div');
      bar.className = 'controls';
      buttons.forEach(([label, fn]) => bar.append(button(label, fn)));
      parent.append(bar);
    }
    function slider(parent, label, value, max, update) {
      const wrap = document.createElement('label');
      wrap.textContent = label + ': ' + value;
      const range = document.createElement('input');
      range.type = 'range'; range.min = '0'; range.max = String(max); range.value = String(value);
      range.addEventListener('input', () => { update(Number(range.value)); refresh(); });
      wrap.append(range); parent.append(wrap);
    }
    function swatch(parent, color, description) {
      const square = document.createElement('div');
      square.className = 'cs-binary-swatch';
      square.style.backgroundColor = color;
      square.setAttribute('role', 'img'); square.setAttribute('aria-label', description);
      parent.append(square);
    }
    function editableOctet(parent, read, write, label, options = {}) {
      const holder = document.createElement('div');
      parent.append(holder);
      function redraw(focusIndex = -1) {
        holder.replaceChildren();
        editor(holder, read(), value => {
          const previous = Array.from(holder.querySelectorAll('button'));
          const index = previous.indexOf(document.activeElement);
          write(value);
          redraw(index);
        }, label, {showValue: false, ...options});
        if (focusIndex >= 0) holder.querySelectorAll('button')[focusIndex].focus();
      }
      redraw();
      return redraw;
    }
    if (mode === 'interpretation') {
      renderInterpretation(api, editableOctet, swatch);
    } else if (mode === 'bitmap') {
      const p = panel(
        'Eight-by-eight monochrome bitmap',
        'Toggle the 0s and 1s. Each bit changes the pixel in the same row and column of the preview.'
      );
      const layout = document.createElement('div');
      layout.className = 'cs-bitmap-workspace';
      const bitSide = document.createElement('section');
      bitSide.className = 'cs-bitmap-bits';
      const previewSide = document.createElement('section');
      const bitHeading = document.createElement('h3');
      bitHeading.textContent = 'Editable bits';
      const previewHeading = document.createElement('h3');
      previewHeading.textContent = 'Pixel image';
      const legend = document.createElement('p');
      legend.className = 'muted';
      legend.textContent = '0 = black · 1 = white';
      const image = document.createElement('div');
      image.className = 'cs-bitmap-image';
      image.setAttribute('role', 'img');
      const pixels = Array.from({length: 64}, () => document.createElement('span'));
      image.append(...pixels);
      previewSide.append(previewHeading, image, legend);
      bitSide.append(bitHeading);
      function updateImage() {
        const rows = state.bitmap.map(binary);
        rows.join('').split('').forEach((bit, index) => {
          pixels[index].classList.toggle('lit', bit === '1');
        });
        image.setAttribute('aria-label', 'Monochrome image. Pixel rows: ' + rows.join(', '));
      }
      const redrawRows = state.bitmap.map((_, index) => editableOctet(
        bitSide,
        () => state.bitmap[index],
        value => {
          state.bitmap[index] = value;
          updateImage();
          feedback('Image updated. Check your work when you are ready.', true);
        },
        'Row ' + (index + 1)
      ));
      updateImage();
      layout.append(bitSide, previewSide);
      p.append(layout);
      const challenge = document.createElement('p');
      challenge.className = 'readout';
      challenge.textContent = 'Challenge: build 10101010 in row 1 and its inverse in row 2.';
      p.append(challenge);
      values(p, [['1-bit image', '8 bytes'], ['8-bit grayscale', '64 bytes'], ['24-bit RGB', '192 bytes']]);
      controls(p, [
        ['Clear image', () => {
          state.bitmap.fill(0);
          redrawRows.forEach(redraw => redraw());
          updateImage();
          feedback('All pixels are black. Start again when ready.', true);
        }],
        ['Check image', () => {
          const first = state.bitmap[0] === 170;
          const second = state.bitmap[1] === 85;
          if (state.bitmap.some(Boolean)) mark(0, 'Set bits and produced visible pixels');
          if (first) mark(1, 'Built row 1 as 10101010');
          if (second) mark(2, 'Built the inverse pattern in row 2');
          if (first && second) {
            feedback('Correct. The first two rows alternate in opposite directions. Each row stores one byte.', true);
          } else {
            const rows = [!first && 'row 1', !second && 'row 2'].filter(Boolean);
            feedback('Check ' + rows.join(' and ') + '. The first row starts with a white pixel; the second starts with a black pixel.');
          }
        }]
      ]);
      addFeedback(p);
      workspace.append(p);
    } else if (mode === 'grayscale') {
      const p = panel('One byte controls brightness', 'Zero is black, 255 is white, and values between them produce shades of gray.');
      const v = state.grayscale;
      swatch(p, `rgb(${v}, ${v}, ${v})`, `Grayscale brightness ${v}`);
      editor(p, v, value => { state.grayscale = value; refresh(); }, 'Grayscale byte');
      slider(p, 'Brightness', v, 255, value => { state.grayscale = value; });
      values(p, [['Binary', binary(v)], ['Decimal', v], ['Hexadecimal', '0x' + v.toString(16).padStart(2, '0').toUpperCase()]]);
      controls(p, [['Black', () => {state.grayscale = 0; refresh();}], ['White', () => {state.grayscale = 255; refresh();}], ['Middle gray', () => {state.grayscale = 128; refresh();}], ['Check', () => {
        if (v === 0) mark(0, 'Constructed black');
        if (v === 255) mark(1, 'Constructed white');
        if (v === 128) mark(2, 'Constructed middle gray');
        feedback('Brightness ' + v + ' corresponds to ' + binary(v) + '.', true);
      }]]);
      addFeedback(p); workspace.append(p);
    } else if (mode === 'rgb') {
      const p = panel('Three bytes make a color', 'RGB uses independent red, green, and blue channels, each from 0 to 255.');
      const c = state.rgb;
      swatch(p, `rgb(${c.join(',')})`, `RGB color ${c.join(', ')}`);
      ['Red', 'Green', 'Blue'].forEach((name, i) => {
        editor(p, c[i], value => {state.rgb[i] = value; refresh();}, name);
      });
      values(p, [['RGB', c.join(', ')], ['Hex', '#' + c.map(v => v.toString(16).padStart(2, '0')).join('').toUpperCase()], ['Bits per pixel', 24]]);
      controls(p, [
        ['Black', () => { state.rgb = [0, 0, 0]; refresh(); }],
        ['Red', () => { state.rgb = [255, 0, 0]; refresh(); }],
        ['Cyan', () => { state.rgb = [0, 255, 255]; refresh(); }],
        ['White', () => { state.rgb = [255, 255, 255]; refresh(); }],
        ['Check', () => {
          if (c.join(',') === '255,0,0') mark(0, 'Constructed red');
          if (c.join(',') === '0,255,255') mark(1, 'Constructed cyan');
          if (c.join(',') === '255,255,255') mark(2, 'Constructed white');
          feedback('RGB ' + c.join(', ') + ' uses three 8-bit channels.', true);
        }]
      ]);
      addFeedback(p); workspace.append(p);
    } else if (mode === 'segments') {
      const p = panel('Eight-bit segment controller', 'Bits 0–6 control segments a–g; bit 7 controls the decimal point.');
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '0 0 120 140'); svg.classList.add('cs-segment-display');
      const lines = [[28,12,72,12],[79,19,79,58],[79,72,79,111],[28,118,72,118],[21,72,21,111],[21,19,21,58],[28,65,72,65]];
      lines.forEach((coords, i) => {
        const line = document.createElementNS(svg.namespaceURI, 'line');
        ['x1','y1','x2','y2'].forEach((name, j) => line.setAttribute(name, coords[j]));
        line.setAttribute('stroke', state.segments & (1 << i) ? '#ff5959' : '#3b3037');
        line.setAttribute('stroke-width', '9'); line.setAttribute('stroke-linecap', 'round'); svg.append(line);
      });
      const dot = document.createElementNS(svg.namespaceURI, 'circle');
      dot.setAttribute('cx', '101'); dot.setAttribute('cy', '116'); dot.setAttribute('r', '5');
      dot.setAttribute('fill', state.segments & 128 ? '#ff5959' : '#3b3037'); svg.append(dot); p.append(svg);
      editor(p, state.segments, value => {state.segments = value; refresh();}, 'Segments (bit 7 = decimal point)');
      values(p, [['Bit pattern', binary(state.segments)], ['Digit', digitPatterns.indexOf(state.segments & 127) < 0 ? 'Custom' : digitPatterns.indexOf(state.segments & 127)], ['Decimal point', state.segments & 128 ? 'On' : 'Off']]);
      controls(p, [['Show 2', () => {state.segments = digitPatterns[2]; refresh();}], ['Show 8', () => {state.segments = digitPatterns[8]; refresh();}], ['Toggle decimal point', () => {state.segments ^= 128; refresh();}], ['Check', () => {
        if ((state.segments & 127) === digitPatterns[2]) mark(0, 'Displayed 2');
        if ((state.segments & 127) === digitPatterns[8]) mark(1, 'Displayed 8');
        if (state.segments & 128) mark(2, 'Enabled decimal point');
        feedback('Every segment corresponds to a distinct bit.', true);
      }]]);
      addFeedback(p); workspace.append(p);
    } else if (mode === 'flags') {
      renderFlagRunner(api, editableOctet);
    } else if (mode === 'gates') {
      const p = panel('Logic gate truth table', 'Change inputs and compare the outputs of common Boolean gates.');
      const a = state.gateA; const b = state.gateB;
      const and = a & b; const or = a | b; const xor = a ^ b;
      controls(p, [['Toggle A: ' + a, () => {state.gateA ^= 1; refresh();}], ['Toggle B: ' + b, () => {state.gateB ^= 1; refresh();}]]);
      values(p, [['A', a], ['B', b], ['AND', and], ['OR', or], ['XOR', xor], ['NOT A', a ^ 1], ['Half-adder sum', xor], ['Half-adder carry', and]]);
      const table = document.createElement('div'); table.className = 'cs-byte-rows';
      ['A B | AND OR XOR | SUM CARRY', '0 0 |  0   0   0  |  0    0', '0 1 |  0   1   1  |  1    0', '1 0 |  0   1   1  |  1    0', '1 1 |  1   1   0  |  0    1'].forEach(line => {
        const code = document.createElement('code'); code.textContent = line; table.append(code);
      }); p.append(table);
      controls(p, [['Check', () => {
        if (and === 1) mark(0, 'Verified AND = 1');
        if (xor === 1) mark(1, 'Verified XOR = 1');
        if (a === 1 && b === 1 && xor === 0 && and === 1) mark(2, 'Verified half-adder sum 0 and carry 1');
        feedback('A half-adder uses XOR for sum and AND for carry.', true);
      }]]);
      addFeedback(p); workspace.append(p);
    } else if (mode === 'clock') {
      const p = panel(
        'Binary clock and binary-coded decimal',
        'Set the time using only the bits. Ordinary binary encodes each whole number. BCD encodes the tens and ones digits separately, using four bits per digit.'
      );
      const label = document.createElement('label');
      label.textContent = 'Encoding: ';
      const picker = document.createElement('select');
      picker.add(new Option('Ordinary binary', 'binary', false, state.clockMode === 'binary'));
      picker.add(new Option('Binary-coded decimal (BCD)', 'bcd', false, state.clockMode === 'bcd'));
      picker.addEventListener('change', () => {
        state.clockMode = picker.value;
        refresh();
        workspace.querySelector('select').focus();
      });
      label.append(picker);
      p.append(label);
      const encoding = state.clockMode;
      const bytes = state.clock[encoding];
      const target = [13, 42, 5];
      const limits = [23, 59, 59];
      const names = ['Hours', 'Minutes', 'Seconds'];
      const challenge = document.createElement('p');
      challenge.className = 'readout';
      challenge.textContent = 'Target time: 13:42:05';
      const current = document.createElement('p');
      current.className = 'readout';
      current.setAttribute('aria-live', 'polite');
      p.append(challenge, current);

      function decode(value, index) {
        const tens = value >> 4;
        const ones = value & 15;
        if (encoding === 'bcd' && (tens > 9 || ones > 9)) return null;
        const decoded = encoding === 'bcd' ? 10 * tens + ones : value;
        return decoded <= limits[index] ? decoded : null;
      }

      function updateClock() {
        const output = bytes.map((value, index) => {
          const decoded = decode(value, index);
          return decoded === null ? '––' : String(decoded).padStart(2, '0');
        });
        current.textContent = 'Your time: ' + output.join(':');
        if (output.includes('––')) {
          current.textContent += encoding === 'bcd'
            ? ' (check that each digit is 0–9 and the time is in range)'
            : ' (hours: 0–23; minutes and seconds: 0–59)';
        }
      }

      if (encoding === 'bcd') {
        const guide = document.createElement('p');
        guide.className = 'muted';
        guide.textContent = 'For each row, bits 1–4 encode the tens digit and bits 5–8 encode the ones digit. In each group, the weights are 8, 4, 2, 1.';
        p.append(guide);
      }
      const editorArea = document.createElement('div');
      editorArea.className = encoding === 'bcd' ? 'cs-clock-bcd' : 'cs-clock-binary';
      const redrawRows = names.map((name, index) => editableOctet(
        editorArea,
        () => bytes[index],
        value => {
          bytes[index] = value;
          updateClock();
          feedback('Clock updated. Check your work when ready.', true);
        },
        name
      ));
      p.append(editorArea);
      updateClock();
      controls(p, [
        ['Clear bits', () => {
          bytes.fill(0);
          redrawRows.forEach(redraw => redraw());
          updateClock();
          feedback('All three bytes are reset to zero in this encoding.', true);
        }],
        ['Check time', () => {
          const different = names.filter((_, index) => decode(bytes[index], index) !== target[index]);
          if (different.length) {
            feedback('Recheck: ' + different.join(', ') + '.');
            return;
          }
          const name = encoding === 'bcd' ? 'BCD' : 'ordinary binary';
          mark(encoding === 'bcd' ? 1 : 0, 'Encoded 13:42:05 in ' + name + ': ' + bytes.map(binary).join(' '));
          feedback('Correct: 13:42:05 in ' + name + '. Compare these three bytes with the other encoding.', true);
        }]
      ]);
      addFeedback(p);
      workspace.append(p);
    }
  }
  window.CSBinaryApplications = Object.freeze({
    render,
    renderers: Object.fromEntries(['bitmap','grayscale','rgb','segments','flags','gates','clock','interpretation'].map(mode => [mode, true]))
  });
})();
