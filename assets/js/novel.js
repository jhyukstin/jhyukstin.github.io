/** The conversation on the first screen: shows one node at a time and types its line out. */
(function () {
  'use strict';
  var scene = document.querySelector('[data-novel]');
  if (!scene) return;
  var aloud = scene.querySelector('[data-aloud]');
  var calm = matchMedia('(prefers-reduced-motion: reduce)');
  var timer = 0;
  var finish = null;

  /** Reveals the line letter by letter. The rest is there but invisible, so the box never jumps. */
  function type(line) {
    clearTimeout(timer);
    if (finish) finish();
    if (calm.matches || line.children.length) return;
    var text = line.textContent;
    var at = 0;
    var rest = document.createElement('span');
    rest.style.visibility = 'hidden';
    var seen = document.createTextNode('');
    line.textContent = '';
    line.append(seen, rest);
    finish = function () { clearTimeout(timer); line.textContent = text; finish = null; };
    (function next() {
      at = Math.min(text.length, at + 2);
      seen.data = text.slice(0, at);
      rest.textContent = text.slice(at);
      if (at >= text.length) { finish(); return; }
      timer = setTimeout(next, /[.?!,:]/.test(text[at - 1]) ? 130 : 26);
    })();
  }

  function show(id, focus) {
    var node = scene.querySelector('[data-node="' + id + '"]');
    if (!node) return false;
    scene.querySelectorAll('[data-node]').forEach(function (n) { n.hidden = n !== node; });
    scene.querySelectorAll('.scene__cgs span').forEach(function (cg) { cg.classList.toggle('is-shown', cg.id === node.dataset.cg); });
    scene.classList.toggle('has-cg', Boolean(node.dataset.cg));
    var line = node.querySelector('[data-line]');
    if (focus) {
      aloud.textContent = line.textContent;
      node.querySelector('.choice').focus({ preventScroll: true });
    }
    type(line);
    return true;
  }

  scene.addEventListener('click', function (event) {
    var link = event.target.closest('[data-go]');
    if (link && !event.metaKey && !event.ctrlKey && !event.shiftKey) {
      if (show(link.dataset.go, true)) event.preventDefault();
    } else if (finish && !event.target.closest('a, button')) finish();
  });
  // Up and down walk through the replies, as in the games.
  scene.addEventListener('keydown', function (event) {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    if (scene.classList.contains('is-playing') || !event.target.classList.contains('choice')) return;
    var all = Array.prototype.filter.call(scene.querySelectorAll('.choice'), function (c) { return c.offsetParent; });
    all[(all.indexOf(event.target) + (event.key === 'ArrowDown' ? 1 : all.length - 1)) % all.length].focus();
    event.preventDefault();
  });
  show('start');
})();
