window.CF_TASKS = [
  {
    "label": "Inspect the legacy password records and identify the exposure.",
    "hint": "Open the legacy database and compare stored values.",
    "why": "Plaintext password databases expose reusable secrets immediately."
  },
  {
    "label": "Migrate both accounts to salted hashes.",
    "hint": "Choose a unique salt for each account, then migrate.",
    "why": "Distinct salts prevent identical passwords from producing identical stored hashes."
  },
  {
    "label": "Test successful and unsuccessful sign-in without plaintext storage.",
    "hint": "Attempt one correct and one incorrect password.",
    "why": "Authentication compares a derived value, not a stored plaintext password."
  },
  {
    "label": "Verify both accounts use different salts and hashed storage.",
    "hint": "Inspect the migrated records.",
    "why": "Production systems use slow password-specific KDFs, not simple SHA-256."
  }
];

(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const kind = document.body.dataset.lab;
  const escape = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const initial = () => ({done:[false,false,false,false],log:[],view:'',migrated:{},salt:{},attempts:{good:false,bad:false},baseline:null,files:{'config.ini':'a19','index.html':'b27','audit.log':'c31'},changes:[],classification:{},backup:'',restored:{},hashChecked:false,acquired:false,transferred:false,copied:false,audit:false,signatures:{},approved:''});
  let s=initial(), mission;
  const write = message => {s.log.unshift(message);$('log').textContent=s.log.slice(0,14).join('\n');};
  const mark = n => {s.done[n]=true;mission?.render();};
  const btn = (label,action) => `<button type="button" data-action="${action}">${escape(label)}</button>`;
  const panel = (heading,body) => `<section class="cf-card"><h3>${heading}</h3>${body}</section>`;
  function render(){
    let html='';
    if(kind==='password-hashing'){
      html=panel('Account database', `<p class="cf-muted">This toy demonstration uses an illustrative hash label, not a real password KDF. In production use Argon2id, scrypt, or bcrypt with appropriate parameters.</p><div class="cf-row">${btn('Inspect legacy records','legacy')}${btn('Inspect current records','records')}</div><div id="record-view" class="cf-result">${escape(s.view)}</div>`)+
      panel('Migration workstation', `<label>Account<select id="account"><option value="alex">alex</option><option value="sam">sam</option></select></label><label>Unique salt<input id="salt" placeholder="e.g. A7C9" maxlength="18"></label>${btn('Migrate account','migrate')}`)+
      panel('Login test',`<label>Account<select id="login-account"><option value="alex">alex</option><option value="sam">sam</option></select></label><label>Password<input id="password" type="text" placeholder="Try a password"></label>${btn('Test login','login')}<p class="cf-muted">Training passwords are disclosed in the legacy database view.</p>`);
    }else if(kind==='digital-signatures'){
      html=panel('Release package inventory', `<p>Official release: <code>cybersharks-agent-v2.tar</code><br>Altered mirror: <code>cybersharks-agent-v2-mirror.tar</code></p><div class="cf-row">${btn('Inspect package metadata','inspect')}${btn('Open trusted key registry','keys')}</div><div class="cf-result">${escape(s.view)}</div>`)+
      panel('Signature verification', `<label>Package<select id="package"><option value="official">Official release</option><option value="mirror">Mirror copy</option><option value="imposter">Unknown signer release</option></select></label><label>Public key<select id="pubkey"><option value="vendor">Verified Cybersharks vendor key</option><option value="unknown">Unknown key</option></select></label>${btn('Verify signature','verify')}<div class="cf-result">${escape(s.signatures.last||'No verification performed.')}</div>`)+
      panel('Release approval', `<label>Choose package<select id="approve"><option value="official">Official release</option><option value="mirror">Mirror copy</option><option value="imposter">Unknown signer</option></select></label>${btn('Approve deployment','approve')}<div class="cf-result">${escape(s.approved)}</div>`);
    }else if(kind==='file-integrity-monitoring'){
      html=panel('Monitored directory', `<div class="cf-result">${Object.entries(s.files).map(([k,v])=>`${k}: ${v}`).join('\n')}</div><div class="cf-row">${btn('Capture trusted baseline','baseline')}${btn('Authorized maintenance update','maintenance')}${btn('Simulate suspicious modification','tamper')}${btn('Run integrity scan','scan')}</div><div class="cf-result">${escape(s.view)}</div>`)+
      panel('Investigation findings', `<p class="cf-muted">Maintenance ticket CHG-104 authorizes changes to <code>index.html</code> only.</p><label>index.html<select id="index-class"><option value="">Choose finding</option><option value="authorized">Authorized maintenance</option><option value="suspicious">Suspicious</option></select></label><label>config.ini<select id="config-class"><option value="">Choose finding</option><option value="authorized">Authorized maintenance</option><option value="suspicious">Suspicious</option></select></label>${btn('Record investigation findings','classify')}`);
    }else if(kind==='backup-verification'){
      html=panel('Backup inventory', `<div class="cf-result">Set A: 2026-12-21 02:00 / full / report.csv: 91AA / roster.txt: 7B20\nSet B: 2026-12-22 02:00 / incremental / report.csv: 91AA / roster.txt: CORRUPT\nSet C: 2026-12-23 02:00 / partial / report.csv: missing / roster.txt: 7B20</div><p>Known-good manifest: report.csv <code>91AA</code>, roster.txt <code>7B20</code></p>${btn('Review backup inventory','inventory')}`)+
      panel('Restore console', `<label>Restore from<select id="backup"><option value="A">Set A</option><option value="B">Set B</option><option value="C">Set C</option></select></label>${btn('Restore requested files','restore')}<div class="cf-result">${escape(s.view)}</div>${btn('Compare restored checksums','hashes')}`);
    }else if(kind==='chain-of-custody'){
      html=panel('Evidence intake', `<p>Evidence E-104: fictional workstation disk image. Collection location: Lab 3. Assigned collector: Analyst Rivera.</p><div class="cf-row">${btn('Acquire and hash image','acquire')}${btn('Create verified working copy','copy')}</div><div class="cf-result">${escape(s.view)}</div>`)+
      panel('Custody handoff', `<label>Receiving analyst<input id="receiver" placeholder="e.g. Analyst Chen"></label><label>Transfer purpose<select id="purpose"><option value="">Choose purpose</option><option value="forensic analysis">Forensic analysis</option><option value="unrecorded">Unknown purpose</option></select></label>${btn('Record evidence transfer','transfer')}${btn('Audit custody timeline','audit')}<div class="cf-result">${escape(s.auditText||'No audit performed.')}</div>`);
    }
    $('workstation').innerHTML=html;
    $('workstation').querySelectorAll('[data-action]').forEach(b=>b.addEventListener('click',()=>act(b.dataset.action)));
    $('log').textContent=s.log.slice(0,14).join('\n');
  }
  function act(action){
    if(kind==='password-hashing'){
      const secrets={alex:'river',sam:'river'};
      if(action==='legacy'){s.view='alex: river (plaintext)\nsam: river (plaintext)\nBoth accounts have the same password.';mark(0);write('Inspected plaintext credential database.');}
      if(action==='records'){s.view=['alex','sam'].map(a=>`${a}: ${s.migrated[a]?'KDF(salt='+s.salt[a]+', password)':'PLAINTEXT'}`).join('\n');if(s.migrated.alex&&s.migrated.sam&&s.salt.alex!==s.salt.sam)mark(3);}
      if(action==='migrate'){const a=$('account').value,salt=$('salt').value.trim();if(!salt||Object.values(s.salt).includes(salt)){write('Use a nonempty, unique salt for each account.');return;}s.salt[a]=salt;s.migrated[a]=true;write(`Migrated ${a} to a salted password representation.`);if(s.migrated.alex&&s.migrated.sam)mark(1);}
      if(action==='login'){const a=$('login-account').value,p=$('password').value;if(!s.migrated[a]){write('Migrate this account before testing.');return;}const ok=p===secrets[a];s.attempts[ok?'good':'bad']=true;write(ok?'Login accepted by derived-value comparison.':'Login rejected; no plaintext password is stored.');if(s.attempts.good&&s.attempts.bad)mark(2);}
    }else if(kind==='digital-signatures'){
      if(action==='inspect'){s.view='Official package digest: 9F7A; signature: vendor-key signs 9F7A.\nMirror digest: 9F7B; attached signature still signs 9F7A.\nImposter digest: 9F7A; signature issued by unknown key.';mark(0);write('Inspected release artifacts.');}
      if(action==='keys'){s.view='Trusted publisher registry: Cybersharks Software / vendor-key / fingerprint 8C:19:5A. Unknown-key is not trusted.';mark(0);write('Inspected trusted signer registry.');}
      if(action==='verify'){const p=$('package').value,k=$('pubkey').value;const ok=p==='official'&&k==='vendor';const reason=ok?'VALID: digest and trusted signer match.':p==='mirror'?'INVALID: artifact digest differs from signed digest.':p==='imposter'?'UNTRUSTED: signing key not in trusted registry.':'INVALID: wrong verification key.';s.signatures[p+':'+k]=ok;s.signatures.last=reason;write(reason);if(ok)mark(1);if(p!=='official')mark(2);}
      if(action==='approve'){const p=$('approve').value;s.approved=p==='official'&&s.signatures['official:vendor']?'Approved official verified package.':'Deployment blocked: signature or trust requirement not met.';if(s.approved.startsWith('Approved'))mark(3);write(s.approved);}
    }else if(kind==='file-integrity-monitoring'){
      if(action==='baseline'){s.baseline={...s.files};mark(0);write('Trusted baseline saved.');}
      if(action==='maintenance'||action==='tamper'){if(!s.baseline){write('Capture the baseline first.');return;}if(action==='maintenance'){s.files['index.html']='b28';s.changes.push('maintenance');}else{s.files['config.ini']='x99';s.changes.push('tamper');}write(action==='maintenance'?'CHG-104 updated index.html.':'Unexpected process changed config.ini.');if(s.changes.includes('maintenance')&&s.changes.includes('tamper'))mark(1);}
      if(action==='scan'){if(!s.baseline){write('No baseline available.');return;}const diff=Object.keys(s.files).filter(k=>s.files[k]!==s.baseline[k]);s.view=diff.length?'Changed: '+diff.join(', '):'No changes detected.';write(s.view);if(diff.length===2)mark(2);}
      if(action==='classify'){if($('index-class').value==='authorized'&&$('config-class').value==='suspicious'&&s.done[2]){mark(3);write('Findings match maintenance record and unexpected change.');}else write('Recheck the maintenance ticket and scanned changes.');}
    }else if(kind==='backup-verification'){
      if(action==='inventory'){mark(0);write('Backup inventory reviewed.');}
      if(action==='restore'){const b=$('backup').value;s.backup=b;s.restored=b==='A'?{'report.csv':'91AA','roster.txt':'7B20'}:b==='B'?{'report.csv':'91AA','roster.txt':'FFFF'}:{'roster.txt':'7B20'};s.hashChecked=false;mark(1);s.view=`Restored Set ${b} to /staging. Files: ${Object.keys(s.restored).join(', ')}`;write(s.view);}
      if(action==='hashes'){if(!s.backup){write('Restore a backup first.');return;}const good=s.restored['report.csv']==='91AA'&&s.restored['roster.txt']==='7B20';s.view=Object.entries(s.restored).map(([k,v])=>`${k}: ${v} ${v===({'report.csv':'91AA','roster.txt':'7B20'}[k])?'MATCH':'MISMATCH'}`).join('\n');if(!good){mark(2);write('Verification failed; select another backup.');}else{mark(2);mark(3);write('Both files match trusted manifest.');}}
    }else if(kind==='chain-of-custody'){
      if(action==='acquire'){s.acquired=true;s.view='Evidence E-104 acquired at 10:12 by Analyst Rivera. SHA-256: 3f9c...71b2 (illustrative).';mark(0);write('Evidence acquired and hashed.');}
      if(action==='transfer'){if(!s.acquired){write('Acquire evidence first.');return;}const name=$('receiver').value.trim(),purpose=$('purpose').value;if(!name||purpose!=='forensic analysis'){write('Provide a receiving analyst and documented purpose.');return;}s.transferred=true;s.receiver=name;mark(1);write(`10:28 handoff: Rivera -> ${name}; forensic analysis; E-104 sealed.`);}
      if(action==='copy'){if(!s.transferred){write('Record custody handoff before examination.');return;}s.copied=true;s.view='Working copy E-104-W hash: 3f9c...71b2. Matches acquisition digest.';mark(2);write('Verified forensic working copy.');}
      if(action==='audit'){s.audit=s.acquired&&s.transferred&&s.copied;s.auditText=s.audit?'PASS: acquisition, handoff, and verified working copy recorded.':'INCOMPLETE: missing acquisition, handoff, or working-copy verification.';if(s.audit)mark(3);write(s.auditText);}
    }
    render();mission?.render();
  }
  function reset(){s=initial();render();mission?.render();}
  function init(){if(!window.CS_AI||!window.CS_HELP){setTimeout(init,70);return;}mission=window.CS_AI.createMission(window.CF_TASKS,i=>s.done[i],reset);$('reset').onclick=reset;$('check').onclick=()=>mission.render();render();mission.render();}
  init();
})();
