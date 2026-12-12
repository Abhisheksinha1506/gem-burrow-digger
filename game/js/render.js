'use strict';
// Gem Burrow Digger — canvas renderer.
const RENDER = (() => {
  const VW = 660, VH = 600;

  function draw(ctx, s, vw, vh) {
    ctx.fillStyle = '#0b0d12'; ctx.fillRect(0, 0, vw, vh);
    if (s.phase === 'title') return drawTitle(ctx, s, vw, vh);
    if (s.phase === 'over' || s.phase === 'win') return drawEnd(ctx, s, vw, vh);
    if (!s.terrain) return;

    const cell = Math.min((vw - 16) / s.W, (vh - 70) / s.H);
    const ox = (vw - cell * s.W) / 2, oy = 60 + (vh - 70 - cell * s.H) / 2;
    const px = x => ox + x * cell, py = y => oy + y * cell;

    // terrain
    for (let y = 0; y < s.H; y++) for (let x = 0; x < s.W; x++) {
      const t = s.terrain[y][x], X = px(x), Y = py(y);
      if (t === SIM.SC.WALL) { ctx.fillStyle = '#3a3f4a'; ctx.fillRect(X, Y, cell, cell); ctx.fillStyle = '#4d5563'; ctx.fillRect(X + 1, Y + 1, cell - 2, cell * 0.35); }
      else if (t === SIM.SC.DIRT) { ctx.fillStyle = '#6d4c2f'; ctx.fillRect(X, Y, cell, cell); ctx.fillStyle = '#7d5a38'; ctx.fillRect(X + 2, Y + 2, cell - 4, cell - 4); }
      else if (t === SIM.SC.DOOR) { ctx.fillStyle = '#2a1a4a'; ctx.fillRect(X, Y, cell, cell); ctx.strokeStyle = '#9c27b0'; ctx.strokeRect(X + 2, Y + 2, cell - 4, cell - 4); }
      else { ctx.fillStyle = '#14171f'; ctx.fillRect(X, Y, cell, cell); }
    }

    // exit marker
    if (s.exit) {
      const locked = s.needsKey && !s.hasKey;
      ctx.fillStyle = locked ? '#555' : '#69f0ae';
      ctx.font = `bold ${cell * 0.7}px monospace`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('▼', px(s.exit.x) + cell / 2, py(s.exit.y) + cell / 2 + 1);
    }

    // gems
    ctx.fillStyle = '#40c4ff';
    for (const g of s.gems) {
      if (g.taken) continue;
      const X = px(g.x) + cell / 2, Y = py(g.y) + cell / 2;
      ctx.save(); ctx.translate(X, Y); ctx.rotate(Math.PI / 4);
      ctx.fillRect(-cell * 0.16, -cell * 0.16, cell * 0.32, cell * 0.32); ctx.restore();
    }

    // boulders
    for (const b of s.boulders) {
      const X = px(b.x) + cell / 2, Y = py(b.y) + cell / 2, r = cell * 0.4;
      ctx.fillStyle = '#8d6e63'; ctx.beginPath(); ctx.arc(X, Y, r, 0, 7); ctx.fill();
      ctx.fillStyle = '#a1887f'; ctx.beginPath(); ctx.arc(X - r * 0.25, Y - r * 0.25, r * 0.45, 0, 7); ctx.fill();
      ctx.strokeStyle = '#4e342e'; ctx.lineWidth = 2; ctx.stroke();
    }

    // enemies
    for (const e of s.enemies) {
      if (e.alive === false) continue;
      const d = DATA.enemies[e.type];
      const X = px(e.x) + cell / 2, Y = py(e.y) + cell / 2 + Math.sin(e.anim * 3) * 2;
      ctx.fillStyle = d.color;
      ctx.beginPath(); ctx.arc(X, Y, cell * 0.32, 0, 7); ctx.fill();
      ctx.fillStyle = '#000';
      ctx.beginPath(); ctx.arc(X - cell * 0.1, Y - cell * 0.06, cell * 0.05, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(X + cell * 0.1, Y - cell * 0.06, cell * 0.05, 0, 7); ctx.fill();
      if (e.type === 'B') { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(X - cell * 0.28, Y - cell * 0.18, cell * 0.16, cell * 0.1, -0.6, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(X + cell * 0.28, Y - cell * 0.18, cell * 0.16, cell * 0.1, 0.6, 0, 7); ctx.fill(); }
      if (e.type === 'F') { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(X + cell * 0.3, Y); ctx.lineTo(X + cell * 0.5, Y - cell * 0.15); ctx.lineTo(X + cell * 0.5, Y + cell * 0.15); ctx.fill(); }
    }

    // player
    if (s.player && s.invuln <= 0 || (s.player && s.invuln > 0 && ((s.invuln * 10) | 0) % 2 === 0)) {
      const X = px(s.player.x) + cell / 2, Y = py(s.player.y) + cell / 2;
      ctx.fillStyle = '#ffeb3b';
      ctx.beginPath(); ctx.arc(X, Y, cell * 0.3, 0, 7); ctx.fill();
      ctx.fillStyle = '#000';
      ctx.beginPath(); ctx.arc(X - cell * 0.08, Y - cell * 0.05, cell * 0.045, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(X + cell * 0.08, Y - cell * 0.05, cell * 0.045, 0, 7); ctx.fill();
    }

    // HUD
    ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillRect(0, 0, vw, 46);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 15px monospace'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ctx.fillText(`LEVEL ${s.level + 1}/${DATA.levels.length}`, 12, 20);
    ctx.fillText(`SCORE ${s.score}`, 12, 38);
    ctx.fillText(`LIVES ${s.lives}`, vw - 90, 20);
    ctx.fillText(`${s.gems.filter(g => g.taken).length}/${s.gems.length} gems`, vw - 160, 38);
    if (s.hasKey) { ctx.fillStyle = '#ffd54f'; ctx.fillText('KEY', vw / 2, 20); }
    if (s.msgT > 0) { ctx.fillStyle = '#ffd54f'; ctx.font = 'bold 16px monospace'; ctx.textAlign = 'center'; ctx.fillText(s.msg, vw / 2, vh - 12); }
    // clear overlay
    if (s.phase === 'clear') { ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(0, 0, vw, vh); ctx.fillStyle = '#69f0ae'; ctx.font = 'bold 30px monospace'; ctx.textAlign = 'center'; ctx.fillText('LEVEL CLEAR!', vw / 2, vh / 2); }
  }

  function drawTitle(ctx, s, vw, vh) {
    ctx.fillStyle = '#0b0d12'; ctx.fillRect(0, 0, vw, vh);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#8d6e63'; ctx.font = 'bold 42px monospace';
    ctx.fillText('GEM BURROW DIGGER', vw / 2, vh / 2 - 70);
    ctx.fillStyle = '#69f0ae'; ctx.font = 'bold 20px monospace';
    ctx.fillText('SIX CAVES', vw / 2, vh / 2 - 40);
    ctx.fillStyle = '#999'; ctx.font = '15px monospace';
    ctx.fillText('Dig deep. Mind the boulders.', vw / 2, vh / 2 - 8);
    ctx.fillText('ARROWS/WASD move · dig dirt · push boulders · reach the exit', vw / 2, vh / 2 + 22);
    ctx.fillStyle = '#666'; ctx.font = '14px monospace';
    ctx.fillText('ENTER start · gems +50 · crushed foes +1000', vw / 2, vh / 2 + 50);
    ctx.fillText(`high score: ${s.score || 0}`, vw / 2, vh - 40);
  }
  function drawEnd(ctx, s, vw, vh) {
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, vw, vh);
    ctx.textAlign = 'center';
    ctx.fillStyle = s.phase === 'win' ? '#ffd54f' : '#ef5350';
    ctx.font = 'bold 34px monospace';
    ctx.fillText(s.phase === 'win' ? 'YOU WIN!' : 'GAME OVER', vw / 2, vh / 2 - 30);
    ctx.fillStyle = '#fff'; ctx.font = '18px monospace';
    ctx.fillText(`SCORE ${s.score} — reached level ${s.level + 1}`, vw / 2, vh / 2 + 10);
    ctx.fillText('ENTER — title', vw / 2, vh / 2 + 44);
  }

  return { draw, VW, VH };
})();
