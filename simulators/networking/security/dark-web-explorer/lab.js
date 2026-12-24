(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const safe = value => String(value ?? '').replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[character]));
  const tasks = [{"label": "Review the simulated Tor connection and a legitimate onion service.", "hint": "Open the privacy news mirror from the bookmarks.", "why": "Onion services have lawful privacy and censorship-resistance uses."}, {"label": "Visit a second lawful service and identify its purpose.", "hint": "The whistleblower submission site is another bookmark.", "why": "Not all dark-web sites are illicit markets."}, {"label": "Investigate the fictional marketplace listing without transacting.", "hint": "Use the search directory to find the market and its breach claim.", "why": "Listings are claims, not independently verified evidence."}, {"label": "Inspect a fictional Bitcoin transaction record.", "hint": "Open the block explorer and follow the linked sample transaction.", "why": "Bitcoin is pseudonymous; its ledger is publicly traceable."}, {"label": "Compare the claimed leak against an independent incident bulletin.", "hint": "Find the security bulletin in the site directory.", "why": "Cross-check a market claim against a separate source."}, {"label": "Submit a cautious, evidence-based intelligence assessment.", "hint": "A listing alone does not prove the claimed records are authentic.", "why": "Analysts distinguish observed claims from verified compromises."}];
  let mission;
  function refresh() { mission?.render(); }
  function report(message) { $('status').textContent = message; refresh(); }
  function initialize() {
    if (!window.CS_AI || !window.CS_HELP) {
      setTimeout(initialize, 60);
      return;
    }
    mission = CS_AI.createMission(tasks, index => checks[index](), reset);
    $('reset').onclick = reset;
    start();
    refresh();
  }
    const sites = [
    {id:'directory',host:'directory.training.onion',title:'Onion Directory',type:'Directory',text:'Local simulation directory. Listed sites include news, privacy resources, a fictional market, a blockchain explorer, and an incident bulletin.',links:['news','tips','forum','market','chain','bulletin']},
    {id:'news',host:'news-mirror.training.onion',title:'Independent News Mirror',type:'Lawful',text:'A fictional news organization offers a privacy-preserving onion mirror so readers can access reporting in restrictive network environments.',links:['tips','directory']},
    {id:'tips',host:'secure-tips.training.onion',title:'Secure Tip Submission',type:'Lawful',text:'A fictional newsroom accepts anonymous leads. The service describes risks of revealing personal information and does not promise perfect anonymity.',links:['news','directory']},
    {id:'forum',host:'privacy-forum.training.onion',title:'Privacy Community',type:'Lawful',text:'A discussion forum about censorship, security, and online privacy. Posts are unverified user statements.',links:['directory']},
    {id:'market',host:'night-market.training.onion',title:'Night Market (fictional)',type:'Illicit listing simulation',text:'Nonfunctional catalog categories: prohibited drugs, weapons, and stolen records. A listing claims "Harbor Services employee data" is available for 0.04 BTC. There are no products, contact channels, addresses, checkout, or purchase functionality.',links:['listing','directory']},
    {id:'listing',host:'night-market.training.onion/listing',title:'Claimed Harbor Services Data',type:'Unverified claim',text:'Seller claims an employee database was taken this month. No authenticated sample, independent verification, or proof of access is provided. Fictional reference transaction: TX-DEMO-104.',links:['chain','bulletin']},
    {id:'chain',host:'ledger.training.onion',title:'Public Bitcoin Ledger Demonstration',type:'Educational',text:'Fictional TX-DEMO-104 transfers 0.04 BTC between pseudonymous addresses. Public transaction history does not by itself identify either person or prove what the payment was for.',links:['bulletin','directory']},
    {id:'bulletin',host:'harbor-security.training.onion',title:'Harbor Services Security Bulletin',type:'Independent statement',text:'The organization is investigating a rumor about employee data. It has not verified that the market listing is genuine. Customers should use official channels for updates.',links:['directory']}
  ];
  let connected = false, visited = new Set(), selected = new Set(), history = [], current = '', submitted = false;
  const checks = [() => visited.has('news'), () => visited.has('tips'), () => visited.has('listing'), () => visited.has('chain'), () => visited.has('bulletin'), () => submitted];
  function open(id) {
    if (!connected) return report('Connect to the fictional Tor environment first.');
    const site = sites.find(item => item.id === id); if (!site) return report('Fictional site not found.');
    history.push(current); current = id; visited.add(id);
    $('address').value = 'http://' + site.host;
    $('page').innerHTML = '<h2>' + safe(site.title) + '</h2><p><small>' + safe(site.type) + ' · ' + safe(site.host) + '</small></p><p>' + safe(site.text) + '</p><h3>Links</h3>' + site.links.map(link => '<p><button data-open="' + link + '">' + safe(sites.find(item => item.id === link).title) + '</button></p>').join('');
    $('page').querySelectorAll('[data-open]').forEach(button => button.onclick = () => open(button.dataset.open));
    renderEvidence(); refresh();
  }
  function renderEvidence() {
    $('evidence').innerHTML = [...visited].map(id => '<label><input type="checkbox" data-evidence="' + id + '" ' + (selected.has(id) ? 'checked' : '') + '>' + safe(sites.find(site => site.id === id).title) + '</label>').join('') || 'Visit sites to collect evidence.';
    $('evidence').querySelectorAll('[data-evidence]').forEach(input => input.onchange = () => { if (input.checked) selected.add(input.dataset.evidence); else selected.delete(input.dataset.evidence); });
  }
  function reset() { connected = false; visited = new Set(); selected = new Set(); history = []; current = ''; submitted = false; $('connection').textContent = 'Disconnected'; $('page').innerHTML = '<h2>Tor Browser</h2><p>Connect to the fictional network to begin.</p>'; $('address').value = ''; $('assessment').value = ''; $('finding').textContent = ''; renderEvidence(); report('Fictional network disconnected.'); }
  function start() {
    $('bookmarks').innerHTML = sites.filter(site => ['directory','news','tips','market','chain','bulletin'].includes(site.id)).map(site => '<button data-bookmark="' + site.id + '">' + safe(site.title) + '</button>').join('');
    $('bookmarks').querySelectorAll('[data-bookmark]').forEach(button => button.onclick = () => open(button.dataset.bookmark));
    $('connect').onclick = () => { connected = true; $('connection').textContent = 'Connected to simulated onion network'; open('directory'); };
    $('go').onclick = () => { const value = $('address').value.trim().toLowerCase(); const site = sites.find(item => value.includes(item.host)); if (site) open(site.id); else if (connected) open('directory'); else report('Connect first.'); };
    $('address').onkeydown = event => { if (event.key === 'Enter') $('go').click(); };
    $('back').onclick = () => { if (history.length) { const id = history.pop(); if (id) open(id); } };
    $('submit').onclick = () => { submitted = $('assessment').value === 'uncertain' && selected.has('listing') && selected.has('bulletin') && selected.has('chain'); $('finding').textContent = submitted ? 'Supported: a listing exists, but no independent proof confirms the alleged data exposure. Bitcoin transaction metadata is not proof of a purchase.' : 'Compare the listing, bulletin, and ledger evidence before concluding.'; refresh(); };
    reset();
  }
  initialize();
})();
