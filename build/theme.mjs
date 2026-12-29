/**
 * Look: an arcade game.
 *
 * The first screen is a title screen with a menu you can steer with the arrow
 * keys. The projects are stages on a select screen: pixel art that sharpens into
 * the real picture when you point at it. The inner pages are dialogue boxes.
 */
import { existsSync } from 'node:fs';

const heart = '<svg viewBox="0 0 9 8" width="27" height="24" aria-hidden="true" shape-rendering="crispEdges"><path fill="#ff4d5e" d="M1 1h3v1h1V1h3v1h1v3H8v1H7v1H6v1H3V7H2V6H1V5H0V2h1z"/><path fill="#fff" d="M2 2h1v1H2z"/></svg>';
const ART = [];
/** The pixel version under the real one; the real one shows on hover and focus. */
const art = (p, base, { image, escUrl }, sizes) => {
  const pixel = `assets/images/pixel/${p.slug}.png`;
  return `<span class="shot">${image(p.hero || p.thumbnail, base, { sizes })}${existsSync(pixel) ? `<img class="shot__pixels" src="${escUrl(base + pixel)}" alt="" width="112" height="63" loading="lazy">` : ''}</span>`;
};

export const theme = {
  color: '#14122b',
  fonts: ['assets/fonts/jersey-15.woff2'],
  scripts: ['assets/js/skin.js'],

  header({ profile, base, current }, { esc, escUrl }) {
    const link = (href, label, id) => `<a href="${escUrl(base + href)}"${current === id ? ' aria-current="page"' : ''}>${label}</a>`;
    return `<header class="hud">
  <a class="hud__name" href="${escUrl(base + 'index.html')}">${esc(profile.name)}</a>
  <nav aria-label="Main">${link('projects.html', 'Work', 'work')}${link('about.html', 'About', 'about')}<a href="#contact">Contact</a>${profile.resumeHref ? link(profile.resumeHref, 'Résumé') : ''}</nav>
</header>`;
  },

  footer({ profile, links }, { esc, escUrl, list }) {
    return `<footer class="continue" id="contact">
  <div class="wrap"><div class="box">
    <p class="continue__hearts">${heart}${heart}${heart}</p>
    <h2>${esc([].concat(profile.contactHeadline).join(' '))}</h2>
    <p><a class="button" href="mailto:${esc(profile.email)}">${esc(profile.email)}</a></p>
    <ul class="contact__links">${list(links, (l) => `<li><a href="${escUrl(l.href)}" target="_blank" rel="noopener">${esc(l.label)}</a></li>`)}</ul>
  </div></div>
</footer>`;
  },

  frame({ main, project }, { field }) {
    return `<div class="page"${project ? ` ${field(project.color)}` : ''}>${main}</div>`;
  },

  list({ projects, base }, h) {
    const { esc, escUrl, role } = h;
    return `<ol class="stages">
${projects.map((p, i) => `    <li class="stage"><a href="${escUrl(base + p.url)}">${art(p, base, h, '(min-width: 900px) 360px, 90vw')}
      <span class="stage__no">Stage ${i + 1}</span><strong>${esc(p.title)}</strong></a>
      <p>${esc(p.subtitle || p.summary)}</p><p class="stage__role">${esc([role(p), p.badge].filter(Boolean).join('. '))}</p></li>`).join('\n')}
  </ol>`;
  },

  home({ profile, projects, base }, h) {
    const { esc, escUrl, image, scores, GAME_CANVAS, education } = h;
    return `<section class="arena title" data-arena aria-label="Title screen">
  ${GAME_CANVAS}
  <div class="title__center">
    <h1 data-clear>${profile.name.split(' ').map((w) => `<span>${esc(w)}</span>`).join(' ')}</h1>
    <div class="title__panel" data-intro>
      <p class="title__role">${esc(profile.title)}</p>
      <p>${esc(profile.heroLine)}</p>
      <ul class="menu" data-menu>
        <li class="js-only"><button type="button" data-play>Survive 20s</button></li>
        <li><a href="#stages">Stage select</a></li>
        <li><a href="${escUrl(base + 'about.html')}">About me</a></li>
        <li><a href="#contact">Contact</a></li>
      </ul>
    </div>
    <div class="title__panel" data-result hidden>
      <p class="title__role" data-result-title tabindex="-1" aria-live="polite"></p><p data-result-best></p>
      <ul class="menu" data-menu><li><button type="button" data-play>Play again</button></li><li><a href="#stages">Stage select</a></li></ul>
    </div>
  </div>
  <div class="hudbar" aria-hidden="true"><span class="hudbar__time" data-clock>20.0</span><span class="gauge"><span data-bar></span></span></div>
  <button class="button" type="button" data-slow>Slow time</button><button class="button" type="button" data-quit>Quit</button>
</section>

<section class="wrap band" aria-labelledby="scores-h">
  <h2 id="scores-h">High scores</h2>
  <ul class="scores">
${scores(profile, base).map((s) => `    <li${s.best ? ' class="js-only"' : ''} style="--dot:${s.dot === '#17131c' ? '#ffffff' : s.dot}"><span class="scores__who">${esc(s.where)}</span><span class="scores__dots" aria-hidden="true"></span><strong${s.best ? ' data-best' : ''}>${esc(s.result)}</strong><span class="scores__more">${s.more}</span></li>`).join('\n')}
  </ul>
</section>

<section class="wrap band" id="stages" aria-labelledby="stages-h">
  <h2 id="stages-h">Stage select</h2>
  ${this.list({ projects, base }, h)}
</section>

<section class="wrap band" aria-labelledby="about-h">
  <div class="box talk">
    <div class="talk__face">${image(profile.photo, base, { sizes: '160px' })}</div>
    <div><h2 id="about-h">${esc(profile.name)}</h2><p>${esc(profile.bio)}</p>${education(profile)}<p><a href="${escUrl(base + 'about.html')}">Experience, skills and publications</a></p></div>
  </div>
</section>`;
  },
};
