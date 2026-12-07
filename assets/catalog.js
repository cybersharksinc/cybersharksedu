const kind=document.body.dataset.catalogKind;const list=document.getElementById('catalog-results');
const search=document.getElementById('catalog-search');const category=document.getElementById('catalog-category');
const escapeHtml=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
fetch('../assets/catalog.json').then(r=>{if(!r.ok)throw Error('Catalog unavailable');return r.json()}).then(all=>{
 const items=all.filter(x=>x.kind===kind);
 [...new Set(items.map(x=>x.category))].sort().forEach(c=>{const o=document.createElement('option');o.value=c;o.textContent=c;category.append(o)});
 function render(){const q=search.value.trim().toLowerCase();const selected=category.value;
 const found=items.filter(x=>(!selected||x.category===selected)&&[x.title,x.description,x.category,...x.tags,...x.courses].join(' ').toLowerCase().includes(q));
 list.innerHTML=found.map(x=>`<a class="card card-link" href="../${x.url.split('/').map(encodeURIComponent).join('/')}" aria-label="Open ${escapeHtml(x.title)}"><div class="eyebrow">${escapeHtml(x.category)}</div><h3>${escapeHtml(x.title)}</h3><p>${escapeHtml(x.description)}</p><p class="catalog-tags">${[...x.tags,...x.courses].map(t=>`<span class="tag">${escapeHtml(t)}</span>`).join(' ')}</p><span class="card-action">Open ${kind==='simulators'?'simulator':'content'} →</span></a>`).join('')||'<p>No matching published content yet.</p>';
 }
 search.addEventListener('input',render);category.addEventListener('change',render);render();
}).catch(()=>{list.textContent='Catalog not available. Run python scripts/build_catalog.py locally, or deploy using the GitHub Actions workflow.'});
