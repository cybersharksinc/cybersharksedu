(() => {
'use strict';

function startLab() {
const $ = id => document.getElementById(id);
const host = $('workspace');
const esc = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const panel = (title,body) => `<section class="cs-lab-panel"><h2>${title}</h2>${body}</section>`;
const status = (text,kind='') => `<div class="status ${kind}" id="lab-status" role="status">${text}</div>`;
let complete = new Set();
function mission(labels, checks) {
 const tasks=labels.map((label,i)=>({label,hint:['Start by recording what the current state contains before changing it.','Work through one relationship at a time; do not skip intermediate states.','Use the visible evidence to justify your next choice.'][i%3],why:'This objective checks whether you can explain and apply the underlying concept, not simply trigger an automated result.'}));
 const m=window.CS_AI.createMission(tasks,i=>checks[i](),()=>{complete.clear();render();});
 function verify(){checks.forEach((fn,i)=>{if(fn())complete.add(i)});m.render();}
 return {verify,done:i=>complete.has(i)};
}
function setStatus(text,kind=''){const el=$('lab-status');if(el){el.className='status '+kind;el.textContent=text}}

const vars=['Math','English','Science','History'];const slots=['Mon 9','Mon 10','Tue 9','Tue 10'];const conflicts=[['Math','English'],['Math','Science'],['English','History']];let assign={},attempts=0;
function valid(v,s){return !Object.entries(assign).some(([other,slot])=>slot===s&&conflicts.some(pair=>pair.includes(v)&&pair.includes(other)))}
function render(){const scheduleSvg=`<svg viewBox="0 0 620 210" role="img" aria-label="Four-column exam timetable showing assigned exams in time slots" style="width:100%;height:auto;background:#0b1420;border-radius:12px;padding:8px"><text x="12" y="22" fill="#edf4ff" font-size="13">Exam timetable</text>${slots.map((slot,i)=>`<rect x="${12+i*151}" y="35" width="140" height="145" rx="8" fill="#14283a" stroke="#45617a"/><text x="${82+i*151}" y="57" fill="#58e7ff" text-anchor="middle" font-size="12">${slot}</text>${vars.filter(v=>assign[v]===slot).map((v,j)=>`<rect x="${22+i*151}" y="${70+j*38}" width="120" height="30" rx="6" fill="#b8ff36"/><text x="${82+i*151}" y="90" fill="#071018" text-anchor="middle" font-weight="bold">${v}</text>`).join('')}`).join('')}</svg>`;
host.innerHTML=panel('Scheduling problem',`${scheduleSvg}<p>Schedule four exams into four time slots. Conflicting subjects cannot occur at the same time. Math conflicts with English and Science; English conflicts with History. Science and History may overlap.</p><div class="cs-lab-grid">${vars.map(v=>`<label>${v}<select data-var="${v}"><option value="">Unassigned</option>${slots.map(s=>`<option ${assign[v]===s?'selected':''}>${s}</option>`).join('')}</select></label>`).join('')}</div><button id="check-schedule">Check constraints</button><button id="clear-schedule">Clear schedule</button><p class="muted">Assignments: ${Object.keys(assign).length}/4 · Revisions: ${attempts}</p>${status('Assign variables one at a time. Conflicts are checked against current assignments.')}`)+panel('Constraint model',`<p><strong>Variables:</strong> four exams. <strong>Domains:</strong> four time slots each. <strong>Constraints:</strong> listed pairs must have different slots.</p><p>Try assigning Math and English to the same slot to observe a constraint violation. Then revise the assignment.</p>`);
host.querySelectorAll('[data-var]').forEach(s=>s.onchange=()=>{assign[s.dataset.var]=s.value;attempts++;render()});$('check-schedule').onclick=()=>{let errs=[];conflicts.forEach(([a,b])=>{if(assign[a]&&assign[a]===assign[b])errs.push(`${a} conflicts with ${b}`)});let done=vars.every(v=>assign[v]);setStatus(!errs.length&&done?'All variables assigned and every constraint is satisfied.':errs.length?errs.join('; '):'No conflict yet, but some variables remain unassigned.',!errs.length&&done?'good':'bad')};$('clear-schedule').onclick=()=>{assign={};render()};}
mission(['Assign a variable and respect its domain.','Detect and resolve a conflicting assignment.','Complete a schedule satisfying every constraint.'],[()=>Object.keys(assign).length>0,()=>attempts>1,()=>vars.every(v=>assign[v])&&conflicts.every(([a,b])=>assign[a]!==assign[b])]);render();

}

if (window.CS_AI) {
  startLab();
} else {
  document.addEventListener('cs:framework-ready', startLab, { once: true });
}

})();
