/** Pixel sprites on a coarse grid, a starfield, and a menu for the arrow keys. */
(function () {
  var SHIP = ['.....w.....', '....www....', '....wcw....', '...wwcww...', '...wcccw...', '..wwcccww..', '.rwwwcwwwr.', 'rrwwwwwwwrr', 'rr.ww.ww.rr', 'r...y.y...r', '....y.y....'];
  var BANG = ['y..y...y..y', '.o..y.y..o.', '..oo.y.oo..', 'y.oowwwoo.y', '.y.wwwww.y.', '..ywwrwwy..', '.y.wwwww.y.', 'y.oowwwoo.y', '..oo.y.oo..', '.o..y.y..o.', 'y..y...y..y'];
  var SHOT = ['.ppp.', 'pwwpp', 'pwppp', 'ppppd', '.ddd.'];
  var INK = { w: '#ffffff', c: '#4de1ff', r: '#ff4d5e', y: '#ffd541', o: '#ff9a3d', p: '#ff6b9a', d: '#c2316b' };
  function sprite(ctx, rows, x, y, px, map) {
    var left = Math.round((x - (rows[0].length * px) / 2) / px) * px;
    var top = Math.round((y - (rows.length * px) / 2) / px) * px;
    for (var r = 0; r < rows.length; r += 1) for (var c = 0; c < rows[r].length; c += 1) {
      var k = rows[r][c];
      if (k !== '.') { ctx.fillStyle = (map && map[k]) || INK[k]; ctx.fillRect(left + c * px, top + r * px, px, px); }
    }
  }
  var stars = [];
  for (var i = 0, s = 7; i < 110; i += 1) { s = (s * 16807) % 2147483647; var a = s / 2147483647; s = (s * 16807) % 2147483647; stars.push([a, s / 2147483647, i % 3]); }
  var drift = 0; var was = 0;
  window.SURVIVE_SKIN = {
    home: function (w, h) { return { x: w * 0.5, y: h * 0.94 }; },
    draw: function (ctx, g) {
      var px = g.width > 760 ? 4 : 3;
      var dt = Math.min(0.05, Math.max(0, (g.now - was) / 1000)); was = g.now;
      drift += dt * (g.slowed ? 6 : g.playing ? 46 : g.started ? 0 : 7);
      ctx.fillStyle = g.slowed ? '#0b2a3d' : '#14122b';
      ctx.fillRect(0, 0, g.width, g.height);
      stars.forEach(function (t) {
        var y = (t[1] * g.height + drift * (t[2] + 1) * 0.6) % g.height;
        ctx.fillStyle = ['#4a417c', '#8d82c9', '#f4f0ff'][t[2]];
        ctx.fillRect(Math.round((t[0] * g.width) / px) * px, Math.round(y / px) * px, px, px * (g.playing && !g.slowed && t[2] ? 2 : 1));
      });
      g.bullets.forEach(function (b) {
        for (var n = 3; n > 0; n -= 1) {
          ctx.globalAlpha = 0.5 - n * 0.12; ctx.fillStyle = g.slowed ? '#4de1ff' : '#ff6b9a';
          var f = n * (g.slowed ? 0.07 : 0.03);
          ctx.fillRect(Math.round((b.x - b.vx * f) / px) * px - px, Math.round((b.y - b.vy * f) / px) * px - px, px * 2, px * 2);
        }
        ctx.globalAlpha = 1;
        sprite(ctx, SHOT, b.x, b.y, px * 0.75, g.slowed ? { p: '#4de1ff', d: '#1f86b8' } : null);
      });
      sprite(ctx, g.over && !g.won ? BANG : SHIP, g.player.x, g.player.y, px);
    },
    result: function (r) { if (r.won) r.title.textContent = 'Stage clear! You survived 20 seconds.'; else r.title.textContent = 'Game over at ' + (Math.floor(r.time * 10) / 10).toFixed(1) + ' seconds.'; },
  };
  document.addEventListener('keydown', function (event) {
    if ((event.key !== 'ArrowDown' && event.key !== 'ArrowUp') || document.querySelector('.is-playing')) return;
    var menu = [].slice.call(document.querySelectorAll('[data-menu]')).filter(function (m) { return m.offsetParent; })[0];
    var box = menu && menu.getBoundingClientRect();
    if (!box || box.bottom < 0 || box.top > innerHeight) return;
    var items = [].slice.call(menu.querySelectorAll('a, button'));
    var at = items.indexOf(document.activeElement);
    if (at < 0 && document.activeElement !== document.body && document.activeElement.tagName !== 'P') return;
    items[(at + (event.key === 'ArrowDown' ? 1 : items.length - (at < 0 ? 0 : 1))) % items.length].focus();
    event.preventDefault();
  });
})();
