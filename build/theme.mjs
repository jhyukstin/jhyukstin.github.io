/**
 * Look: a terminal.
 *
 * The homepage reads as a session: each section is the output of a command, and
 * the prompt at the bottom really takes commands (assets/js/prompt.js). Project
 * art is typed out in characters and turns into the picture when pointed at.
 */
import { readFileSync } from 'node:fs';
const ASCII = JSON.parse(readFileSync(new URL('./ascii.json', import.meta.url)));

const cmd = (text, id = '', tag = 'h2') => `<${tag} class="cmd"${id ? ` id="${id}"` : ''}>${text}</${tag}>`;

const art = (p, base, h, sizes) => {
  const pic = p.hero || p.thumbnail;
  const src = pic?.web?.[0]?.src || pic?.src;
  return `<span class="ascii">${h.image(pic, base, { sizes })}${ASCII[p.slug] ? `<pre aria-hidden="true" style="background-image:url('${h.escUrl(base + src)}')${pic.focus ? `;background-position:${pic.focus}` : ''}">${h.esc(ASCII[p.slug])}</pre>` : ''}</span>`;
};

export const theme = {
  color: '#17161d',
  fonts: ['assets/fonts/jetbrains-mono.woff2'],
  scripts: ['assets/js/skin.js', 'assets/js/prompt.js'],

  header({ profile, base, current }, { esc, escUrl }) {
    const link = (href, label, id) => `<a href="${escUrl(base + href)}"${current === id ? ' aria-current="page"' : ''}>${label}</a>`;
    return `<header class="bar">
  <a class="bar__name" href="${escUrl(base + 'index.html')}">${esc(profile.name)}</a>
  <nav aria-label="Main">${link('projects.html', 'work', 'work')}${link('about.html', 'about', 'about')}<a href="#contact">contact</a>${profile.resumeHref ? link(profile.resumeHref, 'résumé') : ''}</nav>
</header>`;
  },

  footer({ profile, base, links }, { esc, escUrl, list }) {
    return `<footer class="wrap out" id="contact">
  ${cmd('contact')}
  <p class="big">${esc([].concat(profile.contactHeadline).join(' '))}</p>
  <dl class="kv"><div><dt>email</dt><dd><a href="mailto:${esc(profile.email)}">${esc(profile.email)}</a></dd></div>
  ${list(links, (l) => `<div><dt>${esc(l.label.toLowerCase())}</dt><dd><a href="${escUrl(l.href)}" target="_blank" rel="noopener">${esc(l.href.replace(/^https?:\/\/(www\.)?|\/$/g, ''))}</a></dd></div>`)}</dl>
</footer>
<div class="log js-only" data-log role="log" aria-live="polite" hidden></div>
<form class="prompt js-only" data-prompt data-base="${base}" autocomplete="off">
  <label for="cmd" class="prompt__sign">&gt;</label>
  <input id="cmd" type="text" spellcheck="false" autocapitalize="off" autocorrect="off" enterkeyhint="go" aria-label="Type a command" placeholder="type a command, or help">
  <span class="prompt__keys">${['play', 'work', 'scores', 'about', 'help'].map((c) => `<button type="button" data-run="${c}">${c}</button>`).join('')}</span>
</form>`;
  },

  frame({ main, title, current, project }, { esc, field }) {
    const name = project ? `open ${project.slug}` : current === 'about' ? 'about --all' : current === 'work' ? 'work --all' : 'open';
    return `<div class="page"${project ? ` ${field(project.color)}` : ''}><div class="wrap">${cmd(esc(name), '', 'p')}</div>${main}</div>`;
  },

  list({ projects, base }, h) {
    const { esc, escUrl, role } = h;
    return `<ul class="dir">
${projects.map((p) => `    <li><a href="${escUrl(base + p.url)}">${art(p, base, h, '(min-width: 1000px) 400px, 94vw')}<span class="dir__name">${esc(p.title)}</span></a>
      <p>${esc(p.subtitle || p.summary)}</p>
      <p class="dir__role">${esc(role(p))}${p.badge ? ` <span class="flag">${esc(p.badge.toLowerCase())}</span>` : ''}</p></li>`).join('\n')}
  </ul>`;
  },

  home({ profile, projects, base }, h) {
    const { esc, escUrl, scores, GAME_CANVAS, image, education } = h;
    return `<div class="wrap first">
  <section class="out" aria-label="Introduction">
    ${cmd('whoami', '', 'p')}
    <h1>${profile.name.split(' ').map((w) => `<span>${esc(w)}</span>`).join(' ')}</h1>
    <p class="big">${esc(profile.title)}</p>
    <p>${esc(profile.heroLine)}</p>
    <div class="scores" id="scores">${cmd('scores')}
      <ul>
${scores(profile, base).map((s) => `        <li${s.best ? ' class="js-only"' : ''} style="--dot:${s.dot === '#17131c' ? '#ded9cf' : s.dot}"><span>${esc(s.where)}</span><strong${s.best ? ' data-best' : ''}>${esc(s.result)}</strong><span class="scores__more">${s.more}</span></li>`).join('\n')}
      </ul></div>
  </section>
  <section class="out" id="play" aria-label="Mini-game">
    ${cmd('play --survive 20s', '', 'p')}
    <div class="arena" data-arena>
      ${GAME_CANVAS}
      <div class="arena__panel" data-intro><button class="button js-only" type="button" data-play>Survive 20s</button></div>
      <div class="arena__panel" data-result hidden><p class="big" data-result-title tabindex="-1" aria-live="polite"></p><p data-result-best></p><button class="button" type="button" data-play>Run again</button></div>
      <p class="arena__clock" data-clock aria-hidden="true">20.0</p><div class="gauge" aria-hidden="true"><span data-bar></span></div>
      <button class="button" type="button" data-slow>Slow time</button><button class="button" type="button" data-quit>Quit</button>
    </div>
  </section>
</div>
<section class="wrap out" id="work" aria-labelledby="work-h">
  ${cmd('work', 'work-h')}
  ${this.list({ projects, base }, h)}
</section>
<section class="wrap out" id="about" aria-labelledby="about-h">
  ${cmd('about', 'about-h')}
  <div class="about"><div class="about__face">${image(profile.photo, base, { sizes: '180px' })}</div><div><p>${esc(profile.bio)}</p>${education(profile)}<p><a href="${escUrl(base + 'about.html')}">Experience, skills and publications</a></p></div></div>
</section>
<script type="application/json" data-projects>${JSON.stringify(projects.map((p) => [p.slug, p.title])).replace(/</g, '\\u003c')}</script>`;
  },
};
