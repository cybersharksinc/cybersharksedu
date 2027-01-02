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

let challenge=0,answers={},inspected=new Set(),solved=new Set();
const cases=[
 {title:'Server monitoring',facts:['The web service is running.','If the service is running, the status page responds.'],rules:['S → R'],question:'Must the status page respond?',correct:'yes',why:'S is true and S → R, so modus ponens gives R.',nodes:['Service running (S)','Status responds (R)']},
 {title:'Uncertain diagnosis',facts:['If the database is offline, reports cannot load.','Reports are not loading.'],rules:['D → F','F'],question:'Must the database be offline?',correct:'no',why:'F does not prove D. Another cause could prevent reports from loading. Inferring D from F would affirm the consequent.',nodes:['Database offline (D)','Reports fail (F)']},
 {title:'Negative evidence',facts:['If the server is powered, the status LED is lit.','The status LED is not lit.'],rules:['P → L','¬L'],question:'Must the server be unpowered?',correct:'yes',why:'P → L and ¬L imply ¬P by modus tollens.',nodes:['Server powered (P)','LED lit (L)']},
 {title:'Missing premise',facts:['If the backup finishes, an email is sent.','The backup job was scheduled.'],rules:['B → E','Scheduled'],question:'Must an email have been sent?',correct:'no',why:'A scheduled backup is not necessarily a completed backup. The antecedent B is not established.',nodes:['Backup finishes (B)','Email sent (E)']}
];
function render(){const c=cases[challenge];const choice=answers[challenge]||{};
const diagram=`<svg viewBox="0 0 600 155" role="img" aria-label="Implication between two events" style="width:100%;background:#0b1420;border-radius:10px"><rect x="20" y="40" width="220" height="68" rx="12" fill="#17354a" stroke="#14d9f4"/><rect x="360" y="40" width="220" height="68" rx="12" fill="#17354a" stroke="#14d9f4"/><path d="M245 74 H350 L338 65 M350 74 L338 83" stroke="#b8ff36" stroke-width="3" fill="none"/><text x="130" y="79" text-anchor="middle" fill="white" font-size="15">${esc(c.nodes[0])}</text><text x="470" y="79" text-anchor="middle" fill="white" font-size="15">${esc(c.nodes[1])}</text><text x="300" y="55" text-anchor="middle" fill="#b8ff36">IF → THEN</text></svg>`;
host.innerHTML=panel('Deduction challenge',`<p><strong>Goal:</strong> decide what MUST follow from the evidence, not what seems likely. The arrow means IF the first event is true, THEN the second must be true. It does not automatically work backward.</p><label>Investigation<select id="case">${cases.map((x,i)=>`<option value="${i}" ${challenge===i?'selected':''}>${i+1}. ${esc(x.title)}</option>`).join('')}</select></label>${diagram}<h3>Evidence provided</h3><ul>${c.facts.map(f=>`<li>${esc(f)}</li>`).join('')}</ul><p><strong>Question:</strong> ${esc(c.question)}</p><div class="cs-lab-grid"><button type="button" data-answer="yes" aria-pressed="${choice.choice==='yes'}" style="border:2px solid ${choice.choice==='yes'?'#b8ff36':'#45617a'};background:${choice.choice==='yes'?'#1e4736':'#14283a'};color:#fff;font-weight:${choice.choice==='yes'?'700':'400'}">${choice.choice==='yes'?'✓ ' : ''}Yes, it must follow</button><button type="button" data-answer="no" aria-pressed="${choice.choice==='no'}" style="border:2px solid ${choice.choice==='no'?'#b8ff36':'#45617a'};background:${choice.choice==='no'?'#1e4736':'#14283a'};color:#fff;font-weight:${choice.choice==='no'?'700':'400'}">${choice.choice==='no'?'✓ ' : ''}No, it does not necessarily follow</button></div><p>Explain your reasoning: <textarea id="reason" rows="3" placeholder="Which premise establishes your conclusion? Or describe a counterexample.">${esc(answers[challenge]?.reason||'')}</textarea></p><button id="submit-reason">Check reasoning</button>${status(answers[challenge]?.feedback||'Select a conclusion and explain why before checking.')}`)+panel('Build the reasoning chain',`<p>For each case, identify the premise, the direction of implication, and whether a counterexample is possible. An implication is false only when its IF condition is true but its THEN condition is false.</p><div class="ai-output"><strong>Rules:</strong> ${c.rules.map(esc).join(' · ')}<p><strong>Progress:</strong> ${solved.size} of ${cases.length} distinct cases correctly reasoned.</p></div>`);
$('case').onchange=e=>{challenge=+e.target.value;render()};host.querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>{answers[challenge]={choice:b.dataset.answer,reason:answers[challenge]?.reason||''};render()});$('submit-reason').onclick=()=>{const reason=$('reason').value.trim();const selected=answers[challenge]?.choice;if(!selected){setStatus('First decide whether the conclusion must follow.','bad');return}if(reason.length<18){setStatus('Explain the implication or give a possible counterexample before checking.','bad');return}const correct=selected===c.correct;answers[challenge]={choice:selected,reason,feedback:(correct?'Your conclusion matches the logical result. ':'Reconsider your conclusion. ')+c.why};inspected.add(challenge);if(correct)solved.add(challenge);render()};}
mission(['Resolve a valid implication from evidence.','Identify a conclusion that is not logically guaranteed.','Evaluate at least three distinct cases with written reasoning.'],[()=>solved.has(0)||solved.has(2),()=>solved.has(1)||solved.has(3),()=>solved.size>=3]);render();
}

if (window.CS_AI) {
  startLab();
} else {
  document.addEventListener('cs:framework-ready', startLab, { once: true });
}

})();
