/**
 * Look: a visual novel.
 *
 * The first screen is a conversation. Every answer is a "node" below: a line, an
 * optional picture, and the replies a visitor can pick. assets/js/novel.js shows
 * one node at a time and types it out; without JavaScript the first one is shown
 * and its replies are ordinary links.
 */
const sheet = (inner, cls = '') => `<div class="sheet ${cls}">${inner}</div>`;

export const theme = {
  color: '#2c3a86',
  fonts: ['assets/fonts/mplus-rounded-800.woff2', 'assets/fonts/mplus-rounded-500.woff2'],
  scripts: ['assets/js/skin.js', 'assets/js/novel.js'],

  header({ profile, base, current }, { esc, escUrl }) {
    const link = (href, label, id) => `<a href="${escUrl(base + href)}"${current === id ? ' aria-current="page"' : ''}>${label}</a>`;
    return `<header class="menu">
  <a class="menu__name" href="${escUrl(base + 'index.html')}">${esc(profile.name)}</a>
  <nav aria-label="Main">${link('projects.html', 'Work', 'work')}${link('about.html', 'About', 'about')}<a href="#contact">Contact</a>${profile.resumeHref ? link(profile.resumeHref, 'Résumé') : ''}</nav>
</header>`;
  },

  footer({ profile, base, links }, { esc, escUrl, list }) {
    return `<footer class="ending" id="contact"><div class="wrap ending__in">
  <img class="ending__me" src="${escUrl(base + 'assets/images/scene/me.webp')}" alt="" loading="lazy">
  <div class="box"><p class="box__name">Jaehyuk</p>
    <p class="box__line">${esc([].concat(profile.contactHeadline).join(' '))}</p>
    <p><a class="ending__mail" href="mailto:${esc(profile.email)}">${esc(profile.email)}</a></p>
    <p class="contact__links">${list(links, (l) => `<a href="${escUrl(l.href)}" target="_blank" rel="noopener">${esc(l.label)}</a>`)}</p></div>
</div></footer>`;
  },

  frame({ main, title, current, project, base }, { esc, escUrl, role }) {
    const say = project ? `My part in ${project.title}: ${role(project)}.` : current === 'about' ? 'Nice to meet you!' : current === 'work' ? 'These are the games I worked on. Which one first?' : title;
    return `<div class="page"><div class="page__sky"><div class="wrap page__talk"><img src="${escUrl(base + 'assets/images/scene/me.webp')}" alt=""><p class="page__say">${esc(say)}</p></div></div>
${sheet(main, 'wrap')}</div>`;
  },

  list({ projects, base }, { esc, escUrl, image, role }) {
    return `<ul class="gallery">
${projects.map((p) => `    <li><a href="${escUrl(base + p.url)}"><span class="gallery__pic">${image({ ...(p.hero || p.thumbnail), alt: '' }, base, { sizes: '(min-width: 1000px) 360px, 94vw' })}</span><strong>${esc(p.title)}</strong></a>
      <p>${esc(p.summary || p.subtitle)}</p><p class="gallery__role">${esc(role(p))}${p.badge ? `. ${esc(p.badge)}` : ''}</p></li>`).join('\n')}
  </ul>`;
  },

  home({ profile, projects, base }, h) {
    const { esc, escUrl, scores, GAME_CANVAS, image, education, role, links } = h;
    const go = (id, href, label) => `<li><a class="choice" data-go="${id}" href="${escUrl(href)}">${label}</a></li>`;
    const node = (id, line, choices, { extra = '', pic = '', wide = false, open = false } = {}) => `    <div class="node${wide ? ' node--wide' : ''}" data-node="${id}"${pic ? ` data-cg="cg-${pic}"` : ''}${open ? '' : ' hidden'}>
      <ul class="choices">${choices}</ul>
      <div class="box"><p class="box__name">Jaehyuk</p><p class="box__line" data-line>${line}</p>${extra}</div>
    </div>`;
    const back = (label = 'Something else') => go('start', '#top', label);
    const nodes = [
      node('start', `${esc(profile.heroLine)} What would you like to see?`,
        go('games', '#work', 'Show me your games')
        + `<li class="js-only"><button class="choice" type="button" data-play>Survive 20s</button></li>`
        + go('about', 'about.html', 'Who are you?') + go('scores', '#scores', 'What have you won?') + go('mail', '#contact', 'How do I reach you?'), { open: true }),
      node('games', 'Sure! Pick any of them.', projects.map((p) => go(`g-${p.slug}`, base + p.url, esc(p.title))).join('') + back(), { wide: true }),
      ...projects.map((p) => node(`g-${p.slug}`, esc(p.subtitle || p.summary),
        `<li><a class="choice" href="${escUrl(base + p.url)}">Open ${esc(p.title)}</a></li>` + go('games', '#work', 'Another game') + back(), { pic: p.slug, extra: `<p class="box__note">My part: ${esc(role(p))}</p>` })),
      node('about', esc(profile.bio), `<li><a class="choice" href="${escUrl(base + 'about.html')}">Tell me more</a></li>` + go('games', '#work', 'Show me your games') + back()),
      node('scores', 'Here is my record so far. The last line is yours.', `<li class="js-only"><button class="choice" type="button" data-play>Survive 20s</button></li>` + go('games', '#work', 'Show me your games') + back(), {
        extra: `<table class="scores" id="scores"><caption class="visually-hidden">Awards and records</caption>
${scores(profile, base).map((s) => `          <tr${s.best ? ' class="js-only"' : ''}><th scope="row">${esc(s.where)}</th><td${s.best ? ' data-best' : ''}>${esc(s.result)}</td><td>${s.more}</td></tr>`).join('\n')}
        </table>` }),
      node('mail', `Write to me at <a href="mailto:${esc(profile.email)}">${esc(profile.email)}</a>.`, (profile.social || []).filter((l) => l.href).map((l) => `<li><a class="choice" href="${escUrl(l.href)}" target="_blank" rel="noopener">${esc(l.label)}</a></li>`).join('') + back()),
    ];
    return `<section class="scene arena" id="top" data-arena data-novel aria-label="Introduction">
  <div class="scene__cgs" aria-hidden="true">${projects.map((p) => `<span id="cg-${p.slug}">${image({ ...(p.hero || p.thumbnail), alt: '' }, base, { sizes: '100vw' })}</span>`).join('')}</div>
  <img class="scene__me" src="${escUrl(base + 'assets/images/scene/me.webp')}" alt="" fetchpriority="high">
  ${GAME_CANVAS}
  <div class="scene__title" data-clear><h1>${esc(profile.name)}</h1><p>${esc(profile.title)}</p></div>
  <div class="talk" data-intro>
${nodes.join('\n')}
    <p class="visually-hidden" aria-live="polite" data-aloud></p>
  </div>
  <div class="talk" data-result hidden><div class="node">
    <ul class="choices"><li><button class="choice" type="button" data-play>Play again</button></li><li><button class="choice" type="button" data-quit>Back to talking</button></li></ul>
    <div class="box"><p class="box__name">Jaehyuk</p><p class="box__line" data-result-title tabindex="-1" aria-live="polite"></p><p class="box__note" data-result-best></p></div></div></div>
  <div class="hud"><p data-clock aria-hidden="true">20.0</p><div class="gauge" aria-hidden="true"><span data-bar></span></div><button class="pill" type="button" data-quit>Quit</button></div>
  <button class="pill" type="button" data-slow>Slow time</button>
</section>
<section class="wrap chapter" id="work" aria-labelledby="work-h"><h2 id="work-h">Work</h2>
  ${this.list({ projects, base }, h)}
</section>
<section class="wrap chapter chapter--me" id="about" aria-labelledby="about-h"><h2 id="about-h">About me</h2>
  <div><p class="lead">${esc(profile.bio)}</p>${education(profile)}<p><a href="${escUrl(base + 'about.html')}">Experience, skills and publications</a></p></div>
</section>`;
  },
};
