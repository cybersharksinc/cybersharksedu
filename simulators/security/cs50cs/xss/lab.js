(() => {
  'use strict';
  const samples={normal:'Thanks for the lesson!',markup:'Great <strong>lesson!</strong>',event:'<img src="missing.png" onerror="alert(1)">'};
  const tasks=[
    {label:'Submit an ordinary comment to the vulnerable message board.',hint:'Start with the ordinary message and press Post comment.',why:'First establish what the page is supposed to do.'},
    {label:'Submit the formatting sample and observe how unsafe HTML insertion changes the page.',hint:'Choose the formatting sample and post it to the vulnerable site.',why:'A browser may interpret untrusted input as markup.'},
    {label:'Investigate the benign event-handler demonstration and inspect the vulnerable code.',hint:'Post the event sample, then open Sources.',why:'Event-handler attributes can cross the data-to-code boundary.'},
    {label:'Apply a text-only rendering repair in the simulated source editor.',hint:'In Sources, select textContent and apply the repair.',why:'Safe DOM text APIs do not parse user data as HTML.'},
    {label:'Retest both ordinary and special-character input after the repair.',hint:'Post the ordinary and event samples with the repaired renderer.',why:'A repair must preserve normal functionality while stopping interpretation.'}
  ];
  function fresh(){return {panel:'Website',mode:'unsafe',sample:'normal',input:samples.normal,posted:'',normal:false,markup:false,event:false,source:false,repaired:false,safeNormal:false,safeEvent:false,selectedFix:'',message:'Begin by posting an ordinary comment.',act(a,v){
    if(a==='panel'){this.panel=v;if(v==='Sources'&&this.event)this.source=true;}
    if(a==='sample'){this.sample=v;this.input=samples[v];}
    if(a==='post'){
      this.posted=this.input;
      if(this.mode==='unsafe'&&this.input===samples.normal)this.normal=true;
      if(this.mode==='unsafe'&&this.input===samples.markup)this.markup=true;
      if(this.mode==='unsafe'&&this.input===samples.event)this.event=true;
      if(this.mode==='safe'&&this.input===samples.normal)this.safeNormal=true;
      if(this.mode==='safe'&&this.input===samples.event)this.safeEvent=true;
      this.message=this.mode==='safe'?'The input is now displayed literally as text.':'Inspect the rendered comment and DevTools to see how the browser interpreted it.';
    }
    if(a==='fix-choice')this.selectedFix=v;
    if(a==='apply'&&this.selectedFix==='textContent'){this.mode='safe';this.repaired=true;this.posted='';this.message='Repair applied: commentBox.textContent = userComment. Retest both samples.';}
    return `${a}:${v}`;
  }};}
  function render(s){const B=window.CS_BROWSER_DEVTOOLS, e=B.escape;
    let preview='<em>Post a comment to preview it.</em>';
    if(s.posted){
      if(s.mode==='safe')preview=e(s.posted);
      else if(s.posted===samples.markup)preview='Great <strong>lesson!</strong>';
      else if(s.posted===samples.event)preview='<span class="cs-security-result cs-security-danger">[Simulated: broken image and an event handler that would execute JavaScript in an unsafe browser context. No script executes here.]</span>';
      else preview=e(s.posted);
    }
    const website=`<h3>Campus Discussion Board</h3><p>Share a comment about today's class.</p><div class="cs-security-pagecard"><label for="comment-input">Comment</label><textarea id="comment-input" data-field="input" rows="2" style="width:100%">${e(s.input)}</textarea><div class="cs-security-field"><button data-act="sample" data-value="normal">Ordinary sample</button><button data-act="sample" data-value="markup">Formatting sample</button><button data-act="sample" data-value="event">Event-handler sample</button><button data-act="post">Post comment</button></div></div><div class="cs-security-pagecard"><strong>Published comment</strong><p>${preview}</p></div><p>Renderer: <strong>${s.mode==='safe'?'Text-only (hardened)':'HTML interpretation (vulnerable)'}</strong></p>`;
    let content='<p>Inspect how the page renders submitted comments. Try the samples in the website above.</p>';
    if(s.panel==='Sources')content=`<h3>Sources: comments.js</h3>${B.code(`const userComment = readCommentField();\ncommentBox.${s.mode==='safe'?'textContent':'innerHTML'} = userComment;`)}<p>Choose a replacement DOM API. This is a simulated source edit, not arbitrary code execution.</p><div class="cs-security-field"><button data-act="fix-choice" data-value="innerHTML" aria-pressed="${s.selectedFix==='innerHTML'}">innerHTML</button><button data-act="fix-choice" data-value="textContent" aria-pressed="${s.selectedFix==='textContent'}">textContent</button><button data-act="apply">Apply selected repair</button></div>`;
    if(s.panel==='Elements')content=`<h3>Elements: rendered DOM</h3>${B.code(s.mode==='safe'?`<p class="comment">${s.posted||'(no comment)'}</p>  // text node`:s.posted===samples.markup?'<p class="comment">Great <strong>lesson!</strong></p>':s.posted===samples.event?'<p class="comment"><img src="missing.png" onerror="alert(1)"></p>':'<p class="comment">'+(s.posted||'')+'</p>')}<p>In the vulnerable page, submitted markup can create HTML elements. In the hardened page, it remains a text node.</p>`;
    if(s.panel==='Console')content=B.code(s.posted===samples.event&&s.mode==='unsafe'?'[simulation] Image load failed; onerror handler would run.\n[simulation] JavaScript execution blocked in this training lab.':'> No script events recorded.');
    if(s.panel==='Network')content=B.logRows(s.posted?['POST /comments  200 OK','Content-Type: application/x-www-form-urlencoded','Response: comment stored for preview']:['No comment submission yet.']);
    if(s.panel==='Application')content='<p>This lab uses fictional local state and does not send data to a server.</p>';
    return B.render({title:'Campus Discussion',url:'https://discussion.school.example/comments',panel:s.panel,website,content,note:'The original Cybersharks XSS repair lab informed this flow: ordinary input, unsafe interpretation, source inspection, repair, and retesting. No arbitrary scripts run.'});
  }
  const verify=(s,i)=>[s.normal,s.markup,s.event&&s.source,s.repaired,s.safeNormal&&s.safeEvent][i];
  function boot(){if(window.CS_AI&&window.CS_SIMULATOR_WORKSPACE&&window.CS_BROWSER_DEVTOOLS)window.CS_SIMULATOR_WORKSPACE.start(tasks,fresh,render,verify);}
  document.addEventListener('cs:framework-ready',boot,{once:true});if(window.CS_AI&&window.CS_SIMULATOR_WORKSPACE&&window.CS_BROWSER_DEVTOOLS)boot();
})();
