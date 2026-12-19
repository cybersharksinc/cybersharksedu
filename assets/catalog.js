/* Cybersharks catalog: folder-driven simulator hierarchy; other catalogs unchanged. */
(()=>{'use strict';
const kind=document.body.dataset.catalogKind,list=document.getElementById('catalog-results'),search=document.getElementById('catalog-search'),category=document.getElementById('catalog-category');
if(!kind||!list||!search||!category)return;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pretty=s=>decodeURIComponent(s).replace(/[-_]/g,' ').replace(/\b\w/g,c=>c.toUpperCase());
const root=new URL('../',location.href),site=p=>new URL(p,root).href;
const folderParts=item=>{const p=decodeURIComponent(item.url).split('/').filter(Boolean);return p[0]==='simulators'?p.slice(1,-1):[]};
const folderPath=item=>folderParts(item).slice(0,-1).join('/');
const navHref=path=>'#'+new URLSearchParams({path}).toString();
const card=(title,subtitle,label,href,tags=[])=>`<a class="card card-link" href="${esc(href)}"><h3>${esc(title)}</h3>${subtitle?`<p>${esc(subtitle)}</p>`:''}${tags.length?`<p class="catalog-tags">${tags.map(t=>`<span class="tag">${esc(t)}</span>`).join('')}</p>`:''}<span class="card-action">${esc(label)} &rarr;</span></a>`;
fetch(site('assets/catalog.json'),{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('Catalog unavailable');return r.json()}).then(all=>{
 const items=all.filter(i=>i.kind===kind);
 const groups=[...new Set(items.map(i=>i.category||'Uncategorized'))].sort();
 for(const g of groups){const o=document.createElement('option');o.value=g;o.textContent=g;category.append(o)}
 const crumb=document.createElement('nav');crumb.className='catalog-breadcrumb';crumb.setAttribute('aria-label','Library navigation');list.before(crumb);
 function render(){
  const q=search.value.trim().toLowerCase(),selected=category.value;
  const matching=items.filter(i=>(!selected||i.category===selected)&&[i.title,i.description,i.category,folderPath(i),...(i.tags||[]),...(i.courses||[])].join(' ').toLowerCase().includes(q));
  if(kind!=='simulators'){
   crumb.hidden=true;list.innerHTML=matching.map(i=>card(i.title,i.description,'Open content',site(i.url),[...(i.tags||[]),...(i.courses||[])])).join('')||'<p>No matching published content yet.</p>';return;
  }
  crumb.hidden=false;
  if(q||selected){crumb.innerHTML='<a href="#">All simulations</a> / Search results';list.innerHTML=matching.map(i=>card(i.title,`${i.category||''} / ${folderPath(i)}${i.description?' / '+i.description:''}`,'Open simulator',site(i.url),i.tags||[])).join('')||'<p>No matching simulators.</p>';return}
  const params=new URLSearchParams(location.hash.replace(/^#/,''));
  let path=params.get('path')||'';
  // Support existing bookmarked #group and #module links.
  if(!params.has('path')&&params.has('group')){
   const group=params.get('group');const module=params.get('module');
   const groupFolder=items.find(i=>i.category===group);
   if(groupFolder){const base=folderParts(groupFolder)[0];path=module?`${base}/${module}`:base}
  }
  const allFolders=new Set(['']);for(const i of items){const parts=folderParts(i);for(let n=1;n<parts.length;n++)allFolders.add(parts.slice(0,n).join('/'))}
  if(!allFolders.has(path))path='';
  const chain=path?path.split('/'):[];
  const links=[`<a href="#">All simulations</a>`];for(let n=1;n<=chain.length;n++)links.push(`<a href="${esc(navHref(chain.slice(0,n).join('/')))}">${esc(pretty(chain[n-1]))}</a>`);
  crumb.innerHTML=links.join(' / ');
  const children=new Map(),files=[];
  for(const i of items){const parts=folderParts(i),parent=parts.slice(0,-1).join('/');
   if(parent===path){files.push(i);continue}
   if((!path||parent.startsWith(path+'/'))&&parts.length>chain.length+1){const sub=parts.slice(0,chain.length+1).join('/');if(!children.has(sub))children.set(sub,0);children.set(sub,children.get(sub)+1)}
  }
  const folders=[...children.entries()].sort((a,b)=>a[0].localeCompare(b[0])).map(([p,count])=>card(pretty(p.split('/').at(-1)),`${count} simulator${count===1?'':'s'}`,'Browse',navHref(p)));
  list.innerHTML=folders.concat(files.map(i=>card(i.title,i.description,'Launch simulator',site(i.url),i.tags||[]))).join('')||'<p>No simulators in this folder.</p>';
 }
 search.addEventListener('input',render);category.addEventListener('change',render);window.addEventListener('hashchange',render);render();
}).catch(e=>{list.textContent='Catalog unavailable. Check the GitHub Actions catalog build.';console.error(e)});
})();
