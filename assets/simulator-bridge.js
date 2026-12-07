/* Optional bridge for rebuilt simulators. Load inside the simulator after defining its own handlers. */
(() => {
  'use strict';
  if (window.parent === window) return;
  const shellOrigin = location.origin;
  const api = window.CybersharksSimulator || {};
  const reply = (type, data={}) => window.parent.postMessage({type,...data},shellOrigin);
  window.addEventListener('message', async e => {
    if(e.source!==window.parent || e.origin!==shellOrigin || !e.data || typeof e.data.type!=='string')return;
    try{
      switch(e.data.type){
        case 'cybersharks:hello':
          reply('cybersharks:capabilities',{exportEvidence:typeof api.exportEvidence==='function',resetScenario:typeof api.resetScenario==='function',getContext:typeof api.getContext==='function'});
          break;
        case 'cybersharks:export-evidence':
          if(typeof api.exportEvidence!=='function')throw Error('Evidence export is unavailable.');
          await api.exportEvidence();reply('cybersharks:action-result',{message:'Evidence export requested. Check your browser downloads.'});break;
        case 'cybersharks:reset-scenario':
          if(typeof api.resetScenario!=='function')throw Error('Scenario reset is unavailable.');
          await api.resetScenario();reply('cybersharks:action-result',{message:'Scenario reset completed.'});break;
        case 'cybersharks:get-context':
          if(typeof api.getContext==='function')reply('cybersharks:context',{context:await api.getContext()});break;
      }
    }catch(err){reply('cybersharks:action-result',{message:String(err.message||err).slice(0,200)});}
  });
})();
