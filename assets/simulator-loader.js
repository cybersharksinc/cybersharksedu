/* One shared loader: works at any simulator folder depth. */
(()=>{'use strict';
 const me=document.currentScript;
 const root=new URL('../',me.src);
 window.CYBERSHARKS_SITE_ROOT=root.href;
 for(const name of ['simulator-theme.css','simulator-toolbar.css','simulator-evidence.css']){
  const link=document.createElement('link');link.rel='stylesheet';link.href=new URL('assets/'+name,root).href+'?fresh='+Date.now();document.head.append(link);
 }
 const load=()=>{const scripts=['simulator-evidence.js','simulator-toolbar.js'];for(const name of scripts){const s=document.createElement('script');s.src=new URL('assets/'+name,root).href+'?fresh='+Date.now();s.async=false;document.head.append(s)}};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',load,{once:true});else load();
})();
