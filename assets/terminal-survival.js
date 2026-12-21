
(()=>{'use strict';
const host=document.getElementById('terminal-survival-app');if(!host)return;
const objectives=[
['Run your first command','Use pwd to identify the current directory.'],
['List files','Use ls to see what is in the current directory.'],
['Change directory','Navigate into Documents with cd.'],
['Recall command history','Use the Up arrow to recall a previous command.'],
['Use Tab completion','Type cd Doc and press Tab to complete Documents.'],
['Clear the screen','Run clear or use Ctrl+L.'],
['Copy terminal text','Select terminal output and use Ctrl+Shift+C or the Copy selection control.'],
['Paste into the terminal','Use Ctrl+Shift+V or the Paste control.'],
['Interrupt a running command','Start the simulated long-running task, then press Ctrl+C or Interrupt.'],
['Search command history','Use Ctrl+R or the History search control.'],
['Change terminal appearance','Open Preferences and select a different terminal theme.'],
['Recover from paused output','Pause output with Ctrl+S, then resume with Ctrl+Q.'],
['Scroll terminal output','Use the terminal output scrollbar or Shift+Page Up/Down to review earlier lines.']
];
const initial=()=>({name:'',ticket:'',started:false,startedAt:'',attempt:'',code:'',done:new Set(),hints:{},explained:new Set(),log:[],history:[],histIndex:0,dir:'/home/student',lines:[['Welcome to the Cybersharks terminal practice environment.','muted']],input:'',selected:'',clipboard:'',theme:'Midnight',settings:false,running:false,paused:false,searching:false,message:'',searchTerm:'',copyReady:false,tabReady:false,helpPanel:null});
let s=initial();
const safe=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const add=(txt,cls='output')=>{s.lines.push([txt,cls]);if(s.lines.length>150)s.lines.shift()};
const record=x=>s.log.push({at:new Date().toISOString(),action:x});
const pad=x=>String(x).padStart(2,'0');
function complete(i){if(!s.started||s.done.has(i))return;s.done.add(i);record('Completed: '+objectives[i][0]);if(s.done.size===objectives.length&&!s.code){const n=s.name.split(/\s+/),d=new Date(),r=new Uint8Array(4);crypto.getRandomValues(r);s.code=(n[0][0]+n.at(-1)[0]).toUpperCase()+'-'+String(d.getFullYear()).slice(2)+pad(d.getMonth()+1)+pad(d.getDate())+'-'+pad(d.getHours())+pad(d.getMinutes())+'-'+[...r].map(v=>v.toString(16).padStart(2,'0')).join('').toUpperCase()}}
function begin(){const name=document.getElementById('student-name')?.value.trim().replace(/\s+/g,' ');if(!name||name.split(' ').length<2){alert('Enter first and last name.');return}s.name=name;s.ticket=document.getElementById('ticket')?.value.trim()||'';s.started=true;s.startedAt=new Date().toISOString();s.attempt=crypto.randomUUID();record('Started');render()}
function reset(){if(confirm('Reset the entire simulation? This erases identity, objectives, and activity history.')){s=initial();render()}}
function run(raw){
 if(!s.started)return;
 const cmd=raw.trim();if(!cmd)return;
 add('student@cybersharks:'+s.dir+'$ '+cmd,'muted');s.history.push(cmd);s.histIndex=s.history.length;record('Command: '+cmd);
 if(s.paused){add('Output is paused. Press Ctrl+Q to resume.','error');render();return}
 if(s.running){add('The foreground task is running. Press Ctrl+C to interrupt it.','error');render();return}
 const parts=cmd.split(/\s+/),c=parts[0],arg=parts.slice(1).join(' ');
 if(c==='pwd'){add(s.dir);complete(0)}
 else if(c==='ls'){add(s.dir==='/home/student'?'Documents  Downloads  Pictures  notes.txt':'instructions.txt  status.txt');complete(1)}
 else if(c==='cd'){
  if(!arg||arg==='~'){s.dir='/home/student';add('')}
  else if(arg==='Documents'||arg==='~/Documents'||arg==='/home/student/Documents'){s.dir='/home/student/Documents';complete(2)}
  else if(arg==='..'){s.dir='/home/student'}
  else add('cd: '+arg+': No such file or directory','error');
 }
 else if(c==='clear'){s.lines=[];complete(5)}
 else if(c==='echo'){add(arg)}
 else if(c==='cat'&&arg==='status.txt'&&s.dir.endsWith('Documents'))add('System status: operational');
 else if(c==='sleep'||c==='long-task'){s.running=true;add('Foreground task running... Use Ctrl+C to stop it.')}
 else if(c==='history'){add(s.history.map((x,i)=>(i+1)+'  '+x).join('\n'))}
 else if(c==='help'){add('Try: pwd, ls, cd Documents, clear, echo hello, history, long-task, cat status.txt.')}
 else add(c+': command not found in this practice environment','error');
 render();
}
function keyAction(kind){
 if(!s.started)return;
 if(kind==='interrupt'){if(s.running){s.running=false;add('^C  Process interrupted.');complete(8)}else add('^C  No foreground task to interrupt.');record('Ctrl+C / interrupt')}
 if(kind==='clear'){s.lines=[];complete(5);record('Ctrl+L')}
 if(kind==='history'){s.searching=true;complete(9);record('Ctrl+R')}
 if(kind==='pause'){s.paused=true;add('Output paused (Ctrl+S).');record('Ctrl+S')}
 if(kind==='resume'){if(s.paused){s.paused=false;add('Output resumed (Ctrl+Q).');complete(11)}record('Ctrl+Q')}
 if(kind==='scroll'){complete(12);record('Reviewed terminal scrollback')}
 if(kind==='up'){if(s.history.length){s.histIndex=Math.max(0,s.histIndex-1);s.input=s.history[s.histIndex];complete(3);record('Up arrow: recalled history')}}
 if(kind==='down'){s.histIndex=Math.min(s.history.length,s.histIndex+1);s.input=s.history[s.histIndex]||''}
 if(kind==='tab'){if(s.input.trim()==='cd Doc'){s.input='cd Documents/';complete(4);record('Tab completion')}else{s.message='Try typing cd Doc before pressing Tab.'}}
 if(kind==='copy'){const selection=window.getSelection()?.toString().trim();if(selection&&window.getSelection().anchorNode?.parentElement?.closest('#terminal-output'))s.selected=selection;if(s.selected){s.clipboard=s.selected;complete(6);record('Copied selected output');s.message='Text copied to the simulated terminal clipboard.'}else{s.message='First select text in the terminal output.'}}
 if(kind==='paste'){if(s.clipboard){s.input+=s.clipboard;complete(7);record('Pasted clipboard text');s.message='Text pasted into the terminal command line.'}else{s.message='Copy some terminal output first.'}}
 render();
 if(kind==='paste'||kind==='up'||kind==='down'||kind==='tab')document.getElementById('terminal-input')?.focus();
}
const MAX_HINTS = 3;
const exactSteps = [
  "pwd",
  "ls",
  "cd Documents",
  "Press ↑ History after entering a command.",
  "Type cd Doc, then press Tab.",
  "clear",
  "Select output text, then press Ctrl+Shift+C or Copy selection.",
  "Press Ctrl+Shift+V or select Paste after copying output.",
  "long-task, then Ctrl+C to interrupt.",
  "Ctrl+R, then search your command history.",
  "Select Preferences > Color profile > Amber.",
  "Ctrl+S to pause, then Ctrl+Q to resume.",
  "Scroll the output pane or select Scroll output."
];
function hint(i,explain){
 if(!s.started||!objectives[i])return;
 const previous=s.helpPanel;
 if(explain){
  const firstView=!s.explained.has(i);
  s.explained.add(i);
  s.helpPanel={index:i,type:'why',text:objectives[i][1]+' This skill works differently in terminal emulators than in graphical text editors.'};
  if(firstView)record('Explanation: '+objectives[i][0]);
 }else{
  const used=s.hints[i]||0;
  const next=Math.min(MAX_HINTS,used+1);
  if(next>used){s.hints[i]=next;record('Hint '+next+': '+objectives[i][0]);}
  const text=next===1?objectives[i][1]:next===2?'Use the simulated terminal controls, or the corresponding keyboard shortcut when your browser allows it.':exactSteps[i];
  s.helpPanel={index:i,type:'hint',text,level:next};
 }
 // Keep the message for ordinary terminal feedback, but show help beside its task.
 s.message='';
 render();
}
function exportEvidence(){
 if(!s.started){alert('Start the simulation first.');return}
 const evidence={format:'cybersharks-terminal-v1',student:s.name,ticket:s.ticket,attempt:s.attempt,started:s.startedAt,exported:new Date().toISOString(),status:s.done.size===objectives.length?'COMPLETE':'INCOMPLETE',completionCode:s.code||'Not issued',objectives:objectives.map(([name],i)=>({name,completed:s.done.has(i),hints:s.hints[i]||0,explanation:s.explained.has(i)})),activity:s.log};
 const lines=['CYBERSHARKS INC. | TERMINAL SURVIVAL EVIDENCE','Student: '+evidence.student,'Ticket: '+(s.ticket||'None'),'Attempt: '+s.attempt,'Started: '+s.startedAt,'Exported: '+evidence.exported,'Status: '+evidence.status,'Completion code: '+evidence.completionCode,'','OBJECTIVES',...evidence.objectives.map(x=>(x.completed?'[X] ':'[ ] ')+x.name+' | Hints '+x.hints+' | Explanation '+(x.explanation?'Yes':'No')),'','ACTIVITY',...s.log.map(x=>x.at+' | '+x.action)];
 const blob=new Blob([lines.join('\n')],{type:'text/plain'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='terminal-survival-'+s.name.replace(/\s+/g,'_')+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
}
function render(){
 host.innerHTML=`<div class="eyebrow">Cybersharks Inc. / Computer Survival Skills</div><h1>Terminal Survival Skills</h1><p class="sub">Ubuntu-style terminal basics: keyboard behavior, navigation, command history, copying, scrolling, and appearance.</p>
 <div class="layout"><aside class="panel"><h2>Student & objectives</h2>
 ${s.started?`<p><strong>${safe(s.name)}</strong> · <span class="status">Identity locked</span></p><p class="status">${s.done.size}/${objectives.length} completed</p>`:`<label for="student-name">First and last name</label><input class="full" id="student-name" placeholder="First Last"><label for="ticket">Ticket (optional)</label><input class="full" id="ticket" placeholder="Ticket number"><button data-op="begin">Start simulation</button>`}
 ${objectives.map(([name,desc],i)=>`<div class="task${s.done.has(i)?' done':''}"><span class="mark">${s.done.has(i)?'✓':'○'}</span><strong>${safe(name)}</strong><small>${safe(desc)}</small><button class="cs-help-btn" data-op="hint:${i}" ${s.hints[i]>=MAX_HINTS?'disabled title="All three hints have been shown"':''}>${s.hints[i]>=MAX_HINTS?'All hints shown':'Hint'+(s.hints[i]?' ('+s.hints[i]+'/'+MAX_HINTS+')':'')}</button><button class="cs-help-btn" data-op="why:${i}">Why?</button>${s.helpPanel?.index===i?`<div class="cs-help-output task-help" role="status" aria-live="polite"><strong>${s.helpPanel.type==='why'?'WHY THIS MATTERS':'HINT '+s.helpPanel.level+' OF '+MAX_HINTS}</strong><p>${safe(s.helpPanel.text)}</p></div>`:''}</div>`).join('')}
 <div class="actions"><button data-op="export">Export evidence</button><button data-op="reset">Reset simulation</button></div></aside>
 <section class="panel"><h2>Interactive terminal</h2><p class="note">This is a simulated shell. Commands do not run on your actual computer. Some shortcuts may be intercepted by your browser or operating system.</p>
 ${s.started?`<div class="term" style="${s.theme==='Amber'?'--term-bg:#211a12;--term-ink:#ffddb0;--term-accent:#ffbf69':s.theme==='Light'?'--term-bg:#e9eff6;--term-ink:#1b2b3d;--term-accent:#146a75':''}">
 <div class="term-head"><span>student@cybersharks: ~ · ${safe(s.theme)}</span><button data-op="preferences">Preferences</button></div>
 <div class="term-scroll" id="terminal-output" tabindex="0" aria-label="Terminal output; select text to copy">${s.lines.map(([text,cls])=>`<div class="${safe(cls)}">${safe(text)}</div>`).join('')}</div>
 <div class="term-inputline"><span>student@cybersharks:~$</span><input id="terminal-input" aria-label="Terminal command" autocomplete="off" spellcheck="false" value="${safe(s.input)}" ${s.running?'placeholder="Use Ctrl+C to interrupt"':''}></div></div>
 ${s.settings?`<div class="settings"><strong>Terminal Preferences</strong><p class="note">Themes affect only this simulated terminal. Real terminal settings are usually available from the application menu or Preferences.</p><label for="theme">Color profile</label><select id="theme"><option ${s.theme==='Midnight'?'selected':''}>Midnight</option><option ${s.theme==='Amber'?'selected':''}>Amber</option><option ${s.theme==='Light'?'selected':''}>Light</option></select><button data-op="close-settings">Close</button></div>`:''}
 <div class="actions"><strong>Terminal actions:</strong><div class="row">
 <button data-op="scroll">Scroll output</button><button data-op="up">↑ History</button><button data-op="down">↓ History</button><button data-op="tab">Tab completion</button><button data-op="clear">Ctrl+L Clear</button><button data-op="history">Ctrl+R Search</button>
 <button data-op="copy">Copy selection</button><button data-op="paste">Paste (context menu)</button><button data-op="interrupt">Ctrl+C Interrupt</button><button data-op="pause">Ctrl+S Pause</button><button data-op="resume">Ctrl+Q Resume</button></div></div>
 ${s.searching?`<div class="settings"><label for="history-search">Search previous commands</label><input class="full" id="history-search" placeholder="Enter a command fragment" value="${safe(s.searchTerm)}"><div class="note">${safe(s.history.filter(x=>x.includes(s.searchTerm)).slice(-6).join(' | ')||'No history matches')}</div><button data-op="close-search">Close search</button></div>`:''}
 <div class="hint"><strong>Terminal differences:</strong> Ctrl+C interrupts a process, Ctrl+Shift+C copies selected text, Ctrl+Shift+V pastes, and Ctrl+S may pause output. Use Ctrl+Q to resume. Shift+Page Up/Down often scrolls terminal history. Scrolling and shortcut behavior vary by terminal emulator.</div>
 <p class="note">Try <kbd>pwd</kbd>, <kbd>ls</kbd>, <kbd>cd Documents</kbd>, <kbd>clear</kbd>, <kbd>history</kbd>, <kbd>long-task</kbd>, or <kbd>help</kbd>. Select text in the terminal output to copy it.</p>`:'<div class="hint">Enter your name and start the simulation to activate the terminal.</div>'}
 ${s.message?`<div class="hint" role="status">${safe(s.message)}</div>`:''}<h2>Activity log</h2><div class="log">${safe(s.log.slice(-8).map(x=>x.action).join('\n')||'No activity yet.')}</div></section></div>`;
}
host.addEventListener('click',e=>{const b=e.target.closest('[data-op]');if(!b)return;const op=b.dataset.op;
 if(op==='begin')begin();else if(op==='reset')reset();else if(op==='export')exportEvidence();else if(op.startsWith('hint:'))hint(Number(op.slice(5)),false);else if(op.startsWith('why:'))hint(Number(op.slice(4)),true);
 else if(op==='preferences'){s.settings=true;render()}else if(op==='close-settings'){s.settings=false;render()}
 else if(op==='close-search'){s.searching=false;render()}
 else keyAction(op);
});
host.addEventListener('change',e=>{if(e.target.id==='theme'){s.theme=e.target.value;complete(10);record('Changed theme to '+s.theme);render()}});
host.addEventListener('input',e=>{if(e.target.id==='terminal-input')s.input=e.target.value;if(e.target.id==='history-search'){s.searchTerm=e.target.value}});
host.addEventListener('scroll',e=>{if(e.target.id==='terminal-output'&&s.started&&s.lines.length>3){complete(12)}},true);
host.addEventListener('mouseup',e=>{if(e.target.closest('#terminal-output')){const selection=window.getSelection()?.toString().trim();if(selection)s.selected=selection}});
document.addEventListener('selectionchange',()=>{const sel=window.getSelection();if(sel&&!sel.isCollapsed&&sel.anchorNode?.parentElement?.closest('#terminal-output'))s.selected=sel.toString().trim()});
host.addEventListener('keydown',e=>{
 if(!s.started)return;
 const inTerminal=!!e.target.closest('.term');
 if(e.target.id==='terminal-input'&&e.ctrlKey&&!e.shiftKey&&e.key.toLowerCase()==='v'){e.preventDefault();s.message='GNOME Terminal uses Ctrl+Shift+V to paste. You can also right-click and choose Paste.';record('Blocked Ctrl+V in terminal input');render();document.getElementById('terminal-input')?.focus();return}
 if(inTerminal&&e.ctrlKey&&e.shiftKey&&e.key.toLowerCase()==='c'){e.preventDefault();keyAction('copy');return}
 if(inTerminal&&e.ctrlKey&&e.shiftKey&&e.key.toLowerCase()==='v'){e.preventDefault();keyAction('paste');return}
 if(e.target.id==='terminal-input'){
  if(e.key==='Enter'){e.preventDefault();const val=e.target.value;s.input='';run(val);return}
  if(e.key==='ArrowUp'){e.preventDefault();keyAction('up');return}
  if(e.key==='ArrowDown'){e.preventDefault();keyAction('down');return}
  if(e.key==='Tab'){e.preventDefault();s.input=e.target.value;keyAction('tab');return}
  if(e.ctrlKey&&!e.shiftKey&&e.key.toLowerCase()==='c'){e.preventDefault();keyAction('interrupt');return}
  if(e.ctrlKey&&e.key.toLowerCase()==='l'){e.preventDefault();keyAction('clear');return}
  if(e.ctrlKey&&e.key.toLowerCase()==='r'){e.preventDefault();keyAction('history');return}
  if(e.ctrlKey&&e.key.toLowerCase()==='s'){e.preventDefault();keyAction('pause');return}
  if(e.ctrlKey&&e.key.toLowerCase()==='q'){e.preventDefault();keyAction('resume');return}
 }
});
// Native paste events must never insert text directly into the simulated terminal.
// Accept only a Ctrl+Shift+V keydown (handled above) or the simulator's Paste action.
host.addEventListener('paste',e=>{
 if(e.target.id!=='terminal-input')return;
 e.preventDefault();
 // If a browser sends a paste event without our keydown, do not count it.
 s.message='Use Ctrl+Shift+V or right-click and choose Paste in this GNOME Terminal simulation.';
 record('Blocked native paste into terminal');
 render();document.getElementById('terminal-input')?.focus();
});
// Offer the familiar terminal context-menu alternative without invoking browser paste.
host.addEventListener('contextmenu',e=>{
 if(e.target.id!=='terminal-input')return;
 e.preventDefault();
 const input=e.target;
 const existing=document.getElementById('cs-terminal-context');if(existing)existing.remove();
 const menu=document.createElement('div');menu.id='cs-terminal-context';
 menu.setAttribute('role','menu');menu.style.cssText='position:fixed;z-index:1000;background:#1a3045;border:1px solid #58e7ff;padding:6px;border-radius:5px';
 menu.style.left=Math.min(e.clientX,innerWidth-130)+'px';menu.style.top=Math.min(e.clientY,innerHeight-50)+'px';
 const btn=document.createElement('button');btn.type='button';btn.textContent='Paste';btn.setAttribute('role','menuitem');
 btn.addEventListener('click',()=>{menu.remove();keyAction('paste')});menu.append(btn);document.body.append(menu);
 const dismiss=event=>{if(!menu.contains(event.target)){menu.remove();document.removeEventListener('pointerdown',dismiss,true)}};
 document.addEventListener('pointerdown',dismiss,true);
 input.focus();
});
document.addEventListener('cybersharks:export-evidence',e=>{e.preventDefault();exportEvidence()});
render();
})();
