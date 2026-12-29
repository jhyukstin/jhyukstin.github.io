/** The prompt at the bottom of every page. Type help to see what it knows. */
(function () {
  'use strict';
  var form = document.querySelector('[data-prompt]');
  if (!form) return;
  var input = form.querySelector('input');
  var log = document.querySelector('[data-log]');
  var base = form.dataset.base;
  var data = document.querySelector('[data-projects]');
  var projects = data ? JSON.parse(data.textContent) : [];
  var history = [];
  var at = 0;
  var HELP = [['play', 'survive 20 seconds'], ['work', 'list the projects'], ['open <name>', 'open a project, such as open thang'], ['scores', 'awards, Overwatch and your best run'], ['about', 'who I am'], ['contact', 'how to reach me'], ['clear', 'close this panel']];

  function say(lines, tone) {
    log.hidden = false;
    lines.forEach(function (line) {
      var p = document.createElement('p');
      if (tone) p.className = tone;
      if (Array.isArray(line)) {
        var b = document.createElement('b'); b.textContent = line[0]; p.appendChild(b); p.appendChild(document.createTextNode(line[1]));
      } else p.textContent = line;
      log.appendChild(p);
    });
    log.scrollTop = log.scrollHeight;
  }
  function clear() { log.textContent = ''; log.hidden = true; }
  function show(id, page) {
    var target = document.getElementById(id);
    if (!target) { location.href = base + page; return; }
    clear();
    target.scrollIntoView({ block: 'start' });
    target.classList.remove('is-fresh'); void target.offsetWidth; target.classList.add('is-fresh');
  }
  function run(text) {
    var words = text.trim().toLowerCase().split(/\s+/);
    var name = words[0];
    var rest = words.slice(1).join(' ');
    if (!name) return;
    if (name === 'help' || name === '?') { clear(); say(HELP); }
    else if (name === 'play') { if (window.SURVIVE) { clear(); window.SURVIVE.start(); } else location.href = base + 'index.html#play'; }
    else if (name === 'work' || name === 'ls') show('work', 'projects.html');
    else if (name === 'scores') show('scores', 'index.html#scores');
    else if (name === 'about' || name === 'whoami') show('about', 'about.html');
    else if (name === 'contact') show('contact', 'index.html#contact');
    else if (name === 'home' || name === 'cd') location.href = base + 'index.html';
    else if (name === 'clear') clear();
    else if (name === 'open' || name === 'cat') {
      if (!projects.length) { location.href = base + 'projects.html'; return; }
      var key = rest.replace(/[^a-z0-9]/g, '');
      var hit = key && projects.filter(function (p) { return (p[0] + p[1]).toLowerCase().replace(/[^a-z0-9]/g, '').indexOf(key) >= 0; })[0];
      if (hit) location.href = base + 'projects/' + hit[0] + '.html';
      else { clear(); say([rest ? 'No project called "' + rest + '". Try one of these:' : 'Open which one?'], rest ? 'is-error' : ''); say(projects.map(function (p) { return ['open ' + p[0], p[1]]; })); }
    } else { clear(); say(['I don\'t know "' + name + '". Type help to see the commands.'], 'is-error'); }
  }
  form.addEventListener('submit', function (event) {
    event.preventDefault();
    var text = input.value;
    if (text.trim()) history.push(text);
    at = history.length;
    input.value = '';
    if (/^\s*play/i.test(text)) input.blur();
    run(text);
  });
  form.addEventListener('click', function (event) { var b = event.target.closest('[data-run]'); if (b) run(b.dataset.run); });
  input.addEventListener('keydown', function (event) {
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      at = Math.max(0, Math.min(history.length, at + (event.key === 'ArrowUp' ? -1 : 1)));
      input.value = history[at] || '';
      event.preventDefault();
    } else if (event.key === 'Tab' && input.value) {
      var options = ['play', 'work', 'scores', 'about', 'contact', 'help', 'clear'].concat(projects.map(function (p) { return 'open ' + p[0]; }));
      var match = options.filter(function (o) { return o.indexOf(input.value.toLowerCase()) === 0; })[0] || (/^o/.test(input.value) ? 'open ' : '');
      if (match && match !== input.value) { input.value = match; event.preventDefault(); }
    } else if (event.key === 'Escape') { clear(); input.blur(); }
  });
  document.addEventListener('keydown', function (event) {
    if (event.key === '/' && !/INPUT|TEXTAREA/.test(document.activeElement.tagName) && !document.querySelector('.is-playing')) { input.focus(); event.preventDefault(); }
  });
})();
