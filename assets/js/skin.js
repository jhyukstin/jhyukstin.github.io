/** The game at dusk: you are a firefly, and the petals are not friendly. */
window.SURVIVE_SKIN = (function () {
  return {
    home: function (w, h) { return w > 760 ? { x: w * 0.42, y: h * 0.36 } : { x: w * 0.5, y: h * 0.3 }; },
    draw: function (ctx, g) {
      ctx.clearRect(0, 0, g.width, g.height);
      if (g.playing || g.over) { ctx.fillStyle = g.slowed ? 'rgba(20, 22, 70, 0.72)' : 'rgba(34, 32, 88, 0.4)'; ctx.fillRect(0, 0, g.width, g.height); }
      var s = 10 * Math.max(0.85, g.unit);
      g.bullets.forEach(function (b, i) {
        if (g.playing || g.over) {
          ctx.strokeStyle = g.slowed ? 'rgba(255, 214, 228, 0.5)' : 'rgba(255, 255, 255, 0.4)';
          ctx.lineWidth = s * 0.5; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(b.x - b.vx * g.tail, b.y - b.vy * g.tail); ctx.stroke();
        }
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(Math.atan2(b.vy, b.vx) + Math.sin(b.x * 0.012 + b.y * 0.01 + i) * 0.7);
        ctx.beginPath();
        ctx.moveTo(-s, 0);
        ctx.bezierCurveTo(-s * 0.5, -s * 0.95, s * 0.7, -s * 0.85, s * 1.05, -s * 0.28);
        ctx.lineTo(s * 0.72, 0);
        ctx.lineTo(s * 1.05, s * 0.28);
        ctx.bezierCurveTo(s * 0.7, s * 0.85, -s * 0.5, s * 0.95, -s, 0);
        ctx.fillStyle = i % 3 ? '#ffd9e4' : '#ffffff'; ctx.fill();
        ctx.lineWidth = 1.6; ctx.strokeStyle = '#a8326a'; ctx.stroke();
        ctx.restore();
      });
      if (!g.started) return;
      var me = g.player, hit = g.over && !g.won, r = g.core * 7;
      var glow = ctx.createRadialGradient(me.x, me.y, 0, me.x, me.y, r);
      glow.addColorStop(0, hit ? 'rgba(168, 50, 106, 0.85)' : 'rgba(255, 244, 170, 0.95)'); glow.addColorStop(0.3, hit ? 'rgba(168, 50, 106, 0.4)' : 'rgba(255, 220, 110, 0.5)'); glow.addColorStop(1, 'rgba(255, 220, 110, 0)');
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(me.x, me.y, r, 0, 6.2832); ctx.fill();
      ctx.fillStyle = hit ? '#a8326a' : '#fffbe0'; ctx.strokeStyle = '#29285c'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(me.x, me.y, g.core, 0, 6.2832); ctx.fill(); ctx.stroke();
    },
    result: function (r) {
      var t = (Math.floor(r.time * 10) / 10).toFixed(1);
      r.title.textContent = r.won ? 'You did it! All 20 seconds.' : 'So close! You lasted ' + t + ' seconds.';
    },
  };
})();
