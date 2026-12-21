/* Cybersharks shared assistance logic: three unique tiers and a separate Why explanation. */
(()=>{'use strict';
if(window.CS_HELP)return;
const MAX=3;
const clean=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function fallback(task,level){
 const label=task.label||task[0]||'this task',check=String(task.check||'');
 if(level===2){
  if(check.startsWith('cwd:'))return 'Check your current directory with pwd, then use cd to reach the requested location.';
  if(check.startsWith('seen:'))return 'Use an inspection command that displays the requested information, then check the objective.';
  if(check.startsWith('mode:'))return 'Inspect the existing permission bits, then choose the smallest change that meets the requirement.';
  if(check.startsWith('service'))return 'Inspect the service status and logs before making a change.';
  return 'Inspect the simulated system state and identify which condition this objective requires.';
 }
 if(check.startsWith('cwd:'))return 'Try cd with the directory named in the objective, then confirm with pwd.';
 if(check.startsWith('seen:'))return 'Use the command reference to find an appropriate read-only inspection command. A successful result is what counts.';
 if(check.startsWith('mode:'))return 'Use ls -l or stat to verify permissions after changing them.';
 if(check.startsWith('service'))return 'Use systemctl status and journalctl to investigate the service; verify the result afterward.';
 return 'Review the objective wording, use the command reference, and verify the resulting state rather than repeating commands blindly.';
}
function why(task){
 if(task.why)return task.why;
 const check=String(task.check||'');
 if(check.startsWith('cwd:'))return 'The working directory determines how relative paths are interpreted. Navigating correctly is foundational to safe command-line work.';
 if(check.startsWith('seen:'))return 'Inspection is part of troubleshooting: verify what exists before changing a system.';
 if(check.startsWith('mode:'))return 'Permissions determine which users and processes can access resources. Verification prevents accidental overexposure.';
 return 'This task develops a repeatable technical skill: observe the system, take an appropriate action, and verify the result.';
}
function create(tasks,onHelp){
 const revealed=tasks.map(()=>0),explained=new Set();let active=null;
 return {
  max:MAX,
  hint(i){if(i<0||i>=tasks.length)return;if(revealed[i]<MAX){revealed[i]++;onHelp?.({type:'hint',index:i,level:revealed[i]})}active={type:'hint',index:i,level:revealed[i]};return active},
  why(i){if(i<0||i>=tasks.length)return;const first=!explained.has(i);explained.add(i);if(first)onHelp?.({type:'why',index:i});active={type:'why',index:i};return active},
  reset(){revealed.fill(0);explained.clear();active=null},
  count(i){return revealed[i]||0},
  explained(i){return explained.has(i)},
  html(i){
   if(!active||active.index!==i)return '';
   const task=tasks[i];
   if(active.type==='why')return `<div class="cs-help-output" role="status"><strong>WHY THIS MATTERS</strong><p>${clean(why(task))}</p></div>`;
   const tiers=[];
   for(let level=1;level<=revealed[i];level++){
    const text=level===1?(task.hint||task[1]||fallback(task,1)):fallback(task,level);
    tiers.push(`<div class="cs-help-tier"><strong>HINT ${level} OF ${MAX}</strong><p>${clean(text)}</p></div>`);
   }
   return `<div class="cs-help-output" role="status">${tiers.join('')}</div>`;
  },
  buttons(i){return `<div class="cs-help-controls"><button type="button" class="cs-help-btn" data-cs-hint="${i}" >${revealed[i]>=MAX?'Review Hints (3/3)':`Hint ${revealed[i]}/${MAX}`}</button><button type="button" class="cs-help-btn" data-cs-why="${i}">Why?</button></div>${this.html(i)}`},
  bind(container,render){container.querySelectorAll('[data-cs-hint]').forEach(b=>b.onclick=()=>{this.hint(Number(b.dataset.csHint));render()});container.querySelectorAll('[data-cs-why]').forEach(b=>b.onclick=()=>{this.why(Number(b.dataset.csWhy));render()})}
 };
}
window.CS_HELP={create,max:MAX};
})();