/**
 * Look: a manga.
 *
 * Black ink, screentone and one red. Every block is a panel on a page, people
 * speak in balloons, and the project art is printed in screentone until you
 * point at it. The panels' slanted edges are set per panel with `cut`.
 */
import { existsSync } from 'node:fs';

const CUTS = {
  none: 'polygon(0 0,100% 0,100% 100%,0 100%)',
  right: 'polygon(0 0,100% 0,calc(100% - var(--slant)) 100%,0 100%)',
  left: 'polygon(var(--slant) 0,100% 0,100% 100%,0 100%)',
  rightUp: 'polygon(0 0,calc(100% - var(--slant)) 0,100% 100%,0 100%)',
  leftUp: 'polygon(0 0,100% 0,100% 100%,var(--slant) 100%)',
  both: 'polygon(0 0,calc(100% - var(--slant)) 0,100% 100%,var(--slant) 100%)',
};
const panel = (cls, cut, inner, tag = 'div', attrs = '') => `<${tag} class="panel ${cls}" style="--cut:${CUTS[cut]}"${attrs}><div class="panel__in">${inner}</div></${tag}>`;

const print = (slug, base, { escUrl }, focus) => {
  const file = `assets/images/tone/${slug}.png`;
  return existsSync(file) ? `<img class="tone" src="${escUrl(base + file)}" alt=""${focus ? ` style="object-position:${focus}"` : ''} loading="lazy">` : '';
};

export const theme = {
  color: '#ffffff',
  fonts: ['assets/fonts/dela-gothic-one.woff2', 'assets/fonts/shantell-sans.woff2'],
  scripts: ['assets/js/skin.js'],

  header({ profile, base, current }, { esc, escUrl }) {
    const link = (href, label, id) => `<a href="${escUrl(base + href)}"${current === id ? ' aria-current="page"' : ''}>${label}</a>`;
    return `<header class="top">
  <a class="top__name" href="${escUrl(base + 'index.html')}">${esc(profile.name)}</a>
  <nav aria-label="Main">${link('projects.html', 'Work', 'work')}${link('about.html', 'About', 'about')}<a href="#contact">Contact</a>${profile.resumeHref ? link(profile.resumeHref, 'Résumé') : ''}</nav>
</header>`;
  },

  footer({ profile, base, links }, h) {
    const { esc, escUrl, list } = h;
    return `<footer class="wrap last" id="contact">${panel('last__panel', 'none', `
    ${print('me', base, h)}
    <div class="balloon balloon--left"><h2>${esc([].concat(profile.contactHeadline).join(' '))}</h2>
      <p><a class="mail" href="mailto:${esc(profile.email)}">${esc(profile.email)}</a></p>
      <ul class="contact__links">${list(links, (l) => `<li><a href="${escUrl(l.href)}" target="_blank" rel="noopener">${esc(l.label)}</a></li>`)}</ul></div>`)}
  </footer>`;
  },

  frame({ main, project }, { field }) {
    return `<div class="leaf"${project ? ` ${field(project.color)}` : ''}>${main}</div>`;
  },

  /** Panels in rows of two and three, slanted towards each other. */
  list({ projects, base }, h) {
    const { esc, escUrl, image, role } = h;
    // width, cut, and the corner that the cut leaves free for the caption
    const plan = [['w7', 'right', 'left'], ['w5', 'left', 'right'], ['w5', 'rightUp', 'left'], ['w7', 'leftUp', 'right'], ['w4', 'right', 'left'], ['w4', 'left', 'right'], ['w4', 'none', 'left'], ['w6', 'rightUp', 'right'], ['w6', 'leftUp', 'right']];
    return `<ul class="page-grid">
${projects.map((p, i) => {
  const [w, cut, corner] = plan[i % plan.length];
  return panel(`scene ${w}`, cut, `${image({ ...(p.hero || p.thumbnail) }, base, { sizes: '(min-width: 860px) 50vw, 94vw' })}${print(p.slug, base, h, (p.hero || p.thumbnail)?.focus)}
      <div class="caption${corner === 'right' ? ' caption--right' : ''}"><h3><a href="${escUrl(base + p.url)}">${esc(p.title)}</a></h3><p>${esc(p.summary || p.subtitle)}</p><p class="caption__role">${esc([role(p), p.badge].filter(Boolean).join('. '))}</p></div>`, 'li');
}).join('\n')}
  </ul>`;
  },

  home({ profile, projects, base }, h) {
    const { esc, escUrl, scores, GAME_CANVAS, SMALL_PLAY, education } = h;
    return `<div class="wrap">
  <section class="cover" aria-label="Introduction and mini-game">
    ${panel('cover__game', 'right', `<div class="arena" data-arena>
      ${GAME_CANVAS}
      <h1 data-clear>${profile.name.split(' ').map((w) => `<span>${esc(w)}</span>`).join(' ')}</h1>
      <div class="arena__panel" data-intro><div class="balloon balloon--up"><p>Think you can last 20 seconds?</p><button class="button js-only" type="button" data-play>${SMALL_PLAY}Survive 20s</button></div></div>
      <div class="arena__panel" data-result hidden><div class="balloon"><p class="arena__title" data-result-title tabindex="-1" aria-live="polite"></p><p data-result-best></p><button class="button" type="button" data-play>${SMALL_PLAY}Play again</button></div></div>
      <p class="count" data-clock aria-hidden="true">20.0</p><div class="gauge" aria-hidden="true"><span data-bar></span></div>
      <button class="button" type="button" data-slow>Slow time</button><button class="button" type="button" data-quit>Quit</button>
    </div>`)}
    ${panel('cover__art', 'left', `${print('cover', base, h)}<p class="sfx" aria-hidden="true">BANG</p>`)}
    ${panel('cover__me', 'rightUp', `${print('me', base, h)}<div class="balloon balloon--left"><p class="who">${esc(profile.title)}</p><p>${esc(profile.heroLine)}</p></div>`)}
    ${panel('cover__scores', 'leftUp', `<h2>Scoreboard</h2><ul>
${scores(profile, base).map((s) => `      <li${s.best ? ' class="js-only"' : ''}><span>${esc(s.where)}</span><strong${s.best ? ' data-best' : ''}>${esc(s.result)}</strong><span>${s.more}</span></li>`).join('\n')}
    </ul>`)}
  </section>

  <section class="chapter" aria-labelledby="work-h">
    <h2 id="work-h">Chapter 1: The games</h2>
    ${this.list({ projects, base }, h)}
  </section>

  <section class="chapter" aria-labelledby="about-h">
    <h2 id="about-h">Chapter 2: About me</h2>
    ${panel('story', 'none', `<div class="story__text"><p class="lead">${esc(profile.bio)}</p>${education(profile)}<p><a href="${escUrl(base + 'about.html')}">Experience, skills and publications</a></p></div>`)}
  </section>
</div>`;
  },
};
