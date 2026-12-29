/**
 * Liquid glass.
 *
 * Every element with the class "glass" gets a rim of light that follows the
 * pointer. In Chromium browsers it also bends what is behind it, the way a
 * thick pane of glass does: for each element this draws a displacement map (how
 * far each point of the pane shifts the picture) and hands it to an SVG filter.
 * Safari and Firefox cannot run that filter on a backdrop, so there the glass is
 * a clear blur with the same rim, which is set in site.css.
 */
(function () {
  'use strict';
  var panes = Array.prototype.slice.call(document.querySelectorAll('.glass'));
  if (!panes.length) return;

  var brands = (navigator.userAgentData && navigator.userAgentData.brands) || [];
  var chromium =
    brands.some(function (b) { return b.brand === 'Chromium'; }) ||
    (!brands.length && /Chrome\//.test(navigator.userAgent));
  var plain = matchMedia('(prefers-reduced-transparency: reduce)').matches;

  var NS = 'http://www.w3.org/2000/svg';
  var defs = null;
  function make(name, attributes, parent) {
    var node = document.createElementNS(NS, name);
    Object.keys(attributes).forEach(function (k) { node.setAttribute(k, attributes[k]); });
    if (parent) parent.appendChild(node);
    return node;
  }

  /**
   * The map for a rounded pane. Red is the horizontal shift and green the
   * vertical one; mid grey means "leave it alone". The middle of the pane is
   * flat, and the curved edge pulls the picture inwards, more so towards the rim.
   */
  function drawMap(width, height, radius, bezel) {
    var canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    var context = canvas.getContext('2d');
    var pixels = context.createImageData(width, height);
    var data = pixels.data;
    var halfW = width / 2;
    var halfH = height / 2;
    for (var y = 0; y < height; y += 1) {
      for (var x = 0; x < width; x += 1) {
        var px = x + 0.5 - halfW;
        var py = y + 0.5 - halfH;
        var qx = Math.abs(px) - (halfW - radius);
        var qy = Math.abs(py) - (halfH - radius);
        var nx = 0;
        var ny = 0;
        var depth; // distance in from the rim
        if (qx > 0 && qy > 0) {
          var d = Math.hypot(qx, qy) || 1;
          depth = radius - d;
          nx = (qx / d) * Math.sign(px);
          ny = (qy / d) * Math.sign(py);
        } else if (qx > qy) {
          depth = radius - qx;
          nx = Math.sign(px);
        } else {
          depth = radius - qy;
          ny = Math.sign(py);
        }
        var t = Math.max(0, Math.min(1, depth / bezel));
        var pull = 1 - Math.sqrt(1 - (1 - t) * (1 - t)); // the profile of a round edge
        var i = (y * width + x) * 4;
        data[i] = 128 - nx * pull * 127;
        data[i + 1] = 128 - ny * pull * 127;
        data[i + 2] = 128;
        data[i + 3] = 255;
      }
    }
    context.putImageData(pixels, 0, 0);
    return canvas.toDataURL();
  }

  function bend(pane, index) {
    var width = Math.round(pane.offsetWidth);
    var height = Math.round(pane.offsetHeight);
    if (width < 8 || height < 8 || pane.dataset.size === width + 'x' + height) return;
    pane.dataset.size = width + 'x' + height;
    var radius = Math.min(parseFloat(getComputedStyle(pane).borderTopLeftRadius) || 0, width / 2, height / 2);
    var bezel = Math.max(9, Math.min(34, height * 0.46, radius || 12));
    var id = 'glass-' + index;
    var old = document.getElementById(id);
    if (old) old.remove();
    var filter = make('filter', {
      id: id, x: 0, y: 0, width: width, height: height,
      filterUnits: 'userSpaceOnUse', primitiveUnits: 'userSpaceOnUse', 'color-interpolation-filters': 'sRGB',
    }, defs);
    make('feGaussianBlur', { in: 'SourceGraphic', stdDeviation: pane.dataset.blur || 2.2, result: 'soft' }, filter);
    make('feImage', { href: drawMap(width, height, radius, bezel), x: 0, y: 0, width: width, height: height, preserveAspectRatio: 'none', result: 'map' }, filter);
    make('feDisplacementMap', { in: 'soft', in2: 'map', scale: Math.round(bezel * 3.6), xChannelSelector: 'R', yChannelSelector: 'G', result: 'bent' }, filter);
    make('feColorMatrix', { in: 'bent', type: 'saturate', values: 1.35 }, filter);
    pane.style.setProperty('--bend', 'url(#' + id + ')');
  }

  if (chromium && !plain) {
    var svg = make('svg', { width: 0, height: 0, 'aria-hidden': 'true', style: 'position:absolute' }, document.body);
    defs = make('defs', {}, svg);
    document.documentElement.classList.add('bends');
    var watcher = new ResizeObserver(function (entries) {
      entries.forEach(function (entry) { bend(entry.target, panes.indexOf(entry.target)); });
    });
    panes.forEach(function (pane) { watcher.observe(pane); });
  }

  // Past the dark first screen the menu switches to dark lettering.
  var arena = document.querySelector('[data-arena]');
  if (arena) {
    new IntersectionObserver(function (entries) {
      document.body.classList.toggle('is-past', !entries[0].isIntersecting);
    }, { rootMargin: matchMedia('(max-width: 640px)').matches ? '-92% 0px 0px' : '0px 0px -94%' }).observe(arena);
  }

  // The highlight on the rim turns to face the pointer.
  var waiting = false;
  addEventListener('pointermove', function (event) {
    if (waiting || event.pointerType !== 'mouse') return;
    waiting = true;
    requestAnimationFrame(function () {
      waiting = false;
      panes.forEach(function (pane) {
        var box = pane.getBoundingClientRect();
        if (box.bottom < -50 || box.top > innerHeight + 50) return;
        var angle = Math.atan2(event.clientY - box.top - box.height / 2, event.clientX - box.left - box.width / 2);
        pane.style.setProperty('--light', (angle * 180) / Math.PI + 90 + 'deg');
      });
    });
  }, { passive: true });
})();
