/* Cybersharks shared simulator toolbar v3: breadcrumbs, glossary, optional reference, evidence. */
(()=>{
'use strict';
const script=document.currentScript;
if(!script||document.querySelector('.cs-toolbar'))return;
const siteRoot=window.CYBERSHARKS_SITE_ROOT ? new URL(window.CYBERSHARKS_SITE_ROOT) : new URL('../',script.src);
const site=path=>new URL(path,siteRoot).href;
const safe=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pretty=s=>decodeURIComponent(s).replace(/[-_]/g,' ').replace(/\b\w/g,c=>c.toUpperCase());
const rel=decodeURI(location.pathname).replace(decodeURI(siteRoot.pathname),'').replace(/^\/+|\/+$/g,'');
const parts=rel.split('/').filter(Boolean);
if(parts.at(-1)==='index.html')parts.pop();
const simPath=parts[0]==='simulators'?parts.slice(1):[];
const title=document.querySelector('meta[name="cs-simulator-title"]')?.content||document.querySelector('main h1')?.textContent?.trim()||pretty(simPath.at(-1)||'Simulator');
const ref=document.querySelector('meta[name="cs-reference-url"]')?.content?.trim();
const refLabel=document.querySelector('meta[name="cs-reference-label"]')?.content?.trim()||'Reference';
const nav=()=>{
 const out=[{label:'Home',href:site('index.html')},{label:'Simulators',href:site('simulators/index.html')}];
 // Catalog links use the same group/module names as catalog.js. Folder paths provide fallback.
 if(simPath.length>1){
  const group=pretty(simPath[0]);
  const module=simPath.length>2?pretty(simPath[1]):'General';
  const navHash=(g,m)=>'#'+new URLSearchParams(Object.assign({group:g},m?{module:m}:{})).toString();
  out.push({label:group,href:site('simulators/index.html')+navHash(group)});
  if(simPath.length>2)out.push({label:module,href:site('simulators/index.html')+navHash(group,module)});
 }
 out.push({label:title});return out;
};
const bar=document.createElement('div');bar.className='cs-toolbar';
bar.innerHTML=`<div class="cs-top"><a class="cs-brand" href="${site('index.html')}">CYBERSHARKS INC.</a><span class="cs-tagline">Think Critically. Act Technically.</span></div><div class="cs-toolbar-row"><nav class="cs-crumbs" aria-label="Breadcrumb" data-cs-crumbs></nav><div class="cs-actions"><button type="button" class="cs-action" data-cs-glossary aria-expanded="false">Glossary</button>${ref?`<a class="cs-action" href="${safe(new URL(ref,siteRoot).href)}" target="_blank" rel="noopener">${safe(refLabel)}</a>`:''}<button type="button" class="cs-action" data-cs-export>Export Evidence</button></div></div><section class="cs-glossary-panel" hidden aria-label="Glossary lookup"><div class="cs-panel-head"><strong>IT &amp; Cybersecurity Glossary</strong><button type="button" class="cs-action" data-cs-close>Close</button></div><label for="cs-glossary-query">Search terms and definitions</label><input id="cs-glossary-query" type="search" placeholder="e.g. CIA Triad, attacker-in-the-middle"><div class="cs-glossary-results" aria-live="polite"></div><a class="cs-full-link" href="${site('resources/references/glossary/index.html')}" target="_blank" rel="noopener">Open full glossary</a></section>`;
document.body.insertBefore(bar,document.body.firstChild);
const crumbs=bar.querySelector('[data-cs-crumbs]');
const renderCrumbs=(nodes)=>{crumbs.replaceChildren();nodes.forEach((node,i)=>{if(i){const sep=document.createElement('span');sep.textContent=' / ';sep.className='cs-separator';crumbs.append(sep)}const el=document.createElement(node.href?'a':'span');el.textContent=node.label;if(node.href)el.href=node.href;else el.setAttribute('aria-current','page');crumbs.append(el)})};
renderCrumbs(nav());
// Use the generated catalog as the authoritative source of displayed group/module labels.
if(simPath.length){fetch(site('assets/catalog.json'),{cache:'no-cache'}).then(r=>r.ok?r.json():[]).then(items=>{
 const entry=items.find(i=>i.kind==='simulators'&&new URL(i.url,siteRoot).pathname.replace(/\/$/,'')===location.pathname.replace(/\/$/,''));
 if(!entry)return;
 const segments=entry.url.split('/').filter(Boolean);
 const group=entry.category||pretty(segments[1]||'');
 const module=entry.module|| (segments.length>=5?pretty(segments[2]):'General');
 const base=site('simulators/index.html');
 renderCrumbs([{label:'Home',href:site('index.html')},{label:'Simulators',href:base},{label:group,href:base+'#'+new URLSearchParams({group})},{label:module,href:base+'#'+new URLSearchParams({group,module})},{label:entry.title||title}]);
 }).catch(()=>{});}
const panel=bar.querySelector('.cs-glossary-panel'),btn=bar.querySelector('[data-cs-glossary]'),query=bar.querySelector('#cs-glossary-query'),results=bar.querySelector('.cs-glossary-results');
let glossary=null;
const render=()=>{if(!glossary)return;const q=query.value.trim().toLowerCase();const matches=glossary.entries.filter(e=>[e.term,e.definition,...(e.aliases||[])].join(' ').toLowerCase().includes(q)).sort((a,b)=>a.term.localeCompare(b.term)).slice(0,25);results.innerHTML=matches.map(e=>`<article class="cs-glossary-entry"><strong>${safe(e.term)}</strong><small>${safe(e.category)}</small><p>${safe(e.definition)}</p>${e.aliases?.length?`<span class="cs-alias">Also: ${safe(e.aliases.join(', '))}</span>`:''}</article>`).join('')||'<p>No matching terms.</p>';};
function close(){panel.hidden=true;btn.setAttribute('aria-expanded','false')}
btn.addEventListener('click',async()=>{if(!panel.hidden){close();return}panel.hidden=false;btn.setAttribute('aria-expanded','true');results.textContent='Loading glossary…';if(!glossary){try{const response=await fetch(site('assets/glossary.json'));if(!response.ok)throw Error('Could not load glossary');glossary=await response.json()}catch(e){results.textContent='Glossary unavailable. Check that assets/glossary.json is published.';return}}render();query.focus()});
query.addEventListener('input',render);bar.querySelector('[data-cs-close]').addEventListener('click',close);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden)close()});
bar.querySelector('[data-cs-export]').addEventListener('click',()=>{const ev=new CustomEvent('cybersharks:export-evidence',{cancelable:true});document.dispatchEvent(ev);if(!ev.defaultPrevented){const native=document.getElementById('export');if(native)native.click();else alert('Evidence export is unavailable in this simulator.')}});
})();
