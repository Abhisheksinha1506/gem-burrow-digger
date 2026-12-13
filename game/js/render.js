'use strict';
// Gem Burrow Digger — canvas renderer.
// Boulder-Bob-style cave digger: layered rock, textured dirt,
// glowing gems, animated critters (butterfly/fish/slime), helmet
// lamp on the miner, exit portal, styled HUD + screens.
const RENDER = (() => {
  const VW = 660, VH = 600;
  const FX = (typeof window !== 'undefined' ? window.FX : require('./fx.js'));
  let T = 0;

  function tileCol(t, x, y) {
    // deterministic per-tile variation
    const v = ((x * 73 + y * 151) % 17) / 17;
    return v;
  }

  function draw(ctx, s, vw, vh) {
    T += 1 / 60;
    ctx.fillStyle = '#0b0d12'; ctx.fillRect(0, 0, vw, vh);
    if (s.phase === 'title') return drawTitle(ctx, s, vw, vh);
    if (s.phase === 'over' || s.phase === 'win') return drawEnd(ctx, s, vw, vh);
    if (!s.terrain) return;

    const cell = Math.min((vw - 16) / s.W, (vh - 70) / s.H);
    const ox = (vw - cell * s.W) / 2, oy = 60 + (vh - 70 - cell * s.H) / 2;
    const px = x => ox + x * cell, py = y => oy + y * cell;

    // ---- terrain ----
    for (let y = 0; y < s.H; y++) for (let x = 0; x < s.W; x++) {
      const t = s.terrain[y][x], X = px(x), Y = py(y), v = tileCol(t, x, y);
      if (t === SIM.SC.WALL) {
        // rock: dark base + top highlight + speckles
        ctx.fillStyle = '#2e3340'; ctx.fillRect(X, Y, cell, cell);
        ctx.fillStyle = `rgb(${52 + v * 20 | 0},${58 + v * 20 | 0},${74 + v * 22 | 0})`;
        ctx.fillRect(X, Y, cell, cell * 0.4);
        ctx.fillStyle = 'rgba(0,0,0,0.25)';
        ctx.fillRect(X, Y + cell * 0.4, cell, cell * 0.6);
        // cracks/speckles
        ctx.fillStyle = `rgba(140,150,180,${0.15 + v * 0.15})`;
        ctx.fillRect(X + cell * (0.2 + v * 0.5), Y + cell * (0.15 + v * 0.6), cell * 0.12, cell * 0.12);
      } else if (t === SIM.SC.DIRT) {
        // dirt: brown with pebble texture
        ctx.fillStyle = `rgb(${104 + v * 14 | 0},${72 + v * 10 | 0},${44 + v * 8 | 0})`;
        ctx.fillRect(X, Y, cell, cell);
        ctx.fillStyle = 'rgba(0,0,0,0.18)';
        ctx.fillRect(X + 2, Y + cell * 0.6, cell - 4, cell * 0.4);
        ctx.fillStyle = 'rgba(255,220,170,0.15)';
        ctx.fillRect(X + cell * 0.25, Y + cell * 0.2, cell * 0.18, cell * 0.1);
        ctx.fillRect(X + cell * 0.6, Y + cell * 0.55, cell * 0.14, cell * 0.1);
      } else if (t === SIM.SC.DOOR) {
        // locked door: purple portal frame
        const pulse = 0.5 + 0.5 * Math.sin(T * 3 + x + y);
        ctx.fillStyle = '#241a38'; ctx.fillRect(X, Y, cell, cell);
        FX.glow(ctx, X + cell / 2, Y + cell / 2, cell * 0.7, '#b060ff', 0.25 + pulse * 0.2);
        ctx.strokeStyle = '#9c4dff'; ctx.lineWidth = 2;
        ctx.strokeRect(X + 2, Y + 2, cell - 4, cell - 4);
        ctx.strokeStyle = `rgba(200,140,255,${0.4 + pulse * 0.4})`;
        ctx.strokeRect(X + 5, Y + 5, cell - 10, cell - 10);
      } else {
        // carved floor: dark cave with subtle floor glow
        ctx.fillStyle = '#14171f'; ctx.fillRect(X, Y, cell, cell);
        ctx.fillStyle = 'rgba(120,160,255,0.04)';
        ctx.fillRect(X, Y + cell * 0.7, cell, cell * 0.3);
      }
    }

    // cave edge shadow (inner glow frame)
    const eg = ctx.createRadialGradient(ox + (cell * s.W) / 2, oy + (cell * s.H) / 2, cell * s.H * 0.2, ox + (cell * s.W) / 2, oy + (cell * s.H) / 2, cell * s.W * 0.55);
    eg.addColorStop(0, 'rgba(0,0,0,0)'); eg.addColorStop(1, 'rgba(0,0,0,0.4)');
    ctx.fillStyle = eg; ctx.fillRect(ox, oy, cell * s.W, cell * s.H);

    // ---- exit portal ----
    if (s.exit) {
      const locked = s.needsKey && !s.hasKey;
      const X = px(s.exit.x) + cell / 2, Y = py(s.exit.y) + cell / 2;
      const pulse = 0.6 + 0.4 * Math.sin(T * 4);
      if (!locked) {
        FX.glow(ctx, X, Y, cell * 1.4, '#69f0ae', 0.5 * pulse);
        const pg = ctx.createRadialGradient(X, Y, 2, X, Y, cell * 0.8);
        pg.addColorStop(0, 'rgba(200,255,220,0.9)'); pg.addColorStop(1, 'rgba(60,200,120,0.1)');
        ctx.fillStyle = pg;
        ctx.beginPath(); ctx.arc(X, Y, cell * 0.75, 0, 7); ctx.fill();
      }
      ctx.fillStyle = locked ? '#555' : '#69f0ae';
      ctx.font = `bold ${cell * 0.7}px monospace`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('▼', X, Y + 1);
      if (locked) {
        ctx.fillStyle = '#ffd54f';
        ctx.font = `bold ${cell * 0.45}px monospace`;
        ctx.fillText('🔒', X, Y - cell * 0.55);
      }
    }

    // ---- gems ----
    for (const g of s.gems) {
      if (g.taken) continue;
      const X = px(g.x) + cell / 2, Y = py(g.y) + cell / 2 + Math.sin(T * 3 + g.x * 2 + g.y) * 1.5;
      const tw = 0.7 + 0.3 * Math.sin(T * 5 + g.x);
      FX.glow(ctx, X, Y, cell * 0.55, '#40c4ff', 0.4 * tw);
      ctx.save(); ctx.translate(X, Y); ctx.rotate(Math.PI / 4 + Math.sin(T * 2 + g.y) * 0.2);
      const r = cell * 0.17;
      const gg = ctx.createLinearGradient(-r, -r, r, r);
      gg.addColorStop(0, '#b3e5fc'); gg.addColorStop(0.5, '#40c4ff'); gg.addColorStop(1, '#0288d1');
      ctx.fillStyle = gg;
      ctx.fillRect(-r, -r, r * 2, r * 2);
      ctx.strokeStyle = '#e1f5fe'; ctx.lineWidth = 1; ctx.strokeRect(-r, -r, r * 2, r * 2);
      ctx.restore();
    }

    // ---- boulders ----
    for (const b of s.boulders) {
      const X = px(b.x) + cell / 2, Y = py(b.y) + cell / 2, r = cell * 0.42;
      const g = ctx.createRadialGradient(X - r * 0.3, Y - r * 0.35, r * 0.1, X, Y, r);
      g.addColorStop(0, '#a1887f'); g.addColorStop(1, '#6d4c41');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(X, Y, r, 0, 7); ctx.fill();
      // facets
      ctx.strokeStyle = 'rgba(60,35,25,0.5)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(X - r * 0.5, Y - r * 0.2); ctx.lineTo(X + r * 0.1, Y - r * 0.5); ctx.lineTo(X + r * 0.5, Y + r * 0.1); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(X - r * 0.3, Y + r * 0.5); ctx.lineTo(X + r * 0.2, Y + r * 0.3); ctx.stroke();
      // highlight
      ctx.fillStyle = 'rgba(255,255,255,0.2)';
      ctx.beginPath(); ctx.arc(X - r * 0.3, Y - r * 0.35, r * 0.3, 0, 7); ctx.fill();
      ctx.strokeStyle = '#4e342e'; ctx.lineWidth = 2; ctx.stroke();
    }

    // ---- enemies ----
    for (const e of s.enemies) {
      if (e.alive === false) continue;
      const d = DATA.enemies[e.type];
      const X = px(e.x) + cell / 2, Y = py(e.y) + cell / 2 + Math.sin(e.anim * 3) * 2;
      const r = cell * 0.3;
      // shadow
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.beginPath(); ctx.ellipse(X, Y + r * 0.7, r * 0.9, r * 0.35, 0, 0, 7); ctx.fill();
      ctx.save(); ctx.translate(X, Y);
      if (e.type === 'B') {
        // butterfly: two wing pairs flapping
        const flap = Math.abs(Math.sin(e.anim * 12)) * 0.8 + 0.2;
        ctx.fillStyle = d.color;
        for (const s of [-1, 1]) {
          ctx.save(); ctx.scale(s * flap, 1);
          ctx.beginPath(); ctx.ellipse(r * 0.8, -r * 0.2, r * 0.75, r * 0.5, -0.4, 0, 7); ctx.fill();
          ctx.beginPath(); ctx.ellipse(r * 0.7, r * 0.3, r * 0.55, r * 0.35, 0.4, 0, 7); ctx.fill();
          ctx.restore();
        }
        ctx.fillStyle = '#5d4037';
        ctx.beginPath(); ctx.ellipse(0, 0, r * 0.15, r * 0.55, 0, 0, 7); ctx.fill();
        // antennae
        ctx.strokeStyle = '#5d4037'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(-2, -r * 0.5); ctx.quadraticCurveTo(-6, -r * 0.9, -8, -r); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(2, -r * 0.5); ctx.quadraticCurveTo(6, -r * 0.9, 8, -r); ctx.stroke();
      } else if (e.type === 'F') {
        // fish: body + tail fin wiggle + eye
        const wig = Math.sin(e.anim * 8) * 0.4;
        ctx.fillStyle = d.color;
        ctx.beginPath(); ctx.ellipse(0, 0, r * 0.9, r * 0.55, 0, 0, 7); ctx.fill();
        // tail
        ctx.save(); ctx.translate(-r * 0.9, 0); ctx.rotate(wig);
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-r * 0.6, -r * 0.45); ctx.lineTo(-r * 0.6, r * 0.45); ctx.fill();
        ctx.restore();
        // fin
        ctx.beginPath(); ctx.moveTo(0, -r * 0.5); ctx.quadraticCurveTo(r * 0.2, -r * 0.9, r * 0.4, -r * 0.4); ctx.fill();
        // scales
        ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(-r * 0.2, -r * 0.1, r * 0.3, Math.PI * 0.8, Math.PI * 1.4); ctx.stroke();
        ctx.beginPath(); ctx.arc(r * 0.2, r * 0.1, r * 0.25, Math.PI * 0.2, Math.PI * 0.7); ctx.stroke();
        // eye
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(r * 0.45, -r * 0.12, r * 0.16, 0, 7); ctx.fill();
        ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(r * 0.48, -r * 0.12, r * 0.08, 0, 7); ctx.fill();
      } else if (e.type === 'S') {
        // slime: blob with wobble + eyes
        const wob = 1 + Math.sin(e.anim * 6) * 0.12;
        ctx.scale(1 / wob, wob);
        ctx.fillStyle = d.color;
        ctx.beginPath();
        ctx.moveTo(-r, r * 0.6);
        ctx.quadraticCurveTo(-r * 1.1, -r * 0.4, 0, -r);
        ctx.quadraticCurveTo(r * 1.1, -r * 0.4, r, r * 0.6);
        ctx.quadraticCurveTo(r * 0.5, r * 0.9, 0, r * 0.8);
        ctx.quadraticCurveTo(-r * 0.5, r * 0.9, -r, r * 0.6);
        ctx.fill();
        // highlight
        ctx.fillStyle = 'rgba(255,255,255,0.35)';
        ctx.beginPath(); ctx.ellipse(-r * 0.3, -r * 0.3, r * 0.3, r * 0.15, -0.5, 0, 7); ctx.fill();
        // eyes
        ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.arc(-r * 0.25, -r * 0.05, r * 0.18, 0, 7); ctx.fill();
        ctx.beginPath(); ctx.arc(r * 0.25, -r * 0.05, r * 0.18, 0, 7); ctx.fill();
        ctx.fillStyle = '#1a3a10';
        ctx.beginPath(); ctx.arc(-r * 0.22, -r * 0.05, r * 0.09, 0, 7); ctx.fill();
        ctx.beginPath(); ctx.arc(r * 0.28, -r * 0.05, r * 0.09, 0, 7); ctx.fill();
      }
      ctx.restore();
    }

    // ---- player: miner with helmet lamp ----
    if (s.player && (s.invuln <= 0 || ((s.invuln * 10) | 0) % 2 === 0)) {
      const X = px(s.player.x) + cell / 2, Y = py(s.player.y) + cell / 2;
      const r = cell * 0.3;
      // helmet lamp glow
      const lg = 0.5 + 0.15 * Math.sin(T * 4);
      FX.glow(ctx, X, Y - r * 0.6, cell * 0.9, '#ffe9a0', 0.3 * lg);
      // shadow
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.beginPath(); ctx.ellipse(X, Y + r * 0.8, r * 0.9, r * 0.3, 0, 0, 7); ctx.fill();
      ctx.save(); ctx.translate(X, Y);
      // body (overalls)
      ctx.fillStyle = '#3a6ab0';
      ctx.beginPath(); ctx.ellipse(0, r * 0.15, r * 0.75, r * 0.6, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#2a4a80';
      ctx.fillRect(-r * 0.75, r * 0.1, r * 0.3, r * 0.5);
      ctx.fillRect(r * 0.45, r * 0.1, r * 0.3, r * 0.5);
      // head
      ctx.fillStyle = '#f0c8a0';
      ctx.beginPath(); ctx.arc(0, -r * 0.5, r * 0.42, 0, 7); ctx.fill();
      // helmet
      ctx.fillStyle = '#ffd54f';
      ctx.beginPath(); ctx.arc(0, -r * 0.58, r * 0.48, Math.PI, 0); ctx.fill();
      ctx.fillRect(-r * 0.5, -r * 0.6, r, r * 0.12);
      // lamp
      FX.glow(ctx, 0, -r * 0.68, r * 0.35, '#fff8d0', 0.9);
      ctx.fillStyle = '#fff8d0'; ctx.beginPath(); ctx.arc(0, -r * 0.68, r * 0.12, 0, 7); ctx.fill();
      // eyes
      ctx.fillStyle = '#2a2a2a';
      ctx.beginPath(); ctx.arc(-r * 0.15, -r * 0.48, r * 0.06, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(r * 0.15, -r * 0.48, r * 0.06, 0, 7); ctx.fill();
      // pickaxe on back
      ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-r * 0.7, -r * 0.3); ctx.lineTo(-r * 0.9, r * 0.4); ctx.stroke();
      ctx.strokeStyle = '#9aa0b0'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-r * 1.05, -r * 0.15); ctx.lineTo(-r * 0.75, r * 0.05); ctx.stroke();
      ctx.restore();
    }

    // ---- HUD ----
    FX.panel(ctx, 8, 6, vw - 16, 48, { radius: 10, fill: 'rgba(8,10,16,0.9)', border: 'rgba(255,213,79,0.35)' });
    FX.text(ctx, `LEVEL ${s.level + 1}/${DATA.levels.length}`, 18, 22, 14, '#ffd54f', { align: 'left', bold: true });
    FX.text(ctx, `SCORE ${s.score}`, 18, 40, 12, '#c8d4e8', { align: 'left' });
    // lives as helmet icons
    for (let i = 0; i < s.lives; i++) {
      ctx.fillStyle = '#ffd54f';
      ctx.beginPath(); ctx.arc(vw - 30 - i * 22, 30, 7, Math.PI, 0); ctx.fill();
      ctx.fillRect(vw - 37 - i * 22, 30, 14, 4);
    }
    FX.text(ctx, `${s.gems.filter(g => g.taken).length}/${s.gems.length} gems`, vw - 18, 44, 11, '#80d8ff', { align: 'right' });
    if (s.hasKey) {
      FX.glow(ctx, vw / 2, 30, 16, '#ffd54f', 0.7);
      ctx.fillStyle = '#ffd54f';
      ctx.beginPath(); ctx.arc(vw / 2, 30, 7, 0, 7); ctx.fill();
      ctx.strokeStyle = '#8a6a10'; ctx.lineWidth = 1.5; ctx.stroke();
    }
    if (s.msgT > 0) {
      FX.panel(ctx, vw / 2 - 160, vh - 42, 320, 30, { radius: 8, fill: 'rgba(8,10,16,0.9)', border: '#ffd54f' });
      FX.text(ctx, s.msg, vw / 2, vh - 27, 14, '#ffd54f', { bold: true });
    }
    if (s.phase === 'clear') {
      ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(0, 0, vw, vh);
      FX.panel(ctx, vw / 2 - 160, vh / 2 - 60, 320, 120, { radius: 16, fill: 'rgba(10,20,14,0.95)', border: '#69f0ae' });
      FX.text(ctx, 'LEVEL CLEAR!', vw / 2, vh / 2 - 22, 30, '#69f0ae', { bold: true });
      FX.text(ctx, `+${DATA.scores.levelBonus} bonus`, vw / 2, vh / 2 + 14, 15, '#c8d4e8');
      FX.text(ctx, 'dig on…', vw / 2, vh / 2 + 40, 12, '#7a9a88');
    }
    FX.vignette(ctx, vw, vh, 0.35);
  }

  function drawTitle(ctx, s, vw, vh) {
    // cave mouth backdrop
    const g = ctx.createRadialGradient(vw / 2, vh * 0.55, 60, vw / 2, vh * 0.55, vw * 0.6);
    g.addColorStop(0, '#3a2a18'); g.addColorStop(0.5, '#1a120c'); g.addColorStop(1, '#0b0d12');
    ctx.fillStyle = g; ctx.fillRect(0, 0, vw, vh);
    // stalactites
    ctx.fillStyle = '#1a120c';
    for (let i = 0; i < 8; i++) {
      const x = i * vw / 7 + 20, h = 40 + (i % 3) * 30;
      ctx.beginPath(); ctx.moveTo(x - 20, 0); ctx.lineTo(x, h); ctx.lineTo(x + 20, 0); ctx.fill();
    }
    // glowing gems scattered
    for (const [gx, gy, c] of [[0.2, 0.7, '#40c4ff'], [0.8, 0.65, '#e040fb'], [0.15, 0.5, '#69f0ae'], [0.85, 0.45, '#ffd54f']]) {
      FX.glow(ctx, vw * gx, vh * gy, 20, c, 0.5);
      ctx.fillStyle = c;
      ctx.save(); ctx.translate(vw * gx, vh * gy); ctx.rotate(Math.PI / 4);
      ctx.fillRect(-6, -6, 12, 12); ctx.restore();
    }
    FX.text(ctx, 'GEM BURROW DIGGER', vw / 2, vh / 2 - 80, 44, '#ffd54f', { bold: true, stroke: true, strokeColor: 'rgba(0,0,0,0.8)' });
    FX.text(ctx, 'SIX CAVES', vw / 2, vh / 2 - 48, 20, '#69f0ae', { bold: true });
    FX.text(ctx, 'Dig deep. Mind the boulders.', vw / 2, vh / 2 - 14, 16, '#c8b89a');
    FX.text(ctx, 'ARROWS/WASD move · dig dirt · push boulders · reach the exit', vw / 2, vh / 2 + 16, 14, '#9a8a70');
    FX.text(ctx, 'ENTER start · gems +50 · crushed foes +1000', vw / 2, vh / 2 + 44, 13, '#7a8a80');
    FX.text(ctx, `high score: ${s.score || 0}`, vw / 2, vh - 44, 13, '#5a6a60');
    FX.vignette(ctx, vw, vh, 0.5);
  }

  function drawEnd(ctx, s, vw, vh) {
    const win = s.phase === 'win';
    FX.panel(ctx, vw / 2 - 220, vh / 2 - 100, 440, 200, { radius: 18, fill: 'rgba(8,10,14,0.95)', border: win ? '#ffd54f' : '#ef5350' });
    FX.text(ctx, win ? 'YOU WIN!' : 'GAME OVER', vw / 2, vh / 2 - 56, 38, win ? '#ffd54f' : '#ef5350', { bold: true });
    FX.text(ctx, `SCORE ${s.score} — reached level ${s.level + 1}`, vw / 2, vh / 2 - 10, 18, '#eef2fa');
    FX.text(ctx, win ? 'Every cave plundered!' : 'The burrow claims another miner…', vw / 2, vh / 2 + 22, 13, '#9ab0a0');
    FX.text(ctx, 'ENTER — title', vw / 2, vh / 2 + 66, 15, '#ffd54f', { bold: true });
    FX.vignette(ctx, vw, vh, 0.5);
  }

  return { draw, VW, VH };
})();
if (typeof module !== 'undefined') module.exports = RENDER;
