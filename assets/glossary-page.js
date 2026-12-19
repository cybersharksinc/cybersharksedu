
(async()=>{
'use strict';
const root=document.querySelector('[data-glossary-app]');if(!root)return;
const url=new URL('../../../assets/glossary.json',location.href);
const data=await fetch(url).then(r=>{if(!r.ok)throw Error('Glossary unavailable');return r.json()});
const items=data.entries;
const input=root.querySelector('[data-search]'),select=root.querySelector('[data-category]'),results=root.querySelector('[data-results]'),count=root.querySelector('[data-count]');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
[...new Set(items.map(x=>x.category))].sort().forEach(cat=>{const o=document.createElement('option');o.value=cat;o.textContent=cat;select.append(o)});
function render(){
 const q=input.value.trim().toLowerCase(),cat=select.value;
 const found=items.filter(x=>(!cat||x.category===cat)&&[x.term,x.definition,...x.aliases].join(' ').toLowerCase().includes(q)).sort((a,b)=>a.term.localeCompare(b.term));
 count.textContent=`${found.length} of ${items.length} terms`;
 results.innerHTML=found.map(x=>`<article class="cs-glossary-entry" id="${esc(x.id)}"><small>${esc(x.category)}</small><h2>${esc(x.term)}</h2><p>${esc(x.definition)}</p>${x.aliases.length?`<p class="cs-alias">Also: ${esc(x.aliases.join(', '))}</p>`:''}</article>`).join('')||'<p>No matching terms.</p>';
 if(location.hash){const id=decodeURIComponent(location.hash.slice(1));const target=document.getElementById(id);if(target)target.scrollIntoView({block:'center'});}
}
input.addEventListener('input',render);select.addEventListener('change',render);
if(location.hash){const id=decodeURIComponent(location.hash.slice(1));const term=items.find(x=>x.id===id);if(term)input.value=term.term;}
render();
})().catch(err=>{const e=document.querySelector('[data-count]');if(e)e.textContent='Could not load glossary';console.error(err)});
