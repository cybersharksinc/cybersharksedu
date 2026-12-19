/* Cybersharks contextual references v1: opt-in lessons only. */
(async()=>{
'use strict';
if(document.body.dataset.csAutoReferences!=='true')return;
const root=document.querySelector('[data-cs-references]');
if(!root)return;
const script=document.currentScript;
const base=new URL('../',script.src);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const config={
  glossary: document.body.dataset.csGlossary!=='false',
  references: (document.body.dataset.csCommandReference||'').split(',').map(x=>x.trim()).filter(Boolean)
};
const [glossary,commandFiles]=await Promise.all([
  config.glossary?fetch(new URL('assets/glossary.json',base)).then(r=>r.json()):Promise.resolve({entries:[]}),
  Promise.all(config.references.map(async path=>{
    const u=new URL(path,base);
    if(u.origin!==location.origin)throw Error('Command reference must be same-origin');
    const data=await fetch(u).then(r=>r.json());
    return (data.entries||[]).map(e=>({...e,type:'command'}));
  }))
]);
const records=[...glossary.entries.map(e=>({...e,type:'glossary'})),...commandFiles.flat()];
const terms=[];
for(const e of records){
 for(const alias of [e.term,...(e.aliases||[])]){
  if(alias.length<3)continue;
  terms.push({alias,lower:alias.toLocaleLowerCase(),entry:e});
 }
}
terms.sort((a,b)=>b.alias.length-a.alias.length);
const exclude='a,button,input,textarea,select,option,code,pre,kbd,samp,script,style,nav,header,footer,[role="button"],[contenteditable],[data-cs-no-references],[data-cs-simulator],[data-cs-interactive],.terminal,.simulated-terminal,.simulated-gui,.cs-ref-term';
const seen=new Set();
let pop;
function close(){if(pop)pop.hidden=true;}
function popup(anchor,entry){
 if(!pop){pop=document.createElement('div');pop.className='cs-ref-popover';pop.hidden=true;pop.setAttribute('role','dialog');pop.setAttribute('aria-label','Reference definition');document.body.append(pop);}
 const link=entry.type==='glossary'?new URL('resources/references/glossary/index.html#'+encodeURIComponent(entry.id),base).href:entry.url?new URL(entry.url,base).href:null;
 pop.innerHTML=`<button class="cs-ref-close" type="button" aria-label="Close definition">×</button><strong>${esc(entry.term)}</strong><p>${esc(entry.definition)}</p>${link?`<a href="${esc(link)}" target="_blank" rel="noopener">Full reference</a>`:''}`;
 pop.hidden=false;pop.querySelector('button').onclick=close;
 const rect=anchor.getBoundingClientRect(),h=pop.getBoundingClientRect().height;
 pop.style.left=Math.max(12,Math.min(rect.left,innerWidth-pop.offsetWidth-12))+'px';
 pop.style.top=Math.max(12,Math.min(rect.bottom+8,innerHeight-h-12))+'px';
 pop.querySelector('button').focus();
}
function process(container){
 const walker=document.createTreeWalker(container,NodeFilter.SHOW_TEXT,{
 acceptNode(node){
  if(!node.nodeValue.trim())return NodeFilter.FILTER_REJECT;
  const el=node.parentElement;
  if(!el||el.closest(exclude))return NodeFilter.FILTER_REJECT;
  return NodeFilter.FILTER_ACCEPT;
 }});
 const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
 for(const node of nodes){
  const text=node.nodeValue,lower=text.toLocaleLowerCase(),matches=[];
  let cursor=0;
  while(cursor<text.length){
   let found=null;
   for(const term of terms){
    const idx=lower.indexOf(term.lower,cursor);
    if(idx<0)continue;
    const before=idx===0?'':text[idx-1],after=text[idx+term.alias.length]||'';
    if(/[\p{L}\p{N}_]/u.test(before)||/[\p{L}\p{N}_]/u.test(after))continue;
    if(!found||idx<found.idx||(idx===found.idx&&term.alias.length>found.term.alias.length))found={idx,term};
   }
   if(!found)break;
   const key=found.term.entry.type+':'+found.term.entry.id;
   if(!seen.has(key)){matches.push(found);seen.add(key)}
   cursor=found.idx+found.term.alias.length;
  }
  if(!matches.length)continue;
  const frag=document.createDocumentFragment();let pos=0;
  for(const {idx,term} of matches){
   frag.append(document.createTextNode(text.slice(pos,idx)));
   const b=document.createElement('button');b.type='button';b.className='cs-ref-term';
   b.style.cssText='border:0;background:none;font:inherit;padding:0;display:inline;vertical-align:baseline';
   b.textContent=text.slice(idx,idx+term.alias.length);
   b.addEventListener('click',()=>popup(b,term.entry));frag.append(b);
   pos=idx+term.alias.length;
  }
  frag.append(document.createTextNode(text.slice(pos)));node.replaceWith(frag);
 }
}
process(root);
document.addEventListener('cybersharks:content-updated',e=>{const target=e.detail?.element;if(target&&root.contains(target))process(target)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
document.addEventListener('click',e=>{if(pop&&!pop.hidden&&!pop.contains(e.target)&&!e.target.closest('.cs-ref-term'))close()});
})().catch(console.error);
