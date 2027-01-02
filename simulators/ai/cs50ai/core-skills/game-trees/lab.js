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

let leaves=[3,5,2,9,0,7,4,6],stage=0,vals={},pruned=false,saved=false;
let workLog=[];
function render(){let leafHtml=leaves.map((v,i)=>`<label>Leaf ${i+1}<input type="number" data-leaf="${i}" value="${v}"></label>`).join('');let groups=[[0,1],[2,3],[4,5],[6,7]];let level1=groups.map((g,i)=>vals['m'+i]??'—');
let tree=`<svg viewBox="0 0 620 250" role="img" aria-label="Game tree with MAX root, four MIN decision nodes, and eight terminal utility leaves" style="width:100%;height:auto;background:#0b1420;border:1px solid #34465d;border-radius:12px"><g stroke="#7893aa" stroke-width="2" fill="none"><path d="M310 38 L90 112 M310 38 L235 112 M310 38 L385 112 M310 38 L530 112"/>${groups.map((g,i)=>g.map((x,j)=>`<path d="M${[90,235,385,530][i]} 132 L${[55,125,200,270,350,420,495,565][i*2+j]} 205"/>`).join('')).join('')}</g><rect x="270" y="12" width="80" height="42" rx="9" fill="#9b6dff"/><text x="310" y="30" text-anchor="middle" fill="white" font-size="12">MAX</text><text x="310" y="46" text-anchor="middle" fill="white" font-size="12">${vals.root??'?'}</text>${groups.map((g,i)=>`<rect x="${[55,200,350,495][i]}" y="92" width="70" height="42" rx="8" fill="#14d9f4"/><text x="${[90,235,385,530][i]}" y="108" text-anchor="middle" fill="#071018" font-size="12">MIN ${i+1}</text><text x="${[90,235,385,530][i]}" y="124" text-anchor="middle" fill="#071018" font-weight="bold">${level1[i]}</text>`).join('')}${leaves.map((v,i)=>`<circle cx="${[55,125,200,270,350,420,495,565][i]}" cy="210" r="17" fill="${stage>=1 && vals['m'+Math.floor(i/2)]===v ? '#ffbd59' : '#b8ff36'}"/><text x="${[55,125,200,270,350,420,495,565][i]}" y="215" text-anchor="middle" fill="#071018" font-weight="bold">${v}</text>`).join('')}</svg>`;
host.innerHTML=panel('Terminal utilities',`<p>These are terminal game outcomes from the perspective of MAX. Edit the utilities; then evaluate one level at a time.</p><div class="cs-lab-grid">${leafHtml}</div><button id="save-leaves">Save terminal utilities</button>`)+panel('Minimax decision tree',`<p>This is one tree: the leaves are outcomes for MAX; MIN chooses the smaller outcome from each pair, then MAX chooses the largest backed-up value.</p>${tree}<p>Each MIN node chooses the smaller of its two child utilities. MAX then chooses the largest of the four MIN results. Highlighted values show the values that contribute to the current calculation.</p><div id="calculation-work" class="ai-output">${workLog.join('<br>')||'Step 1: evaluate the four MIN pairs. Step 2: compare their results at MAX.'}</div><button id="backup-min">Evaluate MIN level</button><button id="backup-max">Evaluate MAX root</button><button id="reset-tree">Reset evaluation</button>${status('First set the terminal utilities, then propagate values upward.')}`);
host.querySelectorAll('[data-leaf]').forEach(i=>i.onchange=()=>{leaves[+i.dataset.leaf]=Number(i.value);});$('save-leaves').onclick=()=>{saved=true;vals={};stage=0;setStatus('Utilities saved. Evaluate each MIN node next.','good');render()};$('backup-min').onclick=()=>{workLog=[];groups.forEach((g,i)=>{let pair=g.map(x=>leaves[x]),v=Math.min(...pair);vals['m'+i]=v;workLog.push(`MIN ${i+1}: min(${pair[0]}, ${pair[1]}) = ${v}. The smaller child is selected.`)});stage=1;render();setStatus('All four MIN nodes have been evaluated. Inspect each pair and its selected child, then evaluate MAX.','good')};$('backup-max').onclick=()=>{if(stage<1){setStatus('Evaluate the MIN layer first.','bad');return}let candidates=[vals.m0,vals.m1,vals.m2,vals.m3],best=Math.max(...candidates);vals.root=best;workLog.push(`MAX root: max(${candidates.join(', ')}) = ${best}.`);workLog.push(`The selected branch is MIN ${candidates.indexOf(best)+1}, because it offers MAX the highest backed-up utility.`);stage=2;render();setStatus(`MAX calculation: max(${candidates.join(', ')}) = ${best}. The highlighted MIN branch contributes the root value.`,'good')};$('reset-tree').onclick=()=>{vals={};stage=0;render()};}
mission(['Set and save terminal utility values.','Back up values through MIN nodes.','Calculate the MAX root decision.'],[()=>saved,()=>saved&&stage>=1,()=>saved&&stage>=2]);render();

}

if (window.CS_AI) {
  startLab();
} else {
  document.addEventListener('cs:framework-ready', startLab, { once: true });
}

})();
