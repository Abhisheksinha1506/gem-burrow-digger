'use strict';
// Genre-standard Gem Burrow Digger: dig dirt, push/fall boulders onto
// gems & enemies, keys open doors, reach the exit. Tick-based.
const SIM = (() => {
  const SC = { WALL: 1, DIRT: 2, DOOR: 3, FLOOR: 0 };
  const TICK = () => DATA.physics.tickMs / 1000;

  function create() {
    return { phase: 'title', level: 0, lives: 3, score: 0,
      terrain: null, W: 0, H: 0, player: null, spawn: null,
      boulders: [], enemies: [], gems: [], keys: new Set(), doors: new Set(),
      exit: null, hasKey: false, acc: 0, invuln: 0, msg: '', msgT: 0,
      tickN: 0, dead: false };
  }

  function parseLevel(rows) {
    const H = rows.length, W = rows[0].length;
    const terrain = [], gems = [], boulders = [], enemies = [];
    let player = null, spawn = null, exit = null;
    const doors = new Set(), keys = new Set();
    for (let y = 0; y < H; y++) {
      terrain.push([]);
      for (let x = 0; x < W; x++) {
        const c = rows[y][x];
        let t = SC.FLOOR;
        if (c === '#') t = SC.WALL;
        else if (c === '.') t = SC.DIRT;
        else if (c === '+') { t = SC.DOOR; doors.add(x + ',' + y); }
        else if (c === '=') keys.add(x + ',' + y);
        else if (c === '-') exit = { x, y };
        else if (c === '*') gems.push({ x, y, taken: false });
        else if (c === 'o') boulders.push({ x, y });
        else if ('BFS'.includes(c)) enemies.push({ x, y, type: c, anim: Math.random() * 6 });
        else if (c === '@') { player = { x, y }; spawn = { x, y }; }
        terrain[y].push(t);
      }
    }
    return { terrain, gems, boulders, enemies, player, spawn, exit, doors, keys, W, H };
  }

  function load(s, idx) {
    const L = parseLevel(DATA.levels[idx]);
    s.terrain = L.terrain; s.W = L.W; s.H = L.H;
    s.boulders = L.boulders; s.enemies = L.enemies; s.gems = L.gems;
    s.doors = L.doors; s.keys = L.keys; s.exit = L.exit;
    s.player = { ...L.player }; s.spawn = L.spawn;
    s.hasKey = false; s.needsKey = L.doors.size > 0; s.acc = 0; s.invuln = 12; s.dead = false; s.tickN = 0;
    s.level = idx;
  }

  function tile(s, x, y) {
    if (x < 0 || y < 0 || x >= s.W || y >= s.H) return SC.WALL;
    return s.terrain[y][x];
  }
  function enemyAt(s, x, y) { return s.enemies.find(e => e.x === x && e.y === y && e.alive !== false); }
  function boulderAt(s, x, y) { return s.boulders.findIndex(b => b.x === x && b.y === y); }
  function gemAt(s, x, y) { return s.gems.find(g => g.x === x && g.y === y && !g.taken); }
  function keyAt(s, x, y) { return s.keys.has(x + ',' + y); }
  function exitAt(s, x, y) { return s.exit && s.exit.x === x && s.exit.y === y; }
  // can an entity occupy (x,y)? walls/dirt/closed doors block; open exit ok
  function passable(s, x, y, forPlayer) {
    const t = tile(s, x, y);
    if (t === SC.WALL || t === SC.DOOR) return false;
    if (t === SC.DIRT && !forPlayer) return false;
    if (boulderAt(s, x, y) >= 0) return false;
    if (enemyAt(s, x, y)) return false;
    return true;
  }

  function killEnemy(s, e, cause) {
    if (e.alive === false) return;
    e.alive = false;
    s.score += DATA.enemies[e.type].score;
    s.msg = `${DATA.enemies[e.type].name} crushed! +${DATA.enemies[e.type].score}`;
    s.msgT = 1.5;
  }

  function hurtPlayer(s) {
    if (s.invuln > 0 || s.dead) return;
    s.lives--;
    if (s.lives <= 0) { s.phase = 'over'; s.dead = true; return; }
    s.dead = true;
    // reload same level, keep score
    const idx = s.level;
    load(s, idx);
    s.score -= 0; // score kept
    s.msg = 'OUCH!'; s.msgT = 1.2;
  }

  function tryPushBoulder(s, dir) {
    // player adjacent to boulder, pushing it dir
    const px = s.player.x + dir.x, py = s.player.y + dir.y;
    const bi = boulderAt(s, px, py);
    if (bi < 0) return false;
    const b = s.boulders[bi];
    const bx = b.x + dir.x, by = b.y + dir.y;
    // must be free of walls/dirt/entities (enemies block? classic: can push onto enemy? keep blocked)
    const t = tile(s, bx, by);
    if (t === SC.WALL || t === SC.DIRT || t === SC.DOOR) return false;
    if (boulderAt(s, bx, by) >= 0 || enemyAt(s, bx, by)) return false;
    // roll the boulder
    b.x = bx; b.y = by;
    const e = enemyAt(s, bx, by);
    if (e) killEnemy(s, e, 'rock');
    return true;
  }

  function movePlayer(s, dx, dy) {
    const nx = s.player.x + dx, ny = s.player.y + dy;
    // boulder in the way?
    if (boulderAt(s, nx, ny) >= 0) {
      if (tryPushBoulder(s, { x: dx, y: dy })) {
        // player follows into boulder's old cell
        s.player.x = nx; s.player.y = ny;
        postMove(s);
        return;
      }
      return; // blocked
    }
    const t = tile(s, nx, ny);
    if (t === SC.WALL || t === SC.DOOR) return;
    if (t === SC.DIRT) { s.terrain[ny][nx] = SC.FLOOR; }
    if (enemyAt(s, nx, ny)) { hurtPlayer(s); return; }
    s.player.x = nx; s.player.y = ny;
    postMove(s);
  }

  function postMove(s) {
    const { x, y } = s.player;
    // gem
    const g = gemAt(s, x, y);
    if (g) { g.taken = true; s.score += DATA.scores.gem; s.msg = `GEM +${DATA.scores.gem}`; s.msgT = 1; }
    // key
    if (keyAt(s, x, y)) {
      s.keys.delete(x + ',' + y); s.hasKey = true;
      // open all doors -> floor; exit becomes the '-' cell (already exit flag)
      for (const d of s.doors) { const [dx, dy] = d.split(',').map(Number); s.terrain[dy][dx] = SC.FLOOR; }
      s.doors.clear();
      s.msg = 'KEY! Doors open — find the exit'; s.msgT = 1.6;
    }
    // exit (locked until key used when the level has doors)
    if (exitAt(s, x, y) && (!s.needsKey || s.hasKey)) {
      s.score += DATA.scores.levelBonus + s.level * 500;
      s.phase = s.level + 1 >= DATA.levels.length ? 'win' : 'clear';
      s.clearT = 0;
      s.msg = `LEVEL CLEAR +${DATA.scores.levelBonus}`; s.msgT = 2;
    }
  }

  // ---- boulder physics ----
  function freeForRock(s, x, y) {
    const t = tile(s, x, y);
    if (t === SC.WALL || t === SC.DIRT || t === SC.DOOR) return false;
    if (boulderAt(s, x, y) >= 0) return false;
    return true; // enemies do NOT block falling rocks (they get crushed)
  }
  function stepBoulders(s) {
    for (const b of s.boulders) {
      // fall as far as possible this tick (classic multi-cell)
      let fell = false;
      while (freeForRock(s, b.x, b.y + 1)) {
        b.y += 1; fell = true;
        crushAt(s, b.x, b.y);
      }
      if (fell) { s.score += DATA.scores.rock; continue; }
      // supported: try roll sideways if pushed (handled at push time)
    }
  }
  function crushAt(s, x, y) {
    const e = enemyAt(s, x, y);
    if (e) killEnemy(s, e, 'rock');
    const p = s.player;
    if (p && p.x === x && p.y === y && s.invuln <= 0 && !s.dead) hurtPlayer(s);
  }

  // ---- enemy AI ----
  function stepEnemies(s) {
    for (const e of s.enemies) {
      if (e.alive === false) continue;
      e.anim += 1;
      if (s.player.x === e.x && s.player.y === e.y && s.invuln <= 0 && !s.dead) { hurtPlayer(s); continue; }
      // decide direction: bias toward player every few ticks, else wander
      const dirs = [[1,0],[-1,0],[0,1],[0,-1]];
      let order;
      const def = DATA.enemies[e.type];
      const pdx = s.player.x - e.x, pdy = s.player.y - e.y;
      const dist = Math.abs(pdx) + Math.abs(pdy);
      if (dist <= 7 && e.tick % 3 === 0) {
        // greedy step toward player, prefer axis by type
        const horiz = Math.abs(pdx) >= Math.abs(pdy);
        const cands = def.ai === 'swim' ? (horiz ? [[0, Math.sign(pdy)], [Math.sign(pdx), 0]] : [[Math.sign(pdx), 0], [0, Math.sign(pdy)]])
          : def.ai === 'flutter' ? (horiz ? [[Math.sign(pdx), 0], [0, Math.sign(pdy)]] : [[0, Math.sign(pdy)], [Math.sign(pdx), 0]])
          : [[Math.sign(pdx), 0], [0, Math.sign(pdy)], [Math.sign(pdy), 0], [Math.sign(pdx), 0]];
        order = cands.concat(dirs.filter(d => !cands.includes(d)));
      } else {
        // wander: rotate by anim
        order = dirs.slice(e.tick % 4).concat(dirs.slice(0, e.tick % 4));
      }
      // slime moves every other tick
      if (def.ai === 'slime' && e.tick % 2 === 1) continue;
      for (const [dx, dy] of order) {
        if (!dx && !dy) continue;
        const nx = e.x + dx, ny = e.y + dy;
        if (!passable(s, nx, ny, false)) continue;
        // don't step onto player unless killing? contact kills player anyway
        e.x = nx; e.y = ny;
        // contact with player
        if (s.player.x === nx && s.player.y === ny && s.invuln <= 0 && !s.dead) hurtPlayer(s);
        break;
      }
      e.tick = (e.tick || 0) + 1;
    }
  }

  function tick(s, input) {
    s.tickN++;
    if (s.msgT > 0) s.msgT -= TICK();
    if (s.invuln > 0) s.invuln -= TICK();
    if (s.dead) return;

    // player dig move
    if (input && (input.u || input.d || input.l || input.r)) {
      const dx = (input.r ? 1 : 0) - (input.l ? 1 : 0);
      const dy = (input.d ? 1 : 0) - (input.u ? 1 : 0);
      if (dx || dy) movePlayer(s, dx, dy);
    }
    // physics: boulders then enemies (classic order)
    stepBoulders(s);
    if (!s.dead) stepEnemies(s);
    if (!s.dead && !s.dead) postMove(s);
    // remove dead enemies lazily (keep for render fade? just filter)
    s.enemies = s.enemies.filter(e => e.alive !== false);
  }

  function step(s, inputs, dt) {
    if (s.phase === 'clear') { s.clearT += dt; if (s.clearT > 1.6) nextLevel(s); return; }
    if (s.phase !== 'play') return;
    s.acc += dt;
    const T = TICK();
    while (s.acc >= T) { s.acc -= T; tick(s, inputs[0]); }
  }

  function nextLevel(s) {
    if (s.level + 1 >= DATA.levels.length) { s.phase = 'win'; return; }
    load(s, s.level + 1);
    s.phase = 'play';
  }

  function start(s, level) { s.score = 0; s.lives = 3; s.phase = 'play'; load(s, level || 0); }

  return { create, start, step, tick, load, nextLevel, tile, passable, boulderAt, enemyAt, gemAt, keyAt, exitAt, SC, parseLevel };
})();
if (typeof module !== 'undefined') module.exports = SIM;
