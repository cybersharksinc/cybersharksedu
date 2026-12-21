/* Cybersharks catalog: dynamic folder hierarchy and optional icon.webp cards. */
(()=>{'use strict';
const kind=document.body.dataset.catalogKind,list=document.getElementById('catalog-results'),search=document.getElementById('catalog-search'),category=document.getElementById('catalog-category');
if(!kind||!list||!search||!category)return;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pretty=s=>decodeURIComponent(s).replace(/[-_]/g,' ').replace(/\b\w/g,c=>c.toUpperCase());
const root=new URL('../',location.href),site=p=>new URL(p,root).href;
if(!document.querySelector('link[data-cs-catalog-icons]')){
 const css=document.createElement('link');css.rel='stylesheet';css.href=site('assets/catalog-icons.css');css.dataset.csCatalogIcons='';document.head.append(css);
}
const folderParts=item=>{
 const p=decodeURIComponent(item.url).split('/').filter(Boolean);
 return p[0]===kind?p.slice(1,-1):[];
};
const folderPath=item=>folderParts(item).join('/');
const navHref=path=>'#'+new URLSearchParams({path}).toString();
const card=(title,subtitle,label,href,tags=[],icon='')=>`<a class="card card-link${icon?' card-has-icon':''}" href="${esc(href)}">${icon?`<img class="catalog-card-icon" src="${esc(site(icon))}" alt="" loading="lazy" decoding="async">`:''}<h3>${esc(title)}</h3>${subtitle?`<p>${esc(subtitle)}</p>`:''}${tags.length?`<p class="catalog-tags">${tags.map(t=>`<span class="tag">${esc(t)}</span>`).join('')}</p>`:''}<span class="card-action">${esc(label)} &rarr;</span></a>`;
fetch(site('assets/catalog.json'),{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('Catalog unavailable');return r.json()}).then(all=>{
 const items=all.filter(i=>i.kind===kind);
 const icons=new Map();
 for(const item of items){
  for(const [folder,icon] of Object.entries(item.folder_icons||{}))icons.set(folder,icon);
 }
 const groups=[...new Set(items.map(i=>i.category||'Uncategorized'))].sort();
 for(const g of groups){const o=document.createElement('option');o.value=g;o.textContent=g;category.append(o)}
 const crumb=document.createElement('nav');crumb.className='catalog-breadcrumb';crumb.setAttribute('aria-label','Library navigation');list.before(crumb);
 function render(){
  const q=search.value.trim().toLowerCase(),selected=category.value;
  const matching=items.filter(i=>(!selected||i.category===selected)&&[i.title,i.description,i.category,folderPath(i),...(i.tags||[]),...(i.courses||[])].join(' ').toLowerCase().includes(q));
  if(kind!=='simulators'){
   crumb.hidden=true;list.innerHTML=matching.map(i=>card(i.title,i.description,'Open content',site(i.url),[...(i.tags||[]),...(i.courses||[])],i.icon||'')).join('')||'<p>No matching published content yet.</p>';return;
  }
  crumb.hidden=false;
  if(q||selected){
   crumb.innerHTML='<a href="#">All simulations</a> / Search results';
   list.innerHTML=matching.map(i=>card(i.title,`${i.category||''} / ${folderPath(i)}${i.description?' / '+i.description:''}`,'Open simulator',site(i.url),i.tags||[],i.icon||'')).join('')||'<p>No matching simulators.</p>';
   return;
  }
  const params=new URLSearchParams(location.hash.replace(/^#/,''));
  let path=params.get('path')||'';
  if(!params.has('path')&&params.has('group')){
   const group=params.get('group'),module=params.get('module');
   const groupFolder=items.find(i=>i.category===group);
   if(groupFolder){const base=folderParts(groupFolder)[0];path=module?`${base}/${module}`:base}
  }
  const allFolders=new Set(['']);
  for(const i of items){const parts=folderParts(i);for(let n=1;n<=parts.length;n++)allFolders.add(parts.slice(0,n).join('/'))}
  if(!allFolders.has(path))path='';
  const chain=path?path.split('/'):[];
  const links=['<a href="#">All simulations</a>'];
  for(let n=1;n<=chain.length;n++)links.push(`<a href="${esc(navHref(chain.slice(0,n).join('/')))}">${esc(pretty(chain[n-1]))}</a>`);
  crumb.innerHTML=links.join(' / ');
  const children=new Map(),files=[];
  for(const i of items){
   const parts=folderParts(i),folder=parts.join('/');
   // index.html represents a standalone simulator in its folder.
   // Older standalone HTML files can share a module folder.
   const isIndex=decodeURIComponent(i.url).split('/').at(-1)==='index.html';
   const parent=isIndex?parts.slice(0,-1).join('/'):folder;
   if(parent===path){files.push(i);continue}
   if((!path||parent.startsWith(path+'/'))&&parts.length>chain.length){
    const sub=parts.slice(0,chain.length+1).join('/');
    children.set(sub,(children.get(sub)||0)+1);
   }
  }
  const folders=[...children.entries()].sort((a,b)=>a[0].localeCompare(b[0])).map(([p,count])=>
   card(pretty(p.split('/').at(-1)),`${count} simulator${count===1?'':'s'}`,'Browse',navHref(p),[],icons.get('simulators/'+p)||''));
  list.innerHTML=folders.concat(files.map(i=>card(i.title,i.description,'Launch simulator',site(i.url),i.tags||[],i.icon||''))).join('')||'<p>No simulators in this folder.</p>';
 }
 search.addEventListener('input',render);category.addEventListener('change',render);window.addEventListener('hashchange',render);render();
}).catch(e=>{list.textContent='Catalog unavailable. Check the GitHub Actions catalog build.';console.error(e)});
})();
