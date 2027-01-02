(() => {
  'use strict';
  const tasks = [
    {label:'Inspect the portal JavaScript and identify its client-side role check.',hint:'Open Sources and locate the role comparison.',why:'Browser JavaScript controls presentation, not server permission.'},
    {label:'Use simulated Developer Tools to change the browser role and reveal the admin link.',hint:'Open Console and use the provided role assignment.',why:'A user controls browser state.'},
    {label:'Request records from the insecure application and inspect the HTTP response.',hint:'Use the admin link, then open Network.',why:'The server incorrectly trusts the client role claim.'},
    {label:'Repeat against a server-authorized application and inspect the denied request.',hint:'Change the demonstration server policy, retry, and read the 403 response.',why:'The server must verify identity and authorization using trusted session state.'}
  ];
  function fresh() {
    return {panel:'Website', role:'student', policy:'insecure', sourceSeen:false, roleChanged:false, insecure:false, secure:false, insecureNetwork:false, secureNetwork:false, request:'', message:'Open Sources to investigate why the admin page is hidden.', act(action,value) {
      if(action==='panel') {this.panel=value; if(value==='Sources')this.sourceSeen=true; if(value==='Network'&&this.request==='200')this.insecureNetwork=true; if(value==='Network'&&this.request==='403')this.secureNetwork=true;}
      if(action==='console-role') {this.role='admin';this.roleChanged=true;this.message='Console updated the browser variable. Return to Website to inspect the UI.';}
      if(action==='policy') {this.policy=value;this.request='';this.message=value==='secure'?'Server now enforces session authorization.':'Server now trusts the browser role claim.';}
      if(action==='request') {this.request=this.policy==='insecure'&&this.role==='admin'?'200':'403';if(this.request==='200')this.insecure=true; if(this.request==='403'&&this.policy==='secure'&&this.role==='admin')this.secure=true; this.message=this.request==='200'?'The server returned fictional admin data because it trusted the role sent by the browser.':'The server rejected the request: the authenticated session still belongs to a student.';}
      return `${action}:${value}`;
    }};
  }
  function render(s) {
    const B=window.CS_BROWSER_DEVTOOLS;
    const website=`<h3>North Valley School Portal</h3><p>Signed in as <strong>student01</strong> · authenticated session role: student</p><div class="cs-security-pagecard"><strong>My dashboard</strong><p>Assignments, announcements, and class resources.</p></div>${s.role==='admin'?'<div class="cs-security-pagecard"><strong>Administration</strong><p>Browser shows the admin link because the local role is admin.</p><button data-act="request">Open restricted student records</button></div>':'<p>Administration link hidden for this account.</p>'}${s.request?`<div class="cs-security-result ${s.request==='200'?'cs-security-danger':'cs-security-success'}"><strong>${s.request==='200'?'200 OK: fictional records returned':'403 Forbidden: request denied'}</strong><p>${s.request==='200'?'The server trusted a browser-supplied role.':'The server verified the actual session role.'}</p></div>`:''}`;
    let content='Use the tabs to inspect the simulated application. The website above stays visible while DevTools changes.';
    if(s.panel==='Sources')content=`<h3>Sources: portal.js</h3>${B.code(`const sessionUser = "student01";\nlet role = "${s.role}"; // browser-managed UI state\nif (role === "admin") {\n  showAdminNavigation();\n}\n// UI visibility does NOT enforce server authorization.`)}<p>Which line hides the link? What would happen if the browser variable changed?</p>`;
    if(s.panel==='Console')content=`<h3>Console</h3>${B.code(`> role\n"${s.role}"`)}<p>Run this simulated JavaScript assignment (no real JavaScript executes):</p><button data-act="console-role">Run: role = "admin"</button>${s.roleChanged?B.code('> role = "admin"\n"admin"'):''}`;
    if(s.panel==='Application')content=`<h3>Application: local UI state</h3>${B.code(`displayName: student01\nrole: ${s.role}\nserverSessionRole: (not stored in browser)`)}<p>The browser can modify its own role display. The server must not trust it.</p>`;
    if(s.panel==='Network')content=`<h3>Network: admin request</h3>${s.request?B.logRows([`GET /api/admin/records   ${s.request} ${s.request==='200'?'OK':'Forbidden'}`,`Cookie: session=student01-session`,`X-Client-Role: ${s.role}`,`Server policy: ${s.policy==='secure'?'verify session role':'trust browser role'}`]):'<p>No request yet. Reveal the admin link and click it.</p>'}`;
    if(s.panel==='Elements')content=B.code(`<nav id="adminNav" style="display:${s.role==='admin'?'block':'none'}">\n  <a href="/api/admin/records">Admin records</a>\n</nav>`);
    content+=`<div class="cs-security-field"><label>Demonstration server policy:</label><button data-act="policy" data-value="insecure" aria-pressed="${s.policy==='insecure'}">Insecure: trust client</button><button data-act="policy" data-value="secure" aria-pressed="${s.policy==='secure'}">Hardened: verify session</button></div>`;
    return B.render({title:'School Portal',url:'https://portal.school.example/dashboard',panel:s.panel,website,content,note:'All requests, records, and browser tools are fictional. The authenticated user remains a student.'});
  }
  const verify=(s,i)=>[s.sourceSeen,s.roleChanged,s.insecure&&s.insecureNetwork,s.secure&&s.secureNetwork][i];
  function boot(){if(window.CS_AI&&window.CS_SIMULATOR_WORKSPACE&&window.CS_BROWSER_DEVTOOLS)window.CS_SIMULATOR_WORKSPACE.start(tasks,fresh,render,verify);}
  document.addEventListener('cs:framework-ready',boot,{once:true}); if(window.CS_AI&&window.CS_SIMULATOR_WORKSPACE&&window.CS_BROWSER_DEVTOOLS)boot();
})();
