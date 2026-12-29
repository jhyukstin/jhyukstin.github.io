/** Ink on paper: focus lines, blots for bullets, and a red burst when you are hit. */
window.SURVIVE_SKIN = (function () {
  var rays = [];
  for (var i = 0, s = 31; i < 150; i += 1) {
    s = (s * 16807) % 2147483647; var a = s / 2147483647;
    s = (s * 16807) % 2147483647; var b = s / 2147483647;
    s = (s * 16807) % 2147483647; rays.push([a * Math.PI * 2, 0.0035 + b * 0.017, 0.62 + (s / 2147483647) * 0.5]);
  }
  return {
    home: function (w, h) { return { x: w * 0.5, y: h * 0.38 }; },
    draw: function (ctx, g) {
      var ink = g.slowed ? '#ffffff' : '#111111';
      var paper = g.slowed ? '#111111' : '#ffffff';
      var me = g.player;
      var clock = document.querySelector('[data-clock-copy]');
      if (clock && g.playing) clock.textContent = Math.max(0, 20 - g.time).toFixed(1);
      var bar = document.querySelector('[data-bar]'), copy = document.querySelector('[data-bar-copy]');
      if (bar && copy) copy.style.transform = bar.style.transform;
      ctx.fillStyle = paper;
      ctx.fillRect(0, 0, g.width, g.height);
      // focus lines run in from the edges and stop short of you
      var far = Math.hypot(g.width, g.height);
      var clear = Math.min(g.width, g.height) * (g.playing ? 0.5 : 0.36);
      ctx.fillStyle = g.slowed ? '#8a8a8a' : g.playing ? '#c4c4c4' : ink;
      rays.forEach(function (r) {
        var near = clear * r[2] * 1.25;
        ctx.beginPath();
        ctx.moveTo(me.x + Math.cos(r[0]) * near, me.y + Math.sin(r[0]) * near);
        ctx.lineTo(me.x + Math.cos(r[0] - r[1]) * far, me.y + Math.sin(r[0] - r[1]) * far);
        ctx.lineTo(me.x + Math.cos(r[0] + r[1]) * far, me.y + Math.sin(r[0] + r[1]) * far);
        ctx.fill();
      });
      g.bullets.forEach(function (b) {
        var size = 6.5 * Math.max(0.8, g.unit);
        var speed = Math.hypot(b.vx, b.vy) || 1;
        var nx = -b.vy / speed, ny = b.vx / speed;
        [ [paper, 3.5], [ink, 0] ].forEach(function (pass) {
          var w = size + pass[1];
          ctx.fillStyle = pass[0];
          ctx.beginPath();
          ctx.arc(b.x, b.y, w, 0, 6.2832);
          ctx.fill();
          ctx.beginPath(); // a brush tail
          ctx.moveTo(b.x + nx * w, b.y + ny * w);
          ctx.lineTo(b.x - b.vx * (g.tail + 0.05), b.y - b.vy * (g.tail + 0.05));
          ctx.lineTo(b.x - nx * w, b.y - ny * w);
          ctx.fill();
        });
      });
      if (g.over && !g.won) {
        ctx.fillStyle = '#e60020'; ctx.strokeStyle = '#111'; ctx.lineWidth = 4; ctx.lineJoin = 'miter';
        ctx.beginPath();
        for (var k = 0; k < 26; k += 1) { var rr = (k % 2 ? 34 : 60 + (k * 7) % 22) * Math.max(0.8, g.unit); ctx.lineTo(me.x + Math.cos((k / 26) * 6.2832) * rr, me.y + Math.sin((k / 26) * 6.2832) * rr); }
        ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      // you: a round head with a determined look
      var r = g.core + 10;
      ctx.lineWidth = 3; ctx.strokeStyle = '#111'; ctx.fillStyle = '#fff';
      if (g.slowed) { ctx.beginPath(); ctx.arc(me.x, me.y, r + 4, 0, 6.2832); ctx.fill(); }
      ctx.beginPath(); ctx.arc(me.x, me.y, r, 0, 6.2832); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#111';
      ctx.beginPath(); ctx.moveTo(me.x - r, me.y - 1); // hair
      ctx.quadraticCurveTo(me.x - r * 1.05, me.y - r * 1.35, me.x, me.y - r * 1.18);
      ctx.quadraticCurveTo(me.x + r * 1.05, me.y - r * 1.35, me.x + r, me.y - 1);
      ctx.quadraticCurveTo(me.x + r * 0.55, me.y - r * 0.55, me.x + r * 0.1, me.y - r * 0.62);
      ctx.quadraticCurveTo(me.x - r * 0.5, me.y - r * 0.6, me.x - r, me.y - 1); ctx.fill();
      if (g.over && !g.won) {
        ctx.lineWidth = 2; [-1, 1].forEach(function (d) { ctx.beginPath(); ctx.moveTo(me.x + d * r * 0.4 - 3, me.y - 2); ctx.lineTo(me.x + d * r * 0.4 + 3, me.y + 4); ctx.moveTo(me.x + d * r * 0.4 + 3, me.y - 2); ctx.lineTo(me.x + d * r * 0.4 - 3, me.y + 4); ctx.stroke(); });
      } else { ctx.beginPath(); ctx.ellipse(me.x - r * 0.38, me.y + 1, 2.2, 3.4, 0, 0, 6.2832); ctx.ellipse(me.x + r * 0.38, me.y + 1, 2.2, 3.4, 0, 0, 6.2832); ctx.fill(); }
      ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(me.x - 3, me.y + r * 0.55); ctx.lineTo(me.x + 4, me.y + r * 0.5); ctx.stroke();
    },
  };
})();
