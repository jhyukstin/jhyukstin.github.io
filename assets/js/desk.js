/** The desk: prints and notes you can push around, and pens that draw on the notebook. */
(function () {
  'use strict';
  var desk = document.querySelector('[data-desk]');
  if (!desk) return;
  var wide = matchMedia('(min-width: 1000px)');
  var front = 5, held = null, moved = false;

  /* moving things */
  desk.addEventListener('pointerdown', function (event) {
    var thing = event.target.closest('[data-loose]');
    moved = false;
    if (!thing || !wide.matches || event.button || document.body.classList.contains('is-drawing')) return;
    held = { el: thing, x: event.clientX, y: event.clientY, dx: Number(thing.dataset.dx) || 0, dy: Number(thing.dataset.dy) || 0, box: thing.getBoundingClientRect() };
    thing.style.zIndex = front += 1;
  });
  addEventListener('pointermove', function (event) {
    if (!held) return;
    var x = event.clientX - held.x, y = event.clientY - held.y;
    if (!moved && Math.hypot(x, y) < 5) return;
    moved = true;
    var around = desk.getBoundingClientRect();
    x = Math.max(around.left - held.box.left - 60, Math.min(around.right - held.box.right + 60, x));
    y = Math.max(around.top - held.box.top - 40, Math.min(around.bottom - held.box.bottom + 40, y));
    held.el.classList.add('is-held');
    held.el.dataset.dx = held.dx + x; held.el.dataset.dy = held.dy + y;
    held.el.style.translate = held.dx + x + 'px ' + (held.dy + y) + 'px';
  });
  ['pointerup', 'pointercancel'].forEach(function (type) { addEventListener(type, function () { if (held) held.el.classList.remove('is-held'); held = null; }); });
  desk.addEventListener('dragstart', function (event) { event.preventDefault(); });
  desk.addEventListener('click', function (event) { if (moved && event.target.closest('[data-loose]')) event.preventDefault(); moved = false; }, true);

  /* pens: lines are kept as fractions of the notebook, so they stay put at any size */
  var KEY = 'notebook-doodles';
  var book = desk.querySelector('[data-book]');
  var canvas = desk.querySelector('[data-doodle]');
  var ctx = canvas.getContext('2d');
  var pens = desk.querySelectorAll('[data-pen]');
  var erase = desk.querySelector('[data-erase]');
  var lines = [], ink = null, line = null;
  try { lines = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { /* a clean page */ }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(lines.slice(-200))); } catch (e) { /* kept until you leave */ } erase.hidden = !lines.length; }
  function stroke(l, from) {
    var w = canvas.clientWidth, h = canvas.clientHeight, p = l.p;
    ctx.strokeStyle = l.c; ctx.lineWidth = 2.4; ctx.lineCap = ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(p[from] * w, p[from + 1] * h);
    for (var i = from + 2; i < p.length; i += 2) ctx.lineTo(p[i] * w, p[i + 1] * h);
    if (p.length === 2) ctx.lineTo(p[0] * w + 0.1, p[1] * h);
    ctx.stroke();
  }
  function redraw() {
    var ratio = Math.min(2, devicePixelRatio || 1);
    canvas.width = book.clientWidth * ratio; canvas.height = book.clientHeight * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    lines.forEach(function (l) { stroke(l, 0); });
  }
  function pick(color) {
    ink = color;
    pens.forEach(function (p) { p.setAttribute('aria-pressed', String(p.dataset.pen === color)); });
    document.body.classList.toggle('is-drawing', Boolean(color));
    desk.style.setProperty('--ink-now', color || '');
  }
  pens.forEach(function (p) { p.addEventListener('click', function () { pick(ink === p.dataset.pen ? null : p.dataset.pen); }); });
  erase.addEventListener('click', function () { lines = []; save(); redraw(); pick(null); pens[0].focus(); });
  function at(event) { var b = canvas.getBoundingClientRect(); return [Math.round((event.clientX - b.left) / b.width * 1e4) / 1e4, Math.round((event.clientY - b.top) / b.height * 1e4) / 1e4]; }
  canvas.addEventListener('pointerdown', function (event) {
    if (!ink) return;
    line = { c: ink, p: at(event) }; lines.push(line); stroke(line, 0);
    canvas.setPointerCapture(event.pointerId); event.preventDefault();
  });
  canvas.addEventListener('pointermove', function (event) {
    if (!line) return;
    line.p = line.p.concat(at(event)); stroke(line, Math.max(0, line.p.length - 4));
  });
  ['pointerup', 'pointercancel'].forEach(function (type) { canvas.addEventListener(type, function () { if (line) { line = null; save(); } }); });
  document.addEventListener('keydown', function (event) { if (event.key === 'Escape' && ink) pick(null); });
  new ResizeObserver(redraw).observe(book);
  save();
})();
