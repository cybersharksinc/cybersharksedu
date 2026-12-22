/* Cybersharks physical cabling workshop: shared, scenario-driven state machine. */
(() => {
  'use strict';
  const root = document.querySelector('#physical-app');
  if (!root) return;
  const mode = document.body.dataset.scenario;
  const base = document.body.dataset.assets;
  const photoManifest = {"ethernet-finished":{"title":"Finished Ethernet patch cable","creator":"Devcore","license":"CC0 1.0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/","source":"https://commons.wikimedia.org/wiki/File:RJ45.jpg","imageUrl":"https://commons.wikimedia.org/wiki/Special:Redirect/file/RJ45.jpg","modifications":"None; displayed at responsive size","hosted":"Wikimedia Commons; remote image (not bundled)"},"ethernet-strip":{"title":"Stripping UTP cable","creator":"Johan Braeken","license":"CC BY 3.0","licenseUrl":"https://creativecommons.org/licenses/by/3.0/","source":"https://commons.wikimedia.org/wiki/File:Utp_diy01_strip.jpg","imageUrl":"https://commons.wikimedia.org/wiki/Special:Redirect/file/Utp%20diy01%20strip.jpg","modifications":"None; displayed at responsive size","hosted":"Wikimedia Commons; remote image (not bundled)"},"ethernet-untwist":{"title":"Untwisting Ethernet conductors","creator":"Johan Braeken","license":"CC BY 3.0","licenseUrl":"https://creativecommons.org/licenses/by/3.0/","source":"https://commons.wikimedia.org/wiki/File:Utp_diy02_untwist.jpg","imageUrl":"https://commons.wikimedia.org/wiki/Special:Redirect/file/Utp%20diy02%20untwist.jpg","modifications":"None; displayed at responsive size","hosted":"Wikimedia Commons; remote image (not bundled)"},"ethernet-order":{"title":"Arranging twisted pairs","creator":"Johan Braeken","license":"CC BY 3.0","licenseUrl":"https://creativecommons.org/licenses/by/3.0/","source":"https://commons.wikimedia.org/wiki/File:Utp_diy02_sequenceInCable.jpg","imageUrl":"https://commons.wikimedia.org/wiki/Special:Redirect/file/Utp%20diy02%20sequenceInCable.jpg","modifications":"None; displayed at responsive size","hosted":"Wikimedia Commons; remote image (not bundled)"},"ethernet-straighten":{"title":"Straightening conductors","creator":"Johan Braeken","license":"CC BY 3.0","licenseUrl":"https://creativecommons.org/licenses/by/3.0/","source":"https://commons.wikimedia.org/wiki/File:Utp_diy04_straighten.jpg","imageUrl":"https://commons.wikimedia.org/wiki/Special:Redirect/file/Utp%20diy04%20straighten.jpg","modifications":"None; displayed at responsive size","hosted":"Wikimedia Commons; remote image (not bundled)"},"ethernet-align":{"title":"Arranging conductors in order","creator":"Johan Braeken","license":"CC BY 3.0","licenseUrl":"https://creativecommons.org/licenses/by/3.0/","source":"https://commons.wikimedia.org/wiki/File:Utp_diy05_sequenceInCable.jpg","imageUrl":"https://commons.wikimedia.org/wiki/Special:Redirect/file/Utp%20diy05%20sequenceInCable.jpg","modifications":"None; displayed at responsive size","hosted":"Wikimedia Commons; remote image (not bundled)"},"ethernet-cut":{"title":"Cutting conductors evenly","creator":"Johan Braeken","license":"CC BY 3.0","licenseUrl":"https://creativecommons.org/licenses/by/3.0/","source":"https://commons.wikimedia.org/wiki/File:Utp_diy06_cut.jpg","imageUrl":"https://commons.wikimedia.org/wiki/Special:Redirect/file/Utp%20diy06%20cut.jpg","modifications":"None; displayed at responsive size","hosted":"Wikimedia Commons; remote image (not bundled)"},"ethernet-insert":{"title":"Inserting RJ45 connector","creator":"Johan Braeken","license":"CC BY 3.0","licenseUrl":"https://creativecommons.org/licenses/by/3.0/","source":"https://commons.wikimedia.org/wiki/File:Utp_diy07_rj45.jpg","imageUrl":"https://commons.wikimedia.org/wiki/Special:Redirect/file/Utp%20diy07%20rj45.jpg","modifications":"None; displayed at responsive size","hosted":"Wikimedia Commons; remote image (not bundled)"},"ethernet-crimp":{"title":"Crimping RJ45 connector","creator":"Johan Braeken","license":"CC BY 3.0","licenseUrl":"https://creativecommons.org/licenses/by/3.0/","source":"https://commons.wikimedia.org/wiki/File:Utp_diy08_crimprj45.jpg","imageUrl":"https://commons.wikimedia.org/wiki/Special:Redirect/file/Utp%20diy08%20crimprj45.jpg","modifications":"None; displayed at responsive size","hosted":"Wikimedia Commons; remote image (not bundled)"},"keystone-jack":{"title":"Assorted keystone modules including IDC jack","creator":"Dmeranda","license":"Public domain","licenseUrl":"https://commons.wikimedia.org/wiki/Commons:Licensing#Public_domain","source":"https://commons.wikimedia.org/wiki/File:Assortment_of_keystone_modules.jpg","imageUrl":"https://commons.wikimedia.org/wiki/Special:Redirect/file/Assortment%20of%20keystone%20modules.jpg","modifications":"None; displayed at responsive size","hosted":"Wikimedia Commons; remote image (not bundled)"},"coax-cable":{"title":"RG6 coaxial cable","creator":"Daniel Christensen","license":"CC BY 3.0","licenseUrl":"https://creativecommons.org/licenses/by/3.0/","source":"https://commons.wikimedia.org/wiki/File:Coax_cable.jpg","imageUrl":"https://commons.wikimedia.org/wiki/Special:Redirect/file/Coax%20cable.jpg","modifications":"None; displayed at responsive size","hosted":"Wikimedia Commons; remote image (not bundled)"},"coax-finished":{"title":"Finished coaxial cable with F connector","creator":"Raysonho","license":"CC0 1.0","licenseUrl":"https://creativecommons.org/publicdomain/zero/1.0/","source":"https://commons.wikimedia.org/wiki/File:CoaxialCable.jpg","imageUrl":"https://commons.wikimedia.org/wiki/Special:Redirect/file/CoaxialCable.jpg","modifications":"None; displayed at responsive size","hosted":"Wikimedia Commons; remote image (not bundled)"},"coax-connector":{"title":"F-type coax connector","creator":"Andux","license":"Public domain","licenseUrl":"https://commons.wikimedia.org/wiki/Commons:Licensing#Public_domain","source":"https://commons.wikimedia.org/wiki/File:F_Connector.jpg","imageUrl":"https://commons.wikimedia.org/wiki/Special:Redirect/file/F%20Connector.jpg","modifications":"None; displayed at responsive size","hosted":"Wikimedia Commons; remote image (not bundled)"},"toner-equipment":{"title":"Tone generator and inductive probe","creator":"Adamantios","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0/","source":"https://commons.wikimedia.org/wiki/File:Tone-generator-and-wire-tracker-0a.jpg","imageUrl":"https://commons.wikimedia.org/wiki/Special:Redirect/file/Tone-generator-and-wire-tracker-0a.jpg","modifications":"None; displayed at responsive size","hosted":"Wikimedia Commons; remote image (not bundled)"}};
  photoManifest['ethernet-unprepared'] = {"title": "Unterminated UTP Ethernet cable (outer jacket intact)", "creator": "Leon Brooks", "license": "Public domain", "licenseUrl": "https://commons.wikimedia.org/wiki/File:Network_utp_unshielded_twisted_pair_cable.jpg", "source": "https://commons.wikimedia.org/wiki/File:Network_utp_unshielded_twisted_pair_cable.jpg", "imageUrl": "https://commons.wikimedia.org/wiki/Special:Redirect/file/Network_utp_unshielded_twisted_pair_cable.jpg", "modifications": "None; displayed at responsive size", "hosted": "Wikimedia Commons; remote image (not bundled)"};
  // Classroom-supplied photograph: actual intact cable, locally hosted.
  photoManifest['ethernet-unprepared'] = {
    title: 'Unterminated Ethernet cable with intact outer jacket',
    creator: 'User-supplied instructional photograph',
    license: 'Provided for classroom simulator use; verify public reuse permission',
    licenseUrl: '',
    source: '',
    imageUrl: `${base}images/stages/ethernet-unprepared.webp`,
    modifications: 'None',
    hosted: 'Local asset'
  };
  const colorNames = ['white-orange', 'orange', 'white-green', 'blue', 'white-blue', 'green', 'white-brown', 'brown'];
  const t568a = ['white-green', 'green', 'white-orange', 'blue', 'white-blue', 'orange', 'white-brown', 'brown'];
  const labels = { cable: 'Build an Ethernet Patch Cable', keystone: 'Terminate a Keystone Jack', tester: 'Ethernet Cable Fault Diagnosis', coax: 'Terminate an RG6 Coax Cable', toner: 'Trace an Unknown Cable' };
  const stages = {
    cable: [
      ['boot', 'Optional: slide a strain-relief boot onto the cable before attaching the plug'],
      ['strip', 'Remove the outer jacket without nicking conductors'],
      ['separator', 'Cut the plastic separator, if present'],
      ['untwist', 'Untwist pairs with fingers or the removed jacket'],
      ['straighten', 'Straighten the conductors with fingers or needle-nose pliers'],
      ['order', 'Arrange the eight wires for T568A or T568B'],
      ['trim', 'Trim the wires to equal length'],
      ['insert', 'Insert all eight wires into the RJ45 plug; keep jacket under strain relief'],
      ['crimp', 'Crimp the RJ45 connector'],
      ['seatboot', 'Optional: slide the boot over the crimped plug'],
      ['test', 'Test the completed cable']
    ],
    keystone: [
      ['strip', 'Remove outer jacket'], ['separator', 'Remove separator, if present'],
      ['standard', 'Select T568A or T568B and inspect the jack color guide'],
      ['seat', 'Place conductors in color-coded IDC slots; preserve twists'],
      ['punch', 'Punch down conductors with a 110 tool'],
      ['cap', 'Optional: snap on the protective cap'], ['test', 'Verify the termination']
    ],
    coax: [
      ['strip', 'Strip RG6 with the coax stripper'], ['braid', 'Fold braid back and inspect for shorts'],
      ['insert', 'Seat the F-type compression connector'], ['compress', 'Compress with the coax tool'],
      ['inspect', 'Inspect and continuity-test the finished cable']
    ],
    toner: [
      ['attach', 'Connect toner at the source jack'], ['power', 'Enable tone mode'],
      ['scan', 'Probe the candidate cables and compare signal strength'],
      ['identify', 'Identify the matching cable'], ['confirm', 'Verify the match']
    ],
    tester: [['connect', 'Connect main and remote tester'], ['scan', 'Run the eight-pin sequence'], ['identify', 'Identify the wiremap fault']]
  };
  const tools = [
    ['stripper', 'Cable stripper', 'tools/stripper.webp'], ['cutter', 'Flush cutters', 'tools/cutter.webp'],
    ['crimper', 'RJ45 crimper', 'tools/crimper.webp'],
    ['punch', '110 punch-down tool', 'tools/punch.webp'], ['tester', 'Cable tester', 'tools/tester.webp'],
    ['toner', 'Tone generator', 'tools/toner.webp'], ['probe', 'Inductive probe', 'tools/probe.webp'],
    ['coaxstrip', 'Coax stripper', 'tools/coaxstrip.webp'], ['compression', 'Coax compression tool', 'tools/compression.webp']
  ];
  const state = { step: 0, standard: 'B', boot: false, cap: false, separator: true, selectedTool: '', method: 'fingers', order: [], chosenWire: '', actions: [], hints: {}, revealed: new Set(), student: '', locked: false, testerPulse: 0, fault: 'open', tonerReadings: {}, tonerCandidate: '', testerReadings: [], scanned: false };
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const say = message => { const node = document.querySelector('#feedback'); node.textContent = message; node.classList.add('show'); state.actions.push({ step: state.step, message, at: new Date().toISOString() }); };
  const finished = () => state.step >= stages[mode].length;
  const current = () => stages[mode][state.step]?.[0];
  const next = message => { state.step += 1; render(); say(message || 'Stage completed.'); };
  const stageHint = () => {
    const id = current();
    const hints = {
      boot: ['A slide-on boot cannot pass over a finished connector.', 'Slide it onto the cable now, or choose Skip.', 'Select the boot option before stripping or installing the plug.'],
      strip: ['Remove the jacket, not the individual conductor insulation.', 'Use the cable stripper appropriate to the cable type.', 'Select Cable stripper for Ethernet, or Coax stripper for RG6; then click Perform action.'],
      separator: ['Some Cat6 cables contain a plastic cross separator.', 'Cut the separator without damaging the conductors.', 'Choose Flush cutters, then Perform action.'],
      untwist: ['Untwist the pairs only as much as needed.', 'You can use your fingers or the removed jacket.', 'Select either method and Perform action.'],
      straighten: ['Straight wires are easier to arrange.', 'Fingers or needle-nose pliers both work.', 'Select either method and Perform action.'],
      order: ['T568A and T568B swap the orange and green pairs.', 'Select a colored conductor, then a numbered slot.', 'For B: white-orange, orange, white-green, blue, white-blue, green, white-brown, brown.'],
      trim: ['All eight ends should reach the plug tip.', 'Use flush cutters or the cutter on a crimper.', 'Select Flush cutters and Perform action.'],
      insert: ['The outer jacket should enter the rear of the plug.', 'Ensure the conductor order remains correct.', 'Select RJ45 plug and Perform action.'],
      crimp: ['The contacts must be pressed into the wires.', 'Use an RJ45 crimping tool.', 'Select RJ45 crimper and Perform action.'],
      seatboot: ['If you used a boot, slide it forward.', 'Otherwise this stage can be skipped.', 'Select Slide boot into place or Skip.'],
      test: ['Use a tester after termination.', 'Compare main and remote pin sequences.', 'Select Cable tester and Perform action.'],
      standard: ['A and B are both valid when the termination scheme matches the far end.', 'Follow the markings on this jack.', 'Choose T568A or T568B and Perform action.'],
      seat: ['IDC slot positions are jack-specific.', 'Use the displayed color guide rather than RJ45 plug positions.', 'Arrange conductors in the eight slots shown.'],
      punch: ['A 110 punch-down tool seats and may trim conductors.', 'Use the blade in the correct orientation.', 'Select 110 punch-down tool and Perform action.'],
      cap: ['Some keystone caps snap on after punching.', 'The cap is optional on this model.', 'Choose Install cap or Skip.'],
      braid: ['Braid strands must not touch the center conductor.', 'Fold the braid back over the jacket.', 'Choose Fold braid back and Perform action.'],
      compress: ['Use a compression tool for compression-type F connectors.', 'Fully seat the connector before compressing.', 'Select Coax compression tool and Perform action.'],
      inspect: ['Look for shorts, opens, and loose connectors.', 'Verify center conductor and shield continuity separately.', 'Choose Inspect and test.'],
      attach: ['Connect the generator to the cable source.', 'Avoid toning a live energized circuit.', 'Select Tone generator and Perform action.'],
      power: ['The generator must transmit a tone.', 'Choose tone mode on the generator.', 'Select Enable tone.'],
      scan: ['The correct cable gives the strongest response.', 'Probe each cable and compare readings.', 'Probe A through E before continuing.'],
      identify: ['The strongest response indicates the likely cable.', 'Compare all candidate readings.', 'Choose the strongest candidate and submit.'],
      confirm: ['Confirm the cable with a direct continuity test.', 'Use a cable tester after identifying the candidate.', 'Select Cable tester and Perform action.'],
      connect: ['Connect both halves of the tester.', 'The remote is placed at the far end.', 'Select Cable tester and Perform action.']
    };
    const tier = Math.min(3, (state.hints[state.step] || 0) + 1);
    state.hints[state.step] = tier;
    state.revealed.add(`${state.step}:${tier}`);
    document.querySelector('#help').textContent = `Hint ${tier}: ${(hints[id] || hints.test)[tier - 1]}`;
  };
  function renderScene() {
    const s = state.step;
    const isCoax = mode === 'coax';
    const isToner = mode === 'toner';
    const isTester = mode === 'tester';
    if (isTester) return `<div class="tester-pair">${['MAIN','REMOTE'].map((side,si) => `<div class="tester-unit"><strong>${side}</strong><div class="led-list">${Array.from({length:8},(_,i) => `<div class="led-row"><span>${i+1}</span><i class="${state.testerReadings.length && (si===0 ? state.testerPulse===i : (state.fault==='open' ? (state.testerPulse===3 ? -1 : state.testerPulse) : state.fault==='cross' ? (state.testerPulse===2?5:state.testerPulse===5?2:state.testerPulse) : state.testerPulse)===i) ? 'lit':''}"></i></div>`).join('')}</div><span class="port">RJ45</span></div>`).join('')}</div>`;
    if (isToner) return `<figure class="photo-stage licensed-photo"><img src="${esc(photoManifest['toner-equipment'].imageUrl)}" data-fallback="${base}images/tools/toner.webp" alt="Tone generator and inductive probe"><figcaption><small>Photo: <a href="${esc(photoManifest['toner-equipment'].source)}" target="_blank" rel="noopener noreferrer">Adamantios</a> · <a href="${esc(photoManifest['toner-equipment'].licenseUrl)}" target="_blank" rel="noopener noreferrer">CC BY-SA 3.0</a></small></figcaption></figure><div class="toner-scene"><div class="wall-jack">WALL JACK<br>PORT 04</div><div class="cable-path"></div><div class="patch-bay">${['A','B','C','D','E'].map(id => `<button data-probe="${id}" class="candidate">${id}<span>${state.tonerReadings[id] == null ? '—' : state.tonerReadings[id] + '/5'}</span></button>`).join('')}</div></div>`;
    if (isCoax || mode === 'cable' || mode === 'keystone') {
      const kind = isCoax ? 'coax' : mode;
      const stage = String(Math.min(s, kind === 'cable' ? 11 : kind === 'keystone' ? 7 : 5)).padStart(2, '0');
      const label = `${kind} assembly: stage ${s + 1}`;
      const photoKeys = {
        cable: ['ethernet-unprepared','ethernet-strip','ethernet-strip','ethernet-untwist','ethernet-straighten','ethernet-align','ethernet-cut','ethernet-insert','ethernet-crimp','ethernet-finished','ethernet-finished','ethernet-finished'],
        keystone: ['ethernet-unprepared','ethernet-strip','keystone-jack','keystone-jack','keystone-jack','keystone-jack','keystone-jack','keystone-jack'],
        coax: ['coax-cable','coax-cable','coax-connector','coax-finished','coax-finished','coax-finished']
      };
      const key = photoKeys[kind][Math.min(s, photoKeys[kind].length - 1)];
      const photo = photoManifest[key] || photoManifest['ethernet-unprepared'] || null;
      const fallback = `${base}images/stages/${kind}-${stage}.svg`;
      const note = kind === 'keystone'
        ? 'Reference photograph: jack identification, not a photograph of this exact termination step.'
        : kind === 'coax' && s > 0 && s < 3
          ? 'Reference photograph: component identification; preparation stage still needs a dedicated close-up.'
          : kind === 'cable' && (s === 0 || s === 2 || s === 9 || s === 10 || s === 11)
            ? 'Reference photograph: the current operation may not be visible in this image.'
            : '';
      if (!photo || !photo.imageUrl) {
        return `<figure class="photo-stage"><img src="${esc(fallback)}" alt="Cable preparation stage ${s + 1}"><figcaption>Photo unavailable: showing a fallback illustration.</figcaption></figure>`;
      }
      return `<figure class="photo-stage licensed-photo"><img src="${esc(photo.imageUrl)}" data-fallback="${esc(fallback)}" alt="${esc(photo.title)}" loading="lazy"><figcaption><strong>${esc(stages[mode][s]?.[1] || 'Completed cable')}</strong><span>${esc(note)}</span><small>${photo.source ? `Photo: <a href="${esc(photo.source)}" target="_blank" rel="noopener noreferrer">${esc(photo.creator)}</a> · <a href="${esc(photo.licenseUrl)}" target="_blank" rel="noopener noreferrer">${esc(photo.license)}</a> · <a href="${esc(photo.source)}" target="_blank" rel="noopener noreferrer">Source</a>` : `Photo: ${esc(photo.creator)} · ${esc(photo.license)}`}</small></figcaption></figure>`;
    }
    if (isCoax) return `<div class="cable-scene coax-scene"><div class="cable-jacket"></div><div class="coax-core ${s>0?'exposed':''}"><div class="shield"></div><div class="dielectric"></div><div class="center-wire"></div></div>${s>2?'<div class="f-connector">F CONNECTOR</div>':''}${s>3?'<div class="crimp-band">COMPRESSED</div>':''}</div>`;
    const stripped = mode==='cable' ? s>=2 : s>=1;
    const separated = mode==='cable' ? s>=4 : s>=2;
    const straight = mode==='cable' ? s>=5 : s>=3;
    const trimmed = mode==='cable' ? s>=7 : s>=5;
    const connector = mode==='cable' ? s>=8 : s>=5;
    const crimped = mode==='cable' ? s>=9 : s>=5;
    const palette = ['#f6efe8','#f28d2c','#f6efe8','#3c7dd9','#f6efe8','#35aa65','#f6efe8','#895734'];
    return `<div class="cable-scene"><div class="cable-jacket ${stripped?'short':''}"></div>${stripped?`<div class="wire-bundle ${separated?'spread':''} ${straight?'straight':''}">${palette.map((c,i)=>`<div class="conductor" style="--wire:${c};--index:${i};${[0,2,4,6].includes(i)?`--stripe:${['#f28d2c','#35aa65','#3c7dd9','#895734'][[0,2,4,6].indexOf(i)]};`:''}"><span></span></div>`).join('')}</div>`:''}${stripped&&!separated?'<div class="separator">✚</div>':''}${connector?`<div class="plug ${crimped?'crimped':''}">${mode==='keystone'?'KEYSTONE IDC':'RJ45 PLUG'}</div>`:''}${state.boot&&mode==='cable'?`<div class="boot ${s>=10?'seated':''}">BOOT</div>`:''}${state.cap&&mode==='keystone'?'<div class="cap">COVER</div>':''}${trimmed?'<div class="stage-stamp">TRIMMED</div>':''}</div>`;
  }
  function wireBoard() {
    const target = state.standard==='A'?t568a:colorNames;
    return `<div class="wire-board"><p>Click a conductor, then its destination slot. The visual retains your actual arrangement.</p><div class="wire-palette">${colorNames.map((name,i)=>`<button class="wire-choice ${state.chosenWire===name?'chosen':''}" data-wire="${name}" style="--wire:${['#f8e7d8','#e98b28','#f8e7d8','#3476d2','#f8e7d8','#39a965','#f8e7d8','#8c5737'][i]}">${name}</button>`).join('')}</div><div class="slots">${Array.from({length:8},(_,i)=>`<button data-slot="${i}" class="slot"><span>${mode==='keystone'?'IDC '+(i+1):'PIN '+(i+1)}</span><b>${esc(state.order[i]||'empty')}</b></button>`).join('')}</div><p class="small">${mode==='keystone'?'Follow the jack-specific color-coded IDC guide.':'Viewing the plug from its contacts, pin 1 is on the left.'}</p><button id="check-order" class="btn">Verify wire placement</button><p class="small">Reference standard: T568${state.standard}. ${mode==='keystone'?'The illustrated jack guide maps IDC slots to this order.':''}</p></div>`;
  }
  function controls() {
    const id = current();
    if (finished()) return `<div class="success">All objectives completed. Export evidence or reset to practice again.</div>`;
    if (id==='boot'||id==='cap'||id==='seatboot') return `<div class="actions"><button class="btn" data-choice="yes">${id==='boot'?'Slide boot onto cable':id==='cap'?'Install protective cap':'Slide boot into place'}</button><button class="btn secondary" data-choice="skip">Skip optional accessory</button></div>`;
    if (id==='untwist'||id==='straighten') return `<label>Technique<select id="method"><option value="fingers">Use fingers</option><option value="${id==='untwist'?'jacket':'pliers'}">${id==='untwist'?'Use removed jacket':'Use needle-nose pliers'}</option></select></label><button class="btn" id="perform">Perform action</button>`;
    if (id==='order'||id==='seat') return wireBoard();
    if (id==='standard') return `<label>Wiring standard<select id="standard"><option value="B">T568B</option><option value="A">T568A</option></select></label><button class="btn" id="perform">Choose standard</button>`;
    if (id==='scan' && mode==='tester') return `<button id="pulse" class="btn">Next test pulse (${state.testerReadings.length}/8)</button>`;
    if (id==='identify' && mode==='tester') return `<label>Observed fault<select id="fault-choice"><option value="">Select diagnosis</option><option value="open">Open conductor</option><option value="cross">Crossed conductors</option><option value="good">Good cable</option><option value="short">Short circuit</option></select></label><button class="btn" id="identify">Submit diagnosis</button>`;
    if (id==='scan' && mode==='toner') return `<p>Probe every candidate at the patch panel. Strongest response is the likely cable.</p>`;
    if (id==='identify' && mode==='toner') return `<label>Matching cable<select id="toner-choice">${['A','B','C','D','E'].map(x=>`<option>${x}</option>`).join('')}</select></label><button class="btn" id="identify">Identify cable</button>`;
    const required = {strip:mode==='coax'?'coaxstrip':'stripper',separator:'cutter',trim:'cutter',crimp:'crimper',punch:'punch',test:'tester',connect:'tester',attach:'toner',confirm:'tester',compress:'compression',inspect:'tester'};
    const options = required[id] ? tools : [];
    return `<p>${esc(stages[mode][state.step][1])}</p>${options.length?`<div class="tool-grid">${options.map(([key,name,img])=>`<button class="tool ${state.selectedTool===key?'active':''}" data-tool="${key}"><img src="${base}images/${img}" alt="Photograph of ${esc(name)} isolated from the classroom-style tool kit"><span>${name}</span></button>`).join('')}</div>`:''}<button id="perform" class="btn">${id==='power'?'Enable tone':id==='braid'?'Fold braid back':id==='insert'?'Install connector':id==='seatboot'?'Slide boot':'Perform action'}</button>`;
  }
  function act() {
    const id = current();
    if (id==='order'||id==='seat') return;
    if (id==='standard') { state.standard = document.querySelector('#standard').value; next('Selected T568'+state.standard); return; }
    if (id==='untwist'||id==='straighten') { state.method=document.querySelector('#method').value; next('Technique: '+state.method); return; }
    const expected = {strip:mode==='coax'?'coaxstrip':'stripper',separator:'cutter',trim:'cutter',crimp:'crimper',punch:'punch',test:'tester',connect:'tester',attach:'toner',confirm:'tester',compress:'compression',inspect:'tester'};
    if (expected[id] && state.selectedTool!==expected[id]) {say('Select the appropriate tool first.');return;}
    if (id==='power' && mode==='toner') next('Tone generator enabled.');
    else next('Completed: '+stages[mode][state.step][1]);
    state.selectedTool='';
  }
  function render() {
    const total=stages[mode].length;
    root.innerHTML=`<header class="physical-header"><div><span class="eyebrow">CYBERSHARKS // PHYSICAL INFRASTRUCTURE</span><h1>${labels[mode]}</h1><p>Interactive equipment practice: all actions are simulated.</p></div><div class="actions"><button id="reset" class="btn secondary">Reset</button><button id="export" class="btn">Export evidence</button></div></header><div class="physical-layout"><aside class="physical-panel"><h2>Assembly checklist</h2><ol class="checklist">${stages[mode].map(([id,desc],i)=>`<li class="${i<state.step?'done':i===state.step?'active':''}">${esc(desc)}</li>`).join('')}</ol><h2>Assistance</h2><button id="hint" class="btn secondary" ${finished()?'disabled':''}>Hint</button><div id="help" class="help" aria-live="polite">Hints progress from concepts to an actionable step.</div></aside><main class="physical-panel"><h2>Equipment workspace</h2><div class="visual-scene" aria-label="Current cable condition">${renderScene()}</div><div class="step-controls"><h3>${finished()?'Complete':`Step ${state.step+1} of ${total}`}</h3>${controls()}</div><div id="feedback" class="feedback" aria-live="polite"></div></main></div>`;
    document.querySelectorAll('.licensed-photo img').forEach(img => img.addEventListener('error', () => { if (img.dataset.fallback && img.src !== new URL(img.dataset.fallback, location.href).href) { img.src = img.dataset.fallback; img.alt += ' (photograph unavailable; diagram shown)'; } }));
    document.querySelector('#hint').onclick=stageHint;
    document.querySelector('#reset').onclick=()=>{if(confirm('Reset this simulation?'))location.reload();};
    document.querySelector('#export').onclick=()=>{
      const name=state.locked?state.student:prompt('Enter your name to export evidence:');
      if (!name || !name.trim()) return;
      state.student=name.trim();state.locked=true;
      const data={scenario:mode,student:state.student,completed:finished(),steps:state.step,total:total,actions:state.actions,hints:state.hints,generated:new Date().toISOString()};
      const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=`cybersharks-${mode}-evidence.json`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
    };
    document.querySelectorAll('[data-tool]').forEach(el=>el.onclick=()=>{state.selectedTool=el.dataset.tool;document.querySelectorAll('.tool').forEach(x=>x.classList.toggle('active',x.dataset.tool===state.selectedTool));});
    document.querySelector('#perform')?.addEventListener('click',act);
    document.querySelectorAll('[data-choice]').forEach(el=>el.onclick=()=>{
      const yes=el.dataset.choice==='yes';const id=current();if(id==='boot')state.boot=yes;if(id==='cap')state.cap=yes;
      next(yes?'Accessory installed.':'Optional accessory skipped.');
    });
    document.querySelectorAll('[data-wire]').forEach(el=>el.onclick=()=>{state.chosenWire=el.dataset.wire;document.querySelectorAll('[data-wire]').forEach(x=>x.classList.toggle('chosen',x.dataset.wire===state.chosenWire));});
    document.querySelectorAll('[data-slot]').forEach(el=>el.onclick=()=>{if(!state.chosenWire){say('Select a conductor first.');return;}const i=Number(el.dataset.slot);const prev=state.order.indexOf(state.chosenWire);if(prev>=0)state.order[prev]='';state.order[i]=state.chosenWire;document.querySelectorAll('[data-slot] b').forEach((b,j)=>b.textContent=state.order[j]||'empty');});
    document.querySelector('#check-order')?.addEventListener('click',()=>{const expected=state.standard==='A'?t568a:colorNames;if(expected.every((x,i)=>state.order[i]===x))next('Wire placement matches T568'+state.standard);else say('Wire placement does not match T568'+state.standard+'. Recheck the colored slots.');});
    document.querySelector('#pulse')?.addEventListener('click',()=>{state.testerReadings.push(state.testerReadings.length+1);state.testerPulse=(state.testerReadings.length-1)%8;if(state.testerReadings.length>=8)next('Eight-pin sequence recorded.');else render();});
    document.querySelector('#identify')?.addEventListener('click',()=>{const value=mode==='tester'?document.querySelector('#fault-choice').value:document.querySelector('#toner-choice').value;const expected=mode==='tester'?'open':'C';if(value===expected)next('Correct cable identified.');else say('That is not the matching result. Review the readings.');});
    document.querySelectorAll('[data-probe]').forEach(el=>el.onclick=()=>{if(current()!=='scan'){say('Enable the tone generator and reach the scan step first.');return;}const id=el.dataset.probe;state.tonerReadings[id]=({A:1,B:2,C:5,D:2,E:1})[id];el.querySelector('span').textContent=state.tonerReadings[id]+'/5';if(Object.keys(state.tonerReadings).length===5)next('All five candidates scanned.');});
  }
  render();
})();
