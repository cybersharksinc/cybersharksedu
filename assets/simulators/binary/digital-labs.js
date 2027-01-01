/* Cybersharks Digital Representation Walk labs. Shared across five scenarios. */
(() => {
  'use strict';
  const mode = document.body.dataset.sim;
  const workspace = document.querySelector('#workspace');
  const objectiveRoot = document.querySelector('#objectives');
  const completed = new Set();
  const evidence = [];
  const started = new Date().toISOString();
  let hints = 0;
  let a = 0;
  let b = 0;
  let op = 'and';
  let message = '';
  let sentBackspace = false;
  let transmitted = [];
  let ip = [0, 0, 0, 0];
  let target = [172, 16, 24, 137];
  let prefix = 24;
  let showSolution = false;
  let challenge = false;
  let challengeIndex = 0;
  const addressChallenges = [[172, 16, 24, 137], [192, 168, 10, 77], [10, 20, 33, 129], [203, 0, 113, 45]];
  const subnetChallenges = [{ ip: [192, 168, 10, 77], prefix: 27 }, { ip: [172, 16, 18, 42], prefix: 20 }, { ip: [10, 20, 30, 130], prefix: 26 }];
  const octets = value => value.join('.');
  const byId = id => document.getElementById(id);
  const ascii = value => value >= 32 && value <= 126 ? String.fromCharCode(value) : ({8: 'BS', 9: 'TAB', 10: 'LF', 13: 'CR', 127: 'DEL'}[value] || 'CONTROL');
  const mask = n => Array.from({length: 4}, (_, i) => {
    const bits = Math.max(0, Math.min(8, n - i * 8));
    return bits === 0 ? 0 : 256 - 2 ** (8 - bits);
  });
  const net = (address, n) => address.map((value, i) => value & mask(n)[i]);
  const broad = (address, n) => address.map((value, i) => (value & mask(n)[i]) | (255 ^ mask(n)[i]));
  const first = (address, n) => n === 32 ? address : n === 31 ? net(address, n) : addOne(net(address, n));
  const last = (address, n) => n >= 31 ? broad(address, n) : subtractOne(broad(address, n));
  function addOne(address) {
    const result = [...address];
    for (let i = 3; i >= 0; i--) { result[i] = (result[i] + 1) % 256; if (result[i] !== 0) break; }
    return result;
  }
  function subtractOne(address) {
    const result = [...address];
    for (let i = 3; i >= 0; i--) { result[i] = (result[i] + 255) % 256; if (result[i] !== 255) break; }
    return result;
  }
  const addresses = n => 2 ** (32 - n);
  const usable = n => n === 32 ? 1 : n === 31 ? 2 : Math.max(0, addresses(n) - 2);
  function mark(index, description) {
    if (completed.has(index)) return;
    completed.add(index);
    evidence.push({time: new Date().toISOString(), objective: index + 1, description});
    drawObjectives();
  }
  function feedback(message, good = false) {
    const el = byId('feedback');
    if (el) { el.textContent = message; el.className = 'feedback ' + (good ? 'good' : 'bad'); }
  }
  function panel(title, content = '') {
    const el = document.createElement('div');
    el.className = 'panel';
    const h = document.createElement('h2');
    h.textContent = title;
    el.append(h);
    if (content) { const p = document.createElement('p'); p.className = 'muted'; p.textContent = content; el.append(p); }
    return el;
  }
  function button(text, callback, primary = false) {
    const el = document.createElement('button');
    el.type = 'button';
    el.textContent = text;
    if (primary) el.className = 'primary';
    el.addEventListener('click', callback);
    return el;
  }
  function addFeedback(parent, initial = 'Use the bit editor, then check your work.') {
    const el = document.createElement('p');
    el.id = 'feedback';
    el.className = 'feedback';
    el.setAttribute('role', 'status');
    el.textContent = initial;
    parent.append(el);
  }
  function editor(parent, value, update, label, options = {}) {
    parent.append(window.CSBinary.octetEditor(value, update, {label, ...options}));
  }
  function values(parent, items) {
    const grid = document.createElement('div');
    grid.className = 'grid-values';
    items.forEach(([label, value]) => {
      const el = document.createElement('div');
      el.className = 'value';
      const small = document.createElement('small'); small.textContent = label;
      const strong = document.createElement('strong'); strong.textContent = String(value);
      el.append(small, strong); grid.append(el);
    });
    parent.append(grid);
  }
  function input(parent, label, value, change, type = 'number') {
    const wrap = document.createElement('label');
    wrap.textContent = label;
    const field = document.createElement('input');
    field.type = type;
    field.value = value;
    if (type === 'number') { field.min = '0'; field.max = '255'; }
    field.addEventListener('change', () => change(field.value));
    wrap.append(field); parent.append(wrap);
    return field;
  }
  function renderNumbers() {
    const p = panel('Build a byte', 'Toggle the eight bits. The same value appears in four numeral systems.');
    editor(p, a, v => {a = v; render();}, 'Current byte');
    values(p, [['Binary', window.CSBinary.format(a)], ['Decimal', a], ['Octal', '0o' + a.toString(8)], ['Hexadecimal', '0x' + a.toString(16).toUpperCase().padStart(2, '0')]]);
    const controls = document.createElement('div'); controls.className = 'controls';
    controls.append(button('Check decimal 10', () => { if (a === 10) { mark(0, 'Built decimal 10'); feedback('Correct: 00001010 = 8 + 2.', true); } else feedback('Try combining the 8 and 2 place values.'); }));
    controls.append(button('Check hex AF', () => { if (a === 175) {mark(1, 'Built hex AF'); feedback('Correct: 10101111 = 0xAF.', true);} else feedback('AF means 10 sixteens plus 15 ones.'); }));
    controls.append(button('Check octal 65', () => { if (a === 53) {mark(2, 'Built octal 65'); feedback('Correct: 53 decimal = 0o65.', true);} else feedback('Octal 65 means 6 eights + 5 ones.'); }));
    p.append(controls); addFeedback(p); workspace.append(p);
  }
  function renderAscii() {
    const p = panel('Encode and transmit ASCII', 'Toggle bits, then transmit the byte. Only standard ASCII values are accepted.');
    editor(p, a, v => {a = v; render();}, 'ASCII byte');
    values(p, [['Binary', window.CSBinary.format(a)], ['Decimal', a], ['Hex', '0x' + a.toString(16).toUpperCase().padStart(2, '0')], ['ASCII', a < 128 ? ascii(a) : 'Outside ASCII']]);
    const controls = document.createElement('div'); controls.className = 'controls';
    controls.append(button('Transmit byte', () => {
      if (a > 127) { feedback('ASCII uses values 0–127; this is outside standard ASCII.'); return; }
      if (a === 8) { message = message.slice(0, -1); sentBackspace = true; transmitted.push({byte: a, action: 'Backspace'}); mark(2, 'Transmitted binary Backspace'); }
      else if (a >= 32 && a <= 126) { message += String.fromCharCode(a); transmitted.push({byte: a, action: 'Character ' + ascii(a)}); if (a === 65) mark(0, 'Transmitted capital A'); if (/[A-Za-z]{3}/.test(message)) mark(1, 'Built a three-letter word'); }
      else { transmitted.push({byte: a, action: 'Control code ' + ascii(a)}); }
      render(); feedback('Transmitted ' + window.CSBinary.format(a) + '. Check the message buffer.', true);
    }, true));
    controls.append(button('Reset message', () => {message = ''; transmitted = []; render();}));
    p.append(controls);
    const buffer = document.createElement('div'); buffer.className = 'readout'; buffer.id = 'message'; buffer.textContent = message || '_(empty)'; p.append(buffer);
    const note = document.createElement('p'); note.className = 'muted'; note.textContent = 'Backspace (decimal 8 / binary 00001000) removes the last displayed character in this simulator. DEL (127) is a different control code.'; p.append(note);
    addFeedback(p); workspace.append(p);
    const ref = panel('ASCII reference (lookup only)', 'Reference entries do not set the bits for you.');
    const list = document.createElement('div'); list.className = 'reference';
    [8, 9, 10, 13, 32, 33, 48, 49, 50, 63, ...Array.from({length: 26}, (_, i) => i + 65), ...Array.from({length: 26}, (_, i) => i + 97), 127].forEach(n => {const s = document.createElement('span'); s.textContent = `${n}: ${ascii(n)} (${window.CSBinary.format(n)})`; list.append(s);});
    ref.append(list); workspace.append(ref);
  }
  function calculate() {
    return op === 'and' ? a & b : op === 'or' ? a | b : op === 'xor' ? a ^ b : op === 'not' ? (~a) & 255 : op === 'left' ? (a << Math.min(b, 31)) & 255 : a >> Math.min(b, 31);
  }
  function renderBitwise() {
    const p = panel('Bitwise calculator', 'Click bits in A or B. The result is displayed as an eight-bit value.');
    editor(p, a, v => {a = v; render();}, 'Operand A');
    editor(p, b, v => {b = v; render();}, 'Operand B / shift count');
    const controls = document.createElement('div'); controls.className = 'controls';
    const label = document.createElement('label'); label.textContent = 'Operation';
    const select = document.createElement('select');
    [['and', 'AND &'], ['or', 'OR |'], ['xor', 'XOR ^'], ['not', 'NOT ~A (8-bit)'], ['left', 'Left shift <<'], ['right', 'Right shift >>']].forEach(([v, t]) => {const option = document.createElement('option'); option.value = v; option.textContent = t; select.append(option);});
    select.value = op; select.addEventListener('change', () => {op = select.value; render();}); label.append(select); controls.append(label);
    controls.append(button('Load 12 and 10', () => {a = 12; b = 10; render();}));
    p.append(controls);
    const result = calculate();
    values(p, [['A', a], ['B', b], ['Result decimal', result], ['Result binary', window.CSBinary.format(result)]]);
    editor(p, result, () => {}, 'Result (read-only)');
    p.querySelectorAll('.octet:last-of-type button.bit').forEach(btn => btn.disabled = true);
    const checks = document.createElement('div'); checks.className = 'controls';
    checks.append(button('Check AND objective', () => {if (a === 12 && b === 10 && op === 'and' && result === 8) {mark(0, 'Verified 12 AND 10 = 8'); feedback('Correct: 1100 AND 1010 = 1000.', true);} else feedback('Set A=12, B=10, and choose AND.');}));
    checks.append(button('Check XOR objective', () => {if (a === 12 && b === 10 && op === 'xor' && result === 6) {mark(1, 'Verified 12 XOR 10 = 6'); feedback('Correct: 1100 XOR 1010 = 0110.', true);} else feedback('Set A=12, B=10, and choose XOR.');}));
    checks.append(button('Check NOT objective', () => {if (op === 'not' && result === ((~a) & 255)) {mark(2, 'Explored fixed-width NOT'); feedback(`8-bit NOT of ${a} is ${result}. Python ~${a} is ${~a}; masking with 255 gives ${result}.`, true);} else feedback('Choose NOT A to compare Python NOT and 8-bit NOT.');}));
    p.append(checks); addFeedback(p); workspace.append(p);
  }
  function renderIp() {
    const p = panel('IPv4 binary editor', 'Use Free exploration or a generated decimal-to-binary challenge.');
    const controls = document.createElement('div'); controls.className = 'controls';
    controls.append(button(challenge ? 'Switch to free exploration' : 'Start decimal → binary challenge', () => {challenge = !challenge; if (challenge) ip = [0,0,0,0]; render();}));
    controls.append(button('Next challenge', () => {challengeIndex = (challengeIndex + 1) % addressChallenges.length; target = [...addressChallenges[challengeIndex]]; ip = [0,0,0,0]; challenge = true; render();}));
    p.append(controls);
    if (challenge) {const t = document.createElement('p'); t.className = 'readout'; t.textContent = 'Target decimal address: ' + octets(target); p.append(t);}
    ip.forEach((v, i) => editor(p, v, value => {ip[i] = value; render();}, 'Octet ' + (i+1), {prefix, octetIndex: i}));
    values(p, [['Address', octets(ip)], ['Prefix', '/' + prefix], ['Subnet mask', octets(mask(prefix))], ['Network', octets(net(ip,prefix))], ['Broadcast', octets(broad(ip,prefix))]]);
    const slider = document.createElement('input'); slider.type = 'range'; slider.min = '0'; slider.max = '32'; slider.value = String(prefix); slider.addEventListener('input', () => {prefix = +slider.value; render();});
    const slabel = document.createElement('label'); slabel.textContent = 'CIDR /' + prefix; slabel.append(slider); p.append(slabel);
    const legend = document.createElement('p'); legend.className = 'muted'; legend.textContent = `First ${prefix} bits = network (lime when set). Remaining ${32-prefix} bits = host (purple when set).`; p.append(legend);
    const checks = document.createElement('div'); checks.className = 'controls';
    checks.append(button('Check decimal → binary', () => {if (challenge && ip.every((v,i) => v === target[i])) {mark(0, 'Constructed target IPv4 address'); feedback('Correct: all four binary octets match the decimal target.', true);} else feedback('Match all four target octets using the bit weights.');}));
    checks.append(button('Check /26 mask', () => {if (prefix === 26) {mark(1, 'Verified /26 = 255.255.255.192'); feedback('Correct: /26 is 255.255.255.192.', true);} else feedback('Set the prefix to 26 and inspect the mask.');}));
    checks.append(button('Check network/host split', () => {if (prefix === 26) {mark(2, 'Identified 26 network and 6 host bits'); feedback('Correct: 26 network bits and 6 host bits.', true);} else feedback('Try /26 and count the remaining bits.');}));
    p.append(checks); addFeedback(p); workspace.append(p);
  }
  const subnetModes = {
    explore: 'Explore with slider',
    bits: 'Decimal → Network bits',
    convert: 'Binary → Decimal and CIDR'
  };
  const subnetState = {
    mode: 'explore',
    prefix: 20,
    practice: {
      bits: {round: 0, octets: [0, 0, 0, 0]},
      convert: {round: 0, decimal: '', cidr: ''}
    }
  };

  function resetSubnetHint() {
    hints = 0;
    byId('hint').textContent = 'Try the task first.';
  }

  function renderSubnet() {
    const current = subnetState.mode;
    const p = panel('Subnet masks and CIDR');
    const modeLabel = document.createElement('label');
    modeLabel.textContent = 'Activity: ';
    const picker = document.createElement('select');
    for (const [key, name] of Object.entries(subnetModes)) {
      picker.add(new Option(name, key, false, key === current));
    }
    picker.addEventListener('change', () => {
      subnetState.mode = picker.value;
      resetSubnetHint();
      render();
      workspace.querySelector('select').focus();
    });
    modeLabel.append(picker);
    p.append(modeLabel);

    if (current === 'explore') {
      renderSubnetExplorer(p);
    } else {
      renderSubnetPractice(p, current);
    }
    workspace.append(p);
  }

  function renderSubnetExplorer(p) {
    const description = document.createElement('p');
    description.className = 'muted';
    description.textContent = 'Move the slider to see how the prefix, mask, and network/host boundary change together.';
    const label = document.createElement('label');
    const caption = document.createElement('span');
    const slider = document.createElement('input');
    const preview = document.createElement('div');
    slider.type = 'range';
    slider.min = '0';
    slider.max = '32';
    slider.value = subnetState.prefix;
    function refresh() {
      const prefix = subnetState.prefix;
      caption.textContent = 'CIDR prefix /' + prefix;
      preview.replaceChildren();
      mask(prefix).forEach((value, index) => {
        editor(preview, value, () => {}, 'Mask octet ' + (index + 1), {
          prefix, octetIndex: index, readOnly: true
        });
      });
      values(preview, [
        ['Dotted-decimal mask', octets(mask(prefix))],
        ['Network bits', prefix],
        ['Host bits', 32 - prefix],
        ['Total addresses', addresses(prefix)],
        ['Usable hosts (ordinary subnet)', prefix <= 30 ? usable(prefix) : 'Special /31 or /32']
      ]);
    }
    slider.addEventListener('input', () => {
      subnetState.prefix = Number(slider.value);
      refresh();
      mark(0, 'Explored the /' + subnetState.prefix + ' network/host boundary');
    });
    label.append(caption, slider);
    p.append(description, label, preview);
    refresh();
  }

  function renderSubnetPractice(p, current) {
    const progress = subnetState.practice[current];
    const prefixes = scenario.practice[current].prefixes;
    const targetPrefix = prefixes[progress.round];
    const expectedOctets = mask(targetPrefix);
    const expected = octets(expectedOctets);
    const instructions = document.createElement('p');
    instructions.className = 'muted';
    const prompt = document.createElement('p');
    prompt.className = 'readout';
    const controls = document.createElement('div');
    controls.className = 'controls';
    controls.append(button('Next challenge', () => {
      progress.round = (progress.round + 1) % prefixes.length;
      progress.octets = [0, 0, 0, 0];
      progress.decimal = '';
      progress.cidr = '';
      resetSubnetHint();
      render();
      workspace.querySelector('select').focus();
    }));
    p.append(instructions, prompt);
    if (current === 'bits') {
      instructions.textContent = 'Set only the network bits to 1. Leave host bits at 0, then check your work.';
      prompt.textContent = 'Decimal mask: ' + expected;
      const editorArea = document.createElement('div');
      progress.octets.forEach((_, index) => {
        const row = document.createElement('div');
        function refresh(focusIndex = -1) {
          row.replaceChildren();
          editor(row, progress.octets[index], value => {
            const buttons = Array.from(row.querySelectorAll('button'));
            progress.octets[index] = value;
            refresh(buttons.indexOf(document.activeElement));
          }, 'Octet ' + (index + 1), {showValue: false});
          if (focusIndex >= 0) row.querySelectorAll('button')[focusIndex].focus();
        }
        refresh();
        editorArea.append(row);
      });
      p.append(editorArea);
      controls.prepend(button('Check network bits', () => {
        const bits = progress.octets.map(window.CSBinary.format).join('');
        if (bits.includes('01')) {
          feedback('A subnet mask begins with a single run of 1s. A 1 cannot appear after a 0.');
        } else if (octets(progress.octets) !== expected) {
          feedback('The 1s are contiguous, but the boundary does not match the given mask. Recheck each octet.');
        } else {
          mark(1, 'Marked the network bits for ' + expected);
          feedback('Correct. Your selected bits make ' + expected + ', or /' + targetPrefix + '.', true);
        }
      }, true));
    } else {
      instructions.textContent = 'Convert each 8-bit group to decimal. Then enter the CIDR prefix for the entire mask.';
      prompt.textContent = expectedOctets.map(window.CSBinary.format).join('.');
      const answers = document.createElement('form');
      answers.className = 'controls';
      const decimal = input(answers, 'Dotted-decimal mask', progress.decimal, () => {}, 'text');
      const cidr = input(answers, 'CIDR prefix', progress.cidr, () => {}, 'text');
      decimal.autocomplete = 'off';
      cidr.autocomplete = 'off';
      decimal.addEventListener('input', () => { progress.decimal = decimal.value; });
      cidr.addEventListener('input', () => { progress.cidr = cidr.value; });
      function check() {
        const decimalCorrect = decimal.value.trim() === expected;
        const prefixText = cidr.value.trim().replace(/^\//, '');
        const cidrCorrect = /^\d{1,2}$/.test(prefixText) && Number(prefixText) === targetPrefix;
        if (decimalCorrect && cidrCorrect) {
          mark(2, 'Converted ' + prompt.textContent + ' to ' + expected + ' and /' + targetPrefix);
          feedback('Correct. The mask is ' + expected + ' and the prefix is /' + targetPrefix + '.', true);
        } else if (decimalCorrect) {
          feedback('Decimal mask correct. Recount the 1s across all four octets for the prefix.');
        } else if (cidrCorrect) {
          feedback('CIDR prefix correct. Recheck the value of each group of eight bits.');
        } else {
          feedback('Recheck the decimal value of each octet and the total number of 1s.');
        }
      }
      answers.addEventListener('submit', event => {
        event.preventDefault();
        check();
      });
      const submit = button('Check both answers', () => {}, true);
      submit.type = 'submit';
      answers.append(submit);
      p.append(answers);
    }
    p.append(controls);
    addFeedback(p, 'Check your work when you are ready.');
  }

  const renderers = {...window.CSBinaryApplications.renderers, numbers: renderNumbers, ascii: renderAscii, bitwise: renderBitwise, ipv4: renderIp, subnet: renderSubnet};
  let scenario;
  function drawObjectives() {
    objectiveRoot.replaceChildren();
    scenario.objectives.forEach((title, i) => {
      const row = document.createElement('div'); row.className = 'objective ' + (completed.has(i) ? 'done' : '');
      row.textContent = (completed.has(i) ? '✓ ' : '○ ') + title; objectiveRoot.append(row);
    });
  }
  function render() { workspace.replaceChildren(); if (window.CSBinaryApplications.renderers[mode]) { window.CSBinaryApplications.render(mode, {workspace, panel, editor, values, button, addFeedback, feedback, mark}); } else { renderers[mode](); } }
  function download() {
    const data = {schema: 'cybersharks.digital-representation.evidence.v1', resourceId: scenario.id, title: scenario.title, startedAt: started, exportedAt: new Date().toISOString(), completedObjectives: [...completed].sort(), objectiveCount: scenario.objectives.length, evidence};
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], {type: 'application/json'}));
    const link = document.createElement('a'); link.href = url; link.download = scenario.id + '-evidence.json'; document.body.append(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  fetch('scenario.json').then(response => {if (!response.ok) throw new Error('scenario.json unavailable'); return response.json();}).then(data => {
    scenario = data;
    if (mode === 'bitwise') {a = 12; b = 10;}
    if (mode === 'ascii') a = 65;
    byId('hint-button').addEventListener('click', () => {
      const activeHints = mode === 'subnet' && subnetState.mode !== 'explore'
        ? scenario.practice[subnetState.mode].hints
        : scenario.hints;
      const index = Math.min(hints++, activeHints.length - 1);
      byId('hint').textContent = activeHints[index];
    });
    byId('export').addEventListener('click', download);
    document.addEventListener('cybersharks:export-evidence', event => {event.preventDefault(); download();});
    drawObjectives(); render();
  }).catch(error => {workspace.textContent = 'Could not load simulator: ' + error.message;});
})();
