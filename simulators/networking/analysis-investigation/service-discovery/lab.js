(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const escape = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const tasks=[
    {label:'Run an initial Nmap scan against the authorized lab host.',hint:'Try nmap 10.44.8.10.',why:'An initial scan provides a baseline of common ports.'},
    {label:'Scan beyond the default port selection to discover the web service.',hint:'Use nmap -p- 10.44.8.10 or specify a port range.',why:'Services can listen outside common-port selections.'},
    {label:'Visit the web server using the IP address and discovered port.',hint:'A nonstandard HTTP port belongs after a colon in the URL.',why:'The browser defaults to port 80 for HTTP unless another port is specified.'},
    {label:'Explain why the initial scan missed the service.',hint:'Compare default scanning with -p-.',why:'A scan result is limited by the scope of the scan.'}
  ];
  let mission,initial=false,wide=false,visited=false,explained=false;
  function reset(){initial=false;wide=false;visited=false;explained=false;$('terminal').textContent='lab@cybersharks:~$ Ready. Type help for supported commands.';$('browser').textContent='No page loaded.';render();}
  function render(){mission?.render();}
  function execute(){const raw=$('command').value.trim();if(!raw)return;const cmd=raw.toLowerCase().replace(/\s+/g,' ');let out='Command not supported in this simulated environment. Type help.';
    if(cmd==='help')out='Supported: nmap 10.44.8.10 | nmap -p- 10.44.8.10 | nmap -p 1-65535 10.44.8.10 | nmap -p 8088 10.44.8.10';
    else if(/^nmap\s+10\.44\.8\.10$/.test(cmd)){initial=true;out='Nmap scan report for 10.44.8.10\n22/tcp open ssh\n80/tcp closed http\nNote: default scan tests commonly used ports, not all 65535.';}
    else if(/^nmap\s+-p(?:-|\s+1-65535|\s+8088)\s+10\.44\.8\.10$/.test(cmd)){wide=true;out='Nmap scan report for 10.44.8.10\n22/tcp open ssh\n8088/tcp open http\nAll other scanned ports closed or filtered.';}
    else if(cmd.startsWith('nmap'))out='Only the authorized simulated target 10.44.8.10 is available. Check command syntax.';
    $('terminal').textContent+='\nlab@cybersharks:~$ '+raw+'\n'+out;$('command').value='';render();
  }
  function init(){if(!window.CS_AI||!window.CS_HELP)return setTimeout(init,60);
    mission=CS_AI.createMission(tasks,i=>[initial,wide,visited,explained][i],reset);
    $('run').onclick=execute;$('command').onkeydown=e=>{if(e.key==='Enter')execute();};
    $('visit').onclick=()=>{const address=$('url').value.trim().toLowerCase().replace(/\/$/,'');if(wide&&address==='http://10.44.8.10:8088'){visited=true;$('browser').innerHTML='<h3>Harbor Lab Portal</h3><p>Service discovered. This is the authorized internal test portal on TCP 8088.</p>';}else $('browser').textContent='Connection failed. Check the host, protocol, and port.';render();};
    $('explain').onclick=()=>{explained=$('reason').value==='common';$('status').textContent=explained?'Correct: default scanning does not enumerate all ports.':'Revisit the default scan output.';render();};render();
  }
  init();
})();
