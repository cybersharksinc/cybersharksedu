// Original synthetic algorithms for the guided Sort walkthrough.
const $ = id => document.getElementById(id);
const completed = new Set();
const runs = new Set();
let trace = [];
let position = 0;
let hintIndex = 0;
const hints = [
  'Compare performance on already-sorted and reverse-sorted input. Some algorithms respond differently to order.',
  'Run at two sizes. Quadratic algorithms can grow much faster than algorithms with roughly n log n work.',
  'Use the operation trace to observe whether a program repeatedly compares neighbors, selects a minimum, or merges sublists.',
  'Code example for analysis (NOT an official CS50 Sort solution): if (arr[j] > arr[j + 1]) { [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]]; } This illustrates an adjacent swap; determine which mystery trace uses it.'
];
const identity = {A:'selection', B:'merge', C:'bubble'};
const objectives = [
  ['Run the same input shape against all three programs', 'run'],
  ['Compare at least two different input shapes', 'shapes'],
  ['Compare two input sizes', 'sizes'],
  ['Inspect a sequence of operations', 'trace'],
  ['Submit an evidence-supported identification', 'identify']
];
function updateChecklist() {
  $('checklist').innerHTML = objectives.map(([name,id]) => `<div class="tag ${completed.has(id)?'good':''}">${completed.has(id)?'✓':'○'} ${name}</div>`).join('');
}
function sample(shape, n) {
  let a=Array.from({length:n},(_,i)=>i+1);
  if(shape==='reversed') return a.reverse();
  if(shape==='duplicates') return a.map((_,i)=>(i*7)%5);
  if(shape==='random') return a.map((_,i)=>((i*13+7)%n)+1);
  return a;
}
function operate(kind, original) {
  const a=[...original], events=[];
  let comparisons=0, writes=0;
  const compare=(i,j)=>{comparisons++;events.push(`Compare positions ${i} and ${j}: ${a[i]} vs ${a[j]}`)};
  const swap=(i,j)=>{[a[i],a[j]]=[a[j],a[i]];writes+=2;events.push(`Swap positions ${i} and ${j}: [${a.join(', ')}]`)};
  if(kind==='selection') {
    for(let i=0;i<a.length-1;i++){let m=i;for(let j=i+1;j<a.length;j++){compare(m,j);if(a[j]<a[m])m=j;}if(m!==i)swap(i,m);}
  } else if(kind==='bubble') {
    for(let end=a.length-1;end>0;end--){let changed=false;for(let j=0;j<end;j++){compare(j,j+1);if(a[j]>a[j+1]){swap(j,j+1);changed=true;}}if(!changed)break;}
  } else {
    function merge(lo,hi){if(hi-lo<=1)return;const mid=Math.floor((lo+hi)/2);merge(lo,mid);merge(mid,hi);const left=a.slice(lo,mid),right=a.slice(mid,hi);let i=0,j=0,k=lo;while(i<left.length&&j<right.length){comparisons++;events.push(`Compare merge candidates ${left[i]} and ${right[j]}`);a[k++]=left[i]<=right[j]?left[i++]:right[j++];writes++;}while(i<left.length){a[k++]=left[i++];writes++;}while(j<right.length){a[k++]=right[j++];writes++;}events.push(`Merge range ${lo}..${hi}: [${a.join(', ')}]`);}merge(0,a.length);
  }
  return {comparisons,writes,events,result:a};
}
const observedShapes=new Set(), observedSizes=new Set();
$('run').addEventListener('click',()=>{
  const shape=$('dataset').value,n=Number($('size').value),source=sample(shape,n);
  observedShapes.add(shape);observedSizes.add(n);completed.add('run');
  if(observedShapes.size>=2)completed.add('shapes');if(observedSizes.size>=2)completed.add('sizes');
  const rows=Object.entries(identity).map(([id,kind])=>{const r=operate(kind,source);return `<tr><td>${id}</td><td>${r.comparisons}</td><td>${r.writes}</td><td>${r.result.slice(0,10).join(', ')}${n>10?'…':''}</td></tr>`}).join('');
  $('results').innerHTML=`<p>Input: ${source.slice(0,16).join(', ')}${n>16?'…':''}</p><table><thead><tr><th>Program</th><th>Comparisons</th><th>Writes</th><th>Sorted output preview</th></tr></thead><tbody>${rows}</tbody></table><p>Operation counts are deterministic teaching evidence, not real elapsed time.</p>`;updateChecklist();
});
$('start').addEventListener('click',()=>{const n=Math.min(Number($('size').value),8);const r=operate(identity[$('algorithm').value],sample($('dataset').value,n));trace=r.events;position=0;$('trace').textContent=`Trace prepared: ${trace.length} operations. Press Next operation.`;});
$('next').addEventListener('click',()=>{if(position<trace.length){$('trace').textContent=`Operation ${position+1}/${trace.length}: ${trace[position++]}`;if(position>=3)completed.add('trace');updateChecklist();}else $('trace').textContent='Trace complete. Choose another program or dataset.';});
$('hypotheses').innerHTML=Object.keys(identity).map(id=>`<label>Mystery ${id}<select id="guess${id}"><option value="">Choose...</option><option value="bubble">Bubble sort</option><option value="selection">Selection sort</option><option value="merge">Merge sort</option></select></label>`).join('');
$('submit').addEventListener('click',()=>{if(!['run','shapes','sizes','trace'].every(x=>completed.has(x))){$('feedback').textContent='Gather more evidence: run two shapes and sizes, then inspect at least three trace operations.';return;}const correct=Object.keys(identity).filter(id=>$('guess'+id).value===identity[id]);if(correct.length===3){completed.add('identify');$('feedback').innerHTML='<span class="good">Evidence-based identification complete. Now repeat the process using official CS50 files in Codespaces.</span>';}else{$('feedback').innerHTML=`<span class="bad">${correct.length}/3 identifications match the simulated evidence. Revisit traces and revise your hypotheses.</span>`;}updateChecklist();});
$('hint').addEventListener('click',()=>{if(hintIndex<hints.length){const p=document.createElement('p');p.textContent=`Hint ${hintIndex+1}: ${hints[hintIndex++]}`;$('hints').append(p);}});
updateChecklist();
