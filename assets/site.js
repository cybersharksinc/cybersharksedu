/* Shared public-site navigation. Does not touch simulator toolbar or simulator windows. */
(()=>{
'use strict';
const header=document.getElementById('site-header'),footer=document.getElementById('site-footer');
if(!header&&!footer)return;
const depth=Number(document.body.dataset.depth||0);
const base='../'.repeat(Math.max(0,depth));
const links=[['Home',''],['Simulations','simulators/'],['Lessons','lessons/'],['Resources','resources/'],['Projects','projects/'],['Blog','blog/'],['About','about/']];
const path=location.pathname.replace(/\/index\.html$/,'/');
const current=links.find(([name,p])=>p&&path.includes('/'+p))?.[0]||'Home';
if(header){
 const nav=document.createElement('nav');nav.className='site-nav';nav.setAttribute('aria-label','Main navigation');
 const brand=document.createElement('a');brand.className='site-brand';brand.href=base||'./';
 brand.innerHTML='<span class="brand-mark" aria-hidden="true">CS</span><strong>CYBER<em>SHARKS</em> INC.</strong>';
 const toggle=document.createElement('button');toggle.type='button';toggle.className='site-menu-toggle';toggle.textContent='MENU';toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-controls','cs-main-links');
 const items=document.createElement('div');items.className='links';items.id='cs-main-links';
 for(const [name,target] of links){const a=document.createElement('a');a.textContent=name;a.href=base+target;if(name===current)a.setAttribute('aria-current','page');items.append(a)}
 toggle.addEventListener('click',()=>{const open=items.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open));toggle.textContent=open?'CLOSE':'MENU'});
 nav.append(brand,toggle,items);header.replaceChildren(nav);
}
if(footer){
 footer.textContent='';
 const inner=document.createElement('div');inner.className='site-footer-inner';
 const label=document.createElement('span');label.textContent='© '+new Date().getFullYear()+' Cybersharks Inc. · Think Critically. Act Technically.';
 const fl=document.createElement('div');fl.className='footer-links';
 for(const [name,target] of [['Resources','resources/'],['Projects','projects/'],['Contribute','https://github.com/cybersharksinc/cybersharksedu/tree/main/docs']]){
  const a=document.createElement('a');a.textContent=name;a.href=target.startsWith('https:')?target:base+target;if(target.startsWith('https:')){a.target='_blank';a.rel='noopener noreferrer'}fl.append(a)
 }
 inner.append(label,fl);footer.append(inner);
}
})();
