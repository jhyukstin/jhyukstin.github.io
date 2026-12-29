/** The game in characters: you are @, bullets are *, and everything snaps to the grid. */
window.SURVIVE_SKIN = (function () {
  var TRAIL = ['-', '\\', '|', '/'];
  return {
    home: function (w, h) { return { x: w * 0.5, y: h * 0.42 }; },
    draw: function (ctx, g) {
      var cw = g.width > 520 ? 12 : 10, ch = Math.round(cw * 1.7);
      ctx.fillStyle = g.slowed ? '#10202b' : '#1b1a22';
      ctx.fillRect(0, 0, g.width, g.height);
      ctx.font = '600 ' + Math.round(cw * 1.62) + 'px "JetBrains Mono", ui-monospace, monospace';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      var cols = Math.floor(g.width / cw), rows = Math.floor(g.height / ch);
      var ox = (g.width - cols * cw) / 2 + cw / 2, oy = (g.height - rows * ch) / 2 + ch / 2;
      function put(c, x, y, color) {
        var col = Math.round((x - ox) / cw), row = Math.round((y - oy) / ch);
        if (col < 0 || row < 0 || col >= cols || row >= rows) return;
        ctx.fillStyle = color; ctx.fillText(c, ox + col * cw, oy + row * ch);
      }
      ctx.fillStyle = g.slowed ? '#27465a' : '#35323f';
      for (var r = 0; r < rows; r += 1) for (var c = r % 2; c < cols; c += 4) ctx.fillText('.', ox + c * cw, oy + r * ch);
      g.bullets.forEach(function (b) {
        var a = Math.atan2(b.vy, b.vx);
        var t = TRAIL[((Math.round(a / (Math.PI / 4)) % 4) + 4) % 4];
        [0.13, 0.085, 0.045].forEach(function (f, i) { put(t, b.x - b.vx * f, b.y - b.vy * f, (g.slowed ? ['#2f5f78', '#4a88a6', '#6fb2d1'] : ['#5b3a44', '#8d4d5a', '#c25f6e'])[i]); });
        put('*', b.x, b.y, g.slowed ? '#b8e3f5' : '#ff8f9c');
      });
      var hit = g.over && !g.won, me = g.player;
      ctx.fillStyle = g.slowed ? '#10202b' : '#1b1a22'; ctx.fillRect(me.x - cw * 1.6, me.y - ch * 0.6, cw * 3.2, ch * 1.2);
      ctx.font = '800 ' + Math.round(cw * 2) + 'px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillStyle = hit ? '#e46876' : '#ffd37a'; ctx.fillText(hit ? 'x_x' : '@', me.x, me.y);
    },
    result: function (r) {
      var t = (Math.floor(r.time * 10) / 10).toFixed(1);
      r.title.textContent = r.won ? 'Exit code 0. You survived 20 seconds.' : 'Process killed after ' + t + ' seconds.';
    },
  };
})();
