/**
 * Look: a computer inside a manga.
 *
 * The desktop from the retro edition, drawn in ink. Windows are panels, the art is
 * printed in screentone until you point at it, and a character in the corner
 * comments on whatever you open (assets/js/desktop.js).
 */
import { existsSync } from 'node:fs';

/** The project art in screentone, laid over the real picture. */
const tone = (slug, base, { escUrl }, focus) => {
  const file = `assets/images/tone/${slug}.png`;
  return existsSync(file) ? `<img class="tone" src="${escUrl(base + file)}" alt=""${focus ? ` style="object-position:${focus}"` : ''} loading="lazy">` : '';
};
const print = (p, base, h, opts, alt) => { const pic = p.hero || p.thumbnail; return `<span class="print">${h.image(alt === '' ? { ...pic, alt } : pic, base, opts)}${tone(p.slug, base, h, pic.focus)}</span>`; };

const win = (id, title, body, { cls = '', close = true, attrs = '' } = {}) => `<section class="win ${cls}" id="${id}" aria-label="${title}"${attrs}>
  <div class="win__bar"><span class="win__title">${title}</span>${close ? '<button class="win__close js-only" type="button" aria-label="Close" data-close></button>' : ''}</div>
  <div class="win__body">${body}</div>
</section>`;

export const theme = {
  color: '#ffffff',
  fonts: ['assets/fonts/dela-gothic-one.woff2', 'assets/fonts/shantell-sans.woff2'],
  scripts: ['assets/js/skin.js', 'assets/js/desktop.js'],

  header({ profile, base, current }, { esc, escUrl }) {
    const link = (href, label, id) => `<a href="${escUrl(base + href)}"${current === id ? ' aria-current="page"' : ''}>${label}</a>`;
    return `<header class="menubar">
  <nav aria-label="Main">
    <a class="menubar__name" href="${escUrl(base + 'index.html')}">${esc(profile.name)}</a>
    ${link('projects.html', 'Work', 'work')}
    ${link('about.html', 'About', 'about')}
    <a href="#contact"${current === 'home' ? ' data-open="w-contact"' : ''}>Contact</a>
    ${profile.resumeHref ? link(profile.resumeHref, 'Résumé') : ''}
  </nav>
  <time class="menubar__clock js-only" data-time></time>
</header>`;
  },

  footer({ profile, home, links }, { esc, escUrl, list }) {
    const body = `<p class="contact__say">${esc([].concat(profile.contactHeadline).join(' '))}</p>
    <p><a class="contact__mail" href="mailto:${esc(profile.email)}">${esc(profile.email)}</a></p>
    <ul class="contact__links">${list(links, (l) => `<li><a href="${escUrl(l.href)}" target="_blank" rel="noopener">${esc(l.label)}</a></li>`)}</ul>`;
    if (home) return '';
    return `<footer class="wrap" id="contact">${win('w-contact', 'Contact', body, { cls: 'win--page win--contact', close: false })}</footer>`;
  },

  /** An inner page is one wide window. Its close box goes back a level. */
  frame({ main, title, base, current, project }, { esc, escUrl, field }) {
    const back = project ? 'projects.html' : 'index.html';
    return `<div class="wrap page"${project ? ` ${field(project.color)}` : ''}><div class="win win--page">
  <div class="win__bar"><span class="win__title">${esc(current === 'work' ? 'Work' : current === 'about' ? 'About me' : title)}</span><a class="win__close" href="${escUrl(base + back)}" aria-label="${project ? 'Back to all work' : 'Back to the desktop'}"></a></div>
  <div class="win__body">${main}</div>
</div></div>`;
  },

  list({ projects, base }, h) {
    const { esc, escUrl, role, field } = h;
    return `<ul class="files">
${projects.map((p) => `    <li class="file" ${field(p.color)}>
      <span class="file__icon">${print(p, base, h, { sizes: '160px' }, '')}</span>
      <div><h3><a href="${escUrl(base + p.url)}">${esc(p.title)}</a></h3><p>${esc(p.subtitle || p.summary)}</p></div>
      <p class="file__role">${esc([role(p), p.badge].filter(Boolean).join('. '))}</p>
    </li>`).join('\n')}
  </ul>`;
  },

  home({ profile, projects, base }, h) {
    const { esc, escUrl, image, field, role, scores, SMALL_PLAY, GAME_CANVAS, madeWith, highlights, list, education } = h;
    const icon = (href, open, art, label, extra = '') => `<li><a class="icon" href="${escUrl(href)}"${open ? ` data-open="${open}"` : ''}${extra}><span class="icon__art">${art}</span><span class="icon__label">${esc(label)}</span></a></li>`;
    const glyph = (d) => `<svg viewBox="0 0 32 32" width="40" height="40" aria-hidden="true" shape-rendering="crispEdges">${d}</svg>`;
    const doc = glyph('<path fill="#fff" stroke="#111" stroke-width="2" d="M7 3h13l6 6v20H7z"/><path fill="#111" d="M11 13h11v2H11zm0 5h11v2H11zm0 5h7v2h-7z"/>');
    const mail = glyph('<path fill="#fff" stroke="#111" stroke-width="2" d="M3 8h26v17H3z"/><path fill="none" stroke="#111" stroke-width="2" d="M3 8l13 10L29 8"/>');
    const cup = glyph('<path fill="#fff" stroke="#111" stroke-width="2" d="M10 4h12v9l-3 5h-6l-3-5z"/><path fill="#111" d="M14 18h4v6h-4zM9 24h14v4H9zM4 6h6v2H6v3h4v2H4zm18 0h6v7h-6v-2h4V8h-4z"/>');

    const look = (p) => win(`w-${p.slug}`, esc(p.title), `${print(p, base, h, { sizes: '480px' })}
      <div class="look__text"><p>${esc(p.subtitle || p.summary)}</p>
      <dl><div><dt>My role</dt><dd>${esc(role(p))}</dd></div>${madeWith(p) ? `<div><dt>Made with</dt><dd>${esc(madeWith(p))}</dd></div>` : ''}</dl>
      ${highlights(p, { linked: false, awards: false })}
      <a class="button" href="${escUrl(base + p.url)}">Open ${esc(p.title)}</a></div>`, { cls: 'win--look', attrs: ` hidden data-say="${esc(`This is ${p.title}. My part: ${role(p)}.`)}" ${field(p.color)}` });

    return `<div class="desktop" data-desktop>
  <ul class="icons" aria-label="Projects">
${projects.map((p) => icon(base + p.url, `w-${p.slug}`, print(p, base, h, { sizes: '64px' }, ''), p.title)).join('\n')}
  </ul>
  <ul class="icons icons--right" aria-label="More">
    ${icon(base + 'about.html', 'w-about', doc, 'About me')}
    ${icon('#w-scores', 'w-scores', cup, 'Scoreboard')}
    ${icon(`mailto:${profile.email}`, 'w-contact', mail, 'Contact')}
  </ul>

  ${win('w-game', 'Survive 20s', `<div class="arena" data-arena>
      ${GAME_CANVAS}
      <div class="arena__panel" data-intro><p class="arena__title">Think you can last 20 seconds?</p><button class="button js-only" type="button" data-play>${SMALL_PLAY}Survive 20s</button></div>
      <div class="arena__panel" data-result hidden><p class="arena__title" data-result-title tabindex="-1" aria-live="polite"></p><p data-result-best></p><button class="button" type="button" data-play>${SMALL_PLAY}Play again</button></div>
      <span class="visually-hidden" aria-hidden="true"><span data-clock></span><span data-bar></span></span><button class="button" type="button" data-slow>Slow time</button><button class="button" type="button" data-quit>Quit</button>
    </div>
    <div class="arena__status" aria-hidden="true"><span>Time left <b data-clock-copy>20.0</b></span><span class="gauge-label">Slow time</span><span class="gauge"><span data-bar-copy></span></span></div>`, { cls: 'win--game' })}

  ${win('w-hello', 'Welcome', `<h1>${esc(profile.name)}</h1><p class="hello__title">${esc(profile.title)}</p>`, { cls: 'win--hello' })}

  ${win('w-scores', 'Scoreboard', `<table><thead><tr><th scope="col">Name</th><th scope="col">Result</th><th scope="col">For</th></tr></thead><tbody>
${scores(profile, base).map((s) => `      <tr${s.best ? ' class="js-only"' : ''}><th scope="row"><i style="background:${s.dot}"></i>${esc(s.where)}</th><td${s.best ? ' data-best' : ''}>${esc(s.result)}</td><td>${s.more}</td></tr>`).join('\n')}
    </tbody></table>`, { cls: 'win--scores', attrs: ' data-say="The last line is yours. Beat it!"' })}

  ${win('w-about', 'About me', `<div class="look__text"><div class="me">${image(profile.photo, base, { sizes: '120px' })}<div><p>${esc(profile.bio)}</p>${education(profile)}</div></div><a class="button" href="${escUrl(base + 'about.html')}">Experience, skills and publications</a></div>`, { cls: 'win--look win--about', attrs: ' hidden data-say="That is me. Nice to meet you!"' })}

  <div class="guide" data-guide><p class="balloon" aria-live="polite" data-guide-text>${esc(profile.heroLine)}</p><img src="${escUrl(base + 'assets/images/tone/me-cut.png')}" alt="" width="480" height="480"></div>
  <div id="contact"></div>
  ${win('w-contact', 'Contact', `<div class="look__text"><p class="contact__say">${esc([].concat(profile.contactHeadline).join(' '))}</p><p><a class="contact__mail" href="mailto:${esc(profile.email)}">${esc(profile.email)}</a></p><ul class="contact__links">${list(profile.social, (l) => `<li><a href="${escUrl(l.href)}" target="_blank" rel="noopener">${esc(l.label)}</a></li>`)}</ul></div>`, { cls: 'win--look win--mail', attrs: ' hidden data-say="Write to me any time."' })}

${projects.map(look).join('\n')}
</div>`;
  },
};
