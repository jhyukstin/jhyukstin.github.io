/** The editor on the first screen: selecting, orbiting, tuning the game and the console. */
(function () {
  'use strict';
  var editor = document.querySelector('.editor');
  if (!editor) return;
  var arena = editor.querySelector('[data-arena]');
  var view = editor.querySelector('[data-view]');
  var world = editor.querySelector('[data-world]');
  var log = editor.querySelector('[data-log]');
  var name = editor.querySelector('[data-view-name]');
  var runs = document.querySelectorAll('[data-run]');
  var calm = matchMedia('(prefers-reduced-motion: reduce)');

  /* console */
  function print(text) {
    var li = document.createElement('li');
    var time = document.createElement('time');
    time.textContent = new Date().toTimeString().slice(0, 8);
    li.append(time, text);
    log.appendChild(li);
    while (log.children.length > 40) log.removeChild(log.querySelector('li > time').parentNode);
    log.scrollTop = log.scrollHeight;
  }
  window.EDITOR = { print: print };

  /* selecting */
  var turn = -7, tilt = 9, goal = null, frame = 0;
  function select(id, from) {
    var panel = editor.querySelector('[data-inspect="' + id + '"]');
    if (!panel) return false;
    if (arena.classList.contains('is-playing') || arena.querySelector('[data-result]:not([hidden])')) window.SURVIVE.quit();
    editor.querySelectorAll('[data-inspect]').forEach(function (p) { p.hidden = p !== panel; });
    document.querySelectorAll('[data-select]').forEach(function (s) { s.classList.toggle('is-selected', s.dataset.select === id); });
    var thing = world.querySelector('[data-select="' + id + '"]');
    if (thing && from !== thing) { // turn the camera towards it
      goal = (parseFloat(thing.style.getPropertyValue('--a')) || 0) * 0.8;
      if (calm.matches) { turn = goal; goal = null; place(); } else if (!frame) frame = requestAnimationFrame(follow);
    }
    panel.parentNode.scrollTop = 0;
    if (matchMedia('(max-width: 999px)').matches && from && !world.contains(from)) panel.scrollIntoView({ block: 'center', behavior: calm.matches ? 'auto' : 'smooth' });
    return true;
  }
  function place() { world.style.setProperty('--turn', turn.toFixed(2) + 'deg'); world.style.setProperty('--tilt', (-tilt).toFixed(2) + 'deg'); }
  function follow() {
    frame = 0;
    if (goal === null) return;
    turn += (goal - turn) * 0.14;
    if (Math.abs(goal - turn) < 0.1) { turn = goal; goal = null; }
    place();
    if (goal !== null) frame = requestAnimationFrame(follow);
  }

  /* orbiting */
  var drag = null, moved = false;
  view.addEventListener('pointerdown', function (event) {
    if (event.button) return;
    drag = { x: event.clientX, y: event.clientY, turn: turn, tilt: tilt }; moved = false; goal = null;
  });
  window.addEventListener('pointermove', function (event) {
    if (!drag) return;
    var dx = event.clientX - drag.x, dy = event.clientY - drag.y;
    if (!moved && Math.hypot(dx, dy) < 5) return;
    moved = true; view.classList.add('is-turning');
    turn = Math.max(-75, Math.min(75, drag.turn + dx * 0.14));
    if (event.pointerType === 'mouse') tilt = Math.max(3, Math.min(48, drag.tilt + dy * 0.12));
    place();
  });
  ['pointerup', 'pointercancel'].forEach(function (type) { window.addEventListener(type, function () { drag = null; view.classList.remove('is-turning'); }); });
  view.addEventListener('dragstart', function (event) { event.preventDefault(); });

  document.addEventListener('click', function (event) {
    if (moved && view.contains(event.target)) { moved = false; event.preventDefault(); return; }
    var link = event.target.closest('[data-select]');
    if (link && !event.metaKey && !event.ctrlKey && !event.shiftKey) { if (select(link.dataset.select, link)) event.preventDefault(); return; }
    if (event.target.closest('[data-run]')) {
      if (arena.classList.contains('is-playing')) window.SURVIVE.quit();
      else { select('survive'); window.SURVIVE.start(); print('Survive 20s started' + (window.SURVIVE.tuned ? ' with your settings' : '')); }
    }
  });
  // A second click opens the page.
  editor.addEventListener('dblclick', function (event) { var link = event.target.closest('a[data-select]'); if (link && link.dataset.select !== 'survive' && link.getAttribute('href') !== '#contact') location.href = link.href; });

  /* play mode tints the editor, so you never forget it is running */
  new MutationObserver(function () {
    var on = arena.classList.contains('is-playing');
    document.body.classList.toggle('play-mode', on);
    name.textContent = on || arena.querySelector('[data-result]:not([hidden])') ? 'Game' : 'Scene';
    runs.forEach(function (b) { var l = b.querySelector('[data-run-label]') || b; l.textContent = on ? 'Stop' : 'Survive 20s'; });
  }).observe(arena, { attributes: true, attributeFilter: ['class'] });

  /* tuning */
  var original = null, sliders = editor.querySelectorAll('[data-tune]'), reset = editor.querySelector('[data-tune-reset]');
  function tune() {
    var rules = window.SURVIVE.rules, v = {};
    if (!original) original = Object.assign({}, rules);
    sliders.forEach(function (s) { v[s.dataset.tune] = Number(s.value); s.parentNode.querySelector('output').textContent = Number(s.value).toFixed(1) + '×'; });
    rules.bulletSpeed = original.bulletSpeed * v.speed; rules.bulletSpeedEnd = original.bulletSpeedEnd * v.speed;
    rules.shotEvery = original.shotEvery / v.count; rules.shotEveryEnd = original.shotEveryEnd / v.count;
    rules.slowLasts = original.slowLasts * v.slow;
    window.SURVIVE.tuned = v.speed !== 1 || v.count !== 1 || v.slow !== 1;
    reset.hidden = !window.SURVIVE.tuned;
  }
  sliders.forEach(function (s) { s.value = 1; s.addEventListener('input', tune); });
  reset.addEventListener('click', function () { sliders.forEach(function (s) { s.value = 1; }); tune(); sliders[0].focus(); });

  var best = log.querySelector('[data-best]'), copy = editor.querySelector('[data-best-copy]');
  function same() { copy.textContent = best.textContent; }
  new MutationObserver(same).observe(best, { childList: true }); 
  addEventListener('load', same);
  place();
})();
