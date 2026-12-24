(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const escape = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const tasks=[
    {label:'Load and inspect the network capture.',hint:'Use Load incident capture and select individual packets.',why:'Packet-level evidence precedes conclusions.'},
    {label:'Isolate suspicious traffic with a display filter.',hint:'Filter by ip.addr == 10.44.8.77.',why:'Filtering reduces noise without discarding evidence.'},
    {label:'Follow the suspicious conversation.',hint:'Select a relevant packet and choose Follow selected conversation.',why:'A sequence of packets is more informative than one packet.'},
    {label:'Submit supported findings without overclaiming.',hint:'Identify the scanning host, failed logins, and plaintext HTTP exposure. Do not claim a confirmed breach.',why:'Security reports must separate observed evidence from inference.'}
  ];
  const rows=[
    ['10.44.8.25','10.44.8.10','DNS','Query portal.harbor.test'],
    ['10.44.8.77','10.44.8.10','TCP','SYN port 21'],
    ['10.44.8.77','10.44.8.10','TCP','SYN port 22'],
    ['10.44.8.77','10.44.8.10','TCP','SYN port 80'],
    ['10.44.8.25','10.44.8.10','HTTP','POST /login user=employee password=[redacted] (plaintext transport)'],
    ['10.44.8.77','10.44.8.10','HTTP','POST /admin/login attempt 1; 401 Unauthorized'],
    ['10.44.8.77','10.44.8.10','HTTP','POST /admin/login attempt 2; 401 Unauthorized'],
    ['10.44.8.77','10.44.8.10','HTTP','POST /admin/login attempt 3; 401 Unauthorized'],
    ['10.44.8.25','10.44.8.10','HTTP','GET /dashboard; 200 OK'],
    ['10.44.8.77','10.44.8.10','HTTP','POST /admin/login attempt 4; 401 Unauthorized']
  ];
  let mission,loaded=false,selected=-1,filtered=false,followed=false,reported=false;
  function render(){if(!loaded){$('packets').textContent='Capture not loaded.';mission?.render();return;}
    const f=$('filter').value.trim().toLowerCase();
    const show=rows.map((r,i)=>({r,i})).filter(({r})=>!f||(f==='http'&&r[2]==='HTTP')||(f==='dns'&&r[2]==='DNS')||(f==='ip.addr == 10.44.8.77'&&r.includes('10.44.8.77'))||(f==='tcp.port == 80'&&r[2]==='HTTP'));
    $('packets').innerHTML='<table class="lab-table"><thead><tr><th>#</th><th>Source</th><th>Destination</th><th>Protocol</th><th>Summary</th></tr></thead><tbody>'+show.map(({r,i})=>`<tr data-id="${i}"><td>${i+1}</td><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td>${escape(r[3])}</td></tr>`).join('')+'</tbody></table>';
    mission?.render();
  }
  function reset(){loaded=false;selected=-1;filtered=false;followed=false;reported=false;$('filter').value='';$('detail').textContent='Load the capture to begin.';$('report').textContent='No findings submitted.';render();}
  function init(){if(!window.CS_AI||!window.CS_HELP)return setTimeout(init,60);
    mission=CS_AI.createMission(tasks,i=>[loaded,filtered,followed,reported][i],reset);
    $('load').onclick=()=>{loaded=true;render();};
    $('filter').oninput=()=>{filtered=$('filter').value.trim()==='ip.addr == 10.44.8.77';render();};
    $('packets').onclick=e=>{const id=Number(e.target.closest('[data-id]')?.dataset.id);if(!Number.isInteger(id)||!rows[id])return;selected=id;$('detail').textContent=`Frame ${id+1}\n${rows[id].join(' | ')}`;render();};
    $('follow').onclick=()=>{if(selected<0)return;$('detail').textContent=rows.filter(r=>r[0]===rows[selected][0]).map(r=>r.join(' | ')).join('\n');followed=true;render();};
    $('submit').onclick=()=>{reported=followed&&filtered&&$('source').value==='10.44.8.77'&&$('activity').value==='scan'&&$('weakness').value==='http';$('report').textContent=reported?'Evidence supports port probing, four failed administrative logins, and an HTTP confidentiality risk. No successful login or exfiltration is established.':'Findings are incomplete or unsupported. Reinspect the traffic and avoid inferring success from failed requests.';render();};
    render();
  }
  init();
})();
