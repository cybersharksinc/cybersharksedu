/* Cybersharks shared evidence engine. Local-only: no network or accounts. */
(()=>{'use strict';
const id=x=>document.getElementById(x);
const safe=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let startedAt=new Date();
const random=n=>{const a=new Uint8Array(n);crypto.getRandomValues(a);return [...a].map(x=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[x%32]).join('')};
let attempt=random(10);
let student='',ticket='',locked=false,history=[],hints=[],objectives=[],completion=null;
const section=document.createElement('section');section.className='cs-evidence-identity';
section.innerHTML=`<h2>Student identification</h2><p>Enter your name before beginning. Your name is locked for this attempt.</p><label for="cs-student">Student name</label><input id="cs-student" autocomplete="name" placeholder="First and last name"><label for="cs-ticket">Ticket number (optional)</label><input id="cs-ticket" placeholder="Work order number"><button id="cs-start" type="button">Start attempt</button><p id="cs-identity-status" aria-live="polite"></p><p class="cs-attempt">Attempt: ${attempt}</p>`;
const attach=()=>{const aside=document.querySelector('main aside');if(!aside)return false;aside.prepend(section);return true};
if(!attach())document.addEventListener('DOMContentLoaded',attach,{once:true});
const setStatus=message=>{id('cs-identity-status').textContent=message};
const start=()=>{
 const name=id('cs-student').value.trim().replace(/\s+/g,' ');
 if(name.split(' ').length<2){setStatus('Enter your first and last name to start.');id('cs-student').focus();return false}
 student=name;ticket=id('cs-ticket').value.trim();locked=true;
 id('cs-student').disabled=true;id('cs-ticket').disabled=true;id('cs-start').hidden=true;
 setStatus('Identity locked for this attempt. Reset to enter another name.');
 id('command')?.focus();return true;
};
section.addEventListener('click',e=>{if(e.target.id==='cs-start')start()});
function requireIdentity(){if(locked)return true;setStatus('Enter your name and select Start attempt before using the simulator.');id('cs-student').focus();return false}
function resetIdentity(){
 if(!confirm('Reset this simulator? This clears your identity, progress, and evidence history.'))return false;
 student='';ticket='';locked=false;history=[];hints=[];objectives=[];completion=null;attempt=random(10);startedAt=new Date();section.querySelector('.cs-attempt').textContent='Attempt: '+attempt;
 id('cs-student').value='';id('cs-student').disabled=false;id('cs-ticket').value='';id('cs-ticket').disabled=false;id('cs-start').hidden=false;
 setStatus('New attempt: enter your name to begin.');id('cs-student').focus();return true;
}
function updateObjectives(next){objectives=next.map(x=>({label:x.label,completed:!!x.completed}));if(locked&&!completion&&objectives.length&&objectives.every(x=>x.completed)){completion={at:new Date().toISOString(),history:structuredClone(history),hints:structuredClone(hints),objectives:structuredClone(objectives)}}}
function recordCommand(command){if(!locked||completion)return;history.push({at:new Date().toISOString(),command,output:[]})}
function recordOutput(value){if(!locked||completion||!history.length)return;history.at(-1).output.push(String(value))}
function recordHint(index,label){if(!locked)return;hints.push({at:new Date().toISOString(),objective:index,label})}
const digest=async text=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text)))].map(x=>x.toString(16).padStart(2,'0')).join('').toUpperCase();
function initials(name){return name.trim().split(/\s+/).map(x=>x[0]).filter(Boolean).filter((_,i,a)=>i===0||i===a.length-1).join('').toUpperCase()}
const dateCode=iso=>{const d=new Date(iso);const pad=n=>String(n).padStart(2,'0');return String(d.getUTCFullYear()).slice(-2)+pad(d.getUTCMonth()+1)+pad(d.getUTCDate())+'-'+pad(d.getUTCHours())+pad(d.getUTCMinutes())};
let pending=false;
async function exportEvidence(){
 if(!requireIdentity()||pending)return;
 pending=true;
 try{
  const done=!!completion,stamp=done?completion.at:new Date().toISOString();
  const snap=done?completion:{history,hints,objectives};
  const report={format:'Cybersharks Evidence v1',student,ticket,attempt,simulator:document.querySelector('meta[name="cs-simulator-title"]')?.content||document.title,startedAt:startedAt.toISOString(),exportedAt:stamp,status:done?'Complete':'Incomplete',objectives:snap.objectives,commands:snap.history,hints:snap.hints};
  const canonical=JSON.stringify(report);
  const checksum=(await digest(canonical)).slice(0,12);
  const code=done?`${initials(student)}-${dateCode(stamp)}-${attempt.slice(0,6)}-${checksum}`:'INCOMPLETE';
  const lines=[
   'CYBERSHARKS INC. | SIMULATOR EVIDENCE',
   'Student: '+student,'Ticket: '+(ticket||'(none)'),
   'Simulator: '+report.simulator,'Attempt: '+attempt,
   'Started: '+report.startedAt,'Completion / export time: '+stamp,
   'Status: '+report.status,'Completion code: '+code,
   '', 'OBJECTIVES',...report.objectives.map(x=>(x.completed?'[X] ':'[ ] ')+x.label),
   '', 'COMMAND HISTORY',...report.commands.flatMap(x=>[x.at+'  '+x.command,...(x.output||[]).map(y=>'    '+y)]),
   '', 'HINTS VIEWED',...report.hints.map(x=>x.at+'  '+x.label),
   '', 'REPORT DATA (base64 JSON; used by verification tool)',btoa(unescape(encodeURIComponent(canonical))),
   'SHA256-12: '+checksum
  ];
  const blob=new Blob([lines.join('\n')+'\n'],{type:'text/plain;charset=utf-8'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=`Cybersharks_${student.replace(/[^a-z0-9]+/gi,'_')}_${attempt}.txt`;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
 }catch(err){console.error(err);alert('Could not export evidence: '+err.message)}finally{pending=false}
}
// Capture hint views, without changing the existing hint implementation.
document.addEventListener('click',e=>{const b=e.target.closest('[data-hint]');if(b&&locked){const index=Number(b.dataset.hint);const hidden=b.nextElementSibling?.hidden;if(hidden)recordHint(index,document.querySelectorAll('.taskline')[index]?.textContent?.trim()||'Hint '+(index+1))}},true);
// Intercept reset button before original handler. For typed reset, scenario code calls resetIdentity directly.
document.addEventListener('click',e=>{if(e.target.closest('#reset')){e.stopImmediatePropagation();if(resetIdentity()){window.CS_LAB_RESET?.()}}},true);
// Block commands until identification is complete. Existing terminal engine remains responsible for simulation.
document.addEventListener('click',e=>{if(e.target.closest('#run')&&!requireIdentity()){e.stopImmediatePropagation();e.preventDefault()}},true);
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='command'&&!requireIdentity()){e.stopImmediatePropagation();e.preventDefault()}},true);
document.addEventListener('cybersharks:export-evidence',e=>{e.preventDefault();exportEvidence()});
window.CS_EVIDENCE={start,requireIdentity,resetIdentity,recordCommand,recordOutput,updateObjectives,recordHint,exportEvidence};
const existing=[...document.querySelectorAll('.task')].map((node,i)=>({label:node.querySelector('.taskline')?.textContent?.trim()||'Objective '+(i+1),completed:node.classList.contains('done')}));if(existing.length)updateObjectives(existing);
})();
