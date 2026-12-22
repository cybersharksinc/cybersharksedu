/* Cybersharks Networking Workshop: shared rendering, state, and evidence. */
(() => {
  'use strict';
  const root = document.querySelector('#networking-app');
  if (!root) return;
  const scenario = document.body.dataset.scenario;
  const names = {
    tester: 'Ethernet Cable Fault Diagnosis',
    cable: 'Build an Ethernet Patch Cable',
    keystone: 'Terminate a Keystone Jack',
    connect: 'Router Initial Connection',
    lan: 'Router LAN & DHCP Configuration'
  };
  const W = ['white-orange', 'orange', 'white-green', 'blue', 'white-blue', 'green', 'white-brown', 'brown'];
  const A = ['white-green', 'green', 'white-orange', 'blue', 'white-blue', 'orange', 'white-brown', 'brown'];
  const title = names[scenario] || 'Networking Workshop';
  const state = {
    completed: new Set(), hints: {}, seen: new Set(), actions: [],
    student: '', locked: false, evidence: 0,
    tester: { fault: 'open', step: -1, guesses: 0 },
    cabling: { standard: 'B', phase: 0, tool: '', order: Array(8).fill(''), selected: '', end: 0, tested: false },
    router: { brand: 'opal', connection: '', cablePort: '', adapter: false, ssid: '', key: '', joined: false, browser: '', loggedIn: false, adminPassword: '', page: 'INTERNET', lanIP: '192.168.8.1', mask: '255.255.255.0', dhcp: true, start: '192.168.8.100', end: '192.168.8.249', wifiName: 'GL-SFT1200-845', wifiPassword: 'cybersharks', inspected: false, view: 'top', zoom: false, applied: false }
  };
  const objectives = scenario === 'tester' ? [
    ['test', 'Run a complete eight-pin wiremap test'],
    ['diagnose', 'Identify the cable fault correctly']
  ] : scenario === 'cable' ? [
    ['strip', 'Select the stripper and remove the outer jacket'],
    ['order', 'Arrange the eight conductors in the correct order'],
    ['crimp', 'Select the crimper and terminate the connector'],
    ['verify', 'Test the finished patch cable']
  ] : scenario === 'keystone' ? [
    ['strip', 'Prepare the cable jacket with the stripper'],
    ['order', 'Seat conductors according to the selected T568 standard'],
    ['punch', 'Use the punch-down tool to terminate the jack'],
    ['verify', 'Verify the keystone termination']
  ] : scenario === 'connect' ? [
    ['method', 'Establish a wired or wireless link to the router'],
    ['address', 'Open the router administration address'],
    ['login', 'Sign in with the simulated administrator password']
  ] : [
    ['method', 'Connect to the router using Ethernet or Wi-Fi'],
    ['address', 'Open and sign in to the administration panel'],
    ['lan', 'Apply the required LAN and DHCP configuration']
  ];
  const hintData = {
    test: ['A basic tester sends pulses along pins 1 through 8.', 'Observe both columns for all eight pulses.', 'Press Run full test to record the eight readings.'],
    diagnose: ['Compare the main light to the remote light.', 'An unlit remote pin indicates an open conductor.', 'For this practice cable, choose Open conductor.'],
    strip: ['Remove only the outer jacket.', 'Choose the tool designed to remove cable insulation.', 'Select Cable stripper, then Prepare cable.'],
    order: ['T568A and T568B differ in their orange and green pairs.', 'Select each conductor and then its numbered slot.', 'For T568B, pins 1–8: white/orange, orange, white/green, blue, white/blue, green, white/brown, brown.'],
    crimp: ['The connector must be secured after arranging wires.', 'Choose the RJ45 crimping tool.', 'Select Crimper, then Crimp connector.'],
    punch: ['IDC terminals are seated with a punch-down tool.', 'Arrange conductors first, then punch down.', 'Select Punch-down tool, then Terminate jack.'],
    verify: ['A cable tester checks connectivity.', 'Complete termination before running the tester.', 'Select Cable tester and click Verify termination.'],
    method: ['You can connect through the router LAN or its labeled Wi-Fi network.', 'Wi-Fi uses the SSID and key printed on the simulated device label. Ethernet uses a USB dongle and LAN port.', 'Turn the router over, read the SSID and Wi-Fi key from its label, then connect; or use a USB Ethernet adapter and a LAN port.'],
    address: ['Local router management does not require upstream Internet access.', 'The management address is printed on the underside of the selected router.', 'Turn over the selected router and enter the Default access address printed on its label.'],
    login: ['The admin password is separate from the Wi-Fi key.', 'Use the training administrator password shown in the simulator.', 'Enter cybersharks in the admin password field.'],
    lan: ['The target LAN is 192.168.20.0/24.', 'Set the router to .1 and the DHCP range from .100 to .199.', 'Router IP: 192.168.20.1; netmask: 255.255.255.0; DHCP on; start: 192.168.20.100; end: 192.168.20.199; then Apply.']
  };
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const log = text => state.actions.push({ at: new Date().toISOString(), text });
  const done = id => { if (!state.completed.has(id)) { state.completed.add(id); log('Objective completed: ' + id); } renderSidebar(); };
  const $ = sel => root.querySelector(sel);
  root.innerHTML = `<div class="wrap"><header class="top"><div><div class="eyebrow">CYBERSHARKS // NETWORKING WORKSHOP</div><h1>${esc(title)}</h1><div class="muted">Interactive practice · simulated equipment · no real network changes</div></div><div><button class="btn secondary" id="reset">Reset simulation</button> <button class="btn" id="export">Export evidence</button></div></header><div class="layout"><aside class="panel"><h2>Objectives</h2><div id="objectives"></div><h2 style="margin-top:20px">Assistance</h2><label for="objective-choice">Objective</label><select id="objective-choice" style="width:100%;padding:8px;margin:6px 0 12px"></select><div class="actions"><button class="btn secondary" id="hint">Hint</button><button class="btn secondary" id="why">Why?</button></div><div id="assistance" class="hint" aria-live="polite">Select Hint for progressive guidance.</div><div class="notice small">Hint 3 gives an actionable step. Revealed hints can always be reopened.</div></aside><main class="panel workspace"><div id="workspace"></div><p id="status" class="status" aria-live="polite"></p></main></div></div>`;
  $('#reset').onclick = () => { if (confirm('Reset all progress, including the locked evidence name?')) location.reload(); };
  $('#export').onclick = exportEvidence;
  $('#hint').onclick = () => {
    const id = $('#objective-choice').value;
    const list = hintData[id] || [];
    const n = Math.min(3, (state.hints[id] || 0) + 1);
    state.hints[id] = n;
    if (n && !state.seen.has(`${id}:hint${n}`)) { state.seen.add(`${id}:hint${n}`); log(`Hint ${n} viewed for ${id}`); }
    $('#assistance').textContent = list.slice(0, n).map((h, i) => `Hint ${i+1}: ${h}`).join('\n\n');
  };
  $('#why').onclick = () => {
    const id = $('#objective-choice').value;
    if (!state.seen.has(`${id}:why`)) { state.seen.add(`${id}:why`); log('Explanation viewed: ' + id); }
    $('#assistance').textContent = `Why this matters: ${id === 'method' ? 'A local network connection is required before reaching the router admin panel.' : id === 'lan' ? 'Correct addressing and DHCP ranges let clients obtain usable addresses without conflicts.' : id === 'order' ? 'Pair placement matters for Ethernet signaling, not just conductor continuity.' : id === 'diagnose' ? 'Comparing transmitted and received pin positions identifies opens and wiring errors.' : 'The physical or configuration state must actually change; simply clicking a control does not complete the work.'}`;
  };
  function renderSidebar() {
    $('#objectives').innerHTML = objectives.map(([id, name]) => `<div class="objective ${state.completed.has(id) ? 'done' : ''}"><span>${state.completed.has(id) ? '☑' : '☐'}</span><span>${esc(name)}</span></div>`).join('');
    const selected = $('#objective-choice').value;
    $('#objective-choice').innerHTML = objectives.map(([id, name]) => `<option value="${id}">${esc(name)}</option>`).join('');
    if (objectives.some(([id]) => id === selected)) $('#objective-choice').value = selected;
  }
  function status(text) { $('#status').textContent = text; }
  function exportEvidence() {
    if (!state.locked) {
      const name = prompt('Enter your first and last name for evidence export. The name locks until reset:');
      if (!name) return;
      const clean = name.trim().replace(/\s+/g, ' ');
      if (clean.split(' ').length < 2) { alert('Enter a first and last name.'); return; }
      state.student = clean; state.locked = true;
    }
    const now = new Date();
    const initials = state.student.split(' ').map(p => p[0].toUpperCase()).join('').slice(0, 3);
    const random = Array.from(crypto.getRandomValues(new Uint8Array(5)), x => x.toString(16).padStart(2, '0')).join('').toUpperCase();
    const code = `${initials}-${now.toISOString().replace(/[-:.TZ]/g, '').slice(0, 12)}-${random}`;
    const evidence = { title, scenario, student: state.student, completed: [...state.completed], total: objectives.length, hints: state.hints, assistance: [...state.seen], actions: state.actions, exportedAt: now.toISOString(), completionCode: code, note: 'Training evidence only; not tamper-proof.' };
    const blob = new Blob([JSON.stringify(evidence, null, 2)], {type:'application/json'});
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a'); link.href = url; link.download = `cybersharks-${scenario}-${code}.json`; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    log('Evidence exported');
  }
  function tester() {
    const fault = state.tester.fault;
    const mapping = fault === 'open' ? [1,2,3,0,5,6,7,8] : fault === 'cross' ? [1,2,6,4,5,3,7,8] : fault === 'reverse' ? [8,7,6,5,4,3,2,1] : [1,2,3,4,5,6,7,8];
    const unit = (name, remote) => `<div class="tester"><header>${name}</header>${Array.from({length:8},(_,i)=>`<div class="ledrow"><span class="pin">${i+1}</span><span class="led ${state.tester.step >= 0 && (remote ? mapping[state.tester.step] === i+1 : state.tester.step === i) ? 'on' : ''}"></span></div>`).join('')}<div style="text-align:center;margin-top:15px">▣ RJ45</div></div>`;
    $('#workspace').innerHTML = `<h2>Diagnose a cable with an 8-pin wiremap tester</h2><p class="muted">Observe each pulse. The remote pin should match the main pin on a correctly wired cable.</p><div class="hardware">${unit('MAIN',false)}${unit('REMOTE',true)}</div><div class="actions"><button class="btn" id="pulse">Next pulse</button><button class="btn secondary" id="fulltest">Run full test</button></div><p class="small muted">${state.tester.step < 0 ? 'Ready to test.' : `Pulse ${state.tester.step+1}: remote ${mapping[state.tester.step] || 'no light'}`}</p><label for="diagnosis">Diagnosis</label><div class="inputline"><select id="diagnosis"><option value="">Choose a fault</option><option value="good">Pass</option><option value="open">Open conductor</option><option value="cross">Crossed conductors</option><option value="reverse">Reversed wiring</option></select><button class="btn" id="submit-diagnosis">Submit diagnosis</button></div>`;
    $('#pulse').onclick = () => { state.tester.step = (state.tester.step+1)%8; if (state.tester.step === 7) done('test'); tester(); };
    $('#fulltest').onclick = () => {
      let index = 0;
      $('#fulltest').disabled = true;
      const timer = setInterval(() => {
        state.tester.step = index++;
        tester();
        if (index >= 8) {
          clearInterval(timer);
          done('test');
          log('Completed eight-pin wiremap test');
          status('Eight pulses completed. Select the fault diagnosis.');
        }
      }, 420);
    };
    $('#submit-diagnosis').onclick = () => { const v=$('#diagnosis').value; if (!state.completed.has('test')) return status('Run the full test before diagnosing.'); if (v === fault) { done('diagnose'); status('Correct diagnosis: open conductor on pin 4.'); } else status('Not quite. Compare the main and remote columns again.'); };
  }
  const wireName = w => w.replace('white-', 'W/').toUpperCase();
  function cabling() {
    const s=state.cabling;
    const standard=s.standard==='A'?A:W;
    const isJack=scenario==='keystone';
    const tools=[['stripper','✂','Cable stripper'],['crimper','⚙','RJ45 crimper'],['punch','↧','Punch-down tool'],['tester','▤','Cable tester']];
    $('#workspace').innerHTML = `<h2>${isJack?'Keystone termination':'Patch cable assembly'}</h2><p class="muted">Select a tool, then the operation. Arrange conductors by selecting a color and clicking its pin slot.</p><div class="toolgrid">${tools.map(([id,glyph,label])=>`<button class="tool ${s.tool===id?'selected':''}" data-tool="${id}"><span class="glyph">${glyph}</span><small>${label}</small></button>`).join('')}</div><div class="actions"><button class="btn secondary" id="prepare">Prepare cable</button><button class="btn secondary" id="terminate">${isJack?'Terminate jack':'Crimp connector'}</button><button class="btn" id="verify">Verify termination</button></div><div class="inputline"><label for="standard">Wiring standard <select id="standard"><option value="B" ${s.standard==='B'?'selected':''}>T568B</option><option value="A" ${s.standard==='A'?'selected':''}>T568A</option></select></label></div><h3 style="margin-top:18px">Choose a conductor</h3><div class="toolgrid">${W.map(w=>`<button class="tool ${s.selected===w?'selected':''}" data-wire="${w}"><span class="wire ${w}" style="height:23px"></span><small>${wireName(w)}</small></button>`).join('')}</div><h3 style="margin-top:18px">${isJack?'IDC slots':'RJ45 pins'}: contact-side view, pin 1 at left</h3><div class="wiregrid">${s.order.map((w,i)=>`<div class="slot"><b>${i+1}</b><button data-slot="${i}" title="Place selected conductor in pin ${i+1}">${w?`<div class="wire ${w}"></div>${wireName(w)}`:'Place wire'}</button></div>`).join('')}</div><div class="notice small">${s.phase===0?'Start by selecting the cable stripper.':s.phase===1?'Jacket prepared. Arrange conductors, then select the termination tool.':s.phase===2?'Terminated. Use the tester to verify your work.':'Termination verified.'}</div>`;
    root.querySelectorAll('[data-tool]').forEach(b=>b.onclick=()=>{s.tool=b.dataset.tool;cabling();});
    root.querySelectorAll('[data-wire]').forEach(b=>b.onclick=()=>{s.selected=b.dataset.wire;cabling();});
    root.querySelectorAll('[data-slot]').forEach(b=>b.onclick=()=>{if(s.phase<1)return status('Prepare the cable first.');if(!s.selected)return status('Select a conductor first.');const i=Number(b.dataset.slot);const old=s.order.indexOf(s.selected);if(old>=0)s.order[old]='';s.order[i]=s.selected;cabling();});
    $('#standard').onchange=e=>{s.standard=e.target.value;s.order=Array(8).fill('');cabling();};
    $('#prepare').onclick=()=>{if(s.tool!=='stripper')return status('Choose the cable stripper first.');s.phase=Math.max(s.phase,1);done('strip');cabling();status('Cable jacket prepared.');};
    $('#terminate').onclick=()=>{if(s.phase<1)return status('Prepare the cable first.');if(s.tool!==(isJack?'punch':'crimper'))return status(`Select the ${isJack?'punch-down tool':'crimper'} first.`);if(s.order.some((w,i)=>w!==standard[i]))return status('Conductor order does not match the selected T568 standard. Check all eight slots.');s.phase=Math.max(s.phase,2);done('order');done(isJack?'punch':'crimp');cabling();status('Termination complete.');};
    $('#verify').onclick=()=>{if(s.phase<2)return status('Terminate the connector first.');if(s.tool!=='tester')return status('Select the cable tester first.');s.phase=3;done('verify');cabling();status('All eight conductors pass the simulated wiremap test.');};
  }
  const deviceProfiles = {
    opal: { model: 'GL-SFT1200', maker: 'GL.iNet', ssid: 'GL-SFT1200-845',
      key: 'cybersharks', address: '192.168.8.1', url: 'http://192.168.8.1',
      admin: 'Create admin password during initial setup', ports: ['WAN', 'LAN 1', 'LAN 2'],
      labelClass: 'opal', description: 'AC1200 Wi-Fi 5 Travel Router' },
    asus: { model: 'RT-AX58U V2', maker: 'ASUS', ssid: 'ASUS_CYBER',
      key: 'cybersharks', address: '192.168.50.1', url: 'http://router.asus.com',
      admin: 'Create admin credentials during setup', ports: ['WAN', 'LAN 1', 'LAN 2', 'LAN 3', 'LAN 4'],
      labelClass: 'asus', description: 'AX3000 Dual Band Wi-Fi Router' },
    tplink: { model: 'Archer C20', maker: 'TP-Link', ssid: 'TP-Link_CYBER',
      key: 'cybersharks', address: '192.168.0.1', url: 'http://tplinkwifi.net',
      admin: 'Training admin password: cybersharks', ports: ['WAN', 'LAN 1', 'LAN 2', 'LAN 3', 'LAN 4'],
      labelClass: 'tplink', description: 'AC750 Wireless Dual Band Router' }
  };
  function routerInspection(r, d) {
    const label = `<div class="router-sticker ${d.labelClass}" aria-label="Training router underside label">
      <div class="sticker-top"><strong>${esc(d.maker)}</strong><span>MODEL ${esc(d.model)}</span></div>
      <div class="sticker-sub">${esc(d.description)}</div>
      <div class="sticker-row"><span>Default access</span><b>${esc(d.url)}</b></div>
      <div class="sticker-row"><span>SSID / Wi-Fi Name</span><b>${esc(d.ssid)}</b></div>
      <div class="sticker-row"><span>Wi-Fi Key / Password</span><b>${esc(d.key)}</b></div>
      <div class="sticker-row"><span>Admin access</span><b>${esc(d.admin)}</b></div>
      <div class="sticker-footer"><span>MAC: 02:43:59:8A:12:34</span><span>TRAINING DEVICE · NOT REAL CREDENTIALS</span></div>
    </div>`;
    const ports = d.ports.map(port => `<div class="hardware-port ${port==='WAN'?'wan':''}"><span class="jack">▥</span><span>${esc(port)}</span></div>`).join('');
    return `<section class="inspection" aria-label="Inspect router hardware">
      <div class="inspection-head"><h3>Inspect the physical router</h3><span class="small muted">Select a view to find its network information</span></div>
      <div class="hardware-stage ${r.view==='bottom'?'underside':''}">
        ${r.view==='bottom'?`<div class="router-underside">${label}</div>`:
          r.view==='ports'?`<div class="router-back"><div class="router-port-row">${ports}<div class="hardware-port"><span class="jack">▯</span><span>POWER</span></div></div><span class="small">Connect your workstation to a LAN port, not WAN.</span></div>`:
          `<div class="router-top-shell"><div class="antenna left"></div><div class="antenna right"></div><div class="top-logo">${esc(d.maker)}</div><div class="top-model">${esc(d.model)}</div><div class="top-led"></div></div>`}
      </div>
      <div class="inspection-controls">
        <button class="btn ${r.view==='top'?'':'secondary'}" data-view="top">Top</button>
        <button class="btn ${r.view==='bottom'?'':'secondary'}" data-view="bottom">Turn over · label</button>
        <button class="btn ${r.view==='ports'?'':'secondary'}" data-view="ports">Rear ports</button>
        ${r.view==='bottom'?'<button class="btn secondary" id="zoom-label">Enlarge label</button>':''}
      </div>
      ${r.zoom && r.view==='bottom'?`<div class="label-overlay" role="dialog" aria-modal="true" aria-label="Enlarged training router label"><div class="label-dialog"><button id="close-label" class="btn secondary">Close enlarged label</button>${label}</div></div>`:''}
    </section>`;
  }
  function router() {
    const r=state.router;
    const opal=r.brand==='opal';
    const device=deviceProfiles[r.brand];
    const nav=opal?['INTERNET','WIRELESS','CLIENTS','VPN','APPLICATIONS','NETWORK','SYSTEM']:r.brand==='asus'?['Network Map','Wireless','LAN','WAN','Administration']:['Network Map','Wireless','Network','DHCP Server','System Tools'];
    const page = r.page;
    const connected = r.joined || (r.connection==='ethernet' && r.adapter && r.cablePort.startsWith('LAN'));
    const linkPanel = `<h2>Connect your workstation</h2><p class="muted">Choose how to reach the router. This is a local connection, not the upstream Internet link.</p><div class="actions"><button class="btn ${r.connection==='wifi'?'':'secondary'}" id="wifi">Wi-Fi</button><button class="btn ${r.connection==='ethernet'?'':'secondary'}" id="ethernet">Ethernet + USB adapter</button></div>${r.connection==='wifi'?`<div class="panel"><p class="muted">Inspect the underside label above to find the correct network name and wireless key.</p><label>Available network <select id="ssid"><option>Choose network</option><option>${esc(device.ssid)}</option><option>School-Guest</option><option>Guest-Network</option></select></label><label>Wi-Fi key <input id="wifi-key" type="text" autocomplete="off"></label><button class="btn" id="join">Connect to Wi-Fi</button></div>`:r.connection==='ethernet'?`<div class="panel"><p>Select the USB Ethernet adapter, then click a physical router port.</p><button class="btn secondary" id="adapter">${r.adapter?'✓ Adapter attached':'Attach USB Ethernet adapter'}</button><div class="portgrid">${device.ports.map(p=>`<button class="port ${r.cablePort===p?'selected':''}" data-port="${p}">${p}</button>`).join('')}</div></div>`:'<div class="notice">Select a connection method to begin.</div>'}<p class="pill">${connected?'✓ Local link connected':'Local link disconnected'}</p>`;
    const browser = `<div class="panel"><h3>Simulated browser</h3><div class="inputline"><input id="url" aria-label="Router URL" placeholder="Enter router address from underside label" value="${esc(r.browser)}"><button class="btn" id="browse">Go</button></div>${(r.browser===device.url || r.browser==='http://'+device.address) && connected ? `<p class="pill">GL.iNet admin panel reachable</p>${!r.loggedIn?`<label>Training admin password <input id="adminpass" type="password" placeholder="cybersharks"></label><p class="small muted">Training-only admin password: cybersharks. This is different from the Wi-Fi key, even if the training values match.</p><button class="btn" id="login">Sign in</button>`:'<p class="pill">✓ Signed in to router administration</p>'}`:''}</div>`;
    const config = `<div class="routerarea"><div class="routerhead"><b>${opal?'GL.iNet | Admin Panel v4.8.3':r.brand==='asus'?'ASUSWRT | Router Administration':'TP-Link | Archer Router'}</b> <span style="float:right">${r.loggedIn?'Administrator':'Login required'}</span></div><div class="routerlayout"><nav class="routernav" aria-label="Router administration">${nav.map(p=>`<button class="${p===page?'active':''}" data-page="${p}">${esc(p)}</button>`).join('')}</nav><div class="routermain">${page==='INTERNET'||page==='Network Map'?`<div class="routerhero"><h2>${opal?'GL-SFT1200':'Network Map'}</h2><p>WAN: disconnected · LAN: ${connected?'connected':'disconnected'}</p><p>Router ${esc(r.lanIP)} · Local clients ${connected?'1':'0'}</p></div><div class="routercard"><h3>Internet connection</h3><p>Ethernet WAN: no upstream cable connected. Local administration is still available.</p></div>`:page==='NETWORK'||page==='LAN'||page==='Network'||page==='DHCP Server'?`<div class="routercard"><h3>${opal?'LAN':'LAN / DHCP'}</h3><label>Router IP address <input id="lanip" value="${esc(r.lanIP)}"></label><label>Netmask <input id="mask" value="${esc(r.mask)}"></label><label><input id="dhcp" type="checkbox" ${r.dhcp?'checked':''} style="display:inline;width:auto"> Enable DHCP server</label><label>Start IP address <input id="start" value="${esc(r.start)}"></label><label>End IP address <input id="end" value="${esc(r.end)}"></label><button id="apply">Apply</button></div>`:page==='WIRELESS'||page==='Wireless'?`<div class="routercard"><h3>Wireless</h3><label>Wi-Fi Name (SSID)<input id="newssid" value="${esc(r.wifiName)}"></label><label>Wi-Fi password<input id="newkey" value="${esc(r.wifiPassword)}"></label><button id="applywifi">Apply</button></div>`:`<div class="routercard"><h3>${esc(page)}</h3><p>This menu is represented in the interface. Advanced controls will be added in later scenarios.</p></div>`}</div></div></div>`;
    $('#workspace').innerHTML = `<div class="top"><h2>Router configuration workshop</h2><label class="small">Device UI <select id="brand"><option value="opal" ${opal?'selected':''}>GL.iNet Opal · 4.8.3</option><option value="asus" ${r.brand==='asus'?'selected':''}>ASUSWRT · training UI</option><option value="tplink" ${r.brand==='tplink'?'selected':''}>TP-Link Archer · training UI</option></select></label></div><div class="notice small">The Opal layout is based on the supplied firmware 4.8.3 manual. ASUS and TP-Link are introductory UI profiles, not exact firmware replicas.</div>${routerInspection(r,device)}${linkPanel}${connected?browser:''}${r.loggedIn?config:''}${scenario==='lan'?'<div class="notice">Target: router 192.168.20.1 /24; DHCP enabled; pool 192.168.20.100–192.168.20.199.</div>':''}`;
    $('#brand').onchange=e=>{
      r.brand=e.target.value;
      r.page=r.brand==='opal'?'INTERNET':'Network Map';
      r.connection=''; r.adapter=false; r.cablePort=''; r.ssid=''; r.key='';
      r.joined=false; r.loggedIn=false; r.browser=''; r.view='top'; r.zoom=false;
      r.inspected=false; r.wifiName=deviceProfiles[r.brand].ssid;
      r.wifiPassword=deviceProfiles[r.brand].key;
      r.lanIP=deviceProfiles[r.brand].address;
      r.applied=false;
      state.completed.delete('method'); state.completed.delete('address'); state.completed.delete('login'); state.completed.delete('lan');
      renderSidebar(); router();
    };
    root.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{
      r.view=b.dataset.view;
      if(r.view==='bottom'){r.inspected=true;log('Inspected router underside label ('+r.brand+')');}
      r.zoom=false;router();
    });
    if($('#zoom-label')) $('#zoom-label').onclick=()=>{r.zoom=true;router();};
    if($('#close-label')) $('#close-label').onclick=()=>{r.zoom=false;router();};
    $('#wifi').onclick=()=>{r.connection='wifi';router();};
    $('#ethernet').onclick=()=>{r.connection='ethernet';router();};
    if ($('#adapter')) $('#adapter').onclick=()=>{r.adapter=true;router();};
    root.querySelectorAll('[data-port]').forEach(b=>b.onclick=()=>{if(!r.adapter)return status('Attach the USB Ethernet adapter first.');r.cablePort=b.dataset.port;r.joined=false;r.loggedIn=false;r.browser='';if(r.cablePort.startsWith('LAN')){done('method');status('Connected to the router LAN.');}else status('WAN is an upstream port. Use LAN 1 or LAN 2 for administration.');router();});
    if ($('#join')) $('#join').onclick=()=>{r.ssid=$('#ssid').value;r.key=$('#wifi-key').value;if(r.inspected&&r.ssid===r.wifiName&&r.key===r.wifiPassword){r.joined=true;r.cablePort='';done('method');status('Connected to router Wi-Fi.');router();}else status(r.inspected?'Incorrect SSID or key. Check the router label.':'Turn the router over and inspect its label first.');};
    if ($('#browse')) $('#browse').onclick=()=>{const address=$('#url').value.trim().replace(/\/$/,'');r.browser=address;if((address===device.url||address==='http://'+device.address)&&connected){done('address');status('Router admin panel loaded.');}else status('Cannot reach this address. Use the router LAN address.');router();};
    if ($('#login')) $('#login').onclick=()=>{if($('#adminpass').value==='cybersharks'){r.loggedIn=true;done('login');r.page=r.brand==='opal'?'INTERNET':'Network Map';status('Authenticated to router.');router();}else status('Incorrect training administrator password.');};
    root.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>{r.page=b.dataset.page;router();});
    if ($('#apply')) $('#apply').onclick=()=>{const vals={lanIP:$('#lanip').value.trim(),mask:$('#mask').value.trim(),start:$('#start').value.trim(),end:$('#end').value.trim(),dhcp:$('#dhcp').checked};if(!Object.values(vals).slice(0,4).every(v=>/^\d{1,3}(\.\d{1,3}){3}$/.test(v)&&v.split('.').every(n=>Number(n)<=255)))return status('Enter valid IPv4 addresses.');Object.assign(r,vals);r.applied=true;if(r.lanIP==='192.168.20.1'&&r.mask==='255.255.255.0'&&r.start==='192.168.20.100'&&r.end==='192.168.20.199'&&r.dhcp){done('lan');status('Correct LAN and DHCP configuration applied.');}else status('Settings applied, but they do not meet the target.');router();};
    if ($('#applywifi')) $('#applywifi').onclick=()=>{r.wifiName=$('#newssid').value;r.wifiPassword=$('#newkey').value;if(r.joined){r.joined=false;r.loggedIn=false;r.browser='';status('Wireless settings changed. Reconnect using the new credentials.');}router();};
    if (r.loggedIn && scenario==='lan') done('address');
  }
  renderSidebar();
  if (scenario==='tester') tester(); else if (scenario==='cable'||scenario==='keystone') cabling(); else router();
})();
