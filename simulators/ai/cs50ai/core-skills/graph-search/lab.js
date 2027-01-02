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

const nodes={A:[65,115],B:[205,45],C:[205,185],D:[355,45],E:[355,115],F:[355,205],G:[510,115]};
const edges=[['A','B',2],['A','C',1],['B','D',2],['B','E',4],['C','E',2],['C','F',5],['D','G',7],['E','G',2],['F','G',2]];
let mode='BFS',frontier=[],visited=[],parent={},step=0,dist={},heuristic={A:4,B:4,C:3,D:5,E:2,F:2,G:0},trace={};
function reset(){frontier=['A'];visited=[];parent={};dist={A:0};step=0;trace={A:0};render();}
function priority(n){if(mode==='BFS'||mode==='DFS')return 0;if(mode==='GREEDY')return heuristic[n];return (dist[n]??Infinity)+heuristic[n];}
function ordered(){return [...frontier].sort((a,b)=>priority(a)-priority(b));}
function neighbors(n){return edges.filter(e=>e[0]===n||e[1]===n).map(e=>({n:e[0]===n?e[1]:e[0],w:e[2]}));}
function render(){let svg=`<svg viewBox="0 0 590 255" role="img" aria-label="Weighted graph with seven labeled nodes">`;
 edges.forEach(([a,b,w])=>{let [x1,y1]=nodes[a],[x2,y2]=nodes[b];svg+=`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#58758c" stroke-width="3"/><text x="${(x1+x2)/2}" y="${(y1+y2)/2-8}" fill="#ffbd59" text-anchor="middle">${w}</text>`});
 Object.entries(nodes).forEach(([n,[x,y]])=>{let fill=visited.includes(n)?'#b8ff36':frontier.includes(n)?'#14d9f4':'#20384d';svg+=`<circle cx="${x}" cy="${y}" r="22" fill="${fill}" stroke="#dff7ff" stroke-width="2"/><text x="${x}" y="${y+6}" fill="#071018" font-weight="bold" text-anchor="middle">${n}</text>`});svg+='</svg>';
 host.innerHTML=panel('Explore the graph',`<p>Start at A and reach G. Click a frontier node to expand it. Edge labels are traversal costs. Choose one of four strategies. Click a frontier node to expand it and inspect how the strategy orders candidates.</p>${svg}<div class="chips"><span class="chip">Frontier (next first): ${ordered().map(n=>`${n} [${priority(n).toFixed(1)}]`).join(' → ')||'empty'}</span><span class="chip">Explored: ${visited.join(', ')||'none'}</span><span class="chip">Step: ${step}</span></div><label>Search strategy<select id="mode"><option ${mode==='BFS'?'selected':''}>BFS</option><option ${mode==='DFS'?'selected':''}>DFS</option><option value="GREEDY" ${mode==='GREEDY'?'selected':''}>Greedy Best-First</option><option value="ASTAR" ${mode==='ASTAR'?'selected':''}>A* Search</option></select></label><div class="chips">${frontier.map(n=>`<button data-node="${n}">Expand ${n}</button>`).join('')}</div><p class="muted">Parent links: ${Object.entries(parent).map(([n,p])=>n+' ← '+p).join(' · ')||'none yet'}<p>Known path costs g(n): ${Object.entries(dist).map(([n,v])=>`${n}: ${v}`).join(' · ')}. Heuristic h(n) estimates remaining cost: ${Object.entries(heuristic).map(([n,v])=>`${n}: ${v}`).join(' · ')}. A* priority is g(n)+h(n); Greedy uses h(n) only.</p></p>${status('Select a node in the frontier. The graph and frontier update after every expansion.')}`);
 $('mode').onchange=e=>{mode=e.target.value;reset()};host.querySelectorAll('[data-node]').forEach(b=>b.onclick=()=>expand(b.dataset.node));
}
function expand(n){if(!frontier.includes(n))return;frontier=frontier.filter(x=>x!==n);visited.push(n);step++;let ns=neighbors(n).filter(x=>!visited.includes(x.n));ns.forEach(({n:x,w})=>{let candidate=(dist[n]??0)+w;if(candidate<(dist[x]??Infinity)){dist[x]=candidate;parent[x]=n;if(!frontier.includes(x))frontier.push(x);}});if(mode==='DFS')frontier.reverse();else if(mode==='GREEDY'||mode==='ASTAR')frontier=ordered();render();if(n==='G')setStatus('Goal reached. Reconstruct the path by following parent links.','good');}
mission(['Expand nodes and observe frontier order.','Reach G and reconstruct the path.','Compare BFS, DFS, Greedy Best-First, and A* exploration traces.'],[()=>step>=2,()=>visited.includes('G'),()=>visited.includes('G')&&mode==='ASTAR']);
reset();

}

if (window.CS_AI) {
  startLab();
} else {
  document.addEventListener('cs:framework-ready', startLab, { once: true });
}

})();
