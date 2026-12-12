'use strict';
// Gem Burrow Digger — browser shell.
(function () {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  canvas.width = RENDER.VW; canvas.height = RENDER.VH;
  const s = SIM.create();
  const keys = {};
  let last = 0;

  addEventListener('keydown', e => {
    const k = e.key.toLowerCase();
    if (['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k)) e.preventDefault();
    if (!keys[k]) {
      if (s.phase === 'title' && k === 'enter') SIM.start(s, 0);
      else if ((s.phase === 'over' || s.phase === 'win') && k === 'enter') { s.phase = 'title'; s.score = 0; }
      else if (s.phase === 'play' && k === 'escape') { s.phase = 'title'; }
    }
    keys[k] = true;
  });
  addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });

  function frame(ts) {
    requestAnimationFrame(frame);
    if (!last) last = ts;
    const dt = Math.min(0.1, (ts - last) / 1000); last = ts;
    if (s.phase === 'play' || s.phase === 'clear') {
      SIM.step(s, [{
        u: keys['arrowup'] || keys['w'], d: keys['arrowdown'] || keys['s'],
        l: keys['arrowleft'] || keys['a'], r: keys['arrowright'] || keys['d'],
      }], dt);
    }
    RENDER.draw(ctx, s, RENDER.VW, RENDER.VH);
  }
  requestAnimationFrame(frame);
})();
