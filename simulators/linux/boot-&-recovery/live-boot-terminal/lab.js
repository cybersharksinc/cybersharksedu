(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const names=['client-report.txt','inventory.csv'];
  const hashes={'client-report.txt':'8c2f14b6d9e03a715c8e92f1b2a4d6e7098f3c5a1d2e4b6c8f0a9d7e5b3c1a24','inventory.csv':'a5b3d1f7c9e20468b0d2f4a6c8e1b3d5907a2c4e6f8b0d1a3c5e7f9b2d4a6c80'};
  const tasks=[
    {label:'Boot Ventoy USB into Try Ubuntu using F12 and normal mode.',hint:'Insert Ventoy, power on, press F12, choose USB and Ubuntu ISO.',why:'Live boot avoids the broken installed operating system.'},
    {label:'Attach external HDD and inspect available disks.',hint:'Insert the drive, then use lsblk -f.',why:'Inspect devices before mounting to avoid writing to the wrong disk.'},
    {label:'Mount source read-only and recover two files to the external HDD.',hint:'Use sudo mount -o ro /dev/sda2 /mnt/source, then cp each file.',why:'Keep the source read-only and copy to a separate destination.'},
    {label:'Compare SHA-256 hashes for both recovered files.',hint:'Use sha256sum on the source and destination paths for each file.',why:'Cryptographic checksums verify that copied bytes match.'}
  ];
  let boot,mission,mounted=false,listed=false,copied=new Set(),seenSource=new Set(),seenDest=new Set();
  const button=(text,action,enabled=true)=>`<button data-action="${action}" ${enabled?'':'disabled'}>${text}</button>`;
  function output(text){$('terminal').textContent+=`\n${text}`;$('terminal').scrollTop=$('terminal').scrollHeight;}
  function render(){
    const stage=boot.stage;
    $('boot-controls').innerHTML = [
      button('Insert Ventoy USB', 'ventoy', stage === 'off' && !boot.ventoy),
      button('Power on', 'power', stage === 'off'),
      button('Press F12', 'f12', stage === 'firmware'),
      button('Restart', 'restart', stage !== 'off' && stage !== 'desktop'),
      button('Insert external USB HDD', 'drive', stage === 'desktop' && !boot.drive)
    ].join('');
    $('boot-screen').innerHTML = boot.renderScreen();
    $('workspace').innerHTML=stage==='desktop'?'<div id="terminal" class="rec-terminal" role="log">ubuntu@live:~$</div><label for="command">Terminal command</label><input id="command" class="rec-terminal-input" spellcheck="false" autocomplete="off" placeholder="lsblk -f"><div class="rec-actions"><button id="run">Run command</button></div><p class="rec-note">Available: lsblk -f, sudo mount -o ro, ls, cp, sha256sum. Paths: /dev/sda2, /mnt/source, /media/ubuntu/RECOVERY.</p>':'<p>Complete boot steps to access the terminal.</p>';
    if(stage==='desktop'){
      $('run').onclick=()=>{const command=$('command').value.trim();$('command').value='';execute(command);};
      $('command').onkeydown=event=>{if(event.key==='Enter')$('run').click();};
    }
    mission?.render();
  }
  function execute(cmd){
    output(`ubuntu@live:~$ ${cmd}`);
    if(/^lsblk(?: -f)?$/.test(cmd)){listed=true;output('sda2 ext4 INTERNAL (not mounted)\nsdb1 exfat RECOVERY '+(boot.drive?'/media/ubuntu/RECOVERY':'(not connected)'));}
    else if(/^sudo mount -o ro \/dev\/sda2 \/mnt\/source$/.test(cmd)){if(!listed){output('Inspect the disk layout first with lsblk -f.');return;}mounted=true;output('Mounted /dev/sda2 at /mnt/source (read-only).');}
    else if(/^ls(?: -l)? \/mnt\/source\/?$/.test(cmd)){output(mounted?names.join('  '):'ls: cannot access /mnt/source: not mounted');}
    else if(/^ls(?: -l)? \/media\/ubuntu\/RECOVERY\/?$/.test(cmd)){output(boot.drive?([...copied].join('  ')||'(empty)'):'External drive not connected');}
    else if(cmd.startsWith('cp ')){
      const match=cmd.match(/^cp \/mnt\/source\/(client-report\.txt|inventory\.csv) \/media\/ubuntu\/RECOVERY\/?$/);
      if(!match||!mounted||!boot.drive){output('Copy failed. Check source, destination, mount and external HDD.');return;}
      copied.add(match[1]);seenDest.delete(match[1]);output(`Copied ${match[1]} to RECOVERY.`);
    }
    else if(cmd.startsWith('sha256sum ')){
      const match=cmd.match(/^sha256sum (\/mnt\/source|\/media\/ubuntu\/RECOVERY)\/(client-report\.txt|inventory\.csv)$/);
      if(!match){output('sha256sum: specify one of the two known full file paths.');return;}
      const source=match[1]==='/mnt/source',name=match[2];
      if(source&&!mounted||!source&&!copied.has(name)){output('sha256sum: file not available');return;}
      (source?seenSource:seenDest).add(name);
      output(`${hashes[name]}  ${match[1]}/${name}`);
      if(seenSource.has(name)&&seenDest.has(name))output(`Integrity match for ${name}: SHA-256 values agree.`);
    }
    else if(cmd==='help'){output('lsblk -f | sudo mount -o ro /dev/sda2 /mnt/source | ls /mnt/source | cp /mnt/source/FILE /media/ubuntu/RECOVERY/ | sha256sum FULL_PATH');}
    else output('Command unavailable in this limited recovery simulation. Try help.');
    $('evidence').textContent=`Copied ${copied.size}/2; SHA-256 comparisons ${names.filter(n=>seenSource.has(n)&&seenDest.has(n)).length}/2.`;
    mission.render();
  }
  function reset(){mounted=false;listed=false;copied=new Set();seenSource=new Set();seenDest=new Set();boot.reset();$('evidence').textContent='Recover files and compare their checksums.';}
  function init(){
    if(!window.CS_AI||!window.CS_RECOVERY_BOOT||!window.CS_HELP)return setTimeout(init,60);
    boot=window.CS_RECOVERY_BOOT.create(render);
    mission=window.CS_AI.createMission(tasks,i=>[boot.stage==='desktop',boot.drive&&listed,mounted&&copied.size===2,names.every(n=>seenSource.has(n)&&seenDest.has(n))][i],reset);
    $('boot-controls').onclick=event=>{const action=event.target.closest('[data-action]')?.dataset.action;({ventoy:()=>boot.insertVentoy(),power:()=>boot.power(),f12:()=>boot.keyF12(),restart:()=>boot.restart(),drive:()=>boot.insertDrive()})[action]?.();};
    $('boot-screen').addEventListener('click', event => {
      const option = event.target.closest('[data-boot-index]');
      if (!option) return;
      const index = Number(option.dataset.bootIndex);
      if (boot.selection === index) boot.activate();
      else boot.chooseIndex(index);
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'F12' && boot.stage === 'firmware') {
        event.preventDefault();
        boot.keyF12();
        return;
      }
      if (!boot.isMenu) return;
      const target = event.target;
      if (target?.matches?.('input, textarea, select, [contenteditable="true"]')) return;
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        boot.move(event.key === 'ArrowDown' ? 1 : -1);
      } else if (event.key === 'Enter') {
        event.preventDefault();
        boot.activate();
      } else if (event.key === 'Escape') {
        event.preventDefault();
        boot.back();
      }
    });
    render();
  }
  init();
})();