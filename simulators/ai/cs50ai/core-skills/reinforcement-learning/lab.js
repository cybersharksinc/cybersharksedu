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

let state='0,0',q={},alpha=.5,gamma=.9,episodes=0,trace=[];
const transitions={Start:{Right:['Hall',0],Down:['Trap',-2]},Hall:{Right:['Goal',10],Down:['Trap',-2],Left:['Start',0]}};
const map=[['S','.','.','#','.'],['#','#','.','#','.'],['.','.','.','.','.'],['.','#','#','#','H'],['.','.','.','T','G']];
const pos={S:[0,0],Hall:[0,1],Crossroads:[2,2],Treasure:[4,3],Goal:[4,4],Trap:[4,2]};
function render(){let cells='';for(let r=0;r<5;r++)for(let c=0;c<5;c++){let tile=map[r][c],x=18+c*92,y=18+r*70,here=state===`${r},${c}`;let fill=tile==='#'?'#34465a':tile==='G'?'#244f32':tile==='T'?'#654522':tile==='H'?'#5b2630':'#14283a';let icon=tile==='#'?'🧱':tile==='G'?'🏰':tile==='T'?'💎':tile==='H'?'👺':tile==='S'?'🚩':'·';if(here)icon='🧙';cells+=`<rect x="${x}" y="${y}" width="84" height="62" rx="8" fill="${fill}" stroke="#68829a"/><text x="${x+42}" y="${y+39}" text-anchor="middle" font-size="25">${icon}</text>`;}let [r,c]=state.split(',').map(Number);let options=[['Up',r-1,c],['Down',r+1,c],['Left',r,c-1],['Right',r,c+1]];host.innerHTML=panel('Grid-world expedition',`<p><strong>Mission:</strong> guide the 🧙 explorer from the camp (🚩) to the castle (🏰). Collect the gem (💎) for a positive reward; avoid the goblin (👺), which gives a penalty. Walls (🧱) block movement. The agent initially does not know which route is best.</p><svg viewBox="0 0 490 370" role="img" aria-label="Five by five tile grid world with walls, a wizard explorer, treasure, goblin hazard and castle goal" style="width:100%;max-width:560px;background:#0b1420;border-radius:12px;padding:8px">${cells}</svg><p>Current position: row ${r+1}, column ${c+1}. Episode: ${episodes+1}. Reward from last move: ${lastReward??'none'}.</p><div style="display:grid;grid-template-columns:repeat(3,76px);gap:8px;justify-content:center;margin:16px 0"><span></span><button data-move="Up">↑ Up</button><span></span><button data-move="Left">← Left</button><span style="text-align:center;align-self:center">🧭</span><button data-move="Right">Right →</button><span></span><button data-move="Down">↓ Down</button><span></span></div><label>Learning rate α <input id="alpha" type="range" min="0.1" max="1" step="0.1" value="${alpha}"></label><label>Discount γ <input id="gamma" type="range" min="0" max="1" step="0.1" value="${gamma}"></label><button id="reset-episode">Reset episode</button>${status('Choose a direction. Watch the explorer move and observe the reward.')}`)+panel('Learned action values',`<p>Q(s,a) estimates the long-term value of taking action a in state s. The update uses the reward just received plus the discounted best future action value.</p><div class="ai-scroll"><table><tr><th>Position</th><th>Action values (Up / Down / Left / Right)</th></tr>${Object.entries(q).map(([s,acts])=>`<tr><td>${s}</td><td>${Object.entries(acts).map(([a,v])=>`${a}: ${v.toFixed(2)}`).join(' · ')}</td></tr>`).join('')}</table></div><p>Recent experience: ${trace.slice(-6).join(' → ')||'No moves yet'}</p>`);
$('alpha').oninput=e=>alpha=+e.target.value;$('gamma').oninput=e=>gamma=+e.target.value;host.querySelectorAll('[data-move]').forEach(btn=>btn.onclick=()=>move(btn.dataset.move));$('reset-episode').onclick=()=>{state='0,0';render()};}
let lastReward=null;
function move(action){let [r,c]=state.split(',').map(Number),delta={Up:[-1,0],Down:[1,0],Left:[0,-1],Right:[0,1]}[action],nr=r+delta[0],nc=c+delta[1];if(nr<0||nr>=5||nc<0||nc>=5||map[nr][nc]==='#'){setStatus('A wall or boundary blocks that move. Choose another direction.','bad');return}let next=`${nr},${nc}`,tile=map[nr][nc],reward=tile==='G'?10:tile==='T'?5:tile==='H'?-5:-0.1;let acts=q[state]||(q[state]={Up:0,Down:0,Left:0,Right:0}),old=acts[action]??0;let future=tile==='G'?0:Math.max(0,...Object.values(q[next]||{}));let target=reward+gamma*future;acts[action]=old+alpha*(target-old);lastReward=reward;trace.push(`${state} ${action} ${reward>0?'+':''}${reward} → ${next}; Q ${old.toFixed(2)}→${acts[action].toFixed(2)}`);state=next;if(tile==='G'||tile==='T'||tile==='H'){if(tile==='G')episodes++;if(tile==='G')setStatus(`Goal reached! Reward ${reward}. Updated Q = ${old.toFixed(2)} + ${alpha} × (${target.toFixed(2)} − ${old.toFixed(2)}) = ${acts[action].toFixed(2)}.`,'good');else if(tile==='T')setStatus('Treasure collected! You earned a bonus reward. Reset to continue toward the castle.','good');else setStatus('The goblin caught the explorer: penalty −5. Reset and try a safer route.','bad');}else setStatus(`Reward ${reward}. Q update: ${old.toFixed(2)} + ${alpha} × (${target.toFixed(2)} − ${old.toFixed(2)}) = ${acts[action].toFixed(2)}.`,'good');render();}
mission(['Take actions and observe rewards and state transitions.','Perform at least two Q-value updates.','Reach the goal and compare learned action values.'],[()=>trace.length>0,()=>trace.length>=2,()=>episodes>0]);render();

}

if (window.CS_AI) {
  startLab();
} else {
  document.addEventListener('cs:framework-ready', startLab, { once: true });
}

})();
