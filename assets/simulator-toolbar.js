/* Cybersharks shared toolbar: dynamic folder breadcrumbs, glossary, scenario reference. */
(()=>{'use strict';
const script=document.currentScript;if(!script||document.querySelector('.cs-toolbar'))return;
const root=window.CYBERSHARKS_SITE_ROOT?new URL(window.CYBERSHARKS_SITE_ROOT):new URL('../',script.src);
const site=p=>new URL(p,root).href;
const safe=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pretty=s=>decodeURIComponent(s).replace(/[-_]/g,' ').replace(/\b\w/g,c=>c.toUpperCase());
const relative=decodeURIComponent(location.pathname).replace(decodeURIComponent(root.pathname),'').replace(/^\/+|\/+$/g,'');
const segments=relative.split('/').filter(Boolean);if(segments.at(-1)==='index.html')segments.pop();
const folders=segments[0]==='simulators'?segments.slice(1):[];
const title=document.querySelector('meta[name="cs-simulator-title"]')?.content||document.querySelector('main h1')?.textContent?.trim()||pretty(folders.at(-1)||'Simulator');
const explicitRef=document.querySelector('meta[name="cs-reference-url"]')?.content?.trim();
const refSearch=document.querySelector('meta[name="cs-reference-search"]')?.content?.trim();
const refLabel=document.querySelector('meta[name="cs-reference-label"]')?.content?.trim()||'Reference';
const base=site('simulators/index.html');
const bar=document.createElement('div');bar.className='cs-toolbar';
bar.innerHTML=`<div class="cs-top"><a class="cs-brand" href="${site('index.html')}">CYBERSHARKS INC.</a><span class="cs-tagline">Think Critically. Act Technically.</span></div><div class="cs-toolbar-row"><nav class="cs-crumbs" aria-label="Breadcrumb" data-cs-crumbs></nav><div class="cs-actions"><button type="button" class="cs-action" data-cs-glossary aria-expanded="false">Glossary</button><span data-cs-reference></span><button type="button" class="cs-action" data-cs-export>Export Evidence</button></div></div><section class="cs-glossary-panel" hidden aria-label="Glossary lookup"><div class="cs-panel-head"><strong>IT &amp; Cybersecurity Glossary</strong><button type="button" class="cs-action" data-cs-close>Close</button></div><label for="cs-glossary-query">Search terms and definitions</label><input id="cs-glossary-query" type="search" placeholder="e.g. CIA Triad, attacker-in-the-middle"><div class="cs-glossary-results" aria-live="polite"></div><a class="cs-full-link" href="${site('resources/references/glossary/index.html')}" target="_blank" rel="noopener">Open full glossary</a></section>`;
document.body.insertBefore(bar,document.body.firstChild);
const crumbs=bar.querySelector('[data-cs-crumbs]');
function drawCrumbs(){const nodes=[{label:'Home',href:site('index.html')},{label:'Simulators',href:base}];for(let n=1;n<folders.length;n++){const path=folders.slice(0,n).join('/');nodes.push({label:pretty(folders[n-1]),href:base+'#'+new URLSearchParams({path}).toString()})}nodes.push({label:title});crumbs.replaceChildren();nodes.forEach((node,i)=>{if(i){const s=document.createElement('span');s.textContent=' / ';s.className='cs-separator';crumbs.append(s)}const el=document.createElement(node.href?'a':'span');el.textContent=node.label;if(node.href)el.href=node.href;else el.setAttribute('aria-current','page');crumbs.append(el)})}
drawCrumbs();
function addReference(url,label){if(!url)return;const a=document.createElement('a');a.className='cs-action';a.href=url;a.target='_blank';a.rel='noopener';a.textContent=label;bar.querySelector('[data-cs-reference]').replaceChildren(a)}
if(explicitRef){const u=new URL(explicitRef,root);if(['http:','https:','file:'].includes(u.protocol))addReference(u.href,refLabel)}
else if(refSearch){fetch(site('assets/catalog.json'),{cache:'no-cache'}).then(r=>r.ok?r.json():[]).then(items=>{const terms=refSearch.toLowerCase().split(/\s+/).filter(Boolean);const found=items.find(i=>i.kind==='resources'&&terms.every(t=>[i.title,i.description,i.url,...(i.tags||[])].join(' ').toLowerCase().includes(t)));if(found)addReference(site(found.url),refLabel)}).catch(console.error)}
const panel=bar.querySelector('.cs-glossary-panel'),btn=bar.querySelector('[data-cs-glossary]'),query=bar.querySelector('#cs-glossary-query'),results=bar.querySelector('.cs-glossary-results');let glossary;
const render=()=>{if(!glossary)return;const q=query.value.trim().toLowerCase();const found=glossary.entries.filter(e=>[e.term,e.definition,...(e.aliases||[])].join(' ').toLowerCase().includes(q)).sort((a,b)=>a.term.localeCompare(b.term)).slice(0,25);results.innerHTML=found.map(e=>`<article class="cs-glossary-entry"><strong>${safe(e.term)}</strong><small>${safe(e.category)}</small><p>${safe(e.definition)}</p>${e.aliases?.length?`<span class="cs-alias">Also: ${safe(e.aliases.join(', '))}</span>`:''}</article>`).join('')||'<p>No matching terms.</p>'};
const close=()=>{panel.hidden=true;btn.setAttribute('aria-expanded','false')};
btn.addEventListener('click',async()=>{if(!panel.hidden){close();return}panel.hidden=false;btn.setAttribute('aria-expanded','true');results.textContent='Loading glossary…';if(!glossary){try{const r=await fetch(site('assets/glossary.json'));if(!r.ok)throw Error('Glossary unavailable');glossary=await r.json()}catch(e){results.textContent='Glossary unavailable. Check assets/glossary.json.';return}}render();query.focus()});
query.addEventListener('input',render);bar.querySelector('[data-cs-close]').addEventListener('click',close);document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden)close()});
bar.querySelector('[data-cs-export]').addEventListener('click',()=>{const ev=new CustomEvent('cybersharks:export-evidence',{cancelable:true});document.dispatchEvent(ev);if(!ev.defaultPrevented){const native=document.getElementById('export');if(native)native.click();else alert('Evidence export is unavailable in this simulator.')}});
})();
