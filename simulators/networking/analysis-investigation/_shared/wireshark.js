(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);
  const mode = document.body.dataset.labMode;
  const captureMode = mode === 'capture';
  const server = '10.44.8.10';
  const employee = '10.44.8.25';
  const suspect = '10.44.8.77';
  const tasks = captureMode ? [
    {label:'Select Ethernet and begin a packet capture.',hint:'Choose Ethernet (eth0) and click the blue start icon.',why:'Capturing on the right interface is essential.'},
    {label:'Generate at least three different types of traffic.',hint:'While capturing, generate DNS, HTTP, and ICMP or HTTPS traffic.',why:'Protocols produce distinct frames.'},
    {label:'Apply a display filter and inspect a packet.',hint:'Try dns or tcp.port == 80, then select a visible packet.',why:'Display filters do not delete captured frames.'},
    {label:'Stop the capture and save the evidence.',hint:'Click Stop, then Save capture.',why:'Preserved captures can be reviewed later.'}
  ] : [
    {label:'Open the incident capture and inspect packet details.',hint:'Open incident.pcapng and select a frame.',why:'Inspect evidence before drawing conclusions.'},
    {label:'Filter the suspicious host and follow a conversation.',hint:'Try ip.addr == 10.44.8.77 and Follow TCP Stream.',why:'A conversation provides context across packets.'},
    {label:'Document supported scan, login, and HTTP exposure findings.',hint:'Use the evidence form to cite packet numbers for all three findings.',why:'Distinguish observed events from unproven compromise.'},
    {label:'Save an investigation report.',hint:'Save the report after all three findings are supported.',why:'An investigation must preserve defensible conclusions.'}
  ];
  let mission;
  let frames = [];
  let selected = null;
  let capturing = false;
  let started = false;
  let generated = new Set();
  let appliedFilter = '';
  let inspected = false;
  let followed = false;
  let saved = false;
  let findings = new Set();
  let reportSaved = false;
  let nextStream = 1;
  let captureFilter = '';

  function packet(src, dst, protocol, info, options = {}) {
    const port = options.port || 0;
    const payload = options.payload || info;
    return {
      n: frames.length + 1,
      time: ((frames.length + 1) * 0.073).toFixed(6),
      src, dst, protocol, info,
      port, payload,
      stream: options.stream ?? nextStream++,
      length: 54 + payload.length,
      srcPort: options.srcPort || 51320
    };
  }

  function append(src, dst, protocol, info, options = {}) {
    const row = packet(src, dst, protocol, info, options);
    if (captureFilter && !matchesCapture(row, captureFilter)) return;
    frames.push(row);
  }

  function matchesCapture(row, filter) {
    const text = filter.trim().toLowerCase();
    if (!text) return true;
    if (text === 'tcp') return ['TCP', 'HTTP', 'TLS'].includes(row.protocol);
    if (text === 'udp') return row.protocol === 'DNS';
    const portMatch = text.match(/^(tcp|udp) port (\d+)$/);
    if (portMatch) return (portMatch[1] === 'tcp' ? ['TCP', 'HTTP', 'TLS'] : ['DNS']).includes(row.protocol) && row.port === Number(portMatch[2]);
    return false;
  }

  function matchesDisplay(row, expression) {
    const text = expression.trim().toLowerCase();
    if (!text) return true;
    const segments = text.split(/\s*&&\s*/);
    return segments.every(part => {
      if (['dns', 'http', 'tcp', 'tls', 'icmp'].includes(part)) {
        return part === 'tcp' ? ['TCP', 'HTTP', 'TLS'].includes(row.protocol) : row.protocol.toLowerCase() === part;
      }
      const ip = part.match(/^ip\.(?:addr|src|dst)\s*==\s*(\d+\.\d+\.\d+\.\d+)$/);
      if (ip) return part.startsWith('ip.src') ? row.src === ip[1] : part.startsWith('ip.dst') ? row.dst === ip[1] : row.src === ip[1] || row.dst === ip[1];
      const port = part.match(/^tcp\.port\s*==\s*(\d+)$/);
      if (port) return ['TCP', 'HTTP', 'TLS'].includes(row.protocol) && row.port === Number(port[1]);
      const stream = part.match(/^tcp\.stream\s*==\s*(\d+)$/);
      if (stream) return row.stream === Number(stream[1]);
      throw new Error('Unsupported filter: ' + part);
    });
  }

  function loadIncident() {
    frames = [];
    const traffic = [
      [employee, server, 'DNS', 'Standard query A portal.harbor.test', {port:53, stream:1}],
      [server, employee, 'DNS', 'Standard query response A 10.44.8.10', {port:53, stream:1}],
      [employee, server, 'TLS', 'Client Hello portal.harbor.test', {port:443, stream:2}],
      [suspect, server, 'TCP', '51320 → 21 [SYN]', {port:21, stream:3}],
      [server, suspect, 'TCP', '21 → 51320 [RST, ACK]', {port:21, stream:3}],
      [suspect, server, 'TCP', '51321 → 22 [SYN]', {port:22, stream:4}],
      [server, suspect, 'TCP', '22 → 51321 [RST, ACK]', {port:22, stream:4}],
      [suspect, server, 'TCP', '51322 → 80 [SYN]', {port:80, stream:5}],
      [server, suspect, 'TCP', '80 → 51322 [SYN, ACK]', {port:80, stream:5}],
      [employee, server, 'HTTP', 'POST /login HTTP/1.1 (unencrypted)', {port:80, stream:6, payload:'POST /login HTTP/1.1\r\nHost: portal.harbor.test\r\nuser=employee&password=training-demo'}],
      [server, employee, 'HTTP', 'HTTP/1.1 200 OK', {port:80, stream:6}],
      [suspect, server, 'HTTP', 'POST /admin/login attempt 1', {port:80, stream:7, payload:'POST /admin/login HTTP/1.1\r\nusername=admin&password=guess1'}],
      [server, suspect, 'HTTP', 'HTTP/1.1 401 Unauthorized', {port:80, stream:7}],
      [suspect, server, 'HTTP', 'POST /admin/login attempt 2', {port:80, stream:7}],
      [server, suspect, 'HTTP', 'HTTP/1.1 401 Unauthorized', {port:80, stream:7}],
      [suspect, server, 'HTTP', 'POST /admin/login attempt 3', {port:80, stream:7}],
      [server, suspect, 'HTTP', 'HTTP/1.1 401 Unauthorized', {port:80, stream:7}],
      [employee, server, 'ICMP', 'Echo request', {stream:8}],
      [server, employee, 'ICMP', 'Echo reply', {stream:8}]
    ];
    traffic.forEach(row => append(...row));
    selected = null;
    inspected = false;
    appliedFilter = '';
    $('display-filter').value = '';
    status('Loaded incident.pcapng with ' + frames.length + ' frames.');
    render();
  }

  function generateTraffic(type) {
    if (!capturing) return status('Start capturing before generating traffic.');
    if (type === 'dns') {
      append(employee, server, 'DNS', 'Standard query A portal.harbor.test', {port:53, stream:11});
      append(server, employee, 'DNS', 'Standard query response A 10.44.8.10', {port:53, stream:11});
    } else if (type === 'http') {
      append(employee, server, 'TCP', '51320 → 80 [SYN]', {port:80, stream:12});
      append(employee, server, 'HTTP', 'GET /status HTTP/1.1', {port:80, stream:12, payload:'GET /status HTTP/1.1\r\nHost: portal.harbor.test'});
      append(server, employee, 'HTTP', 'HTTP/1.1 200 OK', {port:80, stream:12});
    } else if (type === 'tls') {
      append(employee, server, 'TLS', 'Client Hello portal.harbor.test', {port:443, stream:13});
      append(server, employee, 'TLS', 'Server Hello', {port:443, stream:13});
    } else if (type === 'icmp') {
      append(employee, server, 'ICMP', 'Echo request', {stream:14});
      append(server, employee, 'ICMP', 'Echo reply', {stream:14});
    }
    generated.add(type);
    status('Generated ' + type.toUpperCase() + ' traffic.');
    render();
  }

  function detailHtml(row) {
    return [
      ['Frame', `Frame ${row.n}: ${row.length} bytes on wire, ${row.length} bytes captured`],
      ['Ethernet II', 'Source: 02:44:08:25:00:01; Destination: 02:44:08:10:00:01'],
      ['Internet Protocol Version 4', `Source: ${row.src}; Destination: ${row.dst}`],
      [row.protocol === 'DNS' ? 'User Datagram Protocol' : row.protocol === 'ICMP' ? 'Internet Control Message Protocol' : 'Transmission Control Protocol', `Source port: ${row.srcPort}; Destination port: ${row.port || 'N/A'}; Stream: ${row.stream}`],
      [row.protocol, row.payload]
    ].map(([name, value], i) => `<details ${i === 0 || i === 2 ? 'open' : ''}><summary>${escapeHtml(name)}</summary>${escapeHtml(value)}</details>`).join('');
  }

  function byteView(row) {
    const bytes = Array.from(new TextEncoder().encode(row.payload)).slice(0,192);
    const lines = [];
    for (let i = 0; i < bytes.length; i += 16) {
      const chunk = bytes.slice(i, i + 16);
      const hex = chunk.map(byte => byte.toString(16).padStart(2, '0')).join(' ').padEnd(47);
      const ascii = chunk.map(byte => byte >= 32 && byte < 127 ? String.fromCharCode(byte) : '.').join('');
      lines.push(i.toString(16).padStart(4, '0') + '  ' + hex + '  ' + ascii);
    }
    return lines.join('\n');
  }

  function render() {
    let visible = [];
    try {
      visible = frames.filter(row => matchesDisplay(row, appliedFilter));
      $('display-filter').classList.remove('invalid');
    } catch (error) {
      $('display-filter').classList.add('invalid');
      status(error.message);
    }
    $('packet-list').innerHTML = visible.map(row => `<tr class="${row.protocol.toLowerCase()} ${selected === row.n ? 'selected' : ''}" data-frame="${row.n}"><td>${row.n}</td><td>${row.time}</td><td>${row.src}</td><td>${row.dst}</td><td>${row.protocol}</td><td>${row.length}</td><td>${escapeHtml(row.info)}</td></tr>`).join('');
    $('packet-detail').innerHTML = selected ? detailHtml(frames.find(row => row.n === selected)) : 'Select a packet to inspect protocol layers.';
    $('packet-bytes').textContent = selected ? byteView(frames.find(row => row.n === selected)) : 'Select a packet to inspect hexadecimal and ASCII bytes.';
    $('frame-count').textContent = `Packets: ${frames.length} · Displayed: ${visible.length}`;
    $('capture-state').textContent = capturing ? '● Capturing' : frames.length ? '■ Capture loaded / stopped' : '○ Ready';
    mission?.render();
  }

  function status(message) {
    $('message').textContent = message;
  }

  function applyFilter() {
    const expression = $('display-filter').value.trim();
    try {
      frames.forEach(row => matchesDisplay(row, expression));
      appliedFilter = expression;
      if (expression) window.filterUsed = true;
      status(expression ? 'Display filter applied. Frames remain in the capture.' : 'Display filter cleared.');
      render();
    } catch (error) {
      status(error.message);
      $('display-filter').classList.add('invalid');
    }
  }

  function followStream() {
    const row = frames.find(frame => frame.n === selected);
    if (!row) return status('Select a packet first.');
    followed = true;
    const streamFrames = frames.filter(frame => frame.stream === row.stream);
    $('stream-output').textContent = streamFrames.map(frame => `${frame.src} → ${frame.dst}\n${frame.payload}`).join('\n\n');
    $('stream-dialog').hidden = false;
    status('Following conversation ' + row.stream + '.');
    render();
  }

  function submitFinding() {
    const type = $('finding-type').value;
    const source = $('finding-source').value.trim();
    const evidence = $('finding-frames').value.match(/\d+/g)?.map(Number) || [];
    const note = $('finding-note').value.trim();
    const required = {
      scan: [4, 6, 8],
      login: [12, 13, 14, 15, 16, 17],
      exposure: [10]
    };
    const valid = source === (type === 'exposure' ? employee : suspect) &&
      (type === 'scan' ? required.scan.filter(number => evidence.includes(number)).length >= 3 :
        type === 'login' ? [12, 14, 16].every(number => evidence.includes(number)) && [13, 15, 17].some(number => evidence.includes(number)) :
        evidence.includes(10)) &&
      note.length >= 35;
    if (!valid) return status('Finding needs the correct source, multiple supporting frames where appropriate, and a substantive evidence note.');
    findings.add(type);
    status('Finding supported by referenced frames. The written interpretation still requires instructor review.');
    render();
  }

  function reset() {
    frames = [];
    selected = null;
    capturing = false;
    started = false;
    generated = new Set();
    appliedFilter = '';
    inspected = false;
    followed = false;
    saved = false;
    findings = new Set();
    reportSaved = false;
    window.filterUsed = false;
    nextStream = 1;
    $('display-filter').value = '';
    $('capture-filter').value = '';
    $('stream-dialog').hidden = true;
    $('stream-output').textContent = '';
    $('finding-source').value = '';
    $('finding-frames').value = '';
    $('finding-note').value = '';
    status('Ready.');
    render();
  }

  function init() {
    if (!window.CS_AI || !window.CS_HELP) return setTimeout(init, 60);
    mission = window.CS_AI.createMission(tasks, index => captureMode ? [
      started, generated.size >= 3, Boolean(window.filterUsed) && inspected, saved && !capturing
    ][index] : [
      frames.length > 0 && inspected, Boolean(window.filterUsed) && followed, findings.size === 3, reportSaved
    ][index], reset);

    $('start').onclick = () => {
      if (!captureMode) return;
      if ($('interface').value !== 'eth0') return status('Choose the Ethernet interface carrying the test traffic.');
      const filter = $('capture-filter').value.trim().toLowerCase();
      if (filter && !/^(tcp|udp|tcp port \d+|udp port \d+)$/.test(filter)) return status('Supported capture filters: tcp, udp, tcp port N, udp port N.');
      captureFilter = filter;
      capturing = true;
      started = true;
      status('Live capture started on Ethernet (eth0).');
      render();
    };
    $('stop').onclick = () => {
      capturing = false;
      status('Capture stopped.');
      render();
    };
    $('open').onclick = () => loadIncident();
    $('save').onclick = () => {
      if (captureMode && (capturing || !frames.length)) return status('Stop the capture before saving it.');
      if (!captureMode && findings.size !== 3) return status('Document all three findings first.');
      if (captureMode) saved = true;
      else reportSaved = true;
      status(captureMode ? 'Capture saved as training-capture.pcapng (simulated).' : 'Investigation report saved in simulator evidence.');
      render();
    };
    $('apply-filter').onclick = applyFilter;
    $('display-filter').addEventListener('keydown', event => {
      if (event.key === 'Enter') applyFilter();
    });
    $('clear-filter').onclick = () => {
      $('display-filter').value = '';
      applyFilter();
    };
    $('packet-list').onclick = event => {
      const tr = event.target.closest('[data-frame]');
      if (!tr) return;
      selected = Number(tr.dataset.frame);
      inspected = true;
      render();
    };
    $('follow').onclick = followStream;
    $('close-stream').onclick = () => {
      $('stream-dialog').hidden = true;
    };
    $('submit-finding').onclick = submitFinding;
    document.querySelectorAll('[data-traffic]').forEach(button => {
      button.onclick = () => generateTraffic(button.dataset.traffic);
    });
    $('reset').onclick = reset;
    render();
  }
  init();
})();
