/** The game as a greybox build, with its hit areas drawn the way a developer sees them. */
window.SURVIVE_SKIN = (function () {
  var count = null, said = 0;
  return {
    home: function (w, h) { return { x: w * 0.5, y: h * 0.5 }; },
    draw: function (ctx, g) {
      if (!g.started) { ctx.clearRect(0, 0, g.width, g.height); return; }
      count = count || document.querySelector('[data-count]');
      count.textContent = g.bullets.length;
      if (g.playing && window.EDITOR) {
        if (g.time < 1) said = 0;
        if (said === 0 && g.time > 5) { said = 1; window.EDITOR.print('5 s: fans of seven'); }
        if (said === 1 && g.time > 11) { said = 2; window.EDITOR.print('11 s: walls with one gap'); }
      }
      var cell = 56, x, y, ox = (g.width / 2) % (cell * 2), oy = (g.height / 2) % (cell * 2);
      ctx.fillStyle = g.slowed ? '#2d4a63' : '#7d828c'; ctx.fillRect(0, 0, g.width, g.height);
      ctx.fillStyle = g.slowed ? '#345672' : '#888d97';
      for (y = -2; y * cell < g.height + cell * 2; y += 1) for (x = -2; x * cell < g.width + cell * 2; x += 1) if ((x + y) % 2 === 0) ctx.fillRect(ox + x * cell, oy + y * cell, cell, cell);
      var r = 5.5 * Math.max(0.8, g.unit), hit = 4 * g.unit;
      g.bullets.forEach(function (b) {
        ctx.strokeStyle = g.slowed ? '#9fd4ff' : '#2a2d35'; ctx.lineWidth = 1.5; // where it is heading
        ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(b.x + b.vx * 0.28, b.y + b.vy * 0.28); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = 'rgba(20, 22, 28, 0.3)'; ctx.beginPath(); ctx.ellipse(b.x + 4, b.y + 7, r * 1.2, r * 0.9, 0, 0, 6.2832); ctx.fill();
        ctx.fillStyle = '#ff8a1f'; ctx.beginPath(); ctx.arc(b.x, b.y, r * 1.25, 0, 6.2832); ctx.fill();
        ctx.fillStyle = '#ffc38a'; ctx.beginPath(); ctx.arc(b.x - r * 0.35, b.y - r * 0.4, r * 0.42, 0, 6.2832); ctx.fill();
        ctx.strokeStyle = '#7dff8a'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(b.x, b.y, hit + r, 0, 6.2832); ctx.stroke();
      });
      var me = g.player, dead = g.over && !g.won, c = g.core;
      ctx.fillStyle = 'rgba(20, 22, 28, 0.35)'; ctx.beginPath(); ctx.ellipse(me.x + 5, me.y + 9, c * 1.7, c * 1.3, 0, 0, 6.2832); ctx.fill();
      ctx.fillStyle = dead ? '#e0393e' : '#ffffff'; ctx.beginPath(); ctx.arc(me.x, me.y, c * 1.55, 0, 6.2832); ctx.fill();
      ctx.fillStyle = dead ? '#ffb1b3' : '#3d7cf5'; ctx.beginPath(); ctx.arc(me.x, me.y, c * 0.8, 0, 6.2832); ctx.fill();
      ctx.strokeStyle = '#7dff8a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(me.x, me.y, c * 1.55 + 3, 0, 6.2832); ctx.stroke();
      if (!dead) { // move handles
        [[1, 0, '#ff5a5f'], [0, -1, '#7dff8a']].forEach(function (a) {
          var from = c * 1.55 + 6, to = from + 26, ex = me.x + a[0] * to, ey = me.y + a[1] * to;
          ctx.strokeStyle = ctx.fillStyle = a[2]; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(me.x + a[0] * from, me.y + a[1] * from); ctx.lineTo(ex, ey); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(ex + a[0] * 11, ey + a[1] * 11); ctx.lineTo(ex + a[1] * 6, ey + a[0] * 6); ctx.lineTo(ex - a[1] * 6, ey - a[0] * 6); ctx.fill();
        });
      }
    },
    result: function (r) { if (window.EDITOR) window.EDITOR.print(r.title.textContent + (r.record ? ' New best.' : '')); },
  };
})();
