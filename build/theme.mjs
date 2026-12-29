/**
 * Look: a printed games magazine.
 *
 * The first screen is a cover beside its contents page. The awards are the cover
 * lines, each project is a feature with its own page number, and the game is
 * the puzzle at the bottom of the contents. One typeface throughout.
 */
const pageOf = (i) => 4 + i * 2;
const folio = (n, text) => `<p class="folio"><span>${n}</span><span>${text}</span></p>`;

export const theme = {
  color: '#ffffff',
  fonts: ['assets/fonts/newsreader.woff2'],
  scripts: ['assets/js/skin.js'],

  header({ profile, base, current }, { esc, escUrl }) {
    const link = (href, label, id) => `<a href="${escUrl(base + href)}"${current === id ? ' aria-current="page"' : ''}>${label}</a>`;
    return `<header class="running">
  <a class="running__name" href="${escUrl(base + 'index.html')}">${esc(profile.name)}</a>
  <nav aria-label="Main">${link('projects.html', 'Work', 'work')}${link('about.html', 'About', 'about')}<a href="#contact">Contact</a>${profile.resumeHref ? link(profile.resumeHref, 'Résumé') : ''}</nav>
</header>`;
  },

  footer({ profile, links }, { esc, escUrl, list }) {
    return `<footer class="back" id="contact"><div class="wrap">
    <h2>${[].concat(profile.contactHeadline).map(esc).join('<br>')}</h2>
    <div><p><a class="mail" href="mailto:${esc(profile.email)}">${esc(profile.email)}</a></p>
    <ul class="contact__links">${list(links, (l) => `<li><a href="${escUrl(l.href)}" target="_blank" rel="noopener">${esc(l.label)}</a></li>`)}</ul></div>
  </div></footer>`;
  },

  frame({ main, project }, { field }) {
    return `<div class="article"${project ? ` ${field(project.color)}` : ''}>${main}</div>`;
  },

  list({ projects, base }, { esc, escUrl, image, role }) {
    return `<ul class="index">
${projects.map((p) => `    <li><a class="index__art" href="${escUrl(base + p.url)}" tabindex="-1" aria-hidden="true">${image({ ...(p.hero || p.thumbnail), alt: '' }, base, { sizes: '(min-width: 860px) 380px, 94vw' })}</a>
      <h3><a href="${escUrl(base + p.url)}">${esc(p.title)}</a></h3><p>${esc(p.subtitle || p.summary)}</p><p class="by">${esc([role(p), p.badge].filter(Boolean).join('. '))}</p></li>`).join('\n')}
  </ul>`;
  },

  home({ profile, projects, featured, rest, base }, h) {
    const { esc, escUrl, image, scores, GAME_CANVAS, SMALL_PLAY, highlights, madeWith, role, education } = h;
    const cover = { src: 'assets/images/overdawn-cover.png', alt: 'Two fighters from Overdawn back to back, one with pink hair holding a grenade, the other loading a pistol' };
    const web = featured[0]?.thumbnail?.web || [];
    const line = (s) => `<li${s.best ? ' class="js-only"' : ''}><strong${s.best ? ' data-best' : ''}>${esc(s.result)}</strong> <span>${esc(s.where)}${s.best ? '' : `. ${s.more}`}</span></li>`;
    const facts = (p) => `<dl class="facts"><div><dt>My role</dt><dd>${esc(role(p))}</dd></div>${madeWith(p) ? `<div><dt>Made with</dt><dd>${esc(madeWith(p))}</dd></div>` : ''}${p.badge ? `<div><dt>Status</dt><dd>${esc(p.badge)}</dd></div>` : ''}</dl>`;
    const story = (p) => (p.overview || []).find((t) => !t.startsWith(p.subtitle || '~')) || '';
    const feature = (p, i) => `<article class="feature feature--${['lead', 'side', 'half', 'half'][i] || 'half'}" id="p-${p.slug}">
      <div class="feature__art">${image(p.hero || p.thumbnail, base, { sizes: i ? '(min-width: 1000px) 60vw, 100vw' : '100vw', lazy: i > 0 })}</div>
      <div class="feature__text"><h3><a href="${escUrl(base + p.url)}">${esc(p.title)}</a></h3>
        <p class="standfirst">${esc(p.subtitle || p.summary)}</p>
        ${!i && story(p) ? `<p class="copy">${esc(story(p))}</p>` : ''}
        ${facts(p)}${highlights(p, { linked: false, awards: false })}
        <p><a class="turn" href="${escUrl(base + p.url)}">Read the feature</a></p></div>
      ${folio(pageOf(i), esc(p.title))}
    </article>`;

    return `<section class="spread" aria-label="Cover and contents">
  <div class="cover">
    ${image({ ...cover, web, width: 1600, height: 2000 }, base, { lazy: false, sizes: '(min-width: 1000px) 50vw, 100vw' })}
    <h1>${esc(profile.name)}</h1>
    <h2 class="visually-hidden">Scoreboard</h2>
    <ul class="lines">
${scores(profile, base).map((s) => `      ${line(s)}`).join('\n')}
    </ul>
  </div>
  <div class="contents">
    <div class="contents__head"><p class="contents__title">${esc(profile.title)}</p><p class="contents__say">${esc(profile.heroLine)}</p></div>
    <nav aria-label="Contents"><ol class="toc">
${[...featured, ...rest].map((p, i) => `      <li><a href="${featured.includes(p) ? `#p-${p.slug}` : escUrl(base + p.url)}"><span class="toc__page">${pageOf(i)}</span><span class="toc__name">${esc(p.title)}</span><span class="toc__what">${esc((p.meta?.genre || '').split(' / ')[0])}</span></a></li>`).join('\n')}
      <li><a href="#letter"><span class="toc__page">${pageOf(projects.length)}</span><span class="toc__name">About me</span><span class="toc__what">Letter from the maker</span></a></li>
    </ol></nav>
    <div class="arena puzzle" data-arena>
      ${GAME_CANVAS}
      <div class="puzzle__panel" data-intro><p class="puzzle__title">Survive 20 seconds</p><button class="button js-only" type="button" data-play>${SMALL_PLAY}Play</button></div>
      <div class="puzzle__panel" data-result hidden><p class="puzzle__title" data-result-title tabindex="-1" aria-live="polite"></p><p data-result-best></p><button class="button" type="button" data-play>${SMALL_PLAY}Play again</button></div>
      <p class="puzzle__clock" data-clock aria-hidden="true">20.0</p><div class="gauge" aria-hidden="true"><span data-bar></span></div>
      <button class="button" type="button" data-slow>Slow time</button><button class="button" type="button" data-quit>Quit</button>
    </div>
    ${folio(3, 'Contents')}
  </div>
</section>

<section class="features" aria-labelledby="f-h"><h2 class="visually-hidden" id="f-h">Features</h2>
${featured.map(feature).join('\n')}
</section>

<section class="wrap also" aria-labelledby="also-h">
  <h2 id="also-h">Also in this issue</h2>
  ${this.list({ projects: rest, base }, h)}
</section>

<section class="wrap letter" id="letter" aria-labelledby="letter-h">
  <div class="letter__face">${image(profile.photo, base, { sizes: '260px' })}</div>
  <div><h2 id="letter-h">Letter from the maker</h2><p class="letter__text">${esc(profile.bio)}</p>${education(profile)}<p><a class="turn" href="${escUrl(base + 'about.html')}">Experience, skills and publications</a></p></div>
  ${folio(pageOf(projects.length), 'About me')}
</section>`;
  },
};
