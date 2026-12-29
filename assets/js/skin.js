/** In this look you are a little file, and the bullets are mouse pointers. */
window.SURVIVE_SKIN = (function () {
  function pointer(ctx, x, y, angle, size, fill) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle + 2.12); // the arrow's own tip points up and to the left
    ctx.scale(size / 12, size / 12);
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(0, 17); ctx.lineTo(4, 13.4); ctx.lineTo(6.8, 19.6);
    ctx.lineTo(9.6, 18.4); ctx.lineTo(6.9, 12.4); ctx.lineTo(12.2, 12.2); ctx.closePath();
    ctx.fillStyle = fill;
    ctx.strokeStyle = '#1d2433';
    ctx.lineWidth = 1.7;
    ctx.lineJoin = 'round';
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  return {
    home: function (w, h) { return { x: w * 0.5, y: h * 0.36 }; },
    draw: function (ctx, s) {
      ctx.fillStyle = s.slowed ? '#1f4a52' : '#d7efe6';
      ctx.fillRect(0, 0, s.width, s.height);
      ctx.fillStyle = s.slowed ? 'rgba(255,255,255,.10)' : 'rgba(31,74,82,.13)';
      for (var gx = 12; gx < s.width; gx += 24) for (var gy = 12; gy < s.height; gy += 24) ctx.fillRect(gx, gy, 2, 2);
      var clock = document.querySelector('[data-clock-copy]');
      if (clock && s.playing) clock.textContent = Math.max(0, 20 - s.time).toFixed(1);
      var arena = document.querySelector('[data-bar]');
      var copy = document.querySelector('[data-bar-copy]');
      if (arena && copy) copy.style.transform = arena.style.transform;
      s.bullets.forEach(function (b) {
        var a = Math.atan2(b.vy, b.vx);
        if (s.slowed) {
          ctx.globalAlpha = 0.35;
          pointer(ctx, b.x - b.vx * 0.1, b.y - b.vy * 0.1, a, 13 * s.unit + 3, '#fff');
          ctx.globalAlpha = 1;
        }
        pointer(ctx, b.x, b.y, a, 13 * s.unit + 3, '#fff');
      });
      // the file, with a face that worries when it is hit
      var x = s.player.x, y = s.player.y, r = s.core + 8;
      ctx.lineWidth = 2; ctx.strokeStyle = '#1d2433'; ctx.fillStyle = s.over && !s.won ? '#f58a5b' : '#ffd46b'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(x - r * 0.8, y - r); ctx.lineTo(x + r * 0.3, y - r); ctx.lineTo(x + r * 0.8, y - r * 0.5); ctx.lineTo(x + r * 0.8, y + r); ctx.lineTo(x - r * 0.8, y + r); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + r * 0.3, y - r); ctx.lineTo(x + r * 0.3, y - r * 0.5); ctx.lineTo(x + r * 0.8, y - r * 0.5); ctx.stroke();
      ctx.fillStyle = '#1d2433'; ctx.fillRect(x - r * 0.42, y - r * 0.12, 2.6, 4.2); ctx.fillRect(x + r * 0.2, y - r * 0.12, 2.6, 4.2);
      ctx.beginPath(); if (s.over && !s.won) ctx.arc(x, y + r * 0.72, r * 0.26, Math.PI, 0); else ctx.arc(x, y + r * 0.38, r * 0.26, 0, Math.PI); ctx.stroke();
    },
  };
})();
