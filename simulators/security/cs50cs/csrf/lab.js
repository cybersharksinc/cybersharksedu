(() => {
  'use strict';
  const tasks=[
    {label:'Perform an intentional account change from the bank tab.',hint:'Open the Bank tab and choose the legitimate change.',why:'A normal authorized request establishes the baseline.'},
    {label:'Visit the second site and observe a cross-site request with an eligible cookie.',hint:'Use the News tab with SameSite=None and no CSRF protection.',why:'Browsers may attach cookies to cross-site requests depending on cookie settings.'},
    {label:'Inspect the unwanted request and confirm the account setting changed.',hint:'Open Network and inspect the response, then return to the bank.',why:'A successful forged request changes server state without user intent.'},
    {label:'Enable CSRF protection and verify that a repeat cross-site request is rejected.',hint:'Turn on server token verification and repeat from the news tab.',why:'A session cookie alone does not prove user intent.'}
  ];
  function fresh(){return {panel:'Website',site:'bank',sameSite:'None',protection:'off',notifications:'enabled',legit:false,forged:false,inspected:false,blocked:false,request:null,message:'You are signed in to a fictional bank. First make an intentional setting change.',act(a,v){
    if(a==='panel'){this.panel=v;if(v==='Network'&&this.forged)this.inspected=true;}
    if(a==='site')this.site=v;
    if(a==='same-site')this.sameSite=v;
    if(a==='protection')this.protection=v;
    if(a==='legit'){this.notifications='enabled';this.legit=true;this.request={origin:'bank.example',cookie:true,token:true,status:200,reason:'same-origin request with valid token'};this.message='The bank accepted the intentional change.';}
    if(a==='forge'){
      const cookie=this.sameSite==='None'; const status=!cookie?401:this.protection==='on'?403:200;
      this.request={origin:'news.example',cookie,token:false,status,reason:!cookie?'Cookie omitted by SameSite policy':this.protection==='on'?'Missing CSRF token':'Cookie authenticated request; server did not check intent'};
      if(status===200){this.notifications='disabled';this.forged=true;} else if(this.protection==='on'&&cookie)this.blocked=true;
      this.message=status===200?'The bank setting changed even though the user did not authorize the action.':`The bank rejected the cross-site request (${status}).`;
    }
    return `${a}:${v}`;
  }};}
  function render(s){const B=window.CS_BROWSER_DEVTOOLS;
    const bank=`<h3>Harbor Bank · Account Settings</h3><p>Signed in as account holder. Notifications: <strong>${s.notifications.toUpperCase()}</strong></p><div class="cs-security-pagecard"><p>Choose to keep security notifications enabled.</p><button data-act="legit">Save my notification preference</button></div>`;
    const news=`<h3>Daily News · Sponsored content</h3><p>You opened a second website while still signed in to the bank in another tab.</p><div class="cs-security-pagecard"><strong>Free financial tips</strong><p>Explore an interactive advertisement. This fictional page attempts a background request to the bank.</p><button data-act="forge">Open sponsored widget</button></div>`;
    let content='<p>Use the Website tab to operate the two sites, and Network to inspect requests.</p>';
    if(s.panel==='Network')content=s.request?`<h3>Request inspector</h3>${B.logRows([`POST https://bank.example/settings/notifications`,`Origin: https://${s.request.origin}`,`Cookie: ${s.request.cookie?'session=demo-session':'(not attached)'}`,`X-CSRF-Token: ${s.request.token?'valid-demo-token':'(absent)'}`,`Response: ${s.request.status} · ${s.request.reason}`])}<p>Bank state: notifications ${s.notifications}.</p>`:'<p>No request recorded yet.</p>';
    if(s.panel==='Sources')content=`<h3>Bank server pseudocode</h3>${B.code(`if (!validSession(request.cookie)) return 401;\n${s.protection==='on'?'if (!validCsrfToken(request)) return 403;':'// CSRF token check is missing'}\nupdateNotificationSetting(request.body);\nreturn 200;`)}`;
    if(s.panel==='Application')content=`<h3>Cookies and browser policy</h3>${B.code(`Cookie: session=demo-session\nSameSite=${s.sameSite}; Secure; HttpOnly`)}<p>SameSite affects whether the browser sends a cookie with cross-site requests. It does not replace server-side CSRF checks in all situations.</p>`;
    if(s.panel==='Console')content=B.code(s.request?`> lastResponse.status\n${s.request.status}`:'> No request yet');
    if(s.panel==='Elements')content=B.code(`<form method="POST" action="/settings/notifications">\n  <button>Save preference</button>\n</form>`);
    content+=`<div class="cs-security-field"><label>Cookie policy:</label><button data-act="same-site" data-value="None" aria-pressed="${s.sameSite==='None'}">SameSite=None</button><button data-act="same-site" data-value="Strict" aria-pressed="${s.sameSite==='Strict'}">SameSite=Strict</button></div><div class="cs-security-field"><label>Server CSRF token check:</label><button data-act="protection" data-value="off" aria-pressed="${s.protection==='off'}">Off</button><button data-act="protection" data-value="on" aria-pressed="${s.protection==='on'}">On</button></div>`;
    return `<div class="cs-security-field"><strong>Browser tabs:</strong><button data-act="site" data-value="bank" aria-pressed="${s.site==='bank'}">🏦 Harbor Bank</button><button data-act="site" data-value="news" aria-pressed="${s.site==='news'}">📰 Daily News</button></div>`+B.render({title:s.site==='bank'?'Harbor Bank':'Daily News',url:s.site==='bank'?'https://bank.example/settings':'https://news.example/article',panel:s.panel,website:s.site==='bank'?bank:news,content,note:'Controlled simulation: no requests to real websites. Cross-site cookie behavior is simplified to an explicit SameSite comparison.'});
  }
  const verify=(s,i)=>[s.legit,s.forged,s.inspected,s.blocked][i];
  function boot(){if(window.CS_AI&&window.CS_SIMULATOR_WORKSPACE&&window.CS_BROWSER_DEVTOOLS)window.CS_SIMULATOR_WORKSPACE.start(tasks,fresh,render,verify);}
  document.addEventListener('cs:framework-ready',boot,{once:true});if(window.CS_AI&&window.CS_SIMULATOR_WORKSPACE&&window.CS_BROWSER_DEVTOOLS)boot();
})();
