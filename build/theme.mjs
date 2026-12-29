/**
 * Look: a dial-up online service.
 *
 * The homepage is a set of text screens, one at a time, picked by number: type it at
 * the prompt, tap it, or use the arrow keys (assets/js/online.js). Art is drawn in 16
 * colours (build/ega.py) and turns into the real picture when pointed at.
 */
import { existsSync } from 'node:fs';

const picture = (p, base, h, sizes) => {
  const pic = p.hero || p.thumbnail;
  const file = `assets/images/ega/${p.slug}.png`;
  return `<span class="ega">${h.image({ ...pic, alt: '' }, base, { sizes })}${existsSync(file) ? `<img class="ega__dots" src="${h.escUrl(base + file)}" alt="" width="640" height="360" loading="lazy">` : ''}</span>`;
};
const MENU = [['work', 'Work'], ['play', 'Survive 20s'], ['about', 'About me'], ['awards', 'Awards and records'], ['mail', 'Contact']];

export const theme = {
  color: '#0000aa',
  fonts: ['assets/fonts/vt323.woff2'],
  scripts: ['assets/js/skin.js', 'assets/js/online.js'],

  header({ profile, base, current }, { esc, escUrl }) {
    const link = (href, label, id) => `<a href="${escUrl(base + href)}"${current === id ? ' aria-current="page"' : ''}>${label}</a>`;
    return `<header class="line">
  <a class="line__name" href="${escUrl(base + 'index.html')}">${esc(profile.name)}</a>
  <nav aria-label="Main">${link('projects.html', 'Work', 'work')}${link('about.html', 'About', 'about')}<a href="#contact">Contact</a>${profile.resumeHref ? link(profile.resumeHref, 'Résumé') : ''}</nav>
  <p class="line__time js-only">Online <span data-online>00:00</span></p>
</header>`;
  },

  footer({ profile, base, home, links }, { esc, escUrl, list }) {
    const card = `<p class="big">${esc([].concat(profile.contactHeadline).join(' '))}</p>
  <p><a class="mail" href="mailto:${esc(profile.email)}">${esc(profile.email)}</a></p>
  <p class="contact__links">${list(links, (l) => `<a href="${escUrl(l.href)}" target="_blank" rel="noopener">${esc(l.label)}</a>`)}</p>`;
    return `${home ? '' : `<footer class="wrap foot" id="contact"><div class="frame-box"><h2 class="frame-box__title">Contact</h2>${card}</div></footer>`}
<form class="ask js-only" data-ask data-base="${base}" autocomplete="off">
  <label for="ask">Type a number, or M for the menu <span aria-hidden="true">&gt;</span></label>
  <span class="ask__field"><input id="ask" type="text" maxlength="24" spellcheck="false" autocapitalize="off" autocorrect="off" enterkeyhint="go"></span>
  <span class="ask__note" data-ask-note role="status"></span>
  <a class="ask__menu" href="${escUrl(base + 'index.html')}" data-menu>Menu</a>
</form>`;
  },

  frame({ main, title, current, project, projects }, { esc, field }) {
    const at = project ? projects.findIndex((p) => p.slug === project.slug) : -1;
    const name = project ? project.title : current === 'work' ? 'Work' : current === 'about' ? 'About me' : title;
    return `<div class="page"${project ? ` ${field(project.color)}` : ''}><div class="wrap"><p class="where"><span>${esc(name)}</span>${at >= 0 ? `<span>${at + 1} of ${projects.length}</span>` : ''}</p></div>${main}</div>
<script type="application/json" data-pages>${JSON.stringify(projects.map((p) => p.url)).replace(/</g, '\\u003c')}</script>`;
  },

  list({ projects, base }, h) {
    const { esc, escUrl, role } = h;
    return `<ol class="posts">
${projects.map((p, i) => `    <li><a href="${escUrl(base + p.url)}" data-n="${i + 1}"><span class="posts__no">${i + 1}</span>${picture(p, base, h, '(min-width: 1000px) 360px, 94vw')}<strong>${esc(p.title)}</strong></a>
      <div><p>${esc(p.subtitle || p.summary)}</p><p class="posts__role">${esc(role(p))}${p.badge ? `. ${esc(p.badge)}` : ''}</p></div></li>`).join('\n')}
  </ol>`;
  },

  home({ profile, projects, base }, h) {
    const { esc, escUrl, scores, GAME_CANVAS, image, education, role } = h;
    const href = { work: 'projects.html', play: '#play', about: 'about.html', awards: '#awards', mail: '#contact' };
    const screen = (id, title, body, open = false) => `<section class="screen screen--${id}" data-screen="${id}"${id === 'mail' ? ' id="contact"' : id === 'awards' ? ' id="awards"' : ''}${open ? '' : ' hidden'} aria-label="${title}">${open ? '' : `<h2 class="where"><span>${title}</span></h2>`}${body}</section>`;
    return `<div class="wrap service">
${screen('menu', 'Menu', `
  <div class="title"><h1>${profile.name.split(' ').map((w) => `<span>${esc(w)}</span>`).join(' ')}</h1><p class="big">${esc(profile.title)}</p><p>${esc(profile.heroLine)}</p></div>
  <ol class="menu">${MENU.map(([id, label], i) => `<li${id === 'play' ? ' class="js-only"' : ''}><a class="row" href="${escUrl(href[id].startsWith('#') ? href[id] : base + href[id])}" data-go="${id}" data-n="${i + 1}"><span class="row__no">${i + 1}</span>${label}</a></li>`).join('')}</ol>
  <div class="frame-box game-box" id="play"><h2 class="frame-box__title">Survive 20s</h2>
    <div class="arena" data-arena>
      ${GAME_CANVAS}
      <div class="arena__panel" data-intro><p>Stay online. Dodge the phones.</p><button class="button js-only" type="button" data-play>Survive 20s</button></div>
      <div class="arena__panel" data-result hidden><p class="big" data-result-title tabindex="-1" aria-live="polite"></p><p data-result-best></p><button class="button" type="button" data-play>Dial again</button></div>
      <span class="gauge" hidden><span data-bar></span></span><span data-clock hidden></span>
      <button class="button" type="button" data-slow>Slow time</button><button class="button" type="button" data-quit>Quit</button>
    </div>
    <div class="meters" aria-hidden="true"><p>Time left <b data-left>20.0</b></p><p class="meters__slow">Slow time <span class="blocks" data-blocks></span></p></div>
  </div>`, true)}
${screen('work', 'Work', `
  <div class="board"><table class="list"><thead><tr><th scope="col">No.</th><th scope="col">Title</th><th scope="col">My part</th></tr></thead><tbody>
${projects.map((p, i) => `    <tr data-row="${p.slug}"><td>${i + 1}</td><th scope="row"><a href="${escUrl(base + p.url)}" data-n="${i + 1}">${esc(p.title)}</a></th><td>${esc(role(p))}</td></tr>`).join('\n')}
  </tbody></table>
  <div class="peek">${projects.map((p, i) => `<div data-peek="${p.slug}"${i ? ' hidden' : ''}>${picture(p, base, h, '480px')}<p>${esc(p.subtitle || p.summary)}</p></div>`).join('')}</div></div>`)}
${screen('about', 'About me', `
  <div class="me"><div class="me__pic">${image(profile.photo, base, { sizes: '200px' })}</div><div><p>${esc(profile.bio)}</p>${education(profile)}<p><a href="${escUrl(base + 'about.html')}" data-n="1"><span class="row__no">1</span>Experience, skills and publications</a></p></div></div>`)}
${screen('awards', 'Awards and records', `
  <table class="list list--plain"><tbody>
${scores(profile, base).map((s) => `    <tr${s.best ? ' class="js-only"' : ''}><th scope="row">${esc(s.where)}</th><td${s.best ? ' data-best' : ''}>${esc(s.result)}</td><td>${s.more}</td></tr>`).join('\n')}
  </tbody></table>`)}
${screen('mail', 'Contact', `
  <p class="big">${esc([].concat(profile.contactHeadline).join(' '))}</p><p><a class="mail" href="mailto:${esc(profile.email)}" data-n="1"><span class="row__no">1</span>${esc(profile.email)}</a></p>
  <p class="contact__links">${(profile.resumeHref ? [{ label: 'Résumé', href: base + profile.resumeHref }] : []).concat(profile.social.filter((l) => l.href)).map((l, i) => `<a href="${escUrl(l.href)}" target="_blank" rel="noopener" data-n="${i + 2}"><span class="row__no">${i + 2}</span>${esc(l.label)}</a>`).join('')}</p>`)}
</div>`;
  },
};
