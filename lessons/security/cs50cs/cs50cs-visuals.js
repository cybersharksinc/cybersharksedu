/* CS50CS instructional diagrams: local content only, no shared framework changes. */
(() => {
  'use strict';

  const scenes = {
    'password-space': [['1 character', '26 possibilities'], ['2 characters', '676 possibilities'], ['3 characters', '17,576 possibilities'], ['4 characters', '456,976 possibilities']],
    factors: [['Knowledge', 'Password / PIN'], ['Possession', 'Security key / phone'], ['Inherence', 'Fingerprint / face']],
    phishing: [['Urgent message', 'Untrusted link'], ['Lookalike site', 'Imitates real login'], ['Credentials entered', 'Secret exposed']],
    deletion: [['File deleted', 'Directory pointer removed'], ['Old blocks', 'May remain recoverable'], ['Encryption key destroyed', 'Data may become unreadable']],
    keyexchange: [['Alice', 'Private value A'], ['Public exchange', 'Observed by network'], ['Bob', 'Private value B'], ['Shared secret', 'Computed on both sides']],
    signature: [['Sender', 'Signs digest with private key'], ['Document + signature', 'Transmitted'], ['Receiver', 'Checks with trusted public key']],
    e2ee: [['Sender', 'Encrypts content'], ['Provider', 'Relays ciphertext'], ['Recipient', 'Decrypts content']],
    ports: [['One computer', '192.0.2.20'], ['Port 22', 'SSH'], ['Port 443', 'HTTPS'], ['Port 25', 'Mail service']],
    malware: [['Virus', 'Infects host files'], ['Worm', 'Spreads autonomously'], ['Botnet', 'Compromised devices acting together']],
    tunnels: [['Admin laptop', 'SSH client'], ['Encrypted SSH session', 'Remote shell'], ['Server', 'Commands executed']],
    tls: [['Browser', 'Requests example.com'], ['Certificate', 'Hostname + public key'], ['CA chain', 'Trusted issuer verified'], ['TLS session', 'Encrypted connection']],
    sql: [['SQL template', 'SELECT ... WHERE name = ?'], ['Parameter', 'Untrusted username'], ['Database', 'Value cannot alter query structure']],
    validation: [['Browser', 'Checks form for usability'], ['HTTP request', 'Can bypass browser checks'], ['Server', 'Independently enforces rules']],
    xsscsrf: [['XSS', 'Untrusted output becomes script'], ['Trusted site context', 'Script runs in user browser'], ['CSRF', 'Browser sends unwanted authenticated request']],
    memory: [['Buffer', 'Requested bytes'], ['Bounds check', 'Compare claimed vs actual length'], ['Response', 'Only authorized bytes returned']],
    referer: [['Page URL', 'Contains path/query'], ['Cross-site request', 'Referrer policy applied'], ['Destination', 'Receives permitted referrer']],
    fingerprint: [['Fonts', 'Language'], ['Screen', 'Dimensions'], ['Browser features', 'Capabilities'], ['Combined signals', 'Potential identifier']],
    cookies: [['Visit 1', 'Server sets cookie'], ['Browser', 'Sends cookie later'], ['Visit 2', 'Server recognizes session']],
    dns: [['Browser', 'example.com'], ['DNS resolver', 'Returns IP address'], ['HTTPS connection', 'Browser connects to site']],
    logs: [['Request', 'GET /page'], ['Web server', 'Handles request'], ['Log record', 'IP · time · path · status']]
  };

  function safe(text) {
    return String(text).replace(/[&<>"']/g, character => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[character]));
  }

  function svgFrame(inner, height = 238) {
    return `<svg viewBox="0 0 820 ${height}" role="img" aria-label="Instructional diagram" xmlns="http://www.w3.org/2000/svg">
      <defs><marker id="cs50-arrow" markerWidth="9" markerHeight="9" refX="7" refY="3" orient="auto"><path d="M0 0 L7 3 L0 6" fill="none" stroke="#14D9F4" stroke-width="1.5"/></marker></defs>
      ${inner}
    </svg>`;
  }

  function box(x, y, width, title, description, color = '#14D9F4') {
    return `<rect x="${x}" y="${y}" width="${width}" height="90" rx="12" fill="#101724" stroke="${color}" stroke-width="2"/>
      <text x="${x + width / 2}" y="${y + 32}" fill="#EDF4FF" font-size="17" font-weight="700" text-anchor="middle">${safe(title)}</text>
      <text x="${x + width / 2}" y="${y + 58}" fill="#B6C9DC" font-size="12" text-anchor="middle">${safe(description)}</text>`;
  }

  function flow(nodes) {
    const count = nodes.length;
    const width = Math.min(215, (770 - (count - 1) * 20) / count);
    const gap = (770 - count * width) / Math.max(1, count - 1);
    let markup = '';
    nodes.forEach(([title, description], index) => {
      const x = 25 + index * (width + gap);
      markup += box(x, 55, width, title, description, index === count - 1 ? '#B8FF36' : '#14D9F4');
      if (index < count - 1) {
        markup += `<path d="M${x + width + 3} 100 L${x + width + gap - 5} 100" stroke="#14D9F4" stroke-width="2" marker-end="url(#cs50-arrow)"/>`;
      }
    });
    return svgFrame(markup, 210);
  }

  function tor() {
    const nodes = [
      [70, 86, 'YOU', 'Client IP'],
      [255, 86, 'ENTRY', 'Sees client'],
      [445, 86, 'MIDDLE', 'Sees relays'],
      [630, 86, 'EXIT', 'Sees site']
    ];
    let content = '';
    nodes.forEach(([x, y, title, subtitle], i) => {
      if (i) content += `<path d="M${nodes[i - 1][0] + 50} ${y} L${x - 50} ${y}" stroke="#14D9F4" stroke-width="3" stroke-dasharray="7 5" marker-end="url(#cs50-arrow)"/>`;
      content += `<circle cx="${x}" cy="${y}" r="49" fill="#172436" stroke="${i === 0 ? '#A65AF5' : '#14D9F4'}" stroke-width="3"/>
        <text x="${x}" y="${y - 4}" fill="white" font-size="15" text-anchor="middle" font-weight="bold">${title}</text>
        <text x="${x}" y="${y + 15}" fill="#C1D1E2" font-size="11" text-anchor="middle">${subtitle}</text>`;
    });
    content += `<path d="M680 86 L745 86 L745 178 L540 178" fill="none" stroke="#B8FF36" stroke-width="3" marker-end="url(#cs50-arrow)"/>
      <rect x="300" y="151" width="240" height="53" rx="10" fill="#1B3024" stroke="#B8FF36" stroke-width="2"/>
      <text x="420" y="175" text-anchor="middle" fill="white" font-size="16">DESTINATION WEBSITE</text>
      <text x="420" y="192" text-anchor="middle" fill="#B8FF36" font-size="12">Sees exit IP, not original client IP</text>
      <text x="70" y="154" fill="#A9BBD1" font-size="12" text-anchor="middle">Layered encryption</text>`;
    return svgFrame(content, 235);
  }

  function hash() {
    const password = 'Shark2027!';
    // Real example digest values are generated at build time and displayed as an illustrative SHA-256 mechanism.
    return svgFrame([
      box(20, 20, 205, 'Alice', password, '#A65AF5'),
      box(307, 20, 205, 'Bob', password, '#A65AF5'),
      box(20, 137, 205, 'Salt: A7F2C9', 'Unique per account'),
      box(307, 137, 205, 'Salt: D4B831', 'Unique per account'),
      `<path d="M122 110 V135 M409 110 V135" stroke="#14D9F4" stroke-width="3" marker-end="url(#cs50-arrow)"/>`,
      box(574, 20, 222, 'Different digests', 'SHA-256 toy example', '#B8FF36'),
      `<path d="M225 182 L572 65 M512 182 L605 110" stroke="#14D9F4" stroke-width="2" stroke-dasharray="5 5" marker-end="url(#cs50-arrow)"/>`,
      `<text x="575" y="151" fill="#B8FF36" font-size="12">Alice: e816fcbe3d6e...</text><text x="575" y="175" fill="#B8FF36" font-size="12">Bob: b302f1870555...</text><text x="575" y="203" fill="#B6C9DC" font-size="11">Use Argon2id for real passwords.</text>`
    ].join(''), 255);
  }

  function xss() {
    return svgFrame([
      `<text x="18" y="26" fill="#B6C9DC" font-size="15">User submits: Great! &lt;strong&gt;Five stars!&lt;/strong&gt;</text>`,
      box(15, 50, 375, 'UNSAFE: innerHTML', 'Browser interprets markup', '#FF9B62'),
      box(430, 50, 375, 'SAFE: textContent', 'Browser displays literal characters', '#B8FF36'),
      `<rect x="15" y="157" width="375" height="55" rx="8" fill="#30221D" stroke="#FF9B62"/>`,
      `<text x="28" y="189" fill="white" font-size="17">Great! <tspan font-weight="bold">Five stars!</tspan></text>`,
      `<rect x="430" y="157" width="375" height="55" rx="8" fill="#172C25" stroke="#B8FF36"/>`,
      `<text x="443" y="189" fill="white" font-size="14">Great! &amp;lt;strong&amp;gt;Five stars!... </text>`
    ].join(''), 245);
  }

  function qubit() {
    return svgFrame([
      box(15, 43, 225, 'Classical bit', '0 OR 1 when read'),
      box(296, 43, 225, 'Qubit state', 'α|0⟩ + β|1⟩', '#A65AF5'),
      box(578, 43, 225, 'Measurement', 'Returns 0 OR 1', '#B8FF36'),
      `<path d="M243 88 H287 M525 88 H570" stroke="#14D9F4" stroke-width="3" marker-end="url(#cs50-arrow)"/>`,
      `<text x="410" y="174" fill="#B6C9DC" font-size="16" text-anchor="middle">|α|² = P(0)     ·     |β|² = P(1)     ·     P(0) + P(1) = 1</text>`,
      `<text x="410" y="205" fill="#B8FF36" font-size="13" text-anchor="middle">Superposition is not a readable list of all possible answers.</text>`
    ].join(''), 230);
  }

  function draw(kind) {
    if (kind === 'tor') return tor();
    if (kind === 'hash') return hash();
    if (kind === 'xss') return xss();
    if (kind === 'qubit') return qubit();
    return flow(scenes[kind] || [['Input', 'Observe'], ['Processing', 'Apply rule'], ['Result', 'Interpret']]);
  }

  const map = {
    "cs0-4-visual": "password-space",
    "cs0-7-visual": "factors",
    "cs0-8-visual": "phishing",
    "cs1-4-visual": "deletion",
    "cs1-5-visual": "hash",
    "cs1-7-visual": "keyexchange",
    "cs1-8-visual": "signature",
    "cs1-9-visual": "e2ee",
    "cs1-11-visual": "qubit",
    "cs2-5-visual": "ports",
    "cs2-6-visual": "malware",
    "cs2-9-visual": "tunnels",
    "cs2-10-visual": "tls",
    "cs3-4-visual": "xss",
    "cs3-5-visual": "sql",
    "cs3-6-visual": "validation",
    "cs3-7-visual": "xsscsrf",
    "cs3-12-visual": "memory",
    "cs4-3-visual": "referer",
    "cs4-4-visual": "fingerprint",
    "cs4-6-visual": "cookies",
    "cs4-7-visual": "tor",
    "cs4-8-visual": "dns",
    "cs4-11-visual": "logs",
  };

  function enhance() {
    const root = document.querySelector('#lesson-root');
    if (!root) return;
    const slide = root.querySelector('.slide');
    if (!slide) return;
    const marker = slide.querySelector('.kicker')?.textContent || '';
    if (!marker.includes('VISUAL WORKED EXAMPLE')) return;
    const active = Object.keys(map).find(id => {
      const unit = id.match(/^cs(\d+)-(\d+)-visual$/);
      if (!unit) return false;
      const lesson = root.dataset.lesson || '';
      const pathname = location.pathname;
      const slugs = ['securing-accounts', 'securing-data', 'securing-systems', 'securing-software', 'preserving-privacy'];
      return pathname.includes(slugs[Number(unit[1])]) &&
        // The current slide is identifiable by its exact title in the lesson JSON; matched below via stable slide ID.
        window.CybersharksLesson?.getSlide?.() === window.cs50csVisualIndices?.[id];
    });
    if (!active || slide.querySelector('[data-cs50cs-diagram]')) return;
    const target = slide.querySelector('.slide-body');
    if (!target) return;
    const element = document.createElement('div');
    element.dataset.cs50csDiagram = active;
    element.className = 'cs50cs-diagram';
    element.innerHTML = draw(map[active]);
    target.prepend(element);
  }

  // Index maps are authored from each lesson's actual slide array, not inferred from titles.
  window.cs50csVisualIndices = {};
  fetch('lesson.json').then(response => response.json()).then(lesson => {
    lesson.slides.forEach((slide, index) => {
      if (map[slide.id]) window.cs50csVisualIndices[slide.id] = index + 1;
    });
    const observer = new MutationObserver(() => enhance());
    const root = document.querySelector('#lesson-root');
    if (root) observer.observe(root, { childList: true, subtree: false });
    enhance();
  }).catch(error => console.warn('CS50CS diagrams could not map lesson slides', error));
})();
