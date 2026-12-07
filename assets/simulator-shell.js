(() => {
  'use strict';
  const root = new URL('../../', location.href);
  const el = id => document.getElementById(id);
  const frame = el('sim-frame');
  const msg = (text) => { el('message').textContent = text; el('message').hidden = !text; };
  const params = new URLSearchParams(location.search);
  const requested = params.get('sim');
  let item, meta = {}, explanations = null, referenceURL = null, panel = null, ready = false;
  const validPath = path => typeof path === 'string' && /^simulators\/[a-zA-Z0-9_./-]+\.html$/.test(path) && !path.split('/').includes('..');
  const safeResource = path => {
    if (typeof path !== 'string' || !/^(resources|simulators)\/[a-zA-Z0-9_./-]+\.(html|json)$/.test(path) || path.split('/').includes('..')) return null;
    return new URL(path, root).href;
  };
  const post = (type, extra={}) => {
    if (!ready || !frame.contentWindow) return false;
    frame.contentWindow.postMessage({type, ...extra}, root.origin);
    return true;
  };
  const closePanel = () => {panel = null;el('side-panel').hidden=true;el('reference-frame').src='about:blank';};
  const openPanel = type => {
    if(panel===type){closePanel();return;}
    panel=type;el('side-panel').hidden=false;
    el('side-title').textContent=type==='reference'?'Command Reference':'Understand the Process';
    el('reference-frame').hidden=type!=='reference';
    el('explanation-content').hidden=type!=='explanations';
    if(type==='reference')el('reference-frame').src=referenceURL;
    if(type==='explanations')renderExplanations();
  };
  function renderExplanations(){
    const target=el('explanation-content');target.replaceChildren();
    if(!explanations){target.textContent='No explanations are available for this simulator.';return;}
    const entries=Array.isArray(explanations)?explanations:(explanations.objectives || explanations.explanations || []);
    for(const entry of entries){
      const article=document.createElement('article');
      const h=document.createElement('h3');h.textContent=entry.title||entry.objectiveId||'Explanation';article.append(h);
      for(const field of ['concept','why','required','verification']){
        if(typeof entry[field]==='string'){
          const p=document.createElement('p');const b=document.createElement('strong');b.textContent=field[0].toUpperCase()+field.slice(1)+': ';p.append(b,document.createTextNode(entry[field]));article.append(p);
        }
      }
      for(const action of entry.actions||[]){const p=document.createElement('p');const code=document.createElement('code');code.textContent=action.command||'';p.append(code,document.createTextNode(' ('+(action.category||'action')+') '+(action.purpose||'')));article.append(p);}
      target.append(article);
    }
    if(!entries.length)target.textContent='No explanation entries are available.';
  }
  async function load(){
    if(!requested){msg('No simulator selected. Return to the Simulation Lab.');return;}
    const response=await fetch(new URL('assets/catalog.json',root),{cache:'no-store'});
    if(!response.ok)throw Error('Could not load simulator catalog');
    const records=await response.json();
    item=records.find(x=>x.kind==='simulators'&&x.url===requested&&validPath(x.url));
    if(!item){msg('Simulator not found in the published catalog. Return to the Simulation Lab.');return;}
    const simURL=new URL(item.url,root);
    el('sim-title').textContent=item.title;
    document.title=item.title+' | Cybersharks';
    const metaURL=new URL('metadata.json',simURL);
    try{const r=await fetch(metaURL);if(r.ok)meta=await r.json();}catch(_){/* optional */}
    const refs=meta.references||[];
    referenceURL=safeResource(meta.reference || (refs.length ? refs[0] : ''));
    el('reference-btn').hidden=!referenceURL;
    if(meta.explanationsFile){
      try{const r=await fetch(new URL(meta.explanationsFile,simURL));if(r.ok)explanations=await r.json();}catch(_){/* optional */}
    }
    el('explain-btn').hidden=!explanations;
    frame.addEventListener('load',()=>{ready=true;post('cybersharks:hello',{version:1});},{once:true});
    frame.src=simURL.href;
    msg('Legacy simulators can run inside the shell. Evidence export and state-aware reset become available when their bridge is added.');
  }
  window.addEventListener('message',e=>{
    if(e.origin!==root.origin||e.source!==frame.contentWindow||!e.data||typeof e.data.type!=='string')return;
    if(e.data.type==='cybersharks:capabilities'){
      el('export-btn').hidden=!e.data.exportEvidence;
      msg('');
    }else if(e.data.type==='cybersharks:action-result'){
      msg(String(e.data.message||'Action completed.').slice(0,200));
    }else if(e.data.type==='cybersharks:context'){
      // Reserved for future contextual explanations and AI tutoring. Do not expose private solution state.
    }
  });
  el('reference-btn').addEventListener('click',()=>openPanel('reference'));
  el('explain-btn').addEventListener('click',()=>openPanel('explanations'));
  el('close-panel').addEventListener('click',closePanel);
  el('popout-btn').addEventListener('click',()=>{
    if(panel==='reference'&&referenceURL)window.open(referenceURL,'_blank','noopener');
    else if(panel==='explanations'&&meta.explanationsFile)window.open(new URL(meta.explanationsFile,new URL(item.url,root)).href,'_blank','noopener');
  });
  el('export-btn').addEventListener('click',()=>{if(!post('cybersharks:export-evidence'))msg('Simulator is not ready.');});
  el('reset-btn').addEventListener('click',()=>{
    if(!confirm('Reset this scenario? Current simulator progress may be lost.'))return;
    if(meta.bridge===true && ready)post('cybersharks:reset-scenario');
    else {ready=false;frame.src=frame.src;msg('Simulator reloaded. Legacy simulators may retain locally saved progress.');}
  });
  load().catch(e=>{msg('Unable to load simulator. Check the catalog and published paths.');console.error(e);});
})();
