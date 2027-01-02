
(()=>{'use strict';
const root=document.getElementById('cs-survival-app');if(!root)return;
const type=document.body.dataset.csSim||'application';
const practiceBrowser = type === 'browser'
  ? window.CybersharksBrowser.createBrowser((name, details) => action(name, details))
  : null;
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
const state={name:'',ticket:'',started:true,startedAt:new Date().toISOString(),completed:new Set(),hints:{},explanations:new Set(),history:[],attemptId:'',completionCode:'',copied:'',text:'Cybersecurity requires critical thinking.\nGood documentation helps teams communicate.',savedText:'',undo:[],redo:[],selection:'',find:'',tabList:['Cybersharks Home'],tab:0,closed:[],url:'https://cybersharks.example/',bookmarks:[],downloads:[],launcher:false,filesOpen:false,folder:'Home',folders:new Set(['Home','Documents','Downloads','Pictures']),files:{'Home':['instructions.txt'],'Documents':['instructions.txt'],'Downloads':[],'Pictures':[]},selectedFile:'',clipboardFile:'',terminal:false,screenshot:false,menu:'',message:'',helpPanel:null};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const escapeAttr=esc;
const title=meta[type][0];
const log=(label)=>{state.history.push({time:new Date().toISOString(),action:label});if(state.history.length>250)state.history.shift()};
function complete(index,action){
 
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
function help(index, explain = false) {
  if (!tasks[index]) return;

  if (explain) {
    if (!state.explanations.has(index)) {
      state.explanations.add(index);
      log('Viewed explanation for ' + tasks[index][0]);
    }
    state.helpPanel = { index, type: 'why' };
  } else {
    const previous = state.hints[index] || 0;
    const next = Math.min(3, previous + 1);
    if (next > previous) {
      state.hints[index] = next;
      log('Hint ' + next + ' for ' + tasks[index][0]);
    }
    state.helpPanel = { index, type: 'hint' };
  }

  state.message = '';
  render();
}

function hintText(index, level) {
  if (level === 1) return tasks[index][1];
  if (level === 2) {
    return 'Find the action in the simulated application menu or right-click menu. ' +
      'You can also use the appropriate keyboard shortcut.';
  }
  return exactSteps[definitions[type] ? type : 'desktop'][index] || tasks[index][1];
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
function browserAction(op) {
  if (!practiceBrowser) return;
  const result = practiceBrowser.execute(op);
  if (result.message) state.message = result.message;
  render();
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
 if(op==='browser'){state.message='The practice browser is available in the Browser Survival Skills activity.';state.launcher=false;render();return}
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
function browserView() {
  return practiceBrowser.render();
}
const os={
 ubuntu:{bar:'Activities · Ubuntu Desktop',launcher:'Activities',files:'Files (Nautilus)',terminal:'Terminal',shot:'Print Screen',termShortcut:'Ctrl+Alt+T'},
 windows:{bar:'Windows 11 · Taskbar',launcher:'Start',files:'File Explorer',terminal:'Terminal',shot:'Win+Shift+S',termShortcut:'Start → Terminal'},
 macos:{bar:'macOS · Menu Bar',launcher:'Spotlight',files:'Finder',terminal:'Terminal',shot:'⌘+Shift+5',termShortcut:'⌘+Space → Terminal'},
 chromeos:{bar:'ChromeOS · Shelf',launcher:'Launcher',files:'Files',terminal:'Crosh',shot:'Screenshot key',termShortcut:'Ctrl+Alt+T'}
};
function desktopView() {
  const platform = type === 'ubuntu' ? 'ubuntu' : type === 'windows' ? 'windows' : 'generic';
  const x = os[type];
  const dir = state.folder;
  const dirs = dir === 'Home'
    ? ['Documents', 'Downloads', 'Pictures']
    : dir === 'Documents'
      ? ['CyberTraining'].filter(name => state.folders.has('Documents/' + name))
      : [];
  const files = state.files[dir] || [];

  const desktopIcon = (glyph, label, action, appId) => `
    <button
      type="button"
      class="cs-desktop-icon"
      data-action="${esc(action)}"
      data-desktop-launch="${esc(appId || '')}"
    >
      <span class="cs-desktop-icon__glyph" aria-hidden="true">${glyph}</span>
      <span class="cs-desktop-icon__label">${esc(label)}</span>
    </button>
  `;

  const windowControls = `
    <div class="cs-desktop-window__controls">
      <button
        type="button"
        class="cs-desktop-window__control"
        data-window-minimize
        aria-label="Minimize window"
      >−</button>
      <button
        type="button"
        class="cs-desktop-window__control"
        data-window-maximize
        aria-label="Maximize window"
      >□</button>
      <button
        type="button"
        class="cs-desktop-window__control cs-desktop-window__control--close"
        data-window-close
        aria-label="Close window"
      >×</button>
    </div>
  `;

  const fileManager = state.filesOpen ? `
    <section
      class="cs-desktop-window is-active"
      data-desktop-app="files"
      data-window-id="files"
      aria-label="${esc(x.files)}"
    >
      <header class="cs-desktop-window__titlebar" data-window-drag>
        <strong class="cs-desktop-window__title">${esc(x.files)} · ${esc(dir)}</strong>
        ${windowControls}
      </header>

      <div class="cs-desktop-window__content">
        <div class="controls">
          ${button('Home', 'folder:Home')}
          ${button('Documents', 'desktop:documents')}
          ${button('New folder', 'desktop:mkdir')}
          ${button('Copy', 'desktop:copyfile')}
          ${button('Paste', 'desktop:pastefile')}
          ${button('Rename', 'desktop:rename')}
          ${button('Pictures', 'folder:Pictures')}
          ${button('Downloads', 'folder:Downloads')}
        </div>

        <div class="cs-file-manager">
          <nav class="cs-file-manager__sidebar" aria-label="File locations">
            ${['Home', 'Documents', 'Downloads', 'Pictures'].map(name => `
              <button
                type="button"
                class="cs-file-manager__location${dir === name ? ' is-active' : ''}"
                data-action="folder:${name}"
              >
                <span aria-hidden="true">${name === 'Home' ? '⌂' : '▣'}</span>
                ${name}
              </button>
            `).join('')}
          </nav>

          <div class="cs-file-manager__items">
            ${dirs.map(name => `
              <button
                type="button"
                class="file-row"
                data-folder="${esc(dir === 'Home' ? name : 'Documents/' + name)}"
              >
                <span aria-hidden="true">📁</span>
                <span>${esc(name)}</span>
              </button>
            `).join('')}

            ${files.map(name => `
              <button
                type="button"
                class="file-row${state.selectedFile === name ? ' selected' : ''}"
                data-file="${esc(name)}"
              >
                <span aria-hidden="true">📄</span>
                <span>${esc(name)}</span>
              </button>
            `).join('')}

            ${!dirs.length && !files.length
              ? '<p class="cs-file-manager__empty">This folder is empty.</p>'
              : ''}
          </div>
        </div>
      </div>
    </section>
  ` : '';

  const terminalWindow = state.terminal ? `
    <section
      class="cs-desktop-window"
      data-desktop-app="terminal"
      data-window-id="terminal"
      aria-label="${esc(x.terminal)}"
    >
      <header class="cs-desktop-window__titlebar" data-window-drag>
        <strong class="cs-desktop-window__title">${type === 'windows' ? 'Windows PowerShell' : esc(x.terminal)}</strong>
        ${windowControls}
      </header>
      <div class="cs-desktop-window__content">
        <div class="log">
          ${type === 'windows'
            ? `PS C:\\Users\\Student> Get-Location
Path
----
C:\\Users\\Student`
            : type === 'ubuntu'
              ? `student@cybersharks:~$ pwd
/home/student`
              : type === 'macos'
                ? `student@MacBook ~ % pwd
/Users/student`
                : `crosh> help
Crosh is a limited ChromeOS shell, not a full Linux terminal.`}
        </div>
      </div>
    </section>
  ` : '';

  const launcher = state.launcher && platform !== 'windows' ? `
    <section class="cs-desktop-launcher" aria-label="${esc(x.launcher)} applications">
      <h3>Applications</h3>
      <div class="cs-desktop-launcher__grid">
        <button type="button" data-action="desktop:filemanager">
          <span class="cs-app-icon cs-app-icon--files" aria-hidden="true"></span>
          <span>${esc(x.files)}</span>
        </button>
        <button type="button" data-action="desktop:terminal">
          <span class="cs-app-icon cs-app-icon--terminal" aria-hidden="true"></span>
          <span>${esc(x.terminal)}</span>
        </button>
        <button type="button" data-action="info:settings">
          <span class="cs-app-icon cs-app-icon--settings" aria-hidden="true"></span>
          <span>Settings</span>
        </button>
      </div>
    </section>
  ` : '';

  const platformDock = platform === 'ubuntu' ? `
    <nav class="cs-ubuntu-dock" aria-label="Ubuntu favorites">
      <button
        type="button"
        class="cs-ubuntu-dock__item"
        data-action="desktop:filemanager"
        title="Files"
        aria-label="Files"
      >
        <span class="cs-app-icon cs-app-icon--files" aria-hidden="true"></span>
        ${state.filesOpen ? '<span class="cs-ubuntu-dock__running"></span>' : ''}
      </button>
      <button
        type="button"
        class="cs-ubuntu-dock__item"
        data-action="desktop:terminal"
        title="Terminal"
        aria-label="Terminal"
      >
        <span class="cs-app-icon cs-app-icon--terminal" aria-hidden="true"></span>
        ${state.terminal ? '<span class="cs-ubuntu-dock__running"></span>' : ''}
      </button>
      <button
        type="button"
        class="cs-ubuntu-dock__item"
        data-action="info:settings"
        title="Settings"
        aria-label="Settings"
      >
        <span class="cs-app-icon cs-app-icon--settings" aria-hidden="true"></span>
      </button>
      <button
        type="button"
        class="cs-ubuntu-dock__item"
        data-action="info:trash"
        title="Trash"
        aria-label="Trash"
      >
        <span class="cs-app-icon cs-app-icon--trash" aria-hidden="true"></span>
      </button>
      <span class="cs-ubuntu-dock__separator"></span>
      <button
        type="button"
        class="cs-ubuntu-dock__item cs-ubuntu-dock__item--show-applications"
        data-action="desktop:launcher"
        title="Show Applications"
        aria-label="Show Applications"
      >
        <span class="cs-app-icon cs-app-icon--grid" aria-hidden="true">
          <span></span><span></span><span></span>
          <span></span><span></span><span></span>
          <span></span><span></span><span></span>
        </span>
      </button>
    </nav>
  ` : platform === 'windows' ? `
    <footer class="cs-windows-taskbar" aria-label="Windows taskbar">
      <div class="cs-windows-taskbar__left">
        <span class="cs-windows-taskbar__weather">
          <span aria-hidden="true">☀</span>
          <span><strong>18°C</strong><small>Clear skies</small></span>
        </span>
      </div>

      <div class="cs-windows-taskbar__center">
        <button
          type="button"
          class="cs-windows-taskbar__button cs-windows-taskbar__start"
          data-action="desktop:launcher"
          aria-label="Start"
          title="Start"
        >
          <span class="cs-windows-start-icon" aria-hidden="true">
            <i></i><i></i><i></i><i></i>
          </span>
        </button>

        <button
          type="button"
          class="cs-windows-taskbar__search"
          data-action="desktop:launcher"
        >
          <span aria-hidden="true">⌕</span>
          Search
        </button>

        <button
          type="button"
          class="cs-windows-taskbar__button"
          data-action="desktop:filemanager"
          aria-label="File Explorer"
          title="File Explorer"
        >
          <span class="cs-app-icon cs-app-icon--files" aria-hidden="true"></span>
          ${state.filesOpen ? '<span class="cs-windows-taskbar__running"></span>' : ''}
        </button>

        <button
          type="button"
          class="cs-windows-taskbar__button"
          data-action="desktop:terminal"
          aria-label="Terminal"
          title="Terminal"
        >
          <span class="cs-app-icon cs-app-icon--terminal" aria-hidden="true"></span>
          ${state.terminal ? '<span class="cs-windows-taskbar__running"></span>' : ''}
        </button>

        <button
          type="button"
          class="cs-windows-taskbar__button"
          data-action="info:settings"
          aria-label="Settings"
          title="Settings"
        >
          <span class="cs-app-icon cs-app-icon--settings" aria-hidden="true"></span>
        </button>
      </div>

      <div class="cs-windows-taskbar__right">
        <span title="Network connected">◖</span>
        <span title="Volume">◖</span>
        <span class="cs-windows-taskbar__clock">10:24 AM<br>1/1/2027</span>
      </div>
    </footer>
  ` : `
    <footer class="cs-desktop-dock" aria-label="Application dock">
      <button type="button" class="cs-desktop-dock__item" data-action="desktop:launcher" aria-label="${esc(x.launcher)}">◈</button>
      <button type="button" class="cs-desktop-dock__item" data-action="desktop:filemanager" aria-label="${esc(x.files)}">▣</button>
      <button type="button" class="cs-desktop-dock__item" data-action="desktop:terminal" aria-label="${esc(x.terminal)}">▤</button>
      <button type="button" class="cs-desktop-dock__item" data-action="desktop:screenshot" aria-label="Screenshot">▧</button>
    </footer>
  `;

  const platformTopbar = platform === 'windows' ? '' : `
    <header class="cs-ubuntu-topbar">
      <div class="cs-ubuntu-topbar__left">
        <button
          type="button"
          class="cs-ubuntu-topbar__activities"
          data-action="desktop:launcher"
          aria-label="Activities"
          title="Activities"
        >
          Activities
        </button>
        <span class="cs-ubuntu-topbar__app">
          ${state.filesOpen ? 'Files' : state.terminal ? 'Terminal' : 'Ubuntu Desktop'}
        </span>
      </div>
      <div class="cs-ubuntu-topbar__center">Jan 1 · 10:24</div>
      <div class="cs-ubuntu-topbar__right">
        <span aria-label="Network connected">◖</span>
        <span aria-label="Volume">◖</span>
        <span aria-label="Power">⏻</span>
      </div>
    </header>
  `;

  const windowsStartMenu = platform === 'windows' && state.launcher ? `
    <section class="cs-windows-start-menu" aria-label="Start menu">
      <div class="cs-windows-start-menu__search">
        <span aria-hidden="true">⌕</span>
        <span>Search for apps, settings, and documents</span>
      </div>
      <div class="cs-windows-start-menu__heading">
        <strong>Pinned</strong>
        <span>All apps　›</span>
      </div>
      <div class="cs-windows-start-menu__apps">
        <button type="button" data-action="desktop:filemanager">
          <span class="cs-app-icon cs-app-icon--files" aria-hidden="true"></span>
          File Explorer
        </button>
        <button type="button" data-action="desktop:terminal">
          <span class="cs-app-icon cs-app-icon--terminal" aria-hidden="true"></span>
          PowerShell
        </button>
        <button type="button" data-action="info:settings">
          <span class="cs-app-icon cs-app-icon--settings" aria-hidden="true"></span>
          Settings
        </button>
        <button type="button" data-action="desktop:browser">
          <span class="cs-app-icon cs-app-icon--browser" aria-hidden="true"></span>
          Browser
        </button>
      </div>
      <div class="cs-windows-start-menu__footer">
        <span>Student</span>
        <button type="button" aria-label="Power options">⏻</button>
      </div>
    </section>
  ` : '';


  return `
    <div class="cs-desktop" data-platform="${platform}">
      <div class="cs-desktop-shell">
        ${platformTopbar}

        <div class="cs-desktop-workspace">
          ${platform === 'ubuntu' ? platformDock : ''}
          <div class="cs-desktop-icons" aria-label="Desktop shortcuts">
            ${desktopIcon('<span class="cs-app-icon cs-app-icon--home" aria-hidden="true"></span>', 'Home', 'desktop:filemanager', 'files')}
            ${desktopIcon('<span class="cs-app-icon cs-app-icon--folder" aria-hidden="true"></span>', 'Documents', 'desktop:documents', 'files')}
            ${platform === 'windows' ? desktopIcon('<span class="cs-app-icon cs-app-icon--browser" aria-hidden="true"></span>', 'Microsoft Edge', 'desktop:browser', 'browser') : ''}
            ${platform === 'windows' ? desktopIcon('<span class="cs-app-icon cs-app-icon--trash" aria-hidden="true"></span>', 'Recycle Bin', 'info:trash', 'trash') : ''}
          </div>

          ${launcher}
          ${windowsStartMenu}

          <div class="cs-desktop-windows">
            ${fileManager}
            ${terminalWindow}
          </div>
        </div>

        ${platform === 'windows' ? platformDock : platform === 'ubuntu' ? '' : platformDock}
      </div>
    </div>
  `;
}
function taskList() {
  return tasks.map((task, index) => {
    const revealed = state.hints[index] || 0;
    const active = state.helpPanel?.index === index;
    let help = '';

    if (active && state.helpPanel.type === 'why') {
      help = `<div class="cs-help-output" role="status">
        <strong>WHY THIS MATTERS</strong><p>${esc(task[2])}</p>
      </div>`;
    } else if (active && state.helpPanel.type === 'hint' && revealed > 0) {
      const tiers = [];
      for (let level = 1; level <= revealed; level++) {
        tiers.push(`<div class="cs-help-tier">
          <strong>HINT ${level} OF 3${level === 3 ? ': SOLUTION' : ''}</strong>
          <p>${esc(hintText(index, level))}</p>
        </div>`);
      }
      help = `<div class="cs-help-output" role="status">${tiers.join('')}</div>`;
    }

    return `<div class="task${state.completed.has(index) ? ' done' : ''}">
      <span class="mark">${state.completed.has(index) ? '✓' : '○'}</span>
      <strong>${esc(task[0])}</strong>
      <small>${esc(task[2])}</small>
      <div>
        <button type="button" class="cs-help-btn" data-action="hint:${index}">
          ${revealed >= 3 ? 'Review Hints (3/3)' : `Hint ${revealed}/3`}
        </button>
        <button type="button" class="cs-help-btn" data-action="why:${index}">Why?</button>
        ${help}
      </div>
    </div>`;
  }).join('');
}

function render(){
 window.CS_EVIDENCE?.updateObjectives(tasks.map((task, index) => ({label: task[0], completed: state.completed.has(index), hints: state.hints[index] || 0})));
 root.innerHTML=`<main><div class="eyebrow">Cybersharks Inc. / Computer Survival Skills</div><h1>${esc(title)}</h1><p>${esc(meta[type][1])}</p>
 <div class="layout"><aside class="panel"><h2>Student & Objectives</h2>
 <p class="status">${state.completed.size}/${tasks.length} objectives completed</p>
 <div>${taskList()}</div><div class="controls">${button('Export evidence','export')}${button('Reset simulation','reset')}</div></aside>
 <section class="panel"><h2>Interactive workspace</h2><p class="notice">This is a browser simulation. No real files, OS settings, or applications are changed. Menus and shortcuts are simulated.</p>
 ${type==='application'?appView():type==='browser'?browserView():desktopView()}
 ${state.message?`<div class="hint" role="status">${esc(state.message)}</div>`:''}
 <h2 style="margin-top:18px">Activity log</h2><div class="log">${esc(state.history.slice(-8).map(x=>x.action).join('\n')||'No activity yet.')}</div>
 <div class="foot">Keyboard shortcuts may be intercepted by your browser or operating system. Use the corresponding menu or on-screen action when needed.</div></section></div></main>`;
 window.CybersharksDesktop?.enhance(root);
}
function download(name,text,mime='text/plain'){
 const blob=new Blob([text],{type:mime}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
}
function exportEvidence() {
  window.CS_EVIDENCE?.updateObjectives(tasks.map((task, index) => ({
    label: task[0],
    completed: state.completed.has(index),
    hints: state.hints[index] || 0,
    explanationViewed: state.explanations.has(index)
  })));
  return window.CS_EVIDENCE?.exportEvidence();
}
root.addEventListener('submit', event => {
  const form = event.target.closest('[data-browser-form]');
  if (!form || !practiceBrowser) return;
  event.preventDefault();
  const data = new FormData(form);
  const operation = form.dataset.browserForm === 'address' ? 'visit' : 'find-answer';
  const value = form.dataset.browserForm === 'address'
    ? data.get('address')
    : data.get('answer');
  const result = practiceBrowser.execute(operation, value);
  if (result.message) state.message = result.message;
  render();
});

root.addEventListener('click', event => {
  if (!practiceBrowser) return;
  const link = event.target.closest('[data-browser-link]');
  if (link) {
    event.preventDefault();
    const result = practiceBrowser.execute('link', link.href);
    if (result.message) state.message = result.message;
    render();
    return;
  }
  const control = event.target.closest('[data-browser]');
  if (!control) return;
  const result = practiceBrowser.execute(control.dataset.browser, control.dataset.value);
  if (result.message) state.message = result.message;
  render();
});

root.addEventListener('click',e=>{
 const target=e.target.closest('[data-action]');
 if(target){
  const cmd=target.dataset.action;
  if(cmd==='begin')begin();else if(cmd==='reset')reset();else if(cmd==='export')exportEvidence();
  else if(cmd.startsWith('hint:'))help(Number(cmd.split(':')[1]));
  else if(cmd.startsWith('why:'))help(Number(cmd.split(':')[1]),true);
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
 
 const mod=isMac?e.metaKey:e.ctrlKey;
 if(!mod)return;
 const key=e.key.toLowerCase();
 const mapping=type==='application'?{c:'copy',x:'cut',v:'paste',z:e.shiftKey?'redo':'undo',y:'redo',s:'save',f:'find'}:type==='browser'?{}:{};
 const op=mapping[key];
 if(op&&e.target.closest('.window')){e.preventDefault();menuAction(op)}
 // Native browser shortcuts remain available for lesson and real-browser practice.
});

render();
})();
