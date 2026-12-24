(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const datasets={
    Alerts:[
      ['A01','09:04','Wazuh','Port-scan threshold','10.44.8.77 → 10.44.8.10; 19 distinct ports'],
      ['A02','09:08','Wazuh','Authentication failures','10.44.8.77 → portal.harbor.test; 6 failed logins'],
      ['A03','09:12','Wazuh','HTTP cleartext detected','10.44.8.25 → 10.44.8.10; ordinary user login'],
      ['A04','09:18','Wazuh','Routine update','10.44.8.31; package update successful']
    ],
    Network:[
      ['N01','09:04','NetFlow','SYN burst','10.44.8.77 → 10.44.8.10 ports 21,22,80,443,8080 and others'],
      ['N02','09:08','HTTP','POST /admin/login','10.44.8.77 → 10.44.8.10; six HTTP 401 responses'],
      ['N03','09:12','HTTP','POST /login','10.44.8.25 → 10.44.8.10; HTTP 200; credentials sent without TLS'],
      ['N04','09:18','DNS','Routine lookup','10.44.8.31 → DNS resolver; expected traffic']
    ],
    Endpoint:[
      ['E01','09:04','web01','Firewall accepts SYN','10.44.8.77 attempted multiple service connections'],
      ['E02','09:08','web01','Application authentication','admin: 6 failed attempts; no successful session for 10.44.8.77'],
      ['E03','09:09','web01','Process audit','No unusual child process observed during window'],
      ['E04','09:12','web01','Web access log','Employee session from 10.44.8.25 succeeded over HTTP']
    ]
  };
  const tasks=[
    {label:'Inspect the detection alerts.',need:['Alerts'],hint:'Start with Alerts and select an event.',why:'Alerts identify possible incidents, not conclusions.'},
    {label:'Correlate network evidence.',need:['Network'],hint:'Inspect Network records for the suspicious source.',why:'Network evidence helps reconstruct activity.'},
    {label:'Check endpoint evidence for authentication success.',need:['Endpoint'],hint:'Inspect the server application log.',why:'Failed logins do not establish compromise.'},
    {label:'Pin at least one relevant record from each source.',need:['pins'],hint:'Select a record then Pin evidence. Use three tabs.',why:'Cross-source correlation strengthens conclusions.'},
    {label:'Submit a supported assessment with follow-up actions.',need:['report'],hint:'State the source, what occurred, what is not established, and how to handle cleartext credentials.',why:'Analysts must separate observation, uncertainty and remediation.'}
  ];
  let tab='Alerts',filter='',selected=null,seen=new Set(),pins=new Map(),flags=new Set(),hints=new Set();
  function mark(k){flags.add(k);renderTasks();}
  function renderTasks(){ $('tasks').innerHTML=tasks.map((t,i)=>{const done=t.need.every(x=>flags.has(x));return `<div class="task ${done?'done':''}"><strong>${done?'✓':'○'} ${esc(t.label)}</strong><div><button data-h="${i}">Hint</button><button data-w="${i}">Why?</button></div>${hints.has('h'+i)?`<small>${esc(t.hint)}</small>`:''}${hints.has('w'+i)?`<small>${esc(t.why)}</small>`:''}</div>`;}).join('');$('tasks').querySelectorAll('[data-h]').forEach(b=>b.onclick=()=>{hints.add('h'+b.dataset.h);renderTasks();});$('tasks').querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{hints.add('w'+b.dataset.w);renderTasks();});$('completion').hidden=!tasks.every(t=>t.need.every(x=>flags.has(x)));}
  function render(){ $('tabs').innerHTML=Object.keys(datasets).map(k=>`<button class="${tab===k?'active':''}" data-tab="${k}">${k} (${datasets[k].length})</button>`).join('');$('tabs').querySelectorAll('button').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;render();});const visible=datasets[tab].filter(r=>r.join(' ').toLowerCase().includes(filter));$('records').innerHTML=visible.map(r=>`<tr data-id="${r[0]}"><td>${r[0]}</td><td>${r[1]}</td><td>${esc(r[2])}</td><td>${esc(r[3])}</td><td>${esc(r[4])}</td></tr>`).join('');$('records').querySelectorAll('tr').forEach(row=>row.onclick=()=>{const r=datasets[tab].find(x=>x[0]===row.dataset.id);selected={tab,record:r};seen.add(tab);mark(tab);$('detail').innerHTML=`${esc(r.join(' | '))}<div><button id="pin">Pin evidence</button></div>`;$('pin').onclick=()=>{pins.set(r[0],{tab,record:r});if(new Set([...pins.values()].map(p=>p.tab)).size===3)mark('pins');renderPins();};});renderPins();}
  function renderPins(){$('pinned').innerHTML=[...pins.values()].map(p=>`<div><strong>${p.record[0]} · ${p.tab}</strong> ${esc(p.record[3])}: ${esc(p.record[4])} <button data-unpin="${p.record[0]}">Remove</button></div>`).join('')||'<p>No pinned evidence.</p>';$('pinned').querySelectorAll('[data-unpin]').forEach(b=>b.onclick=()=>{pins.delete(b.dataset.unpin);flags.delete('pins');if(new Set([...pins.values()].map(p=>p.tab)).size===3)flags.add('pins');renderPins();renderTasks();});}
  function reset(){tab='Alerts';filter='';selected=null;seen=new Set();pins=new Map();flags=new Set();hints=new Set();$('query').value='';$('summary').value='';$('source').value='';$('activity').value='';$('detail').textContent='Select a record.';$('status').textContent='';render();renderTasks();}
  $('search').onclick=()=>{filter=$('query').value.toLowerCase().trim();render();};$('resetFilter').onclick=()=>{filter='';$('query').value='';render();};$('query').onkeydown=e=>{if(e.key==='Enter')$('search').click();};
  $('submit').onclick=()=>{const text=$('summary').value.toLowerCase();const ok=$('activity').value==='attempt'&&$('source').value.trim()==='10.44.8.77'&&flags.has('pins')&&text.length>=70&&/http|tls|https/.test(text)&&/fail|unsuccessful|no evidence|not confirmed/.test(text)&&/reset|investigat|review|enable|migrat|protect/.test(text);if(ok)mark('report');$('status').textContent=ok?'Assessment accepted: scanning and failed logins are supported; compromise is not established. Review HTTP exposure and follow-up.':'Include three evidence sources, correct IP and activity, uncertainty about success, and a concrete HTTP/TLS remediation.';};
  $('restart').onclick=reset;reset();
})();
