/**
 * Look: a designer's notebook, open on a cutting mat.
 *
 * Projects are prints that can be pushed around the desk, redrawn in ballpoint until
 * you point at them (build/sketch.py). A visitor can pick up a pen and draw on the
 * pages (assets/js/desk.js), and the mini-game is a doodle.
 */
import { existsSync } from 'node:fs';

const picture = (p, base, h, sizes, alt = '') => {
  const pic = p.hero || p.thumbnail;
  const file = `assets/images/sketch/${p.slug}.png`;
  return `<span class="art">${h.image({ ...pic, alt }, base, { sizes })}${existsSync(file) ? `<img class="art__pen" src="${h.escUrl(base + file)}" alt="" width="800" height="450" loading="lazy">` : ''}</span>`;
};
// Where each print lies on the desk: left or right edge, top (%), turn (deg).
const PLACES = [['l', 4, 2, -4], ['r', 4, 2, 3], ['l', 8, 21, 3], ['r', 8, 21, -3], ['l', 4, 40, -2], ['r', 4, 40, 4], ['l', 9, 59, 4], ['r', 8, 59, -4], ['l', 6, 78, -3]];

export const theme = {
  color: '#1c6a57',
  fonts: ['assets/fonts/playpen-sans.woff2'],
  scripts: ['assets/js/skin.js', 'assets/js/desk.js'],

  header({ profile, base, current }, { esc, escUrl }) {
    const link = (href, label, id) => `<a class="tab tab--${id}" href="${escUrl(base + href)}"${current === id ? ' aria-current="page"' : ''}>${label}</a>`;
    return `<header class="tabs"><nav aria-label="Main">
  <a class="tab tab--home" href="${escUrl(base + 'index.html')}">${esc(profile.name)}</a>${link('projects.html', 'Work', 'work')}${link('about.html', 'About', 'about')}<a class="tab tab--mail" href="#contact">Contact</a>${profile.resumeHref ? link(profile.resumeHref, 'Résumé', 'cv') : ''}
</nav></header>`;
  },

  footer({ profile, home, links }, { esc, escUrl, list }) {
    if (home) return '';
    return `<footer class="sheet sheet--end" id="contact"><div class="wrap">
  <p class="end__say">${esc([].concat(profile.contactHeadline).join(' '))}</p>
  <p><a class="mail" href="mailto:${esc(profile.email)}">${esc(profile.email)}</a></p>
  <p class="contact__links">${list(links, (l) => `<a href="${escUrl(l.href)}" target="_blank" rel="noopener">${esc(l.label)}</a>`)}</p>
</div></footer>`;
  },

  frame({ main, project }, { field }) {
    return `<div class="page sheet"${project ? ` ${field(project.color)}` : ''}>${main}</div>`;
  },

  list({ projects, base }, h) {
    const { esc, escUrl, role } = h;
    return `<ul class="prints">
${projects.map((p) => `    <li><a class="print" href="${escUrl(base + p.url)}">${picture(p, base, h, '(min-width: 1000px) 360px, 94vw')}<strong>${esc(p.title)}</strong></a>
      <p>${esc(p.summary || p.subtitle)}</p><p class="prints__role">${esc(role(p))}${p.badge ? `. ${esc(p.badge)}` : ''}</p></li>`).join('\n')}
  </ul>`;
  },

  home({ profile, projects, base }, h) {
    const { esc, escUrl, scores, GAME_CANVAS } = h;
    return `<div class="desk" data-desk>
  <div class="book" data-book>
    <section class="leaf leaf--left" aria-label="Introduction">
      <h1>${profile.name.split(' ').map((w) => `<span>${esc(w)}</span>`).join(' ')}</h1>
      <p class="leaf__title"><mark>${esc(profile.title)}</mark></p>
      <p class="leaf__line">${esc(profile.heroLine)}</p>
      <img class="leaf__me" src="${escUrl(base + 'assets/images/sketch/me.png')}" alt="" width="480" height="480">
    </section>
    <section class="leaf leaf--right" aria-label="Mini-game">
      <div class="arena" data-arena>
        ${GAME_CANVAS}
        <div class="arena__panel" data-intro><p>Dodge the paper planes!</p><button class="ring js-only" type="button" data-play>Survive 20s</button></div>
        <div class="arena__panel" data-result hidden><p class="arena__title" data-result-title tabindex="-1" aria-live="polite"></p><p data-result-best></p><button class="ring" type="button" data-play>Play again</button></div>
        <p class="arena__clock" data-clock aria-hidden="true">20.0</p><div class="slowbar" aria-hidden="true"><span>Slow time</span><div class="gauge"><span data-bar></span></div></div>
        <button class="ring" type="button" data-slow>Slow time</button><button class="ring" type="button" data-quit>Quit</button>
      </div>
    </section>
      <section class="note note--record" data-loose aria-labelledby="record-h"><h2 id="record-h">Record</h2><ul>
${scores(profile, base).map((s) => `        <li${s.best ? ' class="js-only"' : ''}><span>${esc(s.where)}</span> <strong${s.best ? ' data-best' : ''}>${esc(s.result)}</strong></li>`).join('\n')}
      </ul></section>
    <span class="spiral" aria-hidden="true"></span>
    <canvas class="doodle" data-doodle aria-hidden="true"></canvas>
  </div>
  <section class="scatter" id="work" aria-label="Work">
${projects.map((p, i) => { const [side, x, y, r] = PLACES[i % PLACES.length]; return `    <a class="print loose" data-loose style="--${side === 'l' ? 'l' : 'r-side'}:${x / 8}rem;--y:${y}%;--r:${r}deg" href="${escUrl(base + p.url)}" draggable="false">${picture(p, base, h, '260px')}<strong>${esc(p.title)}</strong></a>`; }).join('\n')}
  </section>
      <section class="note note--mail" id="contact" data-loose aria-label="Contact"><p><a class="mail" href="mailto:${esc(profile.email)}">${esc(profile.email)}</a></p><p>${(profile.resumeHref ? [{ label: 'Résumé', href: base + profile.resumeHref }] : []).concat(profile.social.filter((l) => l.href)).map((l) => `<a href="${escUrl(l.href)}" target="_blank" rel="noopener">${esc(l.label)}</a>`).join(' ')}</p></section>
  <div class="pens js-only" role="group" aria-label="Draw on the notebook">
    <button class="pen pen--blue" type="button" data-pen="#263e9e" aria-pressed="false"><span>Blue pen</span></button><button class="pen pen--red" type="button" data-pen="#d3263a" aria-pressed="false"><span>Red pen</span></button><button class="pen pen--erase" type="button" data-erase hidden><span>Erase</span></button>
  </div>
</div>`;
  },
};
