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

const samples=['The model learns from examples.','A model can learn patterns from examples.','Unbelievably, tokenization changes representation!'];let phrase=samples[0],custom='',processed=false,seen=new Set();
function tokens(text){return text.toLowerCase().match(/[a-z]+|[^\w\s]/g)||[]}
function render(){let t=tokens(phrase),b=t.slice(0,-1).map((x,i)=>[x,t[i+1]]);let sub=t.flatMap(x=>x.length>8?[x.slice(0,5),'##'+x.slice(5)]:[x]);let visible=`<span class="chip">&lt;|im_start|&gt;user</span> ${esc(phrase)} <span class="chip">&lt;|im_end|&gt;</span>`;
const pipeline=`<div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin:12px 0">${[['Raw text','The model learns'],['Tokens','The | model | learns'],['Subwords','un | ##believ | able'],['Message frame','user → content → end']].map((x,i)=>`<div style="background:#14283a;border:1px solid #45617a;border-radius:9px;padding:10px;text-align:center"><strong style="color:#58e7ff">${x[0]}</strong><div style="font-size:12px;margin-top:6px">${x[1]}</div></div>`).join('')}</div>`;
host.innerHTML=panel('Phrase comparison',`${pipeline}<p>Process at least two different phrases. Observe how punctuation, word length, and word order affect tokens and bigrams.</p><div class="cs-lab-grid">${samples.map((s,i)=>`<button data-sample="${i}" class="${phrase===s?'selected':''}">Phrase ${i+1}</button>`).join('')}</div><label>Or enter your own phrase<input id="custom" value="${esc(custom)}" placeholder="Type a phrase to analyze"></label><button id="use-custom">Analyze custom phrase</button><p><strong>Selected phrase:</strong> ${esc(phrase)}</p><div aria-label="Individual tokens" style="display:flex;flex-wrap:wrap;gap:10px;margin:12px 0">${t.map((x,i)=>`<span style="display:inline-block;margin:3px;padding:8px 12px;background:#14283a;border:1px solid #58e7ff;border-radius:8px;color:#edf4ff"><small style="color:#9aaabe">${i+1}</small> ${esc(x)}</span>`).join('')}</div><p>Token count: ${t.length}. With N tokens, there are N − 1 overlapping bigrams.</p><p><strong>Bigrams (overlapping adjacent token pairs; each pair contains two neighboring tokens)</strong></p><div aria-label="Adjacent token pairs" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(185px,1fr));gap:10px;margin:12px 0">${b.map((pair,i)=>`<div style="display:flex;align-items:center;justify-content:center;gap:8px;min-height:48px;padding:9px;border:1px solid #45617a;border-radius:9px;background:#14283a"><span style="color:#9aaabe;font-size:12px">${i+1}.</span><span style="color:#58e7ff;display:inline-block;padding:3px 6px">${esc(pair[0])}</span> <span aria-hidden="true" style="color:#b8ff36;display:inline-block;padding:3px 6px"> + </span><span style="color:#edf4ff;display:inline-block;padding:3px 6px">${esc(pair[1])}</span></div>`).join('')||'No bigrams'}</div><p style="font-size:0.9em">Each numbered box is one bigram. The second word of one box is the first word of the next; overlapping is intentional.</p>`)+panel('Behind the scenes: message formatting and subword pieces',`<p>Many chat pipelines add structural markers that are not ordinary words. Tokenizers may also split uncommon or long words into subword pieces. The display below is an educational illustration, not the exact token IDs of a particular model.</p><p><strong>Message stream</strong></p><div class="ai-output">${visible}<br><span class="chip">&lt;|im_start|&gt;assistant</span> <span class="muted">[generated response tokens]</span> <span class="chip">&lt;|im_end|&gt;</span></div><p><strong>Illustrative subword pieces</strong></p><div class="chips">${sub.map(x=>`<span class="chip">${esc(x)}</span>`).join('')}</div><p class="muted">Additional processing can include role markers, separators, end-of-message markers, tool-call markers, and metadata. These consume context too, even when they are not visible as ordinary text.</p>${status(processed?'You have compared multiple phrases and inspected the additional message structure.':'Select two distinct phrases, then inspect the message stream.')}`);
host.querySelectorAll('[data-sample]').forEach(b=>b.onclick=()=>{phrase=samples[+b.dataset.sample];seen.add(phrase);processed=true;render()});$('custom').oninput=e=>custom=e.target.value;$('use-custom').onclick=()=>{if(custom.trim()){phrase=custom.trim();processed=true;seen.add(phrase);render()}};}
mission(['Analyze a first phrase and inspect its tokens and bigrams.','Analyze a second phrase and compare token boundaries.','Inspect special message markers and subword pieces.'],[()=>seen.size>=1,()=>seen.size>=2,()=>seen.size>=2&&processed]);render();

}

if (window.CS_AI) {
  startLab();
} else {
  document.addEventListener('cs:framework-ready', startLab, { once: true });
}

})();
