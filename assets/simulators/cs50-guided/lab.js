/* Cybersharks CS50x guided labs: fictional practice data, no assignment solutions. */
(() => {
  'use strict';
  const app = document.getElementById('lab');
  if (!app) return;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const state = { step: 0, hint: [0,0,0,0], completed: new Set(), input: '', trace: 0, selected: -1 };
  let data;
  const titles = ['Plan','Investigate','Trace','Transfer'];
  const notes = {
    greeting: [
      ['Input → process → output','The input is a name. The output must include that name, rather than a fixed string. What information needs to be stored?'],
      ['Predict with a different name','A program should behave correctly for any reasonable input, not only the example you saw.'],
      ['Inspect the input and output','Trace the value as it moves from input to a variable and then into formatted output.'],
      ['Apply in Codespaces','Create the specified source file in the correct folder. Write and test your own program.']
    ],
    pyramid: [
      ['Break the shape into rows','A pyramid has multiple rows; each row contains spaces followed by bricks.'],
      ['Find the changing pattern','As rows increase, leading spaces decrease and brick counts increase.'],
      ['Trace one row at a time','Watch the row number, spaces, and blocks change together.'],
      ['Apply in Codespaces','Translate your plan into C loops, then test multiple heights and invalid inputs.']
    ],
    coins: [
      ['Describe the goal','You need the fewest US coins for a nonnegative number of cents.'],
      ['Investigate the greedy choice','Choose the largest denomination that fits, then repeat with the remaining amount.'],
      ['Trace remaining cents','After every coin, the remaining amount decreases and the coin count increases.'],
      ['Apply in Codespaces','Implement the calculation in C, verify boundary cases, and run the official tests.']
    ]
  };
  const getTrace = () => {
    const v = data.examples[state.trace % data.examples.length];
    if(data.mode === 'greeting') return [{name:'User input',value:v},{name:'Stored text',value:v},{name:'Displayed output',value:'hello, '+v}];
    if(data.mode === 'pyramid') {
      const h = Number(v); return Array.from({length:h},(_,i)=>({name:'Row '+(i+1),value:'spaces='+(h-i-1)+'  blocks='+(i+1)+'  |'+ ' '.repeat(h-i-1)+'#'.repeat(i+1)+'|'}));
    }
    let remaining=Number(v),out=[{name:'Starting amount',value:remaining+' cents'}],count=0;
    for(const denom of [25,10,5,1]) {const n=Math.floor(remaining/denom);remaining-=n*denom;count+=n;out.push({name:denom+'-cent coins',value:n+' chosen; '+remaining+' cents remain; '+count+' coins total'});}
    return out;
  };
  const render = () => {
    const s=state.step;
    app.innerHTML = `<div class="shell"><header class="top"><div class="brand">CYBERSHARKS // CS50x GUIDED LAB</div><div class="tag">PROBLEM SET 1 · ${esc(data.tag)}</div></header><section class="heading"><h1>${esc(data.title)}</h1><p>Practice the reasoning here. Write, test, and submit the real assignment in your own CS50 Codespace.</p></section><div class="layout"><aside class="panel"><h2>Mission objectives</h2>${data.checks.map((t,i)=>`<label class="objective"><input type="checkbox" data-check="${i}" ${state.completed.has(i)?'checked':''}><span>${esc(t)}</span></label>`).join('')}<p class="muted small">These are self-checks, not proof of completing the official assignment.</p><h2>Progressive hints</h2>${data.hints[s].map((h,i)=>`<details class="hint"><summary>Hint ${i+1}</summary><p>${esc(h)}</p></details>`).join('')}</aside><section class="panel"><div class="steps">${titles.map((t,i)=>`<button data-step="${i}" class="${s===i?'active':''}">${i+1}. ${t}</button>`).join('')}</div><h2>${esc(notes[data.mode][s][0])}</h2><p class="muted">${esc(notes[data.mode][s][1])}</p><div class="activity"><div class="dark"><div class="eyebrow">${s===3?'REAL ASSIGNMENT':'EXECUTION MODEL'}</div>${s===3?`<p>Official task: <a href="${esc(data.official)}" target="_blank" rel="noopener">Read the CS50x instructions</a>.</p><p>Required file: <strong>${esc(data.folder)}/${esc(data.file)}</strong></p><p>Use the official instructions for current check50, style50, and submit50 commands. This lab does not simulate successful submissions.</p>`:`<div class="readout" id="trace">${getTrace().slice(0,s===0?1:Math.min(state.trace+1,getTrace().length)).map(x=>esc(x.name+': '+x.value)).join('\n')}</div>`}</div><div class="violet"><div class="eyebrow">${s===3?'YOUR NEXT ACTION':'YOUR TURN'}</div>${s===0?`<p>In your own words, identify what the program receives and what it must produce.</p><textarea class="field" id="plan" rows="4" placeholder="Input: ...\nOutput: ...">${esc(state.input)}</textarea>`:s===1?`<p>Choose a practice input and inspect how the algorithm behaves. Try a different value before moving on.</p><select class="field" id="example">${data.examples.map((v,i)=>`<option value="${i}" ${i===state.trace?'selected':''}>${esc(v)}</option>`).join('')}</select>`:s===2?`<p>Advance through the example one operation at a time. Predict what will change before advancing.</p><div class="controls"><button data-action="backtrace" class="secondary">Previous operation</button><button data-action="nexttrace">Next operation</button></div><p class="muted small">Step ${Math.min(state.trace+1,getTrace().length)} of ${getTrace().length}</p>`:`<p>Use your pseudocode and observations to write your own solution in CS50 Codespaces.</p><a href="https://cs50.dev/" target="_blank" rel="noopener">Open CS50 Codespaces</a><p class="small">Do not enter GitHub credentials into this simulator.</p>`}<div class="controls">${s===0?'<button data-action="save">Save plan locally for this session</button>':''}${s===1?'<button data-action="replay">Run example</button>':''}</div><div id="feedback" aria-live="polite"></div></div></div><div class="nav"><button class="secondary" data-action="previous" ${s===0?'disabled':''}>← Previous</button><span class="small muted">${s+1} / 4</span><button data-action="next" ${s===3?'disabled':''}>Next →</button></div></section></div><footer class="footer">Independent Cybersharks companion material, not an official CS50 grading or submission service. No classroom data is transmitted or retained by this page.</footer></div>`;
    app.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>{state.step=Number(b.dataset.step);state.trace=0;render()});
    app.querySelectorAll('[data-check]').forEach(b=>b.onchange=()=>{const n=Number(b.dataset.check);b.checked?state.completed.add(n):state.completed.delete(n)});
    const example=app.querySelector('#example');if(example)example.onchange=()=>{state.trace=Number(example.value);render()};
    app.querySelectorAll('[data-action]').forEach(b=>b.onclick=()=>{
      const a=b.dataset.action;
      if(a==='next') {state.step=Math.min(3,state.step+1);state.trace=0;render()}
      if(a==='previous'){state.step=Math.max(0,state.step-1);state.trace=0;render()}
      if(a==='nexttrace'){state.trace=Math.min(getTrace().length-1,state.trace+1);render()}
      if(a==='backtrace'){state.trace=Math.max(0,state.trace-1);render()}
      if(a==='replay'){const fb=app.querySelector('#feedback');fb.innerHTML='<div class="feedback">Review the values on the left. Which operation or quantity changed?</div>'}
      if(a==='save'){state.input=app.querySelector('#plan').value;app.querySelector('#feedback').innerHTML='<div class="feedback">Plan retained in this tab while the lab is open. Copy it to your own notes before leaving.</div>'}
    });
  };
  fetch(app.dataset.scenario).then(r=>{if(!r.ok)throw Error('Scenario not found: '+r.status);return r.json()}).then(x=>{data=x;render()}).catch(e=>{app.textContent='Could not load lab: '+e.message});
})();
