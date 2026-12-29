/** The service: screens by number, a prompt that is always listening, and the clock. */
(function () {
  'use strict';
  var ask = document.querySelector('[data-ask]');
  if (!ask) return;
  var input = ask.querySelector('input');
  var note = ask.querySelector('[data-ask-note]');
  var base = ask.dataset.base;
  var arena = document.querySelector('[data-arena]');
  var screens = document.querySelectorAll('[data-screen]');
  var pages = document.querySelector('[data-pages]');
  var calm = matchMedia('(prefers-reduced-motion: reduce)');
  function shown(el) { return el.getClientRects().length > 0; }
  function playing() { return arena && arena.classList.contains('is-playing'); }

  /* Each screen arrives from the top down, the way a modem drew it. */
  function draw(el) {
    if (calm.matches || !el.animate) return;
    el.animate([{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 420, easing: 'steps(14)' });
  }
  function show(id, quiet) {
    var target = document.querySelector('[data-screen="' + id + '"]');
    if (!target) return false;
    if (window.SURVIVE && id !== 'menu') window.SURVIVE.quit();
    screens.forEach(function (s) { s.hidden = s !== target; });
    note.textContent = '';
    scrollTo(0, 0);
    draw(target);
    if (!quiet) { var first = target.querySelector('[data-n]'); if (first && !matchMedia('(pointer: coarse)').matches) first.focus({ preventScroll: true }); }
    return true;
  }
  function go(id) {
    if (id === 'play') { if (!show('menu', true)) { location.href = base + 'index.html'; return; } window.SURVIVE.start(); return; }
    if (!show(id)) location.href = base + 'index.html';
  }

  function run(text) {
    var t = text.trim().toLowerCase();
    if (!t) return;
    if (t === 'm' || t === 'menu' || t === '0') return go('menu');
    if (/^\d+$/.test(t)) {
      if (pages) { var url = JSON.parse(pages.textContent)[t - 1]; if (url) { location.href = base + url; return; } }
      else {
        var link = Array.prototype.filter.call(document.querySelectorAll('[data-n="' + Number(t) + '"]'), shown)[0];
        if (link) { link.click(); return; }
      }
      note.textContent = 'There is no number ' + t + ' here.'; return;
    }
    var name = { work: 'work', play: 'play', about: 'about', awards: 'awards', contact: 'mail' }[t];
    if (name && screens.length) return go(name);
    note.textContent = 'Type a number, or M for the menu.';
  }
  ask.addEventListener('submit', function (event) { event.preventDefault(); var t = input.value; input.value = ''; input.blur(); run(t); });

  document.addEventListener('click', function (event) {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    var link = event.target.closest('[data-go]');
    if (link && screens.length) { event.preventDefault(); go(link.dataset.go); }
    else if (event.target.closest('[data-menu]') && screens.length) { event.preventDefault(); go('menu'); }
    else if (screens.length && event.target.closest('.line a[href="#contact"]')) { event.preventDefault(); go('mail'); }
  });

  /* Typing anywhere lands in the prompt. Arrow keys move through the numbers. */
  document.addEventListener('keydown', function (event) {
    if (playing() || event.metaKey || event.ctrlKey || event.altKey) return;
    if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && screens.length) {
      var all = Array.prototype.filter.call(document.querySelectorAll('[data-n]'), shown);
      var at = all.indexOf(document.activeElement);
      if (!all.length) return;
      all[at < 0 ? 0 : (at + (event.key === 'ArrowDown' ? 1 : all.length - 1)) % all.length].focus();
      event.preventDefault();
    } else if (event.key === 'Escape' && screens.length) go('menu');
    else if (/^[a-z0-9]$/i.test(event.key) && document.activeElement !== input) { input.focus({ preventScroll: true }); note.textContent = ''; }
  });

  /* the board shows the picture of the line you are on */
  document.querySelectorAll('[data-row]').forEach(function (row) {
    function peek() {
      document.querySelectorAll('[data-peek]').forEach(function (p) { p.hidden = p.dataset.peek !== row.dataset.row; });
      document.querySelectorAll('[data-row]').forEach(function (r) { r.classList.toggle('is-on', r === row); });
    }
    row.addEventListener('mouseenter', peek);
    row.addEventListener('focusin', peek);
    row.addEventListener('click', function (event) { if (!event.target.closest('a')) row.querySelector('a').click(); });
  });

  /* time online, kept while you move between pages */
  var clock = document.querySelector('[data-online]'), since = Date.now();
  try { since = Number(sessionStorage.getItem('online-since')) || since; sessionStorage.setItem('online-since', since); } catch (e) { /* starts again on each page */ }
  function tick() { var s = Math.floor((Date.now() - since) / 1000); clock.textContent = String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); }
  tick(); setInterval(tick, 1000);
})();
