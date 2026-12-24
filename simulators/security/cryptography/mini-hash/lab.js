(() => {
  'use strict';
  const words = ['CAT', 'DOG', 'CODE', 'FISH', 'DATA', 'BYTE'];
  let index = 0;
  let solved = false;
  let collided = false;
  let understood = false;
  let mission;
  const $ = id => document.getElementById(id);
  const normalize = text => String(text).trim().toUpperCase();
  const valid = text => /^[A-Z]+$/.test(text);
  const hash = text => {
    const word = normalize(text);
    const sum = [...word].reduce((total, character) => total + character.charCodeAt(0), 0);
    return word[0] + String(sum).padStart(2, '0').slice(0, 2);
  };
  const tasks = [
    {label:'Calculate a miniature hash without automatic calculation.',hint:'Use the ASCII chart to add the values. Keep the first letter and the first two digits of the sum.',why:'A deterministic transformation produces the same output for the same input.'},
    {label:'Demonstrate a hash collision using two different inputs.',hint:'Keep the first letter the same, then change other letters without changing the first two digits of the total.',why:'A small fixed output space inevitably has collisions.'},
    {label:'Explain what a matching real checksum verifies.',hint:'A hash match supports integrity, not authorship or safety.',why:'Integrity, authenticity, and malware safety are different claims.'}
  ];
  function showWord() {
    $('challenge').textContent = words[index];
    $('guess').value = '';
    $('math').textContent = '';
  }
  function reset() {
    index = 0;
    solved = false;
    collided = false;
    understood = false;
    $('collision-result').textContent = '';
    $('decision-result').textContent = '';
    $('first').value = 'CAT';
    $('second').value = 'CBS';
    showWord();
    mission?.render();
  }
  function init() {
    if (!window.CS_AI || !window.CS_HELP) return setTimeout(init, 60);
    mission = window.CS_AI.createMission(tasks, i => [solved, collided, understood][i], reset);
    showWord();
    $('ascii-chart').innerHTML = Array.from({ length: 26 }, (_, i) => {
      const letter = String.fromCharCode(65 + i);
      return `<div class="mh-ascii"><strong>${letter}</strong><span>${65 + i}</span></div>`;
    }).join('');
    $('verify').onclick = () => {
      const word = words[index];
      const values = [...word].map(character => character.charCodeAt(0));
      const sum = values.reduce((a, b) => a + b, 0);
      const correct = hash(word);
      const ok = $('guess').value.trim().toUpperCase() === correct;
      if (ok) solved = true;
      $('math').textContent = `${word}: ${values.join(' + ')} = ${sum}; first letter ${word[0]} + first two digits ${String(sum).padStart(2, '0').slice(0, 2)} = ${correct}. ${ok ? 'Correct.' : 'Try again.'}`;
      mission.render();
    };
    $('new').onclick = () => { index = (index + 1) % words.length; showWord(); };
    $('collision').onclick = () => {
      const a = normalize($('first').value);
      const b = normalize($('second').value);
      if (!valid(a) || !valid(b)) {
        $('collision-result').textContent = 'Use only uppercase letters A–Z (lowercase input is converted automatically).';
        return;
      }
      const same = a !== b && hash(a) === hash(b);
      if (same) collided = true;
      $('collision-result').textContent = `${JSON.stringify(a)} → ${hash(a)}\n${JSON.stringify(b)} → ${hash(b)}\n${same ? 'Collision found! Different inputs, same hash.' : 'No collision yet. Try another pair.'}`;
      mission.render();
    };
    $('decisions').onclick = event => {
      const button = event.target.closest('[data-choice]');
      if (!button) return;
      const ok = button.dataset.choice === 'match';
      if (ok) understood = true;
      $('decision-result').textContent = ok ? 'Correct. Matching SHA-256 values strongly support byte-for-byte integrity, assuming the trusted reference hash is authentic.' : 'Not quite. A checksum alone does not prove authorship or whether the content is safe.';
      mission.render();
    };
  }
  init();
})();