/** Printed in black on yellow. You are a printer's registration mark. */
window.SURVIVE_SKIN = {
  home: function (w, h) { return w > 460 ? { x: w * 0.72, y: h * 0.5 } : { x: w * 0.72, y: h * 0.3 }; },
  draw: function (ctx, g) {
    var ink = g.slowed ? '#ffe11a' : '#141414';
    ctx.fillStyle = g.slowed ? '#141414' : '#ffe11a';
    ctx.fillRect(0, 0, g.width, g.height);
    g.bullets.forEach(function (b, i) {
      var r = (6.5 + ((i * 7) % 3)) * Math.max(0.8, g.unit);
      ctx.fillStyle = ink;
      for (var n = 5; n > 0; n -= 1) { // the trail breaks up into halftone dots
        var f = g.tail * 0.24 * n + 0.012 * n;
        ctx.beginPath(); ctx.arc(b.x - b.vx * f, b.y - b.vy * f, r * (0.62 - n * 0.1), 0, 6.2832); ctx.fill();
      }
      ctx.beginPath(); ctx.arc(b.x, b.y, r, 0, 6.2832); ctx.fill();
    });
    var x = g.player.x, y = g.player.y, r = g.core + 5, hit = g.over && !g.won;
    ctx.save(); ctx.translate(x, y); if (hit) ctx.rotate(0.6);
    ctx.fillStyle = g.slowed ? '#141414' : '#ffe11a'; ctx.beginPath(); ctx.arc(0, 0, r + 5, 0, 6.2832); ctx.fill();
    ctx.strokeStyle = hit ? '#d3122a' : ink; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 6.2832); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-r - 9, 0); ctx.lineTo(r + 9, 0); ctx.moveTo(0, -r - 9); ctx.lineTo(0, r + 9); ctx.stroke();
    ctx.fillStyle = hit ? '#d3122a' : ink; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r * 0.62, 0, Math.PI / 2); ctx.moveTo(0, 0); ctx.arc(0, 0, r * 0.62, Math.PI, Math.PI * 1.5); ctx.fill();
    ctx.restore();
  },
};
