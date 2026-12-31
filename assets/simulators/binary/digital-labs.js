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
  function addFeedback(parent) {
    const el = document.createElement('p');
    el.id = 'feedback';
    el.className = 'feedback';
    el.setAttribute('role', 'status');
    el.textContent = 'Use the bit editor, then check your work.';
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
  function renderSubnet() {
    const scenario = subnetChallenges[challengeIndex % subnetChallenges.length];
    const p = panel('Subnet calculation challenge', 'Calculate the network, broadcast, and usable host range. Reveal the worked solution only after trying.');
    const intro = document.createElement('p'); intro.className = 'readout'; intro.textContent = octets(scenario.ip) + '/' + scenario.prefix; p.append(intro);
    const controls = document.createElement('div'); controls.className = 'controls';
    controls.append(button('Next scenario', () => {challengeIndex = (challengeIndex + 1) % subnetChallenges.length; showSolution = false; render();}));
    controls.append(button('Show binary working', () => {showSolution = !showSolution; render();})); p.append(controls);
    const fields = [['Network address', 'network'], ['Broadcast address', 'broadcast'], ['First usable address', 'first'], ['Last usable address', 'last']];
    fields.forEach(([label, id]) => {
      const wrap = document.createElement('label'); wrap.style.display = 'flex'; wrap.style.margin = '9px 0'; wrap.textContent = label + ': ';
      const field = document.createElement('input'); field.id = id; field.type = 'text'; field.placeholder = 'x.x.x.x'; field.autocomplete = 'off'; field.style.width = '200px';
      field.value = sessionStorage.getItem('cs-digital-' + challengeIndex + '-' + id) || '';
      field.addEventListener('input', () => sessionStorage.setItem('cs-digital-' + challengeIndex + '-' + id, field.value));
      wrap.append(field); p.append(wrap);
    });
    const check = button('Check calculations', () => {
      const expected = {network: octets(net(scenario.ip, scenario.prefix)), broadcast: octets(broad(scenario.ip, scenario.prefix)), first: octets(first(scenario.ip, scenario.prefix)), last: octets(last(scenario.ip, scenario.prefix))};
      let good = 0;
      Object.entries(expected).forEach(([id, value], i) => {if (byId(id).value.trim() === value) {mark(i < 2 ? i : 2, 'Verified ' + id); good++;}});
      feedback(`${good}/4 fields correct. Total addresses: ${addresses(scenario.prefix)}; usable hosts: ${usable(scenario.prefix)}.`, good === 4);
    }, true);
    p.append(check);
    if (showSolution) {
      const working = document.createElement('div'); working.className = 'readout';
      working.textContent = `Mask: ${octets(mask(scenario.prefix))}\nNetwork: ${octets(net(scenario.ip, scenario.prefix))}\nBroadcast: ${octets(broad(scenario.ip, scenario.prefix))}\nFirst: ${octets(first(scenario.ip, scenario.prefix))}\nLast: ${octets(last(scenario.ip, scenario.prefix))}\nTotal: ${addresses(scenario.prefix)}; usable: ${usable(scenario.prefix)}`;
      p.append(working);
      scenario.ip.forEach((v, i) => editor(p, v, () => {}, 'Octet ' + (i+1), {prefix: scenario.prefix, octetIndex: i}));
      p.querySelectorAll('.bit').forEach(btn => btn.disabled = true);
    }
    addFeedback(p); workspace.append(p);
  }
  const renderers = {numbers: renderNumbers, ascii: renderAscii, bitwise: renderBitwise, ipv4: renderIp, subnet: renderSubnet};
  let scenario;
  function drawObjectives() {
    objectiveRoot.replaceChildren();
    scenario.objectives.forEach((title, i) => {
      const row = document.createElement('div'); row.className = 'objective ' + (completed.has(i) ? 'done' : '');
      row.textContent = (completed.has(i) ? '✓ ' : '○ ') + title; objectiveRoot.append(row);
    });
  }
  function render() { workspace.replaceChildren(); renderers[mode](); }
  function download() {
    const data = {schema: 'cybersharks.digital-representation.evidence.v1', resourceId: scenario.id, title: scenario.title, startedAt: started, exportedAt: new Date().toISOString(), completedObjectives: [...completed].sort(), objectiveCount: scenario.objectives.length, evidence};
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], {type: 'application/json'}));
    const link = document.createElement('a'); link.href = url; link.download = scenario.id + '-evidence.json'; document.body.append(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  fetch('scenario.json').then(response => {if (!response.ok) throw new Error('scenario.json unavailable'); return response.json();}).then(data => {
    scenario = data;
    if (mode === 'bitwise') {a = 12; b = 10;}
    if (mode === 'ascii') a = 65;
    byId('hint-button').addEventListener('click', () => {const index = Math.min(hints++, scenario.hints.length - 1); byId('hint').textContent = scenario.hints[index];});
    byId('export').addEventListener('click', download);
    document.addEventListener('cybersharks:export-evidence', event => {event.preventDefault(); download();});
    drawObjectives(); render();
  }).catch(error => {workspace.textContent = 'Could not load simulator: ' + error.message;});
})();
