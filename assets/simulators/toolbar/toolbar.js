/* Cybersharks shared toolbar: dynamic folder breadcrumbs, glossary, scenario reference. */
(()=>{'use strict';
  if (window.top === window) {
    const bridgeScript = document.createElement('script');
    bridgeScript.src = new URL('../../classroom/site-bridge.js', document.currentScript.src).href;
    document.head.append(bridgeScript);
  }

const script=document.currentScript;if(!script||document.querySelector('.cs-toolbar'))return;
const root=window.CYBERSHARKS_SITE_ROOT?new URL(window.CYBERSHARKS_SITE_ROOT):new URL('../',script.src);
const site=p=>new URL(p,root).href;
const safe=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pretty=s=>decodeURIComponent(s).replace(/[-_]/g,' ').replace(/\b\w/g,c=>c.toUpperCase());
const relative=decodeURIComponent(location.pathname).replace(decodeURIComponent(root.pathname),'').replace(/^\/+|\/+$/g,'');
const segments=relative.split('/').filter(Boolean);if(segments.at(-1)==='index.html')segments.pop();
const folders=segments[0]==='simulators'?segments.slice(1):[];
const title=document.querySelector('meta[name="cs-simulator-title"]')?.content||document.querySelector('main h1')?.textContent?.trim()||pretty(folders.at(-1)||'Simulator');
const explicitRef=(document.querySelector('meta[name="cs-reference-url"]')||document.querySelector('meta[name="cybersharks-reference"]'))?.content?.trim();
const explicitData=document.querySelector('meta[name="cs-reference-data"]')?.content?.trim();
const refSearch=document.querySelector('meta[name="cs-reference-search"]')?.content?.trim();
const refLabel=document.querySelector('meta[name="cs-reference-label"]')?.content?.trim()||'Reference';
const base=site('simulators/index.html');
const bar=document.createElement('div');bar.className='cs-toolbar';
bar.innerHTML=`<div class="cs-top"><a class="cs-brand" href="${site('index.html')}">CYBERSHARKS INC.</a><span class="cs-tagline">Think Critically. Act Technically.</span></div><div class="cs-toolbar-row"><nav class="cs-crumbs" aria-label="Breadcrumb" data-cs-crumbs></nav><div class="cs-actions"><button type="button" class="cs-action" data-cs-glossary aria-expanded="false">Glossary</button><span data-cs-reference></span><button type="button" class="cs-action" data-cs-export>Export Evidence</button></div></div><section class="cs-glossary-panel" hidden aria-label="Reference lookup"><div class="cs-panel-head"><strong>IT &amp; Cybersecurity Glossary</strong><button type="button" class="cs-action" data-cs-close>Close</button></div><label for="cs-glossary-query">Search terms and definitions</label><input id="cs-glossary-query" type="search" placeholder="e.g. CIA Triad, attacker-in-the-middle"><div class="cs-glossary-results" aria-live="polite"></div><a class="cs-full-link" href="${site('resources/references/glossary/index.html')}" target="_blank" rel="noopener">Open full glossary</a></section>`;
document.body.insertBefore(bar,document.body.firstChild);
const crumbs=bar.querySelector('[data-cs-crumbs]');
function drawCrumbs(){const nodes=[{label:'Home',href:site('index.html')},{label:'Simulators',href:base}];for(let n=1;n<folders.length;n++){const path=folders.slice(0,n).join('/');nodes.push({label:pretty(folders[n-1]),href:base+'#'+new URLSearchParams({path}).toString()})}nodes.push({label:title});crumbs.replaceChildren();nodes.forEach((node,i)=>{if(i){const s=document.createElement('span');s.textContent=' / ';s.className='cs-separator';crumbs.append(s)}const el=document.createElement(node.href?'a':'span');el.textContent=node.label;if(node.href)el.href=node.href;else el.setAttribute('aria-current','page');crumbs.append(el)})}
drawCrumbs();

const refHost=bar.querySelector('[data-cs-reference]');
let referenceUrl='',referenceDataUrl='',referenceLabel=refLabel;
const resolveRef=p=>new URL(p,root).href;
function configureReference(page,data,label){
  if(!page)return;
  referenceUrl=resolveRef(page);
  referenceDataUrl=data?resolveRef(data):'';
  referenceLabel=label||'Reference';
  const b=document.createElement('button');
  b.type='button';b.className='cs-action';b.textContent=referenceLabel;
  b.setAttribute('aria-expanded','false');b.dataset.csReferenceButton='';
  b.addEventListener('click',()=>openReference());
  refHost.replaceChildren(b);
}
if(explicitRef){
  // Existing Linux reference uses commands.json beside index.html.
  // Other references should specify cs-reference-data explicitly.
  const inferred=explicitRef.replace(/(?:index\.html)?(?:[?#].*)?$/,'commands.json');
  configureReference(explicitRef,explicitData||(/linux-commands\/(?:index\.html)?$/.test(explicitRef)?inferred:''),refLabel);
}else if(refSearch){
  fetch(site('assets/catalog.json'),{cache:'no-cache'})
    .then(r=>r.ok?r.json():[])
    .then(items=>{
      const terms=refSearch.toLowerCase().split(/\s+/).filter(Boolean);
      const found=items.find(i=>i.kind==='resources'&&terms.every(t=>[i.title,i.description,i.url,...(i.tags||[])].join(' ').toLowerCase().includes(t)));
      if(found)configureReference(found.url,explicitData||'',refLabel);
    }).catch(console.error);
}
const panel=bar.querySelector('.cs-glossary-panel');
const glossaryBtn=bar.querySelector('[data-cs-glossary]');
const query=bar.querySelector('#cs-glossary-query');
const results=bar.querySelector('.cs-glossary-results');
const programmingLanguages = [
  ['', 'All languages'], ['python', 'Python'], ['javascript', 'JavaScript'],
  ['c', 'C'], ['r', 'R'], ['bash', 'Bash'], ['powershell', 'PowerShell'],
  ['sql', 'SQL'], ['html', 'HTML'], ['css', 'CSS']
];
const languageFilter = document.createElement('select');
languageFilter.className = 'cs-reference-language-filter';
languageFilter.setAttribute('aria-label', 'Filter reference by programming language');
for (const [value, label] of programmingLanguages) {
  const option = document.createElement('option');
  option.value = value;
  option.textContent = label;
  languageFilter.append(option);
}
const referenceIsProgramming = () => referenceDataUrl.includes('/references/programming/');
const languageLabel = document.createElement('label');
languageLabel.className = 'cs-reference-language-label';
languageLabel.textContent = 'Language: ';
languageLabel.append(languageFilter);
query.before(languageLabel);
languageLabel.hidden = true;
function currentProgrammingLanguage() {
  return document.documentElement.dataset.csProgrammingLanguage || '';
}
languageFilter.addEventListener('change', () => {
  if (mode === 'reference') {
    fullLink.href = languageFilter.value && referenceIsProgramming()
      ? referenceUrl + '?language=' + encodeURIComponent(languageFilter.value)
      : referenceUrl;
    render();
  }
});
document.addEventListener('cybersharks:language-change', event => {
  const selected = event.detail?.language || '';
  if (programmingLanguages.some(([id]) => id === selected)) {
    languageFilter.value = selected;
    if (mode === 'reference' && referenceIsProgramming()) render();
  }
});
const panelTitle=bar.querySelector('.cs-panel-head strong');
const fullLink=bar.querySelector('.cs-full-link');
let glossary=null,reference=null,mode='';
const close=()=>{
  panel.hidden=true;mode='';
  glossaryBtn.setAttribute('aria-expanded','false');
  refHost.querySelector('button')?.setAttribute('aria-expanded','false');
};
const show=which=>{
  if(!panel.hidden&&mode===which){close();return false}
  mode=which;panel.hidden=false;query.value='';
  glossaryBtn.setAttribute('aria-expanded',String(which==='glossary'));
  refHost.querySelector('button')?.setAttribute('aria-expanded',String(which==='reference'));
  panelTitle.textContent=which==='glossary'?'IT & Cybersecurity Glossary':referenceLabel;
  query.placeholder=which==='glossary'?'e.g. CIA Triad, attacker-in-the-middle':'e.g. systemctl, journalctl, permissions';
  fullLink.href=which==='glossary'?site('resources/references/glossary/index.html'):referenceUrl;
  fullLink.textContent=which==='glossary'?'Open full glossary':'Open full reference';
  languageLabel.hidden = !(which === 'reference' && referenceIsProgramming());
  if (!languageLabel.hidden) {
    const selected = currentProgrammingLanguage();
    languageFilter.value = programmingLanguages.some(([id]) => id === selected) ? selected : '';
    fullLink.href = languageFilter.value
      ? referenceUrl + '?language=' + encodeURIComponent(languageFilter.value)
      : referenceUrl;
  }
  results.textContent='Loading…';
  query.focus();
  return true;
};
const relevance=(entry,q)=>{
  if(!q)return 0;
  const name=String(entry.term||'').toLowerCase();
  const topic=String(entry.topic||'').toLowerCase();
  const aliases=(entry.aliases||[]).map(a=>String(a).toLowerCase());
  if(topic===q)return 110;
  if(name===q)return 100;
  if(topic.startsWith(q))return 95;
  if(name.startsWith(q))return 90;
  if(name.includes(q))return 80;
  if(aliases.some(a=>a===q))return 85;
  if(aliases.some(a=>a.startsWith(q)))return 60;
  if(aliases.some(a=>a.includes(q)))return 50;
  if(String(entry.definition||'').toLowerCase().includes(q))return 30;
  if(String(entry.example||'').toLowerCase().includes(q))return 20;
  if(String(entry.options||'').toLowerCase().includes(q))return 10;
  return -1;
};
const render=()=>{
  const source=mode==='glossary'?glossary:reference;
  if(!source)return;
  const q=query.value.trim().toLowerCase();
  const entries=Array.isArray(source)?source:source.entries;
  const filteredEntries = mode === 'reference' && referenceIsProgramming() && languageFilter.value
    ? entries.filter(entry => entry.language === languageFilter.value)
    : entries;
  const found=filteredEntries
    .map(entry=>({entry,score:relevance(entry,q)}))
    .filter(item=>item.score>=0)
    .sort((a,b)=>b.score-a.score||a.entry.term.localeCompare(b.entry.term))
    .slice(0,40)
    .map(item=>item.entry);
  results.innerHTML=found.map(e=>`<article class="cs-glossary-entry"><strong>${safe(e.term)}</strong><small>${safe(e.category||'')}</small><p>${safe(e.definition||'')}</p>${mode==='reference'&&e.example?`<div class="cs-command-example"><code>${safe(e.example)}</code><button type="button" class="cs-action" data-copy-example="${safe(e.id||e.term)}">Copy</button></div>`:''}${mode==='reference'&&e.options?`<p class="cs-command-options"><b>Common options:</b> ${safe(e.options)}</p>`:''}${e.aliases?.length?`<span class="cs-alias">Also: ${safe(e.aliases.join(', '))}</span>`:''}</article>`).join('')||'<p>No matching entries.</p>';
};

async function openReference(){
 if(!show('reference'))return;
 if(!referenceDataUrl){results.innerHTML='<p>This reference has no searchable dataset configured. Use “Open full reference” to view it.</p>';return;}
 if(!reference){
  try{const r=await fetch(referenceDataUrl,{cache:'no-cache'});if(!r.ok)throw Error('Reference data unavailable');reference=await r.json();if(!Array.isArray(reference.entries))throw Error('Invalid reference data')}
  catch(e){if(mode==='reference')results.textContent='Reference data unavailable. Use “Open full reference” to view the page.';console.error(e);return}
 }
 if(mode==='reference')render();
}
glossaryBtn.addEventListener('click',async()=>{
 if(!show('glossary'))return;
 if(!glossary){
  try{const r=await fetch(site('assets/glossary.json'));if(!r.ok)throw Error('Glossary unavailable');glossary=await r.json()}
  catch(e){if(mode==='glossary')results.textContent='Glossary unavailable. Check assets/glossary.json.';console.error(e);return}
 }
 if(mode==='glossary')render();
});
query.addEventListener('input',render);
results.addEventListener('click',async e=>{
 const b=e.target.closest('[data-copy-example]');if(!b||mode!=='reference'||!reference)return;
 const item=reference.entries.find(x=>(x.id||x.term)===b.dataset.copyExample);
 if(!item)return;
 try{await navigator.clipboard.writeText(item.example);b.textContent='Copied';setTimeout(()=>{if(b.isConnected)b.textContent='Copy'},1100)}
 catch(e){b.textContent='Copy unavailable'}
});
bar.querySelector('[data-cs-close]').addEventListener('click',close);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden)close()});
bar.querySelector('[data-cs-export]').addEventListener('click',()=>{
 const ev=new CustomEvent('cybersharks:export-evidence',{cancelable:true});document.dispatchEvent(ev);
 if(!ev.defaultPrevented){const native=document.getElementById('export');if(native)native.click();else alert('Evidence export is unavailable in this simulator.')}
});
})();
