
(()=>{'use strict';
const root=document.getElementById('cs-survival-app');if(!root)return;
const type=document.body.dataset.csSim||'application';
const meta={
 application:['Common Application Skills','Learn the same actions through menus, right-clicks, and shortcuts.'],
 browser:['Browser Survival Skills','Manage tabs, bookmarks, history, downloads, and page search.'],
 ubuntu:['Ubuntu GNOME Survival Skills','Practice Ubuntu Files, Activities, Terminal, and screenshots.'],
 windows:['Windows 11 Survival Skills','Practice Start, File Explorer, Windows Terminal, and screenshots.'],
 macos:['macOS Survival Skills','Practice Finder, Spotlight, Terminal, and screenshots.'],
 chromeos:['ChromeOS Survival Skills','Practice Launcher, Files, Crosh, and screenshots.']
};
const isMac=type==='macos';
const ctrl=isMac?'⌘':'Ctrl';
const definitions={
 application:[
 ['Copy selected text','Select text, then use Edit, the context menu, or '+ctrl+'+C.','Copy a selected passage to the clipboard.'],
 ['Paste the copied text','Place the cursor where it belongs, then paste.','Paste the copied text into the document.'],
 ['Cut selected text','Select a passage, then choose Cut.','Move text to the clipboard and remove it from the document.'],
 ['Undo a change','Undo from Edit or use '+ctrl+'+Z.','Undo the most recent edit.'],
 ['Redo the change','Redo from Edit or use the shortcut.','Restore an undone edit.'],
 ['Save the document','Choose File > Save or press '+ctrl+'+S.','Save the current document.'],
 ['Find a word','Choose Edit > Find or press '+ctrl+'+F.','Search the document for a word.']
 ],
 browser:[
 ['Open a new tab','Use New Tab or '+ctrl+'+T.','Create a second browser tab.'],
 ['Visit a URL','Use the address bar, not the page search box.','Navigate to a web address.'],
 ['Find text on the page','Use '+ctrl+'+F.','Find a word within the current page.'],
 ['Bookmark the page','Use the star or '+ctrl+'+D.','Save a bookmark for the current page.'],
 ['Download a file','Use the Download button on the sample page.','Save a file to Downloads.'],
 ['Close a tab','Close the active tab using its X or '+ctrl+'+W.','Close a browser tab.'],
 ['Reopen the closed tab','Use '+ctrl+'+Shift+T.','Restore the most recently closed tab.']
 ],
 desktop:[
 ['Open the application launcher','Use the platform launcher or its keyboard shortcut.','Open the application menu.'],
 ['Open the file manager','Use the launcher or file-manager shortcut.','Open the file manager.'],
 ['Navigate into Documents','Open Documents in the file manager.','Navigate to Documents.'],
 ['Create a folder','Create a folder named CyberTraining.','Create a new directory.'],
 ['Copy a file','Copy instructions.txt using a context menu or shortcut.','Copy the sample file.'],
 ['Paste the file','Paste the file into CyberTraining.','Paste the file into the new folder.'],
 ['Rename the copy','Rename the copied file to notes.txt.','Rename the copied file.'],
 ['Open a terminal','Find the platform terminal or use its shortcut.','Launch a terminal or command shell.'],
 ['Take a screenshot','Use the screenshot tool or shortcut.','Capture a screenshot.'],
 ['Find the screenshot','Locate the saved screenshot in Pictures or Downloads.','Find the screenshot file.']
 ]
};
const exactSteps = {
  "application": [
    "Select the first sentence in the document, then choose Edit > Copy or use Ctrl+C.",
    "Place the cursor at the end of the document and choose Edit > Paste or press Ctrl+V.",
    "Select a sentence, then choose Edit > Cut or press Ctrl+X.",
    "Make a text edit, then choose Edit > Undo or press Ctrl+Z.",
    "After Undo, choose Edit > Redo or press Ctrl+Y.",
    "Choose File > Save or press Ctrl+S.",
    "Choose Edit > Find or press Ctrl+F, then enter a word from the document."
  ],
  "browser": [
    "Select + New tab or press Ctrl+T.",
    "Enter https://cybersharks.example/ in the address bar and select Go.",
    "Select Find on page or press Ctrl+F, then enter security.",
    "Select the star button beside the address bar.",
    "Select Download guide.pdf on the practice page.",
    "With two tabs open, select × Close tab or press Ctrl+W.",
    "Select Reopen closed tab or press Ctrl+Shift+T."
  ],
  "desktop": [
    "Select the application launcher: Start, Activities, Spotlight, or Launcher.",
    "Select the file manager: File Explorer, Files, or Finder.",
    "Open the file manager, then select Documents.",
    "Open Documents, select New folder, and name it CyberTraining.",
    "Select instructions.txt and choose Copy.",
    "Open Documents/CyberTraining and select Paste.",
    "In CyberTraining, select Rename and enter notes.txt.",
    "Select Terminal or Crosh from the simulated desktop controls.",
    "Select Screenshot in the simulated desktop toolbar.",
    "After taking a screenshot, open Pictures (or Downloads on ChromeOS) to locate Screenshot.png."
  ]
};
const tasks=definitions[type]||definitions.desktop;
const state={name:'',ticket:'',started:false,startedAt:'',completed:new Set(),hints:{},explanations:new Set(),history:[],attemptId:'',completionCode:'',copied:'',text:'Cybersecurity requires critical thinking.\nGood documentation helps teams communicate.',savedText:'',undo:[],redo:[],selection:'',find:'',tabList:['Cybersharks Home'],tab:0,closed:[],url:'https://cybersharks.example/',bookmarks:[],downloads:[],launcher:false,filesOpen:false,folder:'Home',folders:new Set(['Home','Documents','Downloads','Pictures']),files:{'Home':['instructions.txt'],'Documents':['instructions.txt'],'Downloads':[],'Pictures':[]},selectedFile:'',clipboardFile:'',terminal:false,screenshot:false,menu:'',message:'',helpPanel:null};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const escapeAttr=esc;
const title=meta[type][0];
const log=(label)=>{state.history.push({time:new Date().toISOString(),action:label});if(state.history.length>250)state.history.shift()};
function complete(index,action){
 if(!state.started)return;
 if(!state.completed.has(index)){state.completed.add(index);log('Completed objective: '+tasks[index][0])}
 if(action)log(action);
 if(state.completed.size===tasks.length&&!state.completionCode){
  const initials=state.name.trim().split(/\s+/).map(s=>s[0]?.toUpperCase()||'').filter(Boolean);
  const dt=new Date(),pad=n=>String(n).padStart(2,'0');
  const stamp=String(dt.getFullYear()).slice(2)+pad(dt.getMonth()+1)+pad(dt.getDate())+'-'+pad(dt.getHours())+pad(dt.getMinutes());
  const bytes=new Uint8Array(4);crypto.getRandomValues(bytes);
  const rand=[...bytes].map(b=>b.toString(16).padStart(2,'0')).join('').toUpperCase();
  state.completionCode=(initials[0]||'X')+(initials.at(-1)||'X')+'-'+stamp+'-'+rand;
 }
 render();
}
function action(name,details=''){
 if(!state.started)return;
 state.message=details||'Action completed: '+name;log(name);
 const map={
 copy:0,paste:1,cut:2,undo:3,redo:4,save:5,find:6,
 newtab:0,visit:1,pagefind:2,bookmark:3,download:4,closetab:5,reopentab:6,
 launcher:0,filemanager:1,documents:2,mkdir:3,copyfile:4,pastefile:5,rename:6,terminal:7,screenshot:8,findshot:9
 };
 if(Object.hasOwn(map,name))complete(map[name]);
 else render();
}
function begin(){
 const el=document.getElementById('student-name'),name=el?.value.trim().replace(/\s+/g,' ');
 if(!name||name.split(' ').length<2){state.message='Enter first and last name to begin.';render();return}
 state.name=name;state.ticket=document.getElementById('ticket')?.value.trim()||'';
 state.started=true;state.startedAt=new Date().toISOString();
 state.attemptId=crypto.randomUUID?crypto.randomUUID():String(Date.now())+'-'+Math.random().toString(36).slice(2);
 log('Attempt started');render();
}
function reset(){if(!confirm('Reset this simulation? This clears the student name, progress, and evidence.'))return;location.reload()}
function help(index,explain=false){
 if(!state.started||!tasks[index])return;
 if(explain){if(!state.explanations.has(index)){state.explanations.add(index);log('Viewed explanation for '+tasks[index][0])}state.helpPanel={index,type:'why',text:tasks[index][2]};}
 else{const previous=state.hints[index]||0,next=Math.min(3,previous+1);if(next>previous){state.hints[index]=next;log('Hint '+next+' for '+tasks[index][0])}const text=next===1?tasks[index][1]:next===2?'Find the action in the simulated application menu or right-click menu. You can also use the appropriate keyboard shortcut.':(exactSteps[definitions[type] ? type : 'desktop'][index] || tasks[index][1]);state.helpPanel={index,type:'hint',level:next,text};}
 state.message='';render();
}
function editorAction(op){
 const box=document.getElementById('doc-text');
 const selection=box?box.value.slice(box.selectionStart,box.selectionEnd):'';
 const begin=box?.selectionStart||0,end=box?.selectionEnd||0;
 if(op==='copy'){state.copied=selection||state.text.split('\n')[0];action('copy','Copied text to simulated clipboard.');return}
 if(op==='cut'){state.copied=selection||state.text.split('\n')[0];state.undo.push(state.text);state.redo=[];state.text=selection?state.text.slice(0,begin)+state.text.slice(end):state.text.replace(state.copied,'');action('cut','Cut text into simulated clipboard.');return}
 if(op==='paste'){state.undo.push(state.text);state.redo=[];state.text=state.text.slice(0,begin)+state.copied+state.text.slice(end);action('paste','Pasted simulated clipboard text.');return}
 if(op==='undo'){if(!state.undo.length){state.message='No edits to undo.';render();return}state.redo.push(state.text);state.text=state.undo.pop();action('undo');return}
 if(op==='redo'){if(!state.redo.length){state.message='No edits to redo.';render();return}state.undo.push(state.text);state.text=state.redo.pop();action('redo');return}
 if(op==='save'){state.savedText=state.text;action('save','Document saved in this simulation.');return}
 if(op==='find'){state.find=prompt('Find in document:',state.find)||'';if(state.find){action('find','Search: '+state.find+' ('+(state.text.toLowerCase().includes(state.find.toLowerCase())?'found':'not found')+')')}return}
}
function browserAction(op){
 if(op==='newtab'){state.tabList.push('New Tab');state.tab=state.tabList.length-1;action('newtab');return}
 if(op==='visit'){const val=document.getElementById('address')?.value.trim();if(!val)return;state.url=val;state.tabList[state.tab]=val;action('visit','Visited '+val);return}
 if(op==='pagefind'){const val=prompt('Find on page:','security');if(val){state.find=val;action('pagefind','Found "'+val+'" on the sample page.')}return}
 if(op==='bookmark'){state.bookmarks.push(state.url);action('bookmark','Bookmarked '+state.url);return}
 if(op==='download'){state.downloads.push('cybersharks-guide.pdf');action('download','Saved cybersharks-guide.pdf to Downloads.');return}
 if(op==='closetab'){if(state.tabList.length<2){state.message='Open another tab first.';render();return}state.closed.push(state.tabList.splice(state.tab,1)[0]);state.tab=Math.max(0,state.tab-1);action('closetab');return}
 if(op==='reopentab'){if(!state.closed.length){state.message='No closed tabs to reopen.';render();return}state.tabList.push(state.closed.pop());state.tab=state.tabList.length-1;action('reopentab');return}
}
function desktopAction(op){
 if(op==='launcher'){state.launcher=!state.launcher;action('launcher');return}
 if(op==='filemanager'){state.filesOpen=true;state.launcher=false;action('filemanager');return}
 if(op==='documents'){state.folder='Documents';state.filesOpen=true;state.selectedFile='';action('documents');return}
 if(op==='mkdir'){const n=prompt('New folder name:','CyberTraining');if(n==='CyberTraining'){state.folders.add('Documents/CyberTraining');state.files['Documents/CyberTraining']=[];action('mkdir')}else{state.message='Create the folder named CyberTraining.';render()}return}
 if(op==='copyfile'){if(state.selectedFile!=='instructions.txt'){state.message='Select instructions.txt first.';render();return}state.clipboardFile=state.selectedFile;action('copyfile');return}
 if(op==='pastefile'){if(state.folder!=='Documents/CyberTraining'||!state.clipboardFile){state.message='Open CyberTraining and copy instructions.txt first.';render();return}state.files[state.folder]=['instructions.txt'];action('pastefile');return}
 if(op==='rename'){if(state.folder!=='Documents/CyberTraining'||!state.files[state.folder]?.includes('instructions.txt')){state.message='Open the copied file inside CyberTraining first.';render();return}const n=prompt('Rename to:','notes.txt');if(n==='notes.txt'){state.files[state.folder]=['notes.txt'];state.selectedFile='notes.txt';action('rename')}else{state.message='Rename the copy to notes.txt.';render()}return}
 if(op==='terminal'){state.terminal=true;state.launcher=false;action('terminal');return}
 if(op==='screenshot'){state.screenshot=true;const dir=type==='chromeos'?'Downloads':'Pictures';state.files[dir].push('Screenshot.png');action('screenshot','Screenshot.png saved in '+dir);return}
 if(op==='findshot'){const dir=type==='chromeos'?'Downloads':'Pictures';state.folder=dir;state.filesOpen=true;if(state.files[dir].includes('Screenshot.png'))action('findshot');else{state.message='Take a screenshot first.';render()}return}
}
function menuAction(op){if(type==='application')editorAction(op);else if(type==='browser')browserAction(op);else desktopAction(op)}
const button=(label,op)=>`<button class="action" type="button" data-action="${esc(op)}">${esc(label)}</button>`;
function appView(){
 const menu=['File','Edit','View','Help'];
 const options=state.menu==='File'?['save']:state.menu==='Edit'?['copy','cut','paste','undo','redo','find']:[];
 return `<div class="window"><div class="window-head"><strong>Text Editor · notes.txt</strong><span>${state.savedText===state.text?'Saved':'Unsaved'}</span></div>
 <div class="menu">${menu.map(m=>button(m,'menu:'+m)).join('')}</div>
 ${options.length?`<div class="menu-popup">${options.map(op=>button(op[0].toUpperCase()+op.slice(1)+' ('+shortcut(op)+')','editor:'+op)).join('')}</div>`:''}
 <div class="window-body"><p style="color:#334">Select text and use the Edit menu, right-click context menu, or keyboard shortcut.</p>
 <textarea id="doc-text" rows="6" aria-label="Practice document">${esc(state.text)}</textarea>
 <div class="context"><strong>Right-click alternative:</strong> ${['copy','cut','paste','undo','redo'].map(op=>button(op,'editor:'+op)).join('')}</div>
 <p style="color:#334">Simulated clipboard: ${esc(state.copied||'(empty)')}</p></div></div>`;
}
function shortcut(op){
 const key={copy:'C',cut:'X',paste:'V',undo:'Z',redo:isMac?'Shift+Z':'Y',save:'S',find:'F'}[op];
 return ctrl+'+'+key;
}
function browserView(){
 return `<div class="window"><div class="window-head"><strong>Browser</strong><span>${state.tabList.length} tabs</span></div>
 <div class="menu">${state.tabList.map((t,i)=>button((i===state.tab?'● ':'')+t.slice(0,19),'tab:'+i)).join('')}${button('+ New tab','browser:newtab')}${button('× Close tab','browser:closetab')}</div>
 <div class="window-body"><div style="display:flex;gap:7px;align-items:center"><input id="address" aria-label="Browser address bar" value="${escapeAttr(state.url)}">${button('Go','browser:visit')}${button('☆','browser:bookmark')}</div>
 <h2>Cybersharks Training Portal</h2><p style="color:#344">Welcome to the sample training page. Security begins with careful observation.</p>
 ${button('Download guide.pdf','browser:download')}${button('Find on page','browser:pagefind')}${button('Reopen closed tab','browser:reopentab')}
 <p style="color:#344">Bookmarks: ${state.bookmarks.length} · Downloads: ${state.downloads.length} · Search: ${esc(state.find||'none')}</p></div></div>`;
}
const os={
 ubuntu:{bar:'Activities · Ubuntu Desktop',launcher:'Activities',files:'Files (Nautilus)',terminal:'Terminal',shot:'Print Screen',termShortcut:'Ctrl+Alt+T'},
 windows:{bar:'Windows 11 · Taskbar',launcher:'Start',files:'File Explorer',terminal:'Windows Terminal',shot:'Win+Shift+S',termShortcut:'Start → Terminal'},
 macos:{bar:'macOS · Menu Bar',launcher:'Spotlight',files:'Finder',terminal:'Terminal',shot:'⌘+Shift+5',termShortcut:'⌘+Space → Terminal'},
 chromeos:{bar:'ChromeOS · Shelf',launcher:'Launcher',files:'Files',terminal:'Crosh',shot:'Screenshot key',termShortcut:'Ctrl+Alt+T'}
};
function desktopView(){
 const x=os[type],dir=state.folder,dirs=dir==='Home'?['Documents','Downloads','Pictures']:dir==='Documents'?['CyberTraining'].filter(v=>state.folders.has('Documents/'+v)):[];
 const files=state.files[dir]||[];
 return `<div class="desktop"><div class="topbar"><strong>${esc(x.bar)}</strong><span>● Wi-Fi · 10:24</span></div>
 <div class="controls" style="padding:5px 10px">${button(x.launcher,'desktop:launcher')}${button(x.files,'desktop:filemanager')}${button(x.terminal,'desktop:terminal')}${button('Screenshot ('+x.shot+')','desktop:screenshot')}</div>
 <div class="workspace">
 ${state.launcher?`<div class="overlay"><strong>${esc(x.launcher)} / Apps</strong><div>${button(x.files,'desktop:filemanager')}${button(x.terminal,'desktop:terminal')}${button('Settings','info:settings')}</div></div>`:''}
 ${state.filesOpen?`<div class="window"><div class="window-head"><strong>${esc(x.files)} · ${esc(dir)}</strong>${button('Home','folder:Home')}${button('Documents','desktop:documents')}</div>
 <div class="window-body"><div class="controls">${button('New folder','desktop:mkdir')}${button('Copy','desktop:copyfile')}${button('Paste','desktop:pastefile')}${button('Rename','desktop:rename')}${button('Pictures','folder:Pictures')}${button('Downloads','folder:Downloads')}</div>
 ${dirs.map(d=>`<div class="file-row" data-folder="${esc(dir==='Home'?d:'Documents/'+d)}">📁 <span>${esc(d)}</span></div>`).join('')}
 ${files.map(f=>`<div class="file-row${state.selectedFile===f?' selected':''}" data-file="${esc(f)}">📄 <span>${esc(f)}</span></div>`).join('')}
 ${!dirs.length&&!files.length?'<p style="color:#456">This folder is empty.</p>':''}
 </div></div>`:''}
 ${state.terminal?`<div class="overlay" style="font-family:monospace"><strong>${esc(x.terminal)}</strong><p style="color:#cfe">student@cybersharks:~$ pwd</p><p style="color:#cfe">/home/student</p>${type==='chromeos'?'<p>Crosh is a limited ChromeOS shell, not a full Linux terminal.</p>':''}</div>`:''}
 </div></div>`;
}
function taskList(){
 return tasks.map((t,i)=>`<div class="task${state.completed.has(i)?' done':''}"><span class="mark">${state.completed.has(i)?'✓':'○'}</span><strong>${esc(t[0])}</strong><small>${esc(t[2])}</small>
 <div><button type="button" class="cs-help-btn" data-action="hint:${i}" ${(state.hints[i]||0)>=3?'disabled':''}>${(state.hints[i]||0)>=3?'All hints shown':`Hint ${state.hints[i]||0}/3`}</button><button type="button" class="cs-help-btn" data-action="why:${i}">Why?</button>${state.helpPanel?.index===i?`<div class="cs-help-output" role="status"><strong>${state.helpPanel.type==='why'?'WHY THIS MATTERS':'HINT '+state.helpPanel.level+' OF 3'}</strong><p>${esc(state.helpPanel.text)}</p></div>`:''}</div></div>`).join('');
}
function render(){
 root.innerHTML=`<main><div class="eyebrow">Cybersharks Inc. / Computer Survival Skills</div><h1>${esc(title)}</h1><p>${esc(meta[type][1])}</p>
 <div class="layout"><aside class="panel"><h2>Student & Objectives</h2>
 ${!state.started?`<label for="student-name">First and last name</label><input id="student-name" placeholder="Student name"><label for="ticket">Ticket (optional)</label><input id="ticket" placeholder="Ticket number">${button('Start simulation','begin')}`:`<p><strong>${esc(state.name)}</strong> <span class="pill">Identity locked</span></p><p class="small">Ticket: ${esc(state.ticket||'None')}</p><p class="status">${state.completed.size}/${tasks.length} objectives completed</p>`}
 <div>${taskList()}</div><div class="controls">${button('Export evidence','export')}${button('Reset simulation','reset')}</div></aside>
 <section class="panel"><h2>Interactive workspace</h2><p class="notice">This is a browser simulation. No real files, OS settings, or applications are changed. Menus and shortcuts are simulated.</p>
 ${state.started?(type==='application'?appView():type==='browser'?browserView():desktopView()):'<div class="overlay">Enter your name and select Start simulation to begin.</div>'}
 ${state.message?`<div class="hint" role="status">${esc(state.message)}</div>`:''}
 <h2 style="margin-top:18px">Activity log</h2><div class="log">${esc(state.history.slice(-8).map(x=>x.action).join('\n')||'No activity yet.')}</div>
 <div class="foot">Keyboard shortcuts may be intercepted by your browser or operating system. Use the corresponding menu or on-screen action when needed.</div></section></div></main>`;
}
function download(name,text,mime='text/plain'){
 const blob=new Blob([text],{type:mime}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
}
function exportEvidence(){
 if(!state.started){state.message='Start the simulation before exporting evidence.';render();return}
 const evidence={format:'cybersharks-survival-v1',student:state.name,ticket:state.ticket,simulator:title,startedAt:state.startedAt,exportedAt:new Date().toISOString(),attemptId:state.attemptId,complete:state.completed.size===tasks.length,completionCode:state.completionCode||null,objectives:tasks.map((t,i)=>({title:t[0],completed:state.completed.has(i),hints:state.hints[i]||0,explanationViewed:state.explanations.has(i)})),history:state.history};
 const text=['CYBERSHARKS INC. | SIMULATION EVIDENCE','Student: '+evidence.student,'Ticket: '+(evidence.ticket||'None'),'Simulator: '+title,'Attempt: '+evidence.attemptId,'Started: '+evidence.startedAt,'Exported: '+evidence.exportedAt,'Status: '+(evidence.complete?'COMPLETE':'INCOMPLETE'),'Completion code: '+(evidence.completionCode||'Not issued'),'','OBJECTIVES',...evidence.objectives.map(x=>(x.completed?'[X] ':'[ ] ')+x.title+' | Hints: '+x.hints+' | Explanation: '+(x.explanationViewed?'Yes':'No')),'','ACTIVITY',...evidence.history.map(x=>x.time+' | '+x.action)].join('\n');
 download(type+'-'+state.name.replace(/\s+/g,'_')+'-evidence.txt',text);
}
root.addEventListener('click',e=>{
 const target=e.target.closest('[data-action]');
 if(target){
  const cmd=target.dataset.action;
  if(cmd==='begin')begin();else if(cmd==='reset')reset();else if(cmd==='export')exportEvidence();
  else if(cmd.startsWith('hint:'))help(Number(cmd.split(':')[1]));
  else if(cmd.startsWith('why:'))help(Number(cmd.split(':')[1]),true);
  else if(!state.started)return;
  else if(cmd.startsWith('menu:')){state.menu=state.menu===cmd.slice(5)?'':cmd.slice(5);render()}
  else if(cmd.startsWith('editor:'))editorAction(cmd.slice(7));
  else if(cmd.startsWith('browser:'))browserAction(cmd.slice(8));
  else if(cmd.startsWith('desktop:'))desktopAction(cmd.slice(8));
  else if(cmd.startsWith('folder:')){state.folder=cmd.slice(7);state.selectedFile='';render()}
  else if(cmd.startsWith('tab:')){state.tab=Number(cmd.slice(4));render()}
  else if(cmd.startsWith('info:')){state.message='Settings are outside this introductory scenario.';render()}
  return;
 }
 const folder=e.target.closest('[data-folder]');if(folder){state.folder=folder.dataset.folder;state.selectedFile='';render();return}
 const file=e.target.closest('[data-file]');if(file){state.selectedFile=file.dataset.file;render()}
});
root.addEventListener('keydown',e=>{
 if(!state.started)return;
 const mod=isMac?e.metaKey:e.ctrlKey;
 if(!mod)return;
 const key=e.key.toLowerCase();
 const mapping=type==='application'?{c:'copy',x:'cut',v:'paste',z:e.shiftKey?'redo':'undo',y:'redo',s:'save',f:'find'}:type==='browser'?{t:'newtab',w:'closetab',d:'bookmark',f:'pagefind'}:{};
 const op=mapping[key];
 if(op&&e.target.closest('.window')){e.preventDefault();menuAction(op)}
 if(type==='browser'&&e.shiftKey&&key==='t'){e.preventDefault();browserAction('reopentab')}
});
document.addEventListener('cybersharks:export-evidence',e=>{e.preventDefault();exportEvidence()});
render();
})();
