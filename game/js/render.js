'use strict';
// Gem Burrow Digger — canvas renderer: a lamp-lit cave seen in cross-section.
const RENDER = (() => {
  const VW = 660, VH = 600, TAU = FX.TAU, C = 48, OY = 86; // stage size, cell size, top of the cave
  const FONT = "'Arial Rounded MT Bold','Trebuchet MS',sans-serif", INK = '#1a1018';
  // Each cave has its own soil (light, dark), rock and crystal glow.
  const CAVES = [
    { soil: ['#b5763f', '#8a5229'], rock: ['#7c7f96', '#454860'], back: ['#33253a', '#1a1222'], gem: '#4fe0ff' },
    { soil: ['#8f8a3e', '#62622a'], rock: ['#6f8c78', '#3a5448'], back: ['#1f3230', '#101c1e'], gem: '#7dff9a' },
    { soil: ['#a85a5c', '#783a48'], rock: ['#8a7490', '#4e3e5c'], back: ['#3a1e34', '#1e0f20'], gem: '#ff8ad0' },
    { soil: ['#6c7cae', '#465684'], rock: ['#8ea6c0', '#4c6280'], back: ['#1e2a4a', '#0f162c'], gem: '#9ac4ff' },
    { soil: ['#b8803a', '#865022'], rock: ['#9a7460', '#5c3e38'], back: ['#40241c', '#220f10'], gem: '#ffd04a' },
    { soil: ['#7e5c9e', '#553a76'], rock: ['#7478a8', '#40426e'], back: ['#2a1e4a', '#140e28'], gem: '#c69aff' },
  ];
  let prev = null, shake = 0, face = 1, dig = 0;

  // ---------- cave pieces ----------
  function rock(g, x, y, L, q) { // one wall cell
    g.fillStyle = L.rock[1]; g.fillRect(x - 0.5, y - 0.5, C + 1, C + 1);
    for (let i = 0; i < 4; i++) { const a = x + (i % 2) * 24 + 2, b = y + (i > 1 ? 24 : 0) + 2, w = 20, d = FX.rnd(q * 9 + i) * 4; FX.poly(g, [a + d, b, a + w - 2, b + d, a + w, b + w - d, a + 4, b + w, a, b + 8]); g.fillStyle = FX.fade(g, 0, b, 0, b + w, L.rock); g.fill(); g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 2; g.beginPath(); g.moveTo(a + 2, b + 8); g.lineTo(a + d + 1, b + 2); g.lineTo(a + w - 3, b + d + 1); g.stroke(); }
  }
  function crystal(g, x, y, s, color) { FX.glow(g, x, y - 10 * s, 46 * s, color, 0.6); for (const [a, h, w] of [[-0.6, 20, 5], [0.55, 18, 5], [0, 30, 6]]) { g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); FX.poly(g, [-w, 0, -w, -h + 6, 0, -h, w, -h + 6, w, 0]); FX.ink(g, color, 2, INK); FX.poly(g, [-w, 0, -w, -h + 6, 0, -h, -1, 0]); g.fillStyle = 'rgba(255,255,255,.45)'; g.fill(); g.restore(); } }
  function cavern(g, w, h, v, L, k) { // backdrop behind and around the level
    g.fillStyle = FX.fade(g, 0, 0, 0, h, L.back); g.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,.025)' : 'rgba(0,0,0,.14)'; const x = FX.rnd(i + k) * w, y = FX.rnd(i + 40) * h, r = 20 + FX.rnd(i + 3) * 60; FX.poly(g, [x - r, y, x - r * 0.4, y - r * 0.6, x + r * 0.6, y - r * 0.5, x + r, y + r * 0.2, x, y + r * 0.6]); g.fill(); }
    for (const up of [0, 1]) for (let x = -20, i = 0; x < w + 40; i++) { const q = FX.rnd(i + up * 60 + k), W = 34 + q * 50, H = 30 + FX.rnd(i + 9 + up) * 86; FX.poly(g, up ? [x, 0, x + W * 0.45, H, x + W, 0] : [x, h, x + W * 0.5, h - H, x + W, h]); g.fillStyle = L.rock[1]; g.fill(); FX.poly(g, up ? [x + 4, 0, x + W * 0.42, H - 8, x + W * 0.5, 0] : [x + 4, h, x + W * 0.47, h - H + 8, x + W * 0.5, h]); g.fillStyle = 'rgba(255,255,255,.08)'; g.fill(); x += W * 0.8; }
    for (let i = 0; i < 9; i++) crystal(g, FX.rnd(i * 3 + k) * w, i % 2 ? h - 4 : h * (0.25 + FX.rnd(i + k) * 0.6), 0.7 + FX.rnd(i) * 0.9, L.gem);
  }
  function soil(ctx, s, x, y, X, Y, L) {
    const open = (a, b) => SIM.tile(s, a, b) !== SIM.SC.DIRT && SIM.tile(s, a, b) !== SIM.SC.WALL, q = FX.rnd(x * 7 + y * 31), u = open(x, y - 1), d = open(x, y + 1), l = open(x - 1, y), r = open(x + 1, y);
    ctx.fillStyle = L.soil[1]; ctx.beginPath(); ctx.roundRect(X - 0.5, Y - 0.5, C + 1, C + 1, [u && l ? 15 : 0, u && r ? 15 : 0, d && r ? 15 : 0, d && l ? 15 : 0]); ctx.fill(); ctx.save(); ctx.clip(); ctx.fillStyle = L.soil[0]; ctx.globalAlpha = 0.75;
    for (let i = 0; i < 5; i++) { FX.disc(ctx, X + FX.rnd(q * 50 + i) * C, Y + FX.rnd(q * 90 + i) * C, 5 + FX.rnd(i + q) * 8, 4 + FX.rnd(i + q * 3) * 5); ctx.fill(); } ctx.globalAlpha = 1; ctx.fillStyle = 'rgba(0,0,0,.25)'; for (let i = 0; i < 4; i++) { FX.disc(ctx, X + FX.rnd(q * 20 + i) * C, Y + FX.rnd(q * 70 + i) * C, 2.4, 1.8); ctx.fill(); }
    if ((x * 5 + y * 3) % 17 === 4) { ctx.strokeStyle = '#fff0d0'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(X + 16, Y + 30); ctx.lineTo(X + 30, Y + 20); ctx.stroke(); ctx.fillStyle = '#fff0d0'; for (const [a, b] of [[14, 28], [17, 33], [29, 17], [33, 21]]) { FX.disc(ctx, X + a, Y + b, 3); ctx.fill(); } }
    if (u) { ctx.fillStyle = 'rgba(255,235,190,.5)'; ctx.fillRect(X, Y, C, 5); } if (d) { ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(X, Y + C - 7, C, 7); } if (l) { ctx.fillStyle = 'rgba(255,235,190,.22)'; ctx.fillRect(X, Y, 4, C); } if (r) { ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(X + C - 5, Y, 5, C); } ctx.restore();
  }
  function door(ctx, x, y, t) { FX.box(ctx, x - 22, y - 24, 44, 48, 6); FX.ink(ctx, FX.fade(ctx, x - 22, 0, x + 22, 0, ['#a0643a', '#6a3a24']), 2.5, INK); ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.lineWidth = 2; for (const d of [-8, 7]) { ctx.beginPath(); ctx.moveTo(x + d, y - 22); ctx.lineTo(x + d, y + 22); ctx.stroke(); } for (const d of [-14, 12]) { FX.box(ctx, x - 23, y + d - 4, 46, 8, 2); FX.ink(ctx, '#8a90a8', 2, INK); } FX.glow(ctx, x, y, 30, '#ffc83a', 0.5 + Math.sin(t * 4) * 0.2); FX.disc(ctx, x, y - 1, 9); FX.ink(ctx, '#ffc83a', 2, INK); ctx.fillStyle = INK; FX.disc(ctx, x, y - 3, 3); ctx.fill(); ctx.fillRect(x - 1.5, y - 2, 3, 7); }
  function exit(ctx, x, y, t, locked) {
    if (!locked) FX.glow(ctx, x, y, 60 + Math.sin(t * 3) * 6, '#8affa0', 0.8); ctx.beginPath(); ctx.moveTo(x - 20, y + 24); ctx.lineTo(x - 20, y - 4); ctx.arc(x, y - 4, 20, Math.PI, 0); ctx.lineTo(x + 20, y + 24); ctx.closePath(); FX.ink(ctx, locked ? '#241c30' : FX.fade(ctx, 0, y - 24, 0, y + 24, ['#f4ffd8', '#7ae88a', '#2a9a68']), 2, INK);
    if (locked) { ctx.strokeStyle = '#8a90a8'; ctx.lineWidth = 4; for (const d of [-10, 0, 10]) { ctx.beginPath(); ctx.moveTo(x + d, y - 20); ctx.lineTo(x + d, y + 24); ctx.stroke(); } } else { ctx.strokeStyle = INK; ctx.lineWidth = 7; const ladder = () => { for (const d of [-8, 8]) { ctx.beginPath(); ctx.moveTo(x + d, y - 14); ctx.lineTo(x + d, y + 23); ctx.stroke(); } for (let i = -8; i < 22; i += 9) { ctx.beginPath(); ctx.moveTo(x - 8, y + i); ctx.lineTo(x + 8, y + i); ctx.stroke(); } }; ladder(); ctx.strokeStyle = '#d89a52'; ctx.lineWidth = 3.4; ladder(); }
    for (const d of [-1, 1]) { FX.box(ctx, x + d * 21 - 4, y - 14, 8, 38, 2); FX.ink(ctx, '#a8703c', 2, INK); } FX.box(ctx, x - 26, y - 25, 52, 9, 3); FX.ink(ctx, '#c08848', 2, INK);
  }
  function gem(ctx, x, y, t, color, s) {
    const w = Math.cos(t * 1.6 + x) * 0.25 + 0.85; FX.glow(ctx, x, y, 30 * s, color, 0.75); ctx.save(); ctx.translate(x, y); ctx.scale(s * w, s); FX.poly(ctx, [-9, -11, 9, -11, 15, -3, 0, 14, -15, -3]); FX.ink(ctx, color, 2.4, INK); FX.poly(ctx, [-9, -11, 9, -11, 6, -3, -6, -3]); ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.fill(); FX.poly(ctx, [-15, -3, -6, -3, 0, 14]); ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fill(); FX.poly(ctx, [15, -3, 6, -3, 0, 14]); ctx.fillStyle = 'rgba(0,0,40,.28)'; ctx.fill(); ctx.restore();
    const tw = (t * 0.6 + FX.rnd(x + y)) % 1; if (tw < 0.25) { const r = Math.sin(tw * 4 * Math.PI) * 9; FX.poly(ctx, [x + 8, y - 8 - r, x + 10, y - 10, x + 8 + r, y - 8, x + 10, y - 6, x + 8, y - 8 + r, x + 6, y - 6, x + 8 - r, y - 8, x + 6, y - 10]); ctx.fillStyle = '#fff'; ctx.fill(); }
  }
  function key(ctx, x, y, t) { const b = Math.sin(t * 3) * 3; FX.glow(ctx, x, y + b, 36, '#ffd24a', 0.9); for (const [c, w] of [[INK, 10], ['#ffd24a', 5.5]]) { ctx.strokeStyle = c; ctx.lineWidth = w; FX.disc(ctx, x - 8, y + b, 7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x - 1, y + b); ctx.lineTo(x + 16, y + b); ctx.moveTo(x + 15, y + b); ctx.lineTo(x + 15, y + 7 + b); ctx.moveTo(x + 9, y + b); ctx.lineTo(x + 9, y + 5 + b); ctx.stroke(); } }
  function boulder(ctx, x, y, rot, r) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); const p = []; for (let i = 0; i < 11; i++) { const a = i / 11 * TAU, q = r * (0.9 + FX.rnd(i * 3.1) * 0.14); p.push(Math.cos(a) * q, Math.sin(a) * q); } FX.poly(ctx, p); ctx.restore(); FX.ink(ctx, FX.fade(ctx, x - r, y - r, x + r * 0.7, y + r, ['#cdb9a6', '#8c7368', '#544048']), 2.6, INK);
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.strokeStyle = 'rgba(40,24,32,.6)'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(-r * 0.2, -r * 0.8); ctx.lineTo(0, -r * 0.3); ctx.lineTo(r * 0.35, -r * 0.1); ctx.moveTo(0, -r * 0.3); ctx.lineTo(-r * 0.4, r * 0.1); ctx.stroke(); ctx.fillStyle = 'rgba(40,24,32,.3)'; FX.disc(ctx, r * 0.3, r * 0.42, r * 0.2, r * 0.14); ctx.fill(); ctx.restore(); ctx.fillStyle = 'rgba(255,255,255,.4)'; FX.disc(ctx, x - r * 0.4, y - r * 0.5, r * 0.22, r * 0.13); ctx.fill();
  }
  function eye(ctx, x, y, r, dx) { FX.disc(ctx, x, y, r); FX.ink(ctx, '#fff', 1.5, INK); FX.disc(ctx, x + dx * r * 0.35, y + 0.5, r * 0.52); ctx.fillStyle = INK; ctx.fill(); }
  function critter(ctx, type, x, y, t, d) { // d: facing, 1 right or -1 left
    ctx.save(); ctx.translate(x, y); ctx.scale(d, 1);
    if (type === 'B') { const f = 0.45 + Math.abs(Math.sin(t * 11)) * 0.65; FX.glow(ctx, 0, 0, 34, '#ff6ab8', 0.45); for (const k of [-1, 1]) { ctx.save(); ctx.scale(k * f, 1); ctx.beginPath(); ctx.moveTo(0, -2); ctx.bezierCurveTo(8, -26, 28, -20, 22, -4); ctx.quadraticCurveTo(16, 3, 0, 1); FX.ink(ctx, FX.fade(ctx, 0, 0, 24, -14, ['#ff5aa8', '#ffc0e4']), 2, INK); ctx.beginPath(); ctx.moveTo(0, 1); ctx.bezierCurveTo(12, 0, 20, 10, 12, 18); ctx.quadraticCurveTo(4, 16, 0, 4); FX.ink(ctx, '#b86aff', 2, INK); FX.disc(ctx, 16, -11, 3.4); ctx.fillStyle = '#fff6a0'; ctx.fill(); ctx.restore(); } FX.box(ctx, -4, -9, 8, 23, 4); FX.ink(ctx, '#5a2a5c', 2, INK); ctx.strokeStyle = INK; ctx.lineWidth = 2; for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(k * 2, -10); ctx.quadraticCurveTo(k * 4, -19, k * 9, -19); ctx.stroke(); } eye(ctx, -3.2, -6, 3.4, 1); eye(ctx, 3.8, -6, 3.4, 1); }
    else if (type === 'F') { const w = Math.sin(t * 9) * 5; FX.glow(ctx, 0, 0, 32, '#3ac8ff', 0.4); FX.poly(ctx, [-10, 0, -23, -11 + w, -19, 0, -23, 11 + w]); FX.ink(ctx, '#2a78d8', 2, INK); FX.poly(ctx, [-4, -10, 4, -19, 9, -9]); FX.ink(ctx, '#2a78d8', 2, INK); ctx.beginPath(); ctx.moveTo(-13, 0); ctx.bezierCurveTo(-6, -16, 14, -16, 19, 0); ctx.bezierCurveTo(14, 15, -6, 15, -13, 0); FX.ink(ctx, FX.fade(ctx, 0, -14, 0, 14, ['#7aeaff', '#2a98e8']), 2.2, INK); ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 2; for (const k of [-6, 0]) { ctx.beginPath(); ctx.arc(k, 0, 7, -0.9, 0.9); ctx.stroke(); } eye(ctx, 10, -4, 4.6, 1); FX.poly(ctx, [8, 6, 18, 4, 16, 10, 13, 7, 11, 10]); FX.ink(ctx, '#fff', 1.3, INK); }
    else { const q = 1 + Math.sin(t * 5) * 0.09; ctx.translate(0, 18); ctx.scale(q, 2 - q); FX.glow(ctx, 0, -12, 34, '#9aff5a', 0.4); ctx.beginPath(); ctx.moveTo(-20, 0); ctx.bezierCurveTo(-21, -16, -12, -30, 0, -30); ctx.bezierCurveTo(12, -30, 21, -16, 20, 0); ctx.quadraticCurveTo(10, 4, 0, 1); ctx.quadraticCurveTo(-10, 4, -20, 0); FX.ink(ctx, FX.fade(ctx, 0, -30, 0, 0, ['#d4ff7a', '#4ab83a']), 2.2, INK); ctx.fillStyle = 'rgba(255,255,255,.65)'; FX.disc(ctx, -8, -23, 4.5, 2.6); ctx.fill(); ctx.fillStyle = 'rgba(30,110,40,.5)'; FX.disc(ctx, -10, -7, 3); ctx.fill(); FX.disc(ctx, -3, -4, 2); ctx.fill(); eye(ctx, -1, -15, 4.8, 1); eye(ctx, 10, -15, 4.8, 1); ctx.beginPath(); ctx.arc(5, -8, 4.5, 0, Math.PI); ctx.closePath(); FX.ink(ctx, '#1c5a2a', 1.4, INK); } ctx.restore();
  }
  /** Digger: a mole with a helmet lamp and pickaxe. `swing` runs 1 to 0 while digging. */
  function mole(ctx, x, y, t, d, walking, swing) {
    const s = walking ? Math.sin(t * 20) : 0; FX.shadow(ctx, x, y + 20, 17, 5, 0.4); ctx.save(); ctx.translate(x, y - Math.abs(s) * 2); ctx.scale(d, 1); for (const k of [-1, 1]) { FX.disc(ctx, k * 7 + s * k * 3, 19, 7, 4.4); FX.ink(ctx, '#ffb0a0', 2, INK); }
    ctx.beginPath(); ctx.moveTo(-15, 14); ctx.bezierCurveTo(-20, -10, -10, -20, 1, -20); ctx.bezierCurveTo(13, -20, 18, -6, 15, 14); ctx.quadraticCurveTo(0, 22, -15, 14); FX.ink(ctx, FX.fade(ctx, -14, -16, 12, 18, ['#9c7a9a', '#5c4468']), 2.4, INK); FX.box(ctx, -13.5, 3, 27, 13, 5); FX.ink(ctx, '#3a86d8', 2, INK); ctx.fillStyle = '#ffd24a'; for (const k of [-7, 7]) { FX.disc(ctx, k, 6, 1.8); ctx.fill(); }
    ctx.beginPath(); ctx.ellipse(11, -3, 10, 6.4, 0.1, 0, TAU); FX.ink(ctx, '#e8c4b4', 2, INK); FX.disc(ctx, 20, -4, 4.2); FX.ink(ctx, '#ff7a90', 2, INK); FX.poly(ctx, [12, 2, 17, 2, 16, 7, 13, 7]); FX.ink(ctx, '#fff', 1.3, INK); FX.disc(ctx, 5, -9, 2.4, 3.2); ctx.fillStyle = INK; ctx.fill(); FX.disc(ctx, 5.8, -10.2, 0.9); ctx.fillStyle = '#fff'; ctx.fill();
    ctx.beginPath(); ctx.arc(0, -12, 14, Math.PI, 0); ctx.closePath(); FX.ink(ctx, FX.fade(ctx, 0, -26, 0, -12, ['#fff0a0', '#ffac1e']), 2.2, INK); FX.box(ctx, -16, -15, 34, 5, 2.5); FX.ink(ctx, '#ffb828', 2, INK); FX.disc(ctx, 10, -20, 4.6); FX.ink(ctx, '#fffde0', 2, INK); FX.glow(ctx, 12, -20, 26, '#fff0a0', 0.8);
    ctx.translate(-2, 6); ctx.rotate(-0.9 + (1 - Math.pow(1 - swing, 2)) * 1.9 + s * 0.1); ctx.strokeStyle = INK; ctx.lineWidth = 6.5; ctx.beginPath(); ctx.moveTo(0, 4); ctx.lineTo(0, -24); ctx.stroke(); ctx.strokeStyle = '#c88a4a'; ctx.lineWidth = 3.4; ctx.stroke(); ctx.beginPath(); ctx.moveTo(-15, -18); ctx.quadraticCurveTo(0, -33, 15, -18); ctx.quadraticCurveTo(0, -24, -15, -18); FX.ink(ctx, '#cfd8ea', 2, INK); FX.disc(ctx, 0, 0, 5); FX.ink(ctx, '#ffb0a0', 2, INK); ctx.restore();
  }

  // ---------- play view ----------
  const px = (s, x) => (VW - s.W * C) / 2 + (x + 0.5) * C, py = y => OY + (y + 0.5) * C;
  function react(s, L) {
    if (!prev || prev.terrain !== s.terrain) { const died = prev && prev.level === s.level && s.lives < prev.lives; if (!died) FX.clear(); else { shake = 12; FX.burst(22, 220, { kind: 'chunk', x: prev.px, y: prev.py, life: 0.8, size: 5, color: '#8a6a8c', g: 420 }); } prev = { terrain: s.terrain, level: s.level, cells: s.terrain.map(r => r.slice()), gems: new Set(), foes: s.enemies.slice(), key: s.hasKey, rocks: s.boulders.map(b => b.y) }; }
    s.terrain.forEach((r, y) => r.forEach((c, x) => { if (prev.cells[y][x] !== c) { const d = prev.cells[y][x] === SIM.SC.DOOR; FX.burst(d ? 16 : 8, d ? 200 : 120, { kind: 'chunk', x: px(s, x), y: py(y), life: 0.5, size: 4.5, color: d ? '#b87a44' : L.soil[0], g: 420 }); if (!d) dig = 1; prev.cells[y][x] = c; } }));
    for (const g of s.gems) if (g.taken && !prev.gems.has(g)) { prev.gems.add(g); const X = px(s, g.x), Y = py(g.y); FX.burst(14, 190, { kind: 'spark', x: X, y: Y, life: 0.5, size: 4, color: L.gem }); FX.emit({ kind: 'text', str: '+' + DATA.scores.gem, x: X, y: Y - 16, vx: 0, vy: -50, life: 0.9, size: 18, color: '#fff3a0' }); }
    for (const e of prev.foes) if (e.alive === false) { const X = px(s, e.x), Y = py(e.y), c = DATA.enemies[e.type].color; shake = 8; FX.burst(18, 220, { kind: 'chunk', x: X, y: Y, life: 0.6, size: 5, color: c, g: 300 }); FX.emit({ kind: 'text', str: '+' + DATA.enemies[e.type].score, x: X, y: Y - 18, vx: 0, vy: -50, life: 1.1, size: 22, color: '#ffe27a' }); }
    if (s.hasKey && !prev.key) FX.burst(20, 220, { kind: 'spark', x: px(s, s.player.x), y: py(s.player.y), life: 0.6, size: 4, color: '#ffd24a' });
    s.boulders.forEach((b, i) => { if (b.y > prev.rocks[i]) { shake = Math.max(shake, 4); FX.burst(6, 70, { kind: 'smoke', x: px(s, b.x), y: py(b.y) + 20, life: 0.6, size: 9, grow: 18, color: '#cbb59c' }); } prev.rocks[i] = b.y; });
    prev.foes = s.enemies.slice(); prev.key = s.hasKey; prev.lives = s.lives; prev.px = px(s, s.player.x); prev.py = py(s.player.y);
  }
  function cave(ctx, v, s) {
    const L = CAVES[s.level % CAVES.length], t = v.t, left = (VW - s.W * C) / 2; react(s, L); shake = Math.max(0, shake - v.dt * 28); dig = Math.max(0, dig - v.dt * 5); ctx.save(); if (!v.calm) ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
    ctx.drawImage(FX.layer('cave' + s.level, v.w, v.h, (g, w, h) => {
      g.save(); cavern(g, w, h, v, L, s.level * 7); g.restore(); g.translate(-v.x, -v.y); g.fillStyle = 'rgba(0,0,0,.45)'; FX.box(g, left - 12, OY - 12, s.W * C + 24, s.H * C + 24, 20); g.fill(); g.fillStyle = FX.fade(g, 0, OY, 0, OY + s.H * C, L.back); g.fillRect(left, OY, s.W * C, s.H * C);
      for (let i = 0; i < 60; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,.04)' : 'rgba(0,0,0,.2)'; FX.disc(g, left + C + FX.rnd(i) * (s.W - 2) * C, OY + C + FX.rnd(i + 30) * (s.H - 2) * C, 8 + FX.rnd(i + 5) * 18, 6 + FX.rnd(i) * 9); g.fill(); }
      for (let y = 0; y < s.H; y++) for (let x = 0; x < s.W; x++) if (s.terrain[y][x] === SIM.SC.WALL) rock(g, left + x * C, OY + y * C, L, FX.rnd(x * 3 + y * 17)); g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(left + C - 1, OY + C - 1, (s.W - 2) * C + 2, (s.H - 2) * C + 2);
    }), v.x, v.y, v.w, v.h);
    if (s.exit) exit(ctx, px(s, s.exit.x), py(s.exit.y), t, s.needsKey && !s.hasKey); for (let y = 0; y < s.H; y++) for (let x = 0; x < s.W; x++) if (s.terrain[y][x] === SIM.SC.DIRT) soil(ctx, s, x, y, left + x * C, OY + y * C, L); else if (s.terrain[y][x] === SIM.SC.DOOR) door(ctx, px(s, x), py(y), t);
    for (const k of s.keys) { const [x, y] = k.split(',').map(Number); key(ctx, px(s, x), py(y), t); } for (const g of s.gems) if (!g.taken) gem(ctx, px(s, g.x), py(g.y), t, L.gem, 1);
    for (const b of s.boulders) { const f = FX.follow(b, 16, 30); boulder(ctx, px(s, f.x), py(f.y), f.x * 2.2 + f.y * 0.6 + FX.rnd(s.boulders.indexOf(b)) * 6, 22.5); }
    for (const e of s.enemies) { const m = FX.mem(e), ox = m.x; FX.follow(e, 13, 3); if (ox !== undefined && Math.abs(m.x - ox) > 0.004) m.d = m.x > ox ? 1 : -1; critter(ctx, e.type, px(s, m.x), py(m.y) + (e.type === 'S' ? 4 : Math.sin(t * 4 + e.anim * 0.02) * 2), t, m.d || 1); }
    const p = s.player, m = FX.mem(s), jump = m.lv !== s.terrain || Math.hypot((m.x || 0) - p.x, (m.y || 0) - p.y) > 3; if (jump) { m.lv = s.terrain; m.x = p.x; m.y = p.y; } const dx = p.x - m.x, dy = p.y - m.y, k = FX.ease(20); m.x += dx * k; m.y += dy * k; if (Math.abs(dx) > 0.05) face = dx > 0 ? 1 : -1; const X = px(s, m.x), Y = py(m.y);
    if (s.phase !== 'over') { mole(ctx, X, Y, t, face, Math.hypot(dx, dy) > 0.05, dig); if (s.invuln > 0) { ctx.globalAlpha = s.invuln < 2 ? 0.3 + Math.abs(Math.sin(t * 9)) * 0.6 : 0.8; FX.disc(ctx, X, Y, 28 + Math.sin(t * 4)); ctx.fillStyle = 'rgba(140,220,255,.16)'; ctx.fill(); ctx.strokeStyle = '#b8f0ff'; ctx.lineWidth = 2.5; ctx.stroke(); ctx.globalAlpha = 1; } }
    FX.particles(ctx); const g = ctx.createRadialGradient(X, Y, 120, X, Y, 430); g.addColorStop(0, 'rgba(10,4,20,0)'); g.addColorStop(1, 'rgba(10,4,20,.5)'); ctx.fillStyle = g; ctx.fillRect(v.x - 20, v.y - 20, v.w + 40, v.h + 40); ctx.restore();
  }

  // ---------- screens ----------
  const say = (ctx, str, x, y, o) => FX.text(ctx, str, x, y, Object.assign({ font: FONT, line: INK, width: 5 }, o));
  function hud(ctx, v, s) {
    const L = CAVES[s.level % CAVES.length], l = v.x + 20, r = v.x + v.w - 20, y = v.y + 34; for (let i = 0; i < s.lives; i++) { ctx.save(); ctx.translate(l + 16 + i * 38, y); ctx.scale(0.72, 0.72); mole(ctx, 0, 0, 0, 1, false, 0.25); ctx.restore(); }
    say(ctx, `Cave ${s.level + 1} of ${DATA.levels.length}`, VW / 2, y - 10, { size: 22 }); say(ctx, s.needsKey && !s.hasKey ? 'Find the key to open the exit' : 'Reach the ladder to escape', VW / 2, y + 14, { size: 14, width: 4, color: '#ffe27a' });
    say(ctx, String(s.score), r, y - 10, { size: 24, align: 'right', color: '#ffe27a' }); const str = `${s.gems.filter(g => g.taken).length} / ${s.gems.length}`; say(ctx, str, r, y + 16, { size: 16, align: 'right', width: 4 }); gem(ctx, r - 60, y + 15, v.t, L.gem, 0.62); if (s.hasKey) key(ctx, r - 110, y + 2, v.t);
    if (s.msgT > 0 && s.phase === 'play') say(ctx, s.msg === 'OUCH!' ? 'Ouch!' : s.msg.replace('GEM', 'Gem').replace('KEY! Doors open — find the exit', 'Got the key. The doors are open!'), VW / 2, VH - 16, { size: 18, color: '#ffe27a' });
    if (s.phase === 'clear') { ctx.save(); ctx.translate(VW / 2, VH / 2); ctx.rotate(-0.04); say(ctx, 'Cave cleared!', 0, 0, { size: 60, color: '#b4ffb0', width: 14 }); say(ctx, '+' + (DATA.scores.levelBonus + s.level * 500), 0, 52, { size: 30, color: '#ffe27a', width: 8 }); ctx.restore(); }
  }
  function title(ctx, v, s) {
    const t = v.t, L = CAVES[0], at = (x, y, k, f) => { ctx.save(); ctx.translate(x, y); ctx.scale(k, k); f(); ctx.restore(); };
    ctx.drawImage(FX.layer('title', v.w, v.h, (g, w, h) => {
      g.save(); cavern(g, w, h, v, L, 3); g.restore(); g.translate(-v.x, -v.y); FX.glow(g, VW / 2, 320, 420, '#ffb45a', 0.55); g.beginPath(); g.moveTo(v.x - 10, VH + 60); g.lineTo(v.x - 10, 400); for (let x = v.x; x < v.x + v.w + 60; x += 40) g.lineTo(x, 418 + Math.abs(x - VW / 2) * -0.1 + FX.rnd(x) * 16); g.lineTo(v.x + v.w + 60, VH + 60); g.closePath(); FX.ink(g, FX.fade(g, 0, 380, 0, VH, L.soil), 4, INK); g.save(); g.clip();
      for (let i = 0; i < 160; i++) { g.fillStyle = i % 3 ? 'rgba(60,24,14,.22)' : 'rgba(255,220,160,.2)'; FX.disc(g, v.x + FX.rnd(i) * v.w, 400 + FX.rnd(i + 60) * 220, 4 + FX.rnd(i + 9) * 11, 3 + FX.rnd(i + 2) * 6); g.fill(); } g.restore(); for (const [x, y, k] of [[40, 404, 1.9], [600, 400, 2.2], [-90, 390, 1.6], [760, 394, 1.7]]) crystal(g, x, y, k, L.gem);
    }), v.x, v.y, v.w, v.h);
    at(508, 330, 1, () => boulder(ctx, 0, 0, t * 0.15, 74)); at(330, 356, 3, () => mole(ctx, 0, 0, v.calm ? 0 : t * 0.4, 1, true, Math.max(0, Math.sin(t * 3)))); at(146, 376, 1.6, () => critter(ctx, 'S', 0, 0, t, 1)); at(96, 262 + Math.sin(t * 2) * 8, 1.6, () => critter(ctx, 'B', 0, 0, t, 1)); for (const [x, y, k, c] of [[206, 424, 1.5, '#4fe0ff'], [440, 430, 1.7, '#ff8ad0'], [250, 452, 1.1, '#ffd04a'], [400, 462, 1.1, '#7dff9a'], [594, 440, 1.3, '#c69aff'], [70, 446, 1.2, '#ffd04a']]) gem(ctx, x, y, t, c, k); FX.vignette(ctx, 0.6, '#0a0414');
    ctx.save(); ctx.translate(VW / 2, 112); ctx.rotate(-0.025); say(ctx, 'GEM BURROW', 0, -32, { size: 78, width: 20, color: FX.fade(ctx, 0, -66, 0, 2, ['#e4fdff', '#3ac4f4', '#2a6ad8']), line: '#142048' }); say(ctx, 'DIGGER', 0, 46, { size: 78, width: 20, color: FX.fade(ctx, 0, 12, 0, 80, ['#fff4a8', '#ff9a2a']), line: '#4a1c14' }); ctx.restore(); say(ctx, 'Dig deep. Mind the boulders.', VW / 2, 208, { size: 20 });
    say(ctx, 'Press Enter to dig', VW / 2, 516, { size: 28, color: '#ffe27a', width: 7 }); say(ctx, 'Arrows or WASD to move. Dig soil, push boulders, reach the ladder.', VW / 2, 548, { size: 15, width: 4 }); say(ctx, `Gem +${DATA.scores.gem}   Crushed creature +1000`, VW / 2, 574, { size: 15, width: 4, color: '#b8f0ff' });
  }
  function end(ctx, v, s) {
    const win = s.phase === 'win'; ctx.fillStyle = 'rgba(12,4,20,.66)'; ctx.fillRect(v.x, v.y, v.w, v.h); if (win) FX.glow(ctx, VW / 2, 250, 340, '#ffd24a', 0.5); say(ctx, win ? 'All gems home!' : 'Game over', VW / 2, 170, { size: 64, width: 14, color: win ? '#ffe27a' : '#ff9a8a' });
    ctx.save(); ctx.translate(VW / 2, 300); ctx.scale(2.6, 2.6); mole(ctx, 0, 0, win ? v.t * 0.5 : 0, 1, win, 0.2); if (!win) boulder(ctx, 38, 4, 0.4, 18); ctx.restore(); say(ctx, `Score ${s.score}`, VW / 2, 410, { size: 34 }); say(ctx, `You reached cave ${s.level + 1} of ${DATA.levels.length}`, VW / 2, 450, { size: 18 }); say(ctx, 'Enter for title', VW / 2, 500, { size: 22, color: '#ffe27a' });
  }
  function draw(ctx, s) { const v = FX.begin(ctx, VW, VH); if (s.phase === 'title' || !s.terrain) { prev = null; title(ctx, v, s); return; } cave(ctx, v, s); if (s.phase === 'over' || s.phase === 'win') end(ctx, v, s); else hud(ctx, v, s); }
  return { draw, VW, VH };
})();
