(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const safe = value => String(value ?? '').replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[character]));
  const tasks = [{"label": "Search the fictional web for the missing device investigation.", "hint": "Try \"Northstar\" or \"laptop\" in the search bar.", "why": "Search provides leads, not verified conclusions."}, {"label": "Identify the original loss report.", "hint": "Look for the school technology bulletin.", "why": "Firsthand records establish the initial claim."}, {"label": "Find a conflicting social post and inspect its date.", "hint": "Search for \"photo\" or \"sighting\".", "why": "Public posts can be old, mistaken, or taken out of context."}, {"label": "Corroborate the timeline with an independent source.", "hint": "Find the transit station notice.", "why": "Independent sources improve confidence."}, {"label": "Submit a supported finding with at least two sources.", "hint": "Select source records in the evidence panel.", "why": "An investigation needs traceable evidence, not guesses."}];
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
    const documents = [
    {id:'bulletin',title:'Northstar Community Center: Equipment Notice',site:'northstar.test',date:'Oct 15',text:'An inventory laptop was last seen October 14 in Room 204. Device ID NS-204. Staff are still reviewing sign-out records.',links:['inventory']},
    {id:'social',title:'Neighborhood Feed: Laptop Found?',site:'neighbors.test',date:'Oct 16',text:'Someone reposted a photo of a silver laptop at the transit station. Caption says this must be the missing Northstar laptop. Original image date is not shown here.',links:['photo']},
    {id:'photo',title:'Original Photo Archive: Station Bench',site:'photos.test',date:'Sep 28',text:'Original photo uploaded September 28. It shows an unmarked silver laptop on a station bench, more than two weeks before the Northstar loss.',links:['transit']},
    {id:'transit',title:'Transit Lost Property Bulletin',site:'transit.test',date:'Oct 17',text:'Transit staff confirm the circulated image came from a September lost-property notice. No device ID is visible and no match to NS-204 is established.',links:['bulletin']},
    {id:'inventory',title:'Northstar: Public Inventory Policy',site:'northstar.test',date:'Oct 10',text:'Laptop inventory records use unique device identifiers. Similar-looking devices cannot be identified from color alone.',links:['bulletin']},
    {id:'forum',title:'Community Discussion Thread',site:'forum.test',date:'Oct 18',text:'Several commenters speculate about theft, but none provides a firsthand observation or a device identifier.',links:['social']},
    {id:'event',title:'Northstar October Technology Workshop',site:'events.test',date:'Oct 13',text:'Public event schedule: Workshop in Room 204 on October 13. No equipment incident is reported.',links:['bulletin']},
    {id:'blog',title:'Local Tech Blog: Why Device IDs Matter',site:'blog.test',date:'Oct 19',text:'General commentary about inventory tracking. This article does not independently confirm the location of the missing laptop.',links:['inventory']}
  ];
  let visited = new Set(), searched = false, selected = new Set(), history = [], current = '', submitted = false;
  const checks = [() => searched, () => visited.has('bulletin'), () => visited.has('social') && visited.has('photo'), () => visited.has('transit'), () => submitted];
  function open(id) {
    const item = documents.find(doc => doc.id === id); if (!item) return;
    history.push(current); current = id; visited.add(id);
    $('query').value = 'https://' + item.site + '/' + item.id;
    $('page').innerHTML = '<h2>' + safe(item.title) + '</h2><p><small>' + safe(item.site) + ' · ' + safe(item.date) + '</small></p><p>' + safe(item.text) + '</p><h3>Related pages</h3>' + item.links.map(link => '<p><button data-open="' + link + '">' + safe(documents.find(doc => doc.id === link).title) + '</button></p>').join('');
    $('page').querySelectorAll('[data-open]').forEach(button => button.onclick = () => open(button.dataset.open));
    renderSources(); refresh();
  }
  function results(query) {
    searched = true; current = ''; const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    const found = documents.filter(doc => words.some(word => (doc.title + ' ' + doc.text + ' ' + doc.site).toLowerCase().includes(word)));
    $('page').innerHTML = '<h2>Cybersharks Search</h2><p>' + found.length + ' results for ' + safe(query) + '</p>' + found.map(doc => '<div class="search-result"><button data-open="' + doc.id + '">' + safe(doc.title) + '</button><p>' + safe(doc.site) + ' · ' + safe(doc.text.slice(0,115)) + '...</p></div>').join('');
    $('page').querySelectorAll('[data-open]').forEach(button => button.onclick = () => open(button.dataset.open)); refresh();
  }
  function renderSources() {
    $('sources').innerHTML = [...visited].map(id => { const doc = documents.find(item => item.id === id); return '<label><input type="checkbox" data-source="' + id + '" ' + (selected.has(id) ? 'checked' : '') + '>' + safe(doc.title) + '</label>'; }).join('') || 'Visit pages to collect evidence.';
    $('sources').querySelectorAll('[data-source]').forEach(input => input.onchange = () => { if (input.checked) selected.add(input.dataset.source); else selected.delete(input.dataset.source); });
  }
  function reset() { visited = new Set(); selected = new Set(); history = []; current = ''; searched = false; submitted = false; $('query').value = ''; $('conclusion').value = ''; $('finding').textContent = ''; results('Northstar'); searched = false; renderSources(); report('Search the fictional web to begin.'); }
  function start() {
    $('search').onclick = () => { const value = $('query').value.trim(); const found = documents.find(doc => value === 'https://' + doc.site + '/' + doc.id); if (found) open(found.id); else results(value); };
    $('query').onkeydown = event => { if (event.key === 'Enter') $('search').click(); };
    $('home').onclick = () => results('Northstar');
    $('back').onclick = () => { if (history.length) { const id = history.pop(); if (id) open(id); else results('Northstar'); } };
    $('submit').onclick = () => { submitted = $('conclusion').value === 'unsupported' && selected.has('bulletin') && selected.has('photo') && selected.has('transit'); $('finding').textContent = submitted ? 'Supported: the circulating image is older than the incident; no device match has been established.' : 'Recheck dates and select the primary notice, original image, and transit confirmation.'; refresh(); };
    reset();
  }
  initialize();
})();
