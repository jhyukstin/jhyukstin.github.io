/**
 * "Survive 20 seconds": the playable first screen.
 *
 * The page works without this file: the name, the introduction and the links
 * are ordinary HTML, and the game only starts when someone presses Play.
 *
 * To tune the difficulty, change the numbers in RULES. The attack patterns are
 * in `attack()`, which receives how many seconds have been survived.
 */
(function () {
  'use strict';

  var RULES = {
    seconds: 20, // how long you have to last
    slowTo: 0.22, // how fast bullets move while time is slowed (1 = normal)
    slowLasts: 2.6, // seconds of slowed time in a full bar
    slowRefill: 14, // seconds for an empty bar to fill by itself
    grazeBonus: 0.05, // bar gained when a bullet only just misses
    bulletSpeed: 215, // at the start
    bulletSpeedEnd: 330, // at the last second
    shotEvery: 0.3, // seconds between single shots at the start
    shotEveryEnd: 0.1, // at the last second
  };

  var WHITE = '#ffffff';
  var BEST_KEY = 'survive-best';

  /* ------------------------------------------------------------- rules -- */

  /** Everything that happens in the arena, with no drawing and no page. */
  function createWorld(width, height, random) {
    var w = {
      width: width,
      height: height,
      time: 0,
      gauge: 1,
      slow: false,
      over: false,
      won: false,
      bullets: [],
      player: { x: width / 2, y: height / 2 },
      target: { x: width / 2, y: height / 2 },
      next: { shot: 0.4, fan: 5, wall: 11 },
    };
    // Phones have less room, so everything scales with the size of the arena.
    w.unit = Math.max(0.58, Math.min(1.2, Math.sqrt(width * height) / 950));
    w.radius = 7 * Math.max(0.85, w.unit);

    function edgePoint() {
      var side = Math.floor(random() * 4);
      var pad = 12;
      if (side === 0) return { x: random() * w.width, y: -pad };
      if (side === 1) return { x: w.width + pad, y: random() * w.height };
      if (side === 2) return { x: random() * w.width, y: w.height + pad };
      return { x: -pad, y: random() * w.height };
    }

    function fire(from, angle, speed) {
      w.bullets.push({
        x: from.x,
        y: from.y,
        vx: Math.cos(angle) * speed * w.unit,
        vy: Math.sin(angle) * speed * w.unit,
        grazed: false,
      });
    }

    function attack(t) {
      var progress = t / RULES.seconds;
      var speed = RULES.bulletSpeed + (RULES.bulletSpeedEnd - RULES.bulletSpeed) * progress;
      var i;

      // From the start: single shots aimed roughly at you.
      if (t >= w.next.shot) {
        var from = edgePoint();
        var aim = Math.atan2(w.player.y - from.y, w.player.x - from.x);
        fire(from, aim + (random() - 0.5) * 0.5, speed);
        w.next.shot = t + RULES.shotEvery + (RULES.shotEveryEnd - RULES.shotEvery) * progress;
      }
      // From second 5: a fan of seven, with you in the middle.
      if (t >= w.next.fan) {
        var origin = edgePoint();
        var mid = Math.atan2(w.player.y - origin.y, w.player.x - origin.x);
        for (i = -3; i <= 3; i += 1) fire(origin, mid + i * 0.2, speed * 0.85);
        w.next.fan = t + 1.9;
      }
      // From second 11: a wall across the arena with one gap to slip through.
      if (t >= w.next.wall) {
        var gap = 0.15 + random() * 0.7;
        var spacing = 46 * w.unit;
        var opening = 74 * w.unit;
        var fromLeft = random() < 0.5;
        for (var y = spacing / 2; y < w.height; y += spacing) {
          if (Math.abs(y - gap * w.height) < opening) continue;
          fire({ x: fromLeft ? -12 : w.width + 12, y: y }, fromLeft ? 0 : Math.PI, speed * 0.72);
        }
        w.next.wall = t + 3.2;
      }
    }

    w.step = function (dt) {
      if (w.over) return;
      w.time += dt;
      var slowed = w.slow && w.gauge > 0;
      w.gauge = slowed
        ? Math.max(0, w.gauge - dt / RULES.slowLasts)
        : Math.min(1, w.gauge + (w.slow ? 0 : dt / RULES.slowRefill));
      w.slowed = slowed;

      var ease = Math.min(1, dt * 16);
      w.target.x = Math.max(w.radius, Math.min(w.width - w.radius, w.target.x));
      w.target.y = Math.max(w.radius, Math.min(w.height - w.radius, w.target.y));
      w.player.x += (w.target.x - w.player.x) * ease;
      w.player.y += (w.target.y - w.player.y) * ease;

      attack(w.time);

      var move = dt * (slowed ? RULES.slowTo : 1);
      var hitAt = w.radius + 4 * w.unit;
      var grazeAt = hitAt + 20 * w.unit;
      w.bullets = w.bullets.filter(function (b) {
        b.x += b.vx * move;
        b.y += b.vy * move;
        var d = Math.hypot(b.x - w.player.x, b.y - w.player.y);
        if (d < hitAt) w.over = true;
        else if (d < grazeAt && !b.grazed) {
          b.grazed = true;
          w.gauge = Math.min(1, w.gauge + RULES.grazeBonus);
        }
        return b.x > -30 && b.x < w.width + 30 && b.y > -30 && b.y < w.height + 30;
      });

      if (!w.over && w.time >= RULES.seconds) {
        w.time = RULES.seconds;
        w.over = true;
        w.won = true;
      }
    };
    return w;
  }

  // Lets the rules be tested without a browser.
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { createWorld: createWorld, RULES: RULES };
    return;
  }

  /* -------------------------------------------------------------- page -- */

  var arena = document.querySelector('[data-arena]');
  if (!arena) return;
  var canvas = arena.querySelector('canvas');
  var ctx = canvas.getContext('2d');
  var wall = arena.querySelector('img');
  var intro = arena.querySelector('[data-intro]');
  var result = arena.querySelector('[data-result]');
  var resultTitle = arena.querySelector('[data-result-title]');
  var resultBest = arena.querySelector('[data-result-best]');
  var clock = arena.querySelector('[data-clock]');
  var bar = arena.querySelector('[data-bar]');
  var slowButton = arena.querySelector('[data-slow]');
  var bestCell = document.querySelector('[data-best]');
  var still = matchMedia('(prefers-reduced-motion: reduce)');

  var width = 0;
  var height = 0;
  var world = null;
  var playing = false;
  var visible = true;
  var frame = 0;
  var last = 0;
  var keys = {};
  var holds = { pointer: false, key: false, button: false };
  var finger = null;
  var idle = [];

  var best = 0;
  try {
    best = Number(localStorage.getItem(BEST_KEY)) || 0;
  } catch (e) {
    /* private browsing: the score just isn't remembered */
  }

  function seconds(value) {
    // Rounded down, so 19.97 never reads as a full 20.
    return (Math.floor(value * 10) / 10).toFixed(1);
  }
  function showBest() {
    if (bestCell && best > 0) bestCell.textContent = seconds(best) + ' seconds';
  }

  /** Tells whether a bullet would sit on the name or the words in `panel`. */
  function behind(panel) {
    var edge = arena.getBoundingClientRect();
    var boxes = [arena.querySelector('h1')].concat(Array.prototype.slice.call(panel.children)).map(function (el) {
      return el.getBoundingClientRect();
    });
    return function (b) {
      return boxes.some(function (box) {
        return (
          b.x > box.left - edge.left - 36 && b.x < box.right - edge.left + 36 &&
          b.y > box.top - edge.top - 22 && b.y < box.bottom - edge.top + 22
        );
      });
    };
  }

  /** Bullets hanging in the air before the game starts. */
  function scatter() {
    var unit = Math.max(0.58, Math.min(1.2, Math.sqrt(width * height) / 950));
    var count = Math.round(20 + 16 * unit);
    var seed = 11;
    function rnd() {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    }
    var home = homePoint();
    var hidden = behind(intro);
    idle = [];
    for (var i = 0; i < count; i += 1) {
      var x = rnd() * width;
      var y = rnd() * height;
      var a = Math.atan2(home.y - y, home.x - x) + (rnd() - 0.5) * 0.6;
      if (Math.hypot(x - home.x, y - home.y) < 90 * unit) continue;
      if (hidden({ x: x, y: y })) continue;
      idle.push({ x: x, y: y, vx: Math.cos(a) * 200 * unit, vy: Math.sin(a) * 200 * unit });
    }
  }
  /** Where the player waits: clear of the words. */
  function homePoint() {
    return width > 760 ? { x: width * 0.87, y: height * 0.36 } : { x: width * 0.8, y: height * 0.17 };
  }

  function resize() {
    var box = arena.getBoundingClientRect();
    var ratio = Math.min(2, window.devicePixelRatio || 1);
    var oldWidth = width;
    var oldHeight = height;
    width = Math.round(box.width);
    height = Math.round(box.height);
    if (!width || !height || (width === oldWidth && height === oldHeight)) return;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    if (playing) {
      world.width = width;
      world.height = height;
    } else {
      scatter();
      draw();
    }
  }

  function droplet(b, size, tail) {
    ctx.strokeStyle = WHITE;
    ctx.globalAlpha = 0.38;
    ctx.lineWidth = size * 1.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(b.x, b.y);
    ctx.lineTo(b.x - b.vx * tail, b.y - b.vy * tail);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(8, 10, 28, 0.35)';
    ctx.beginPath();
    ctx.arc(b.x, b.y + 1.5, size + 1.2, 0, 6.2832);
    ctx.fill();
    ctx.fillStyle = WHITE;
    ctx.beginPath();
    ctx.arc(b.x, b.y, size, 0, 6.2832);
    ctx.fill();
  }

  /**
   * You are a glass ball. Like a real one it shows the scene behind it small and
   * upside down. The solid dot in the middle is the part that can be hit.
   */
  function ball(me, core) {
    var r = core + 13;
    ctx.save();
    ctx.shadowColor = 'rgba(4, 6, 20, 0.45)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 8;
    ctx.fillStyle = 'rgba(20, 24, 60, 0.9)';
    ctx.beginPath();
    ctx.arc(me.x, me.y, r, 0, 6.2832);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.beginPath();
    ctx.arc(me.x, me.y, r, 0, 6.2832);
    ctx.clip();
    if (wall && wall.complete && wall.naturalWidth) {
      // The wallpaper covers the arena, so find the patch behind the ball.
      var scale = Math.max(width / wall.naturalWidth, height / wall.naturalHeight);
      var left = (width - wall.naturalWidth * scale) / 2;
      var top = height - wall.naturalHeight * scale;
      var view = 7; // how much wider than itself the ball can see
      var side = (2 * r * view) / scale;
      var sx = Math.max(0, Math.min(wall.naturalWidth - side, (me.x - left) / scale - side / 2));
      var sy = Math.max(0, Math.min(wall.naturalHeight - side, (me.y - top) / scale - side / 2));
      ctx.translate(me.x, me.y);
      ctx.rotate(Math.PI);
      ctx.drawImage(wall, sx, sy, side, side, -r, -r, 2 * r, 2 * r);
      ctx.rotate(-Math.PI);
      ctx.translate(-me.x, -me.y);
    }
    var shade = ctx.createRadialGradient(me.x, me.y, r * 0.35, me.x, me.y, r);
    shade.addColorStop(0, 'rgba(255, 255, 255, 0.04)');
    shade.addColorStop(0.72, 'rgba(255, 255, 255, 0.10)');
    shade.addColorStop(1, 'rgba(255, 255, 255, 0.62)');
    ctx.fillStyle = shade;
    ctx.fillRect(me.x - r, me.y - r, 2 * r, 2 * r);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.beginPath();
    ctx.ellipse(me.x - r * 0.38, me.y - r * 0.52, r * 0.3, r * 0.15, -0.6, 0, 6.2832);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = WHITE;
    ctx.beginPath();
    ctx.arc(me.x, me.y, core * 0.62, 0, 6.2832);
    ctx.fill();
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    var unit = Math.max(0.58, Math.min(1.2, Math.sqrt(width * height) / 950));
    var slowed = playing && world.slowed;
    // After a run the last moment stays frozen on screen.
    var list = world ? world.bullets : idle;
    var tail = slowed ? 0.24 : playing ? 0.06 : 0.16;
    for (var i = 0; i < list.length; i += 1) droplet(list[i], 5 * Math.max(0.8, unit), tail);
    ball(world ? world.player : homePoint(), 7 * Math.max(0.85, unit));
  }

  function tick(now) {
    frame = 0;
    var dt = Math.min(0.034, last ? (now - last) / 1000 : 0);
    last = now;
    if (playing) {
      var speed = 430 * world.unit * dt;
      if (keys.ArrowLeft || keys.a) world.target.x -= speed;
      if (keys.ArrowRight || keys.d) world.target.x += speed;
      if (keys.ArrowUp || keys.w) world.target.y -= speed;
      if (keys.ArrowDown || keys.s) world.target.y += speed;
      world.slow = holds.pointer || holds.key || holds.button;
      world.step(dt);
      arena.classList.toggle('is-slow', Boolean(world.slowed) && !world.over);
      clock.textContent = Math.max(0, RULES.seconds - world.time).toFixed(1);
      bar.style.transform = 'scaleX(' + world.gauge.toFixed(3) + ')';
      if (world.over) finish();
    } else if (!world) {
      // Before the first game the bullets creep, as if time were nearly stopped.
      idle.forEach(function (b) {
        b.x += b.vx * dt * 0.02;
        b.y += b.vy * dt * 0.02;
      });
    }
    draw();
    run();
  }
  function run() {
    var moving = playing || (!world && !still.matches);
    if (!frame && visible && moving) frame = requestAnimationFrame(tick);
    if (!moving || !visible) last = 0;
  }

  function release() {
    keys = {};
    holds.pointer = holds.key = holds.button = false;
    finger = null;
  }

  function start() {
    release();
    var from = homePoint();
    world = createWorld(width, height, Math.random);
    world.player = { x: from.x, y: from.y };
    world.target = { x: from.x, y: from.y };
    playing = true;
    last = 0;
    arena.classList.add('is-playing');
    intro.hidden = true;
    result.hidden = true;
    canvas.focus({ preventScroll: true });
    arena.scrollIntoView({ block: 'start', behavior: 'auto' });
    run();
  }

  function leave() {
    playing = false;
    release();
    arena.classList.remove('is-playing', 'is-slow');
  }

  function finish() {
    var time = world.time;
    var record = time > best;
    leave();
    if (record) {
      best = time;
      try {
        localStorage.setItem(BEST_KEY, String(best));
      } catch (e) {
        /* not remembered */
      }
      showBest();
    }
    resultTitle.textContent = world.won
      ? 'You survived all 20 seconds.'
      : 'You lasted ' + seconds(time) + ' seconds.';
    resultBest.textContent = world.won
      ? 'Nothing left to dodge.'
      : record
        ? 'That is your best so far.'
        : 'Your best is ' + seconds(best) + ' seconds.';
    result.hidden = false;
    var hidden = behind(result);
    world.bullets = world.bullets.filter(function (b) {
      return !hidden(b);
    });
    world.slowed = false;
    // Focus the message, not a button: a held space bar would press the button.
    resultTitle.focus({ preventScroll: true });
  }

  function quit() {
    leave();
    world = null;
    intro.hidden = false;
    result.hidden = true;
    scatter();
    draw();
    run();
    var play = intro.querySelector('[data-play]');
    if (play) play.focus({ preventScroll: true });
  }

  /* ---------------------------------------------------------- controls -- */

  arena.addEventListener('click', function (event) {
    if (event.target.closest('[data-play]')) start();
    else if (event.target.closest('[data-quit]')) quit();
  });

  function place(event) {
    var box = canvas.getBoundingClientRect();
    return { x: event.clientX - box.left, y: event.clientY - box.top };
  }
  canvas.addEventListener('pointerdown', function (event) {
    if (!playing) return;
    if (event.pointerType === 'mouse') {
      holds.pointer = true;
    } else if (!finger) {
      // A finger drags from where it lands, so it never covers the player.
      var p = place(event);
      finger = { id: event.pointerId, x: p.x, y: p.y };
    }
    try {
      canvas.setPointerCapture(event.pointerId);
    } catch (e) {
      /* the pointer is already gone */
    }
  });
  canvas.addEventListener('pointermove', function (event) {
    if (!playing) return;
    var p = place(event);
    if (event.pointerType === 'mouse') {
      world.target.x = p.x;
      world.target.y = p.y;
    } else if (finger && finger.id === event.pointerId) {
      world.target.x += (p.x - finger.x) * 1.35;
      world.target.y += (p.y - finger.y) * 1.35;
      finger.x = p.x;
      finger.y = p.y;
    }
  });
  function lift(event) {
    if (event.pointerType === 'mouse') holds.pointer = false;
    else if (finger && finger.id === event.pointerId) finger = null;
  }
  canvas.addEventListener('pointerup', lift);
  canvas.addEventListener('pointercancel', lift);

  slowButton.addEventListener('pointerdown', function (event) {
    holds.button = true;
    event.preventDefault();
  });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (type) {
    slowButton.addEventListener(type, function () {
      holds.button = false;
    });
  });
  slowButton.addEventListener('contextmenu', function (event) {
    event.preventDefault();
  });

  function name(event) {
    return event.key.length === 1 ? event.key.toLowerCase() : event.key;
  }
  document.addEventListener('keydown', function (event) {
    if (!playing || event.metaKey || event.ctrlKey || event.altKey) return;
    var key = name(event);
    if (key === 'Escape') return quit();
    if (event.target.closest && event.target.closest('button, a')) return;
    if (key === ' ' || key === 'Shift') holds.key = true;
    else if (/^(Arrow(Left|Right|Up|Down)|[wasd])$/.test(key)) keys[key] = true;
    else return;
    event.preventDefault();
  });
  document.addEventListener('keyup', function (event) {
    var key = name(event);
    if (key === ' ' || key === 'Shift') holds.key = false;
    delete keys[key];
  });
  window.addEventListener('blur', release);

  /* ------------------------------------------------------------- start -- */

  new ResizeObserver(resize).observe(arena);
  new IntersectionObserver(function (entries) {
    visible = entries[0].isIntersecting;
    if (!visible && playing) quit();
    run();
  }).observe(arena);
  still.addEventListener('change', run);
  if (wall && !wall.complete) wall.addEventListener('load', draw);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () {
    if (!playing && !world) scatter();
    draw();
  });
  arena.classList.add('is-ready');
  showBest();
  resize();
  run();
})();
