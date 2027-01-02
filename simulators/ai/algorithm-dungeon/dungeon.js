/* Algorithm Dungeon: real graph searches, visible search trace, animated hero. */
(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const WIDTH = 11;
  const HEIGHT = 9;
  const COST = { '.': 1, 'S': 1, 'G': 1, 'g': 2, 'p': 3, '#': Infinity };
  const LEGEND = {
    '#': { icon: '▧', name: 'Wall' },
    '.': { icon: '·', name: 'Floor' },
    'S': { icon: '🧙', name: 'Hero' },
    'G': { icon: '🏰', name: 'Exit' },
    'g': { icon: '👺', name: 'Goblin: +1 cost' },
    'p': { icon: '⚠', name: 'Spike pit: +2 cost' }
  };
  const LEVELS = [
    { name: 'Forked Passage', theme: 'BFS', description: 'Uniform-cost branches make the fewest-step route valuable.', rows: ['###########','#S........#','#.#######.#','#.....#...#','###.#.#.###','#...#.....#','#.#####.#.#','#.......G.#','###########'] },
    { name: 'Goblin Barracks', theme: 'BFS', description: 'Multiple uniform-cost routes reveal breadth-first layers.', rows: ['###########','#S...#....#','#.#.#.#.#.#','#.#...#...#','#.###.###.#','#.....#...#','###.#.#.#.#','#.......G.#','###########'] },
    { name: 'Forgotten Library', theme: 'BFS', description: 'Compare a short path against a tempting deep branch.', rows: ['###########','#S........#','#.####.#..#','#......##.#','#####.#...#','#.....#.#.#','#.###...#.#','#.......G.#','###########'] },
    { name: 'Deep Tunnel', theme: 'DFS', description: 'A favorable right-first branch can reach the exit quickly.', rows: ['###########','#S........#','#########.#','#.........#','#.#########','#.........#','#########.#','#.......G.#','###########'] },
    { name: 'Winding Crypt', theme: 'DFS', description: 'Watch depth-first search follow a corridor before backtracking.', rows: ['###########','#S........#','#.#######.#','#.#.......#','#.#.#####.#','#...#.....#','#####.###.#','#.......G.#','###########'] },
    { name: 'False Exit', theme: 'DFS', description: 'A deep dead end makes the exploration order important.', rows: ['###########','#S........#','#.#######.#','#.......#.#','#######.#.#','#.......#.#','#.#######.#','#.......G.#','###########'] },
    { name: 'Spike Corridor', theme: 'A*', description: 'The direct route is expensive; compare path length and total cost.', rows: ['###########','#S.pppp..G#','#.#######.#','#.........#','#.#######.#','#.........#','#.#######.#','#.........#','###########'] },
    { name: 'Goblin Toll Road', theme: 'A*', description: 'Several goblins make the shortest-looking route expensive.', rows: ['###########','#Sgggggg.G#','#.#######.#','#.........#','###.#####.#','#.........#','#.#######.#','#.........#','###########'] },
    { name: 'Dragon Shortcut', theme: 'A*', description: 'Mixed terrain costs reward informed route selection.', rows: ['###########','#S.ppggp.G#','#.#######.#','#.........#','#.#####.#.#','#...g.....#','#.#######.#','#.........#','###########'] }
  ];
  const CAMPAIGN_KEY = 'cybersharks.algorithm-dungeon.campaign.v1';
  const ALGORITHMS = ['BFS', 'DFS', 'Greedy', 'A*'];
  const state = {
    played: new Set(), runsByLevel: new Map(), compared: new Set(),
    explored: false, finished: false, animation: null, last: null,
    campaign: loadCampaign()
  };

  function loadCampaign() {
    try {
      const saved = JSON.parse(localStorage.getItem(CAMPAIGN_KEY) || '{}');
      return saved && typeof saved === 'object' && saved.levels && typeof saved.levels === 'object'
        ? { levels: saved.levels }
        : { levels: {} };
    } catch (_) {
      return { levels: {} };
    }
  }

  function saveCampaign() {
    try {
      localStorage.setItem(CAMPAIGN_KEY, JSON.stringify(state.campaign));
    } catch (_) {
      // The lab remains usable when browser storage is disabled.
    }
  }

  function medalFor(result, optimal) {
    const ratio = result.cost / optimal.cost;
    const explorationRatio = result.explored / Math.max(1, optimal.explored);
    if (ratio <= 1.001 && explorationRatio <= 1.5) return 'Gold';
    if (ratio <= 1.001 || ratio <= 1.25) return 'Silver';
    return 'Bronze';
  }

  function recordCampaignRun(levelIndex, result, optimal) {
    const entry = state.campaign.levels[levelIndex] || { runs: {}, firstClear: false };
    const previous = entry.runs[result.algorithm];
    const medal = medalFor(result, optimal);
    if (!previous || result.cost < previous.cost ||
        (result.cost === previous.cost && result.explored < previous.explored)) {
      entry.runs[result.algorithm] = {
        cost: result.cost,
        explored: result.explored,
        moves: result.path.length - 1,
        medal
      };
    }
    entry.firstClear = true;
    state.campaign.levels[levelIndex] = entry;
    saveCampaign();
    renderCampaign();
    window.CS_AI?.record('dungeon-campaign', {
      level: LEVELS[levelIndex].name,
      algorithm: result.algorithm,
      medal,
      totalXp: campaignXp()
    });
  }

  function campaignXp() {
    let xp = 0;
    for (let index = 0; index < LEVELS.length; index++) {
      const entry = state.campaign.levels[index];
      if (!entry?.firstClear) continue;
      xp += 100;
      const runs = Object.entries(entry.runs || {});
      if (runs.some(([, result]) => result.medal === 'Gold')) xp += 50;
      if (entry.runs[LEVELS[index].theme]) xp += 25;
      if (runs.length === 4) xp += 75;
    }
    if (LEVELS.every((_, index) => state.campaign.levels[index]?.firstClear)) xp += 250;
    return xp;
  }

  function renderCampaign() {
    const completed = LEVELS.filter((_, index) => state.campaign.levels[index]?.firstClear).length;
    const gold = Object.values(state.campaign.levels).filter(entry =>
      Object.values(entry.runs || {}).some(result => result.medal === 'Gold')
    ).length;
    $('campaign-summary').textContent =
      `${campaignXp()} XP · ${completed} / ${LEVELS.length} levels cleared · ${gold} gold medals`;
    $('campaign-progress').value = completed;
    $('campaign-levels').innerHTML = LEVELS.map((level, index) => {
      const entry = state.campaign.levels[index];
      const runs = entry ? Object.entries(entry.runs || {}) : [];
      const medals = runs.map(([algorithm, result]) =>
        `${algorithm}: ${result.medal} (${result.cost} cost, ${result.explored} explored)`
      ).join(' · ');
      return `<li><strong>${index + 1}. ${level.name}</strong>: ` +
        (runs.length ? window.CS_AI.escapeHtml(medals) : 'Not yet cleared') + '</li>';
    }).join('');
    $('campaign-achievements').textContent = [
      completed === LEVELS.length ? 'Cartographer' : '',
      Object.values(state.campaign.levels).filter(entry =>
        Object.keys(entry.runs || {}).length === 4
      ).length >= 3 ? 'Algorithm Scholar' : '',
      gold >= 5 ? 'Treasure Hunter' : ''
    ].filter(Boolean).join(' · ') || 'No achievements unlocked yet';
  }
  let mission;

  const toKey = (x, y) => `${x},${y}`;
  const fromKey = key => key.split(',').map(Number);
  const cellAt = (level, key) => {
    const [x, y] = fromKey(key);
    return level.rows[y]?.[x] || '#';
  };
  const walkable = (level, key) => cellAt(level, key) !== '#';
  const neighbors = (level, key) => {
    const [x, y] = fromKey(key);
    return [[x + 1, y], [x, y + 1], [x - 1, y], [x, y - 1]]
      .filter(([nx, ny]) => nx >= 0 && nx < WIDTH && ny >= 0 && ny < HEIGHT)
      .map(([nx, ny]) => toKey(nx, ny))
      .filter(next => walkable(level, next));
  };
  const heuristic = (a, b) => {
    const [ax, ay] = fromKey(a);
    const [bx, by] = fromKey(b);
    return Math.abs(ax - bx) + Math.abs(ay - by);
  };

  function findTile(level, symbol) {
    for (let y = 0; y < HEIGHT; y++) {
      const x = level.rows[y].indexOf(symbol);
      if (x >= 0) return toKey(x, y);
    }
    throw new Error(`Level is missing ${symbol}`);
  }

  function search(level, algorithm) {
    const start = findTile(level, 'S');
    const goal = findTile(level, 'G');
    const frontier = [{ key: start, cost: 0, priority: 0 }];
    const best = new Map([[start, 0]]);
    const parent = new Map();
    const visited = new Set();
    const trace = [];
    while (frontier.length) {
      if (algorithm === 'A*' || algorithm === 'Greedy') frontier.sort((a, b) => a.priority - b.priority || a.cost - b.cost);
      const node = algorithm === 'DFS' ? frontier.pop() : frontier.shift();
      if (visited.has(node.key)) continue;
      visited.add(node.key);
      trace.push(node.key);
      if (node.key === goal) {
        const path = [goal];
        while (path[0] !== start) path.unshift(parent.get(path[0]));
        const cost = path.slice(1).reduce((sum, key) => sum + COST[cellAt(level, key)], 0);
        return { algorithm, trace, path, cost, explored: trace.length };
      }
      const nextCells = neighbors(level, node.key);
      // DFS uses right-first ordering by pushing the reversed neighbor list.
      if (algorithm === 'DFS') nextCells.reverse();
      for (const next of nextCells) {
        if (visited.has(next)) continue;
        const stepCost = (algorithm === 'A*' || algorithm === 'Greedy') ? COST[cellAt(level, next)] : 1;
        const candidate = node.cost + stepCost;
        if (algorithm === 'DFS') {
          if (best.has(next)) continue;
          best.set(next, candidate);
        } else {
          if (candidate >= (best.get(next) ?? Infinity)) continue;
          best.set(next, candidate);
        }
        parent.set(next, node.key);
        frontier.push({ key: next, cost: candidate, priority: algorithm === 'Greedy' ? heuristic(next, goal) : candidate + (algorithm === 'A*' ? heuristic(next, goal) : 0) });
      }
    }
    return { algorithm, trace, path: [], cost: Infinity, explored: trace.length };
  }

  function renderBoard(level, explored = new Set(), path = new Set(), hero = '') {
    $('board').innerHTML = level.rows.flatMap((row, y) => row.split('').map((symbol, x) => {
      const key = toKey(x, y);
      const heroHere = key === hero;
      const icon = heroHere ? '🧙' : symbol === 'S' ? '·' : LEGEND[symbol].icon;
      const className = `dungeon-cell dungeon-${symbol === '#' ? 'wall' : symbol === 'g' ? 'goblin' : symbol === 'p' ? 'pit' : 'floor'}${explored.has(key) ? ' dungeon-explored' : ''}${path.has(key) ? ' dungeon-path' : ''}`;
      return `<div class="${className}" title="${LEGEND[symbol].name}" aria-label="${LEGEND[symbol].name}">${icon}</div>`;
    })).join('');
  }

  function stopAnimation() {
    if (state.animation) clearInterval(state.animation);
    state.animation = null;
  }

  function run() {
    stopAnimation();
    const levelIndex = Number($('level').value);
    const level = LEVELS[levelIndex];
    const algorithm = $('algorithm').value;
    const result = search(level, algorithm);
    state.last = result;
    const explored = new Set();
    const path = new Set(result.path);
    let frame = 0;
    $('run-search').disabled = true;
    $('status').textContent = 'Exploring the dungeon...';
    state.animation = setInterval(() => {
      if (frame < result.trace.length) {
        explored.add(result.trace[frame]);
        renderBoard(level, explored);
      } else {
        const step = frame - result.trace.length;
        renderBoard(level, explored, path, result.path[Math.min(step, result.path.length - 1)]);
      }
      frame++;
      if (frame >= result.trace.length + result.path.length) {
        stopAnimation();
        $('run-search').disabled = false;
        $('status').textContent = `${algorithm}: ${result.path.length - 1} moves, cost ${result.cost}, explored ${result.explored} cells.`;
        const optimal = search(level, 'A*');
        recordCampaignRun(levelIndex, result, optimal);
        $('score').textContent = `Route efficiency: ${Math.round(100 * optimal.cost / result.cost)}% of optimal cost · Search effort: ${result.explored} explored cells`;
        state.played.add(algorithm);
        if (!state.runsByLevel.has(levelIndex)) {
          state.runsByLevel.set(levelIndex, new Set());
        }
        state.runsByLevel.get(levelIndex).add(algorithm);
        if (state.runsByLevel.get(levelIndex).size === 4) {
          state.compared.add(levelIndex);
          showComparison(levelIndex);
        }
        state.finished = true;
        window.CS_AI.record('dungeon-completed', { level: level.name, algorithm, ...result });
        mission.render();
      }
    }, 65);
  }

  function showComparison(levelIndex, scrollToResults = false) {
    const level = LEVELS[levelIndex];
    const results = ALGORITHMS.map(algorithm => search(level, algorithm));
    const optimal = results.find(result => result.algorithm === 'A*');
    const container = $('comparison');

    container.innerHTML = `
      <p class="ai-muted">Computed preview for ${window.CS_AI.escapeHtml(level.name)}.
        Select a route to inspect it on the map. Previews do not award XP or complete objectives.</p>
      <div class="dungeon-comparison-scroll">
        <table class="ai-table dungeon-comparison-table">
          <thead>
            <tr>
              <th>Algorithm</th><th>Moves</th><th>Path cost</th><th>Explored</th><th>Route efficiency</th><th>Map</th>
            </tr>
          </thead>
          <tbody>
            ${results.map(result => `
              <tr>
                <th scope="row">${result.algorithm}</th>
                <td>${result.path.length - 1}</td>
                <td>${result.cost}</td>
                <td>${result.explored}</td>
                <td>${Math.round(100 * optimal.cost / result.cost)}%</td>
                <td><button type="button" class="dungeon-preview-route" data-preview-algorithm="${result.algorithm}"
                  aria-label="Preview ${result.algorithm} route">View route</button></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
      <p class="ai-muted">Fewest moves and lowest terrain cost are different measures. Explored cells
        measure search effort, not the number of moves the hero takes.</p>
    `;

    container.querySelectorAll('[data-preview-algorithm]').forEach(button => {
      button.addEventListener('click', () => {
        if (Number($('level').value) !== levelIndex) return;
        stopAnimation();
        $('run-search').disabled = false;
        const selected = results.find(result => result.algorithm === button.dataset.previewAlgorithm);
        renderBoard(level, new Set(selected.trace), new Set(selected.path), findTile(level, 'S'));
        $('status').textContent = `${selected.algorithm} preview: ${selected.path.length - 1} moves, ` +
          `cost ${selected.cost}, explored ${selected.explored} cells. No campaign credit awarded.`;
        container.querySelectorAll('[data-preview-algorithm]').forEach(other => {
          other.setAttribute('aria-pressed', String(other === button));
        });
      });
    });

    state.explored = true;
    mission.render();
    if (scrollToResults) $('comparison-panel').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function compare() {
    if (state.animation) {
      $('status').textContent = 'Finish the current adventure before comparing routes.';
      return;
    }
    showComparison(Number($('level').value), true);
  }

  function initialize() {
    if (!window.CS_AI || !window.CS_HELP) return;
    $('workspace').innerHTML = `
      <h2>Algorithm Dungeon</h2>
      <p class="ai-muted">Choose a map and search strategy. Blue tiles show explored cells; lime tiles show the route the hero finally follows.</p>
      <section class="ai-panel">
        <div class="ai-toolbar">
          <label>Level <select id="level"></select></label>
          <label for="algorithm">Search algorithm <select id="algorithm"><option>BFS</option><option>DFS</option><option>Greedy</option><option>A*</option></select></label>
          <details class="dungeon-algorithm-help" id="algorithm-help">
            <summary aria-label="Show algorithm explanation">ⓘ How this algorithm works</summary>
            <p id="algorithm-explanation" role="status"></p>
          </details>
          <button id="run-search" type="button">Run adventure</button>
          <button id="compare" type="button">Compare all algorithms</button>
        </div>
        <p id="level-description"></p>
        <div id="board" class="dungeon-board" role="img" aria-label="Dungeon map"></div>
        <p class="ai-muted">🧙 Hero · 🏰 Exit · 👺 Goblin costs 2 · ⚠ Spike pit costs 3 · ▧ Wall impassable · Floor costs 1</p>
        <p id="status" class="ai-status" role="status">Choose a level and begin exploring.</p>
        <p id="score" class="ai-status"></p>
      </section>
      <section class="ai-panel" id="campaign-panel">
        <h3>Adventurer's record: Optional campaign</h3>
        <p class="ai-muted">The mission checklist is separate from the campaign. Explore all nine levels to earn XP and medals. Best runs are saved in this browser.</p>
        <p id="campaign-summary" class="ai-status"></p>
        <progress id="campaign-progress" max="9" value="0" aria-label="Dungeon levels cleared"></progress>
        <h4>Level record</h4>
        <ol id="campaign-levels" class="ai-campaign-levels"></ol>
        <p><strong>Achievements:</strong> <span id="campaign-achievements"></span></p>
        <details>
          <summary>How scoring works</summary>
          <p>Each level: 100 XP for the first clear, 50 XP for earning gold, 25 XP for running the level's featured algorithm, and 75 XP for completing all four algorithms. Clearing all nine levels earns 250 XP. Each award is earned at most once per level.</p>
          <p>Gold requires an optimal-cost route and at most 1.5 times the A* search effort. Silver is awarded for an optimal route or a route costing at most 1.25 times optimal. Otherwise, a successful route earns bronze. Search effort and path quality are shown separately.</p>
        </details>
        <button id="clear-campaign" type="button" class="ai-secondary-action">Clear saved campaign</button>
      </section>
      <section class="ai-panel" id="comparison-panel">
        <h3>Compare search methods</h3>
        <div id="comparison"></div>
        <p class="ai-muted">Finish all four algorithms on one level to complete the final objective. Compare automatically calculates all four routes for the selected level, but previews do not count as completed runs or earn campaign XP.</p>
        <p class="ai-muted">BFS finds the fewest steps on uniform-cost maps. DFS follows a branch deeply and depends on neighbor order. A* uses terrain cost plus an admissible Manhattan-distance heuristic to find the cheapest path.</p>
      </section>
    `;
    LEVELS.forEach((level, index) => {
      const option = document.createElement('option');
      option.value = index;
      option.textContent = `${index + 1}. ${level.name} (${level.theme})`;
      $('level').append(option);
    });
    const tasks = [
      { label: 'Complete an adventure with BFS', hint: 'Choose BFS and run a level.', why: 'BFS explores by distance from the start.' },
      { label: 'Complete an adventure with DFS', hint: 'Choose DFS and run a level.', why: 'DFS explores one branch before backtracking.' },
      { label: 'Complete an adventure with Greedy', hint: 'Choose Greedy to prioritize cells with the smallest estimated distance to the exit, regardless of path cost so far.', why: 'Greedy best-first uses the heuristic alone and may choose an expensive route.' },
      { label: 'Complete an adventure with A*', hint: 'Choose A* and run a level.', why: 'A* uses known costs and a heuristic to prioritize promising paths.' },
      { label: 'Complete BFS, DFS, Greedy, and A* on the same level', hint: 'Keep the same level selected and finish each of the four algorithms. The comparison appears automatically.', why: 'Comparing completed runs on the same map reveals differences in path cost and exploration effort.' }
    ];
    mission = window.CS_AI.createMission(tasks, index => [
      state.played.has('BFS'), state.played.has('DFS'), state.played.has('Greedy'), state.played.has('A*'), state.compared.size > 0
    ][index], () => {
      stopAnimation();
      state.played.clear();
      state.runsByLevel.clear();
      state.compared.clear();
      state.explored = false;
      state.finished = false;
      state.last = null;
      $('level').value = '0';
      $('algorithm').value = 'BFS';
      updateAlgorithmHelp();
      $('comparison').replaceChildren();
      $('score').textContent = '';
      $('status').textContent = 'Reset. Choose a level.';
      showLevel();
    });
    function showLevel() {
      stopAnimation();
      $('run-search').disabled = false;
      const level = LEVELS[Number($('level').value)];
      $('level-description').textContent = `${level.name}: ${level.description}`;
      $('comparison').replaceChildren();
      $('status').textContent = 'Choose an algorithm to run, or compare all four routes.';
      renderBoard(level, new Set(), new Set(), findTile(level, 'S'));
    }
    const algorithmDescriptions = {
      BFS: 'Breadth-First Search explores nearby cells in layers. On maps where every move has the same cost, it guarantees a route with the fewest steps. It does not account for expensive terrain.',
      Greedy: 'Greedy Best-First Search expands the cell that appears closest to the exit using the heuristic only. It ignores the cost already paid, so it can find an expensive route.',
      DFS: 'Depth-First Search follows one branch as far as it can before backtracking. Its result depends on exploration order, and the first route it finds may not be the shortest or cheapest.',
      'A*': 'A-Star Search prioritizes cells using movement cost so far plus an estimate of distance to the exit. With this dungeon’s admissible heuristic, it finds a lowest-cost route even when terrain costs differ.'
    };

    function updateAlgorithmHelp() {
      const selected = $('algorithm').value;
      $('algorithm-explanation').textContent = algorithmDescriptions[selected];
      $('algorithm').title = algorithmDescriptions[selected];
    }

    $('algorithm').addEventListener('change', () => {
      updateAlgorithmHelp();
      $('algorithm-help').open = true;
    });
    updateAlgorithmHelp();
    $('level').addEventListener('change', showLevel);
    $('run-search').addEventListener('click', run);
    $('compare').addEventListener('click', compare);
    $('clear-campaign').addEventListener('click', () => {
      if (!window.confirm('Clear saved campaign XP and medals? Mission checklist progress will be kept.')) return;
      state.campaign = { levels: {} };
      saveCampaign();
      renderCampaign();
    });
    renderCampaign();
    showLevel();
  }

  if (window.CS_AI && window.CS_HELP) initialize();
  else document.addEventListener('cs:framework-ready', initialize, { once: true });
})();
