/** Windows that open, close, come to the front and can be dragged by their bar. */
(function () {
  'use strict';
  var time = document.querySelector('[data-time]');
  if (time) {
    var tick = function () { time.textContent = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); };
    tick();
    setInterval(tick, 10000);
  }
  var desktop = document.querySelector('[data-desktop]');
  if (!desktop) return;
  var wide = matchMedia('(min-width: 1000px)');
  var top = 10;
  var step = 0;
  // The character in the corner, and a sound effect where you click.
  var guide = document.querySelector('[data-guide-text]');
  var calm = matchMedia('(prefers-reduced-motion: reduce)');
  function say(text) {
    if (!guide || !text) return;
    guide.textContent = text;
    guide.classList.remove('is-new'); void guide.offsetWidth; guide.classList.add('is-new');
  }
  function sound(word, x, y) {
    if (calm.matches) return;
    var fx = document.createElement('span');
    fx.className = 'pop'; fx.textContent = word; fx.setAttribute('aria-hidden', 'true');
    fx.style.left = x + 'px'; fx.style.top = y + 'px';
    document.body.appendChild(fx);
    setTimeout(function () { fx.remove(); }, 600);
  }
  function front(win) { top += 1; win.style.zIndex = top; }

  function open(id, from) {
    var win = document.getElementById(id);
    if (!win) return false;
    var hidden = win.hidden;
    win.hidden = false;
    front(win);
    say(win.dataset.say);
    if (wide.matches && hidden && !win.style.left && win.classList.contains('win--look')) {
      var room = desktop.getBoundingClientRect();
      win.style.left = Math.max(120, Math.min(room.width - win.offsetWidth - 130, room.width * 0.28 + step * 34)) + 'px';
      win.style.top = Math.max(16, Math.min(room.height - win.offsetHeight - 16, 40 + step * 30)) + 'px';
      step = (step + 1) % 5;
    }
    win.opener = from;
    if (!wide.matches) win.scrollIntoView({ block: 'nearest' });
    var target = win.querySelector('[data-close]');
    if (target) target.focus({ preventScroll: true });
    return true;
  }
  document.addEventListener('click', function (event) {
    var link = event.target.closest('[data-open]');
    if (link && !event.metaKey && !event.ctrlKey && !event.shiftKey && open(link.dataset.open, link)) { if (event.clientX) sound('POP', event.clientX, event.clientY); event.preventDefault(); return; }
    var close = event.target.closest('[data-close]');
    if (close) {
      var win = close.closest('.win');
      if (window.SURVIVE && win.id === 'w-game') window.SURVIVE.quit();
      win.hidden = true;
      if (event.clientX) sound('SLAM', event.clientX, event.clientY);
      if (win.opener) win.opener.focus({ preventScroll: true });
    }
  });
  desktop.addEventListener('pointerdown', function (event) {
    var win = event.target.closest('.win');
    if (!win) return;
    front(win);
    var bar = event.target.closest('.win__bar');
    if (!bar || event.target.closest('button') || !wide.matches || event.button) return;
    var room = desktop.getBoundingClientRect();
    var box = win.getBoundingClientRect();
    var dx = event.clientX - box.left;
    var dy = event.clientY - box.top;
    win.classList.add('is-dragged');
    win.style.right = win.style.bottom = 'auto';
    function move(e) {
      win.style.left = Math.max(60 - box.width, Math.min(room.width - 60, e.clientX - dx - room.left)) + 'px';
      win.style.top = Math.max(0, Math.min(room.height - 36, e.clientY - dy - room.top)) + 'px';
    }
    move(event);
    function drop() { win.classList.remove('is-dragged'); removeEventListener('pointermove', move); removeEventListener('pointerup', drop); removeEventListener('pointercancel', drop); }
    addEventListener('pointermove', move); addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
    event.preventDefault();
  });
})();
