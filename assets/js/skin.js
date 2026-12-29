/** The game as a doodle: a stick figure, paper planes and a pen that never sits still. */
window.SURVIVE_SKIN = (function () {
  var BLUE = '#263e9e', RED = '#d3263a';
  var beat = 0;
  function rnd(n) { var v = Math.sin(n * 127.1 + beat * 311.7) * 43758.5453; return v - Math.floor(v) - 0.5; }
  function path(ctx, points, seed, wobble) {
    ctx.beginPath();
    points.forEach(function (p, i) {
      var x = p[0] + rnd(seed + i) * wobble, y = p[1] + rnd(seed + i + 50) * wobble;
      if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
    });
  }
  return {
    home: function (w, h) { return { x: w * 0.5, y: h * 0.4 }; },
    draw: function (ctx, g) {
      ctx.clearRect(0, 0, g.width, g.height);
      beat = Math.floor((g.now || 0) / 170) % 4; // redrawn six times a second, like a flip book
      ctx.lineCap = ctx.lineJoin = 'round';
      if (g.slowed) { ctx.fillStyle = 'rgba(255, 224, 70, 0.55)'; ctx.fillRect(0, 0, g.width, g.height); }
      var s = 9 * Math.max(0.85, g.unit);
      g.bullets.forEach(function (b, i) {
        var a = Math.atan2(b.vy, b.vx);
        ctx.strokeStyle = g.slowed ? RED : BLUE; ctx.globalAlpha = 0.55; ctx.lineWidth = 1.6; ctx.setLineDash([5, 6]);
        ctx.beginPath(); ctx.moveTo(b.x - Math.cos(a) * s, b.y - Math.sin(a) * s);
        var back = g.playing ? 0.2 : 0.17, bend = Math.sin(i * 2.3) * 9;
        ctx.quadraticCurveTo(b.x - b.vx * back * 0.6 - Math.sin(a) * bend, b.y - b.vy * back * 0.6 + Math.cos(a) * bend, b.x - b.vx * back, b.y - b.vy * back); ctx.stroke();
        ctx.setLineDash([]); ctx.globalAlpha = 1;
        ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(a);
        path(ctx, [[s * 1.45, 0], [-s * 1.05, -s * 0.95], [-s * 0.45, 0], [-s * 1.05, s * 0.95], [s * 1.45, 0]], i * 7, 1.1);
        ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 2; ctx.stroke();
        path(ctx, [[s * 1.45, 0], [-s * 0.45, 0]], i * 7 + 3, 1); ctx.stroke();
        ctx.restore();
      });
      var me = g.player, dead = g.over && !g.won, r = g.core * 1.15, x = me.x, y = me.y;
      var run = g.playing ? Math.sin((g.now || 0) / 75) : 0.6, up = g.over && g.won;
      ctx.strokeStyle = BLUE; ctx.lineWidth = 2.6;
      if (dead) { // the pen has crossed you out
        ctx.strokeStyle = RED; ctx.lineWidth = 2.2;
        var burst = []; for (var k = 0; k <= 22; k += 1) { var q = k / 22 * 6.2832, d = (k % 2 ? 2.4 : 4.6) * g.core; burst.push([x + Math.cos(q) * d, y + Math.sin(q) * d]); }
        path(ctx, burst, 90, 3); ctx.fillStyle = '#fff'; ctx.fill(); ctx.stroke();
      } else {
        path(ctx, [[x, y + r], [x, y + r * 3.1]], 1, 0.8); ctx.stroke();
        path(ctx, [[x - r * 1.5, y + r * (up ? 0 : 1.7 + run * 0.5)], [x, y + r * 1.6], [x + r * 1.5, y + r * (up ? 0 : 1.7 - run * 0.5)]], 5, 0.8); ctx.stroke();
        path(ctx, [[x - r * run * 1.2, y + r * 4.7], [x, y + r * 3.1], [x + r * run * 1.2, y + r * 4.7]], 9, 0.8); ctx.stroke();
      }
      ctx.beginPath(); ctx.ellipse(x + rnd(20) * 0.7, y + rnd(21) * 0.7, r, r * 1.05, 0, 0, 6.2832); ctx.fillStyle = '#fff'; ctx.fill(); ctx.stroke();
      ctx.lineWidth = 1.8;
      [-1, 1].forEach(function (side) {
        var ex = x + side * r * 0.36, ey = y - r * 0.12;
        if (dead) { path(ctx, [[ex - 2, ey - 2], [ex + 2, ey + 2]], 30, 0); ctx.stroke(); path(ctx, [[ex + 2, ey - 2], [ex - 2, ey + 2]], 31, 0); ctx.stroke(); }
        else { ctx.beginPath(); ctx.arc(ex, ey, 0.9, 0, 6.2832); ctx.stroke(); }
      });
    },
    result: function (r) {
      var t = (Math.floor(r.time * 10) / 10).toFixed(1);
      r.title.textContent = r.won ? 'You made it to 20 seconds!' : 'Crumpled after ' + t + ' seconds.';
    },
  };
})();
