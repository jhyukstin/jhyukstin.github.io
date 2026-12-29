/** The game in big pixels: stay connected while phones ring from every side. */
window.SURVIVE_SKIN = (function () {
  var PHONE = ['..#######..', '.#########.', '###.....###', '###.....###', '...#####...', '..##.#.##..', '..#.#.#.#..', '..##.#.##..', '.#########.'];
  var FACE = ['..#####..', '.#######.', '##.###.##', '##.###.##', '#########', '#.#####.#', '##.....##', '.#######.', '..#####..'];
  var DEAD = ['..#####..', '.#######.', '#.#.#.#.#', '##.###.##', '#.#.#.#.#', '#########', '###...###', '.#.###.#.', '..#####..'];
  var left, blocks, bar, shown = '';
  function sprite(ctx, map, x, y, px, color) {
    ctx.fillStyle = color;
    var x0 = Math.round((x - map[0].length * px / 2) / px) * px, y0 = Math.round((y - map.length * px / 2) / px) * px;
    for (var r = 0; r < map.length; r += 1) for (var c = 0; c < map[r].length; c += 1) if (map[r][c] === '#') ctx.fillRect(x0 + c * px, y0 + r * px, px, px);
  }
  return {
    home: function (w, h) { return { x: w * 0.5, y: h * 0.36 }; },
    draw: function (ctx, g) {
      left = left || document.querySelector('[data-left]'); blocks = blocks || document.querySelector('[data-blocks]'); bar = bar || document.querySelector('[data-bar]');
      if (g.playing || g.over) left.textContent = Math.max(0, 20 - g.time).toFixed(1); else left.textContent = '20.0';
      var full = Math.round((parseFloat((/scaleX\(([\d.]+)/.exec(bar.style.transform) || [0, 1])[1])) * 12), text = String(full);
      if (text !== shown) { shown = text; blocks.style.setProperty('--full', full); }
      ctx.fillStyle = g.slowed ? '#00aaaa' : '#000'; ctx.fillRect(0, 0, g.width, g.height);
      var px = Math.max(2, Math.round(2.6 * g.unit));
      ctx.fillStyle = g.slowed ? '#0000aa' : '#555';
      for (var y = 16; y < g.height; y += 32) for (var x = 16; x < g.width; x += 32) ctx.fillRect(Math.round(x), Math.round(y), 2, 2);
      g.bullets.forEach(function (b, i) {
        var color = g.slowed ? '#ffffff' : ['#ff5555', '#ffff55', '#ff55ff'][i % 3];
        ctx.fillStyle = color;
        [0.1, 0.17, 0.24].forEach(function (t, k) { var s = px * (k < 2 ? 1.5 : 1); ctx.fillRect(Math.round(b.x - b.vx * t), Math.round(b.y - b.vy * t), s, s); });
        sprite(ctx, PHONE, b.x, b.y, px, color);
      });
      var dead = g.over && !g.won;
      sprite(ctx, dead ? DEAD : FACE, g.player.x, g.player.y, px, dead ? '#aaaaaa' : g.slowed ? '#ffff55' : '#55ffff');
    },
    result: function (r) {
      var t = (Math.floor(r.time * 10) / 10).toFixed(1);
      r.title.textContent = r.won ? 'You stayed online for all 20 seconds.' : 'NO CARRIER. Cut off after ' + t + ' seconds.';
    },
  };
})();
