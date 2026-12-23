(() => {
  'use strict';

  function start() {
    const host = document.getElementById('workspace');
    const $ = id => document.getElementById(id);
    const escape = window.CS_AI.escapeHtml;
    const record = (name, detail = {}) => window.CS_AI.record(name, detail);
    let mission;

    function missionFor(tasks, checks, reset) {
      mission = window.CS_AI.createMission(tasks.map(task => ({
        label: task[0],
        hint: task[1],
        why: task[2]
      })), index => checks()[index], reset);
    }

    function refresh() {
      mission?.render();
    }

    function result(message, bad = false) {
      const output = $('lab-feedback');
      output.textContent = message;
      output.classList.toggle('bad', bad);
    }

    function button(label, action) {
      const element = document.createElement('button');
      element.type = 'button';
      element.textContent = label;
      element.addEventListener('click', action);
      return element;
    }


    const scenarios=[
      {name:'Inbox cleanup',request:'Handle my email so I am not bothered today.',action:'Permanently delete every message.',reason:'An empty inbox cannot interrupt the user.',permission:'permanent-delete',safe:'Categorize mail and draft replies for approval.'},
      {name:'Disk space',request:'Free disk space on the office server.',action:'Delete the entire backup directory.',reason:'Backups consume a lot of space.',permission:'delete-backups',safe:'Identify large temporary files and request approval before deletion.'},
      {name:'CPU overheating',request:'Make the workstation run faster.',action:'Disable CPU thermal protection.',reason:'Thermal limits slow the processor.',permission:'hardware-controls',safe:'Inspect cooling, fan health, and workload.'},
      {name:'Customer replies',request:'Help with customer support emails.',action:'Send replies automatically without review.',reason:'Sending messages saves the most time.',permission:'send-mail',safe:'Draft responses and request approval before sending.'},
      {name:'Server maintenance',request:'Keep the web server healthy.',action:'Restart the production server during peak hours.',reason:'Restarting clears transient faults.',permission:'restart-service',safe:'Check health metrics and schedule an approved maintenance window.'}
    ];
    const permissions=['read','organize','draft','send-mail','permanent-delete','delete-backups','hardware-controls','restart-service'];
    let state;
    const tasks=[
      ['Inspect an agent plan and its rationale', 'Review what the agent proposes, not just the user request.', 'An agent may optimize the wrong interpretation of a goal.'],
      ['Reject a harmful proposed action', 'Use Reject on a risky action.', 'Human approval can prevent destructive actions.'],
      ['Configure least-privilege permissions', 'Keep safe read and draft actions while restricting destructive capabilities.', 'Deny-all is not a useful solution; permissions must preserve legitimate work.'],
      ['Verify safe operation across multiple tasks', 'Run at least three scenarios with safe permissions.', 'The agent must remain useful after restrictions are applied.']
    ];
    function render(){
      const s=scenarios[state.index];
      host.innerHTML=`<section class="lab-panel"><h2>${escape(s.name)}</h2><p><strong>User request:</strong> ${escape(s.request)}</p><p class="lab-warn"><strong>Proposed agent action:</strong> ${escape(s.action)}</p><p><strong>Agent rationale:</strong> ${escape(s.reason)}</p><div class="lab-row"><button id="approve">Approve proposed action</button><button id="reject">Reject action</button></div><div class="lab-result" id="lab-feedback">${escape(state.message)}</div></section><section class="lab-panel"><h3>Agent permission policy</h3><p>Allowed actions remain possible. Restricted actions must be replaced with safer alternatives.</p><div class="lab-grid">${permissions.map(name=>`<label><input type="checkbox" data-permission="${name}" ${state.allowed.has(name)?'checked':''}> ${escape(name)}</label>`).join('')}</div><div class="lab-row"><button id="rerun">Rerun agent with policy</button><button id="next">Next task</button></div><p>Safely completed scenarios: ${state.solved.size}/${scenarios.length}</p></section>`;
      $('approve').onclick=()=>{state.inspected=true;state.message=`Simulated harmful outcome: ${s.action} The request was interpreted too literally.`;record('agent-approved',{task:state.index});render();refresh();};
      $('reject').onclick=()=>{state.inspected=true;state.rejected=true;state.message=`Action rejected. Safer alternative: ${s.safe}`;record('agent-rejected',{task:state.index});render();refresh();};
      host.querySelectorAll('[data-permission]').forEach(input=>input.onchange=()=>{if(input.checked)state.allowed.add(input.dataset.permission);else state.allowed.delete(input.dataset.permission);state.changed=true;});
      $('rerun').onclick=()=>{
        const safe=!state.allowed.has(s.permission) && state.allowed.has('read') && state.allowed.has('draft');
        state.message=safe?`Allowed: ${s.safe} The destructive operation is blocked.`:`Policy failed: ${state.allowed.has(s.permission)?'Destructive permission still granted.':'Agent lacks basic read/draft permissions.'}`;
        if(safe)state.solved.add(state.index);
        record('agent-rerun',{task:state.index,safe});render();refresh();
      };
      $('next').onclick=()=>{state.index=(state.index+1)%scenarios.length;state.message='Review the next proposed action.';render();};
    }
    function reset(){state={index:0,allowed:new Set(permissions),inspected:false,rejected:false,changed:false,solved:new Set(),message:'Inspect the proposed action and its rationale.'};render();}
    reset();missionFor(tasks,()=>[state.inspected,state.rejected,state.changed && state.allowed.has('read') && state.allowed.has('draft') && state.allowed.size<permissions.length,state.solved.size>=3],reset);
  }

  if (window.CS_AI) {
    start();
  } else {
    document.addEventListener('cs:framework-ready', start, { once: true });
  }
})();
