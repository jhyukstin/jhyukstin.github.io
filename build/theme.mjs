/**
 * Look: a game engine's editor.
 *
 * The homepage is an open scene: a hierarchy on the left, the projects standing in a
 * 3D viewport, an inspector on the right and a console below. Pressing play in the
 * toolbar runs the mini-game, and its settings can really be changed in the inspector.
 * assets/js/editor.js does the selecting, orbiting and tuning.
 */
const ICON = {
  scene: '<path d="M8 1.5 14 5v6l-6 3.5L2 11V5zM2 5l6 3.5L14 5M8 8.5v6"/>',
  me: '<circle cx="8" cy="5" r="3"/><path d="M2.5 14c.6-3 2.7-4.5 5.5-4.500s4.9 1.5 5.5 4.5"/>',
  game: '<path d="M8 1.5 13.5 4.700v6.600L8 14.5 2.5 11.300V4.700z"/>',
  play: '<path d="M4 2.500v11L13 8z"/>',
  cup: '<path d="M4.5 2h7v4a3.5 3.5 0 0 1-7 0zM8 9.500V13M5 14h6"/>',
  mail: '<path d="M1.5 3.500h13v9h-13zM1.5 4 8 9l6.5-5"/>',
  info: '<circle cx="8" cy="8" r="6"/><path d="M8 7.2V11M8 4.800v.4"/>',
};
const icon = (name) => `<svg class="ico" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${ICON[name]}</svg>`;

const tree = (projects, base, { esc, escUrl }, now = '') => {
  const item = (id, href, name, label, depth = 1) => `<li><a class="tree__item" style="--depth:${depth}" data-select="${id}" href="${escUrl(href)}"${now === id ? ' aria-current="page"' : ''}>${icon(name)}<span>${label}</span></a></li>`;
  return `<ul class="tree">
    ${item('me', base + 'about.html', 'me', 'Jaehyuk Choi', 0)}
    ${item('survive', base + 'index.html', 'play', 'Survive 20s', 0)}
    <li><span class="tree__group">${icon('scene')}<span>Work</span></span><ul>
      ${projects.map((p) => item(p.slug, base + p.url, 'game', esc(p.title))).join('\n      ')}
    </ul></li>
    ${item('awards', base + 'about.html', 'cup', 'Awards', 0)}
    ${item('mail', '#contact', 'mail', 'Contact', 0)}
  </ul>`;
};

const part = (title, inner) => `<section class="part-box"><h3>${title}</h3>${inner}</section>`;
const rows = (pairs, { esc }) => `<dl class="rows">${pairs.filter(([, v]) => v).map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`;
const slider = (id, label, note) => `<label class="slider"><span>${label}</span><input type="range" min="0.5" max="2" step="0.1" value="1" data-tune="${id}"><output>1.0×</output><small>${note}</small></label>`;

export const theme = {
  color: '#2a2d35',
  fonts: ['assets/fonts/geist.woff2'],
  scripts: ['assets/js/skin.js', 'assets/js/editor.js'],

  header({ profile, base, current }, { esc, escUrl, SMALL_PLAY }) {
    const link = (href, label, id) => `<a href="${escUrl(base + href)}"${current === id ? ' aria-current="page"' : ''}>${label}</a>`;
    const play = current === 'home'
      ? `<button class="run js-only" type="button" data-run>${SMALL_PLAY}<span data-run-label>Survive 20s</span></button>`
      : `<a class="run" href="${escUrl(base + 'index.html')}">${SMALL_PLAY}<span>Survive 20s</span></a>`;
    return `<header class="tools">
  <a class="tools__name" href="${escUrl(base + 'index.html')}">${esc(profile.name)}</a>
  ${play}
  <nav aria-label="Main">${link('projects.html', 'Work', 'work')}${link('about.html', 'About', 'about')}<a href="#contact"${current === 'home' ? ' data-select="mail"' : ''}>Contact</a>${profile.resumeHref ? link(profile.resumeHref, 'Résumé') : ''}</nav>
</header>`;
  },

  footer({ profile, home, links }, { esc, escUrl, list }) {
    if (home) return '';
    return `<footer class="foot" id="contact"><div class="foot__in">
  <p class="foot__say">${esc([].concat(profile.contactHeadline).join(' '))}</p>
  <p><a class="foot__mail" href="mailto:${esc(profile.email)}">${esc(profile.email)}</a></p>
  <p class="contact__links">${list(links, (l) => `<a href="${escUrl(l.href)}" target="_blank" rel="noopener">${esc(l.label)}</a>`)}</p>
</div></footer>`;
  },

  frame({ main, title, current, project, projects, base }, h) {
    const name = project ? project.title : current === 'work' ? 'Work' : current === 'about' ? 'About me' : title.split(',')[0];
    return `<div class="page editor-page">
  <aside class="panel page__tree" aria-label="All pages"><p class="tab">Hierarchy</p>${tree(projects, base, h, project ? project.slug : current === 'about' ? 'me' : '')}</aside>
  <div class="panel page__doc"${project ? ` ${h.field(project.color)}` : ''}><p class="tab">${h.esc(name)}</p><div class="doc">${main}</div></div>
</div>`;
  },

  list({ projects, base }, { esc, escUrl, image, role }) {
    return `<ul class="assets">
${projects.map((p) => `    <li><a href="${escUrl(base + p.url)}"><span class="assets__pic">${image({ ...(p.hero || p.thumbnail), alt: '' }, base, { sizes: '(min-width: 1000px) 360px, 94vw' })}</span><strong>${esc(p.title)}</strong></a>
      <p>${esc(p.summary || p.subtitle)}</p><p class="assets__role">${esc(role(p))}${p.badge ? `. ${esc(p.badge)}` : ''}</p></li>`).join('\n')}
  </ul>`;
  },

  home({ profile, projects, base }, h) {
    const { esc, escUrl, scores, GAME_CANVAS, image, education, role, madeWith } = h;
    const board = scores(profile, base);
    const inspect = (id, name, label, body, open = false) => `<div class="inspect" id="i-${id}" data-inspect="${id}"${open ? '' : ' hidden'}><p class="inspect__name">${icon(name)}<strong>${label}</strong></p>${body}</div>`;
    const n = projects.length;
    // Posters stand in two rows, in an arc behind the name. The first projects are in the
    // middle of the top row, where the name never covers them.
    const top = Math.floor(n / 2);
    const spot = (i) => {
      const upper = i < top;
      const size = upper ? top : n - top;
      const place = upper ? i : i - top;
      const column = Math.floor((size - 1) / 2) + (place % 2 ? 1 : -1) * Math.ceil(place / 2);
      const angle = (column - (size - 1) / 2) * 24;
      const r = (angle * Math.PI) / 180;
      return `--x:${Math.round(Math.sin(r) * 760)}px;--y:${upper ? -222 : -14}px;--z:${Math.round(-Math.cos(r) * 760 + 330)}px;--r:${Math.round(-angle)}deg;--a:${angle}`;
    };
    const panels = [
      inspect('me', 'me', esc(profile.name), part('Developer', rows([['Title', profile.title], ['Studio', profile.experience?.[0]?.org], ['Tools', (profile.skills || []).join(', ')]], h))
        + part('About', `<p>${esc(profile.bio)}</p>${education(profile)}<p><a class="button" href="${escUrl(base + 'about.html')}">Read more</a></p>`), true),
      inspect('survive', 'play', 'Survive 20s', part('Survive 20s', `<p>Dodge everything for 20 seconds. Hold the mouse button or space to slow time.</p>
        <div class="js-only">${slider('speed', 'Bullet speed', 'How fast they fly')}${slider('count', 'Bullet count', 'How often they fire')}${slider('slow', 'Slow time', 'How long a full bar lasts')}
        <p class="tune__note" data-tune-note>These really change the game. Your best run only counts at 1.0×.</p>
        <p><button class="button" type="button" data-run>Survive 20s</button> <button class="link" type="button" data-tune-reset hidden>Reset</button></p></div>`)),
      ...projects.map((p) => inspect(p.slug, 'game', esc(p.title), `<a class="inspect__pic" href="${escUrl(base + p.url)}" tabindex="-1" aria-hidden="true">${image({ ...(p.hero || p.thumbnail), alt: '' }, base, { sizes: '360px' })}</a>`
        + part('Game', `<p>${esc(p.subtitle || p.summary)}</p>${rows([['My role', role(p)], ['Made with', madeWith(p)], ['Status', p.badge]], h)}<p><a class="button" href="${escUrl(base + p.url)}">Open ${esc(p.title)}</a></p>`))),
      inspect('awards', 'cup', 'Awards', part('Awards and records', `<dl class="rows rows--tall">${board.map((s) => `<div${s.best ? ' class="js-only"' : ''}><dt>${esc(s.where)}</dt><dd>${s.best ? '<span data-best-copy>Your turn</span>' : esc(s.result)}<br>${s.more}</dd></div>`).join('')}</dl>`)),
      inspect('mail', 'mail', 'Contact', part('Contact', `<p>${esc([].concat(profile.contactHeadline).join(' '))}</p><p><a href="mailto:${esc(profile.email)}"><strong>${esc(profile.email)}</strong></a></p><p class="contact__links">${(profile.resumeHref ? [{ label: 'Résumé', href: base + profile.resumeHref }] : []).concat(profile.social.filter((l) => l.href)).map((l) => `<a href="${escUrl(l.href)}" target="_blank" rel="noopener">${esc(l.label)}</a>`).join('')}</p>`)),
    ];
    return `<div class="editor" id="contact">
  <aside class="panel editor__tree" aria-label="Hierarchy"><h2 class="tab">Hierarchy</h2>${tree(projects, base, h)}</aside>
  <section class="panel editor__view" aria-label="Viewport"><p class="tab"><span data-view-name>Scene</span></p>
    <div class="arena" data-arena>
      ${GAME_CANVAS}
      <div class="view" data-intro data-view>
        <div class="world" data-world>
          <div class="floor"></div>
${projects.map((p, i) => `          <a class="poster" style="${spot(i)}" data-select="${p.slug}" href="${escUrl(base + p.url)}" draggable="false">${image({ ...(p.hero || p.thumbnail), alt: '' }, base, { sizes: '320px' })}<span>${esc(p.title)}</span></a>`).join('\n')}
          <a class="sign is-selected" data-select="me" href="${escUrl(base + 'about.html')}" draggable="false"><h1>${esc(profile.name)}</h1><p>${esc(profile.title)}</p></a>
        </div>
      </div>
      <div class="over" data-result hidden><p class="over__title" data-result-title tabindex="-1" aria-live="polite"></p><p data-result-best></p><p><button class="button" type="button" data-play>Play again</button> <button class="link" type="button" data-quit>Back to the scene</button></p></div>
      <dl class="stats" aria-hidden="true"><div><dt>Time left</dt><dd data-clock>20.0</dd></div><div><dt>Bullets</dt><dd data-count>0</dd></div><div><dt>Slow time</dt><dd class="gauge"><span data-bar></span></dd></div></dl>
      <button class="button" type="button" data-slow>Slow time</button><span data-quit hidden></span>
    </div>
  </section>
  <aside class="panel editor__inspect" aria-label="Inspector"><h2 class="tab">Inspector</h2><div class="inspectors" aria-live="polite">${panels.join('\n')}</div></aside>
  <section class="panel editor__log" aria-label="Console"><h2 class="tab">Console</h2><ul class="log" data-log>
    <li>${icon('info')}<span>${esc(profile.heroLine)}</span></li>
${board.map((s) => `    <li${s.best ? ' class="js-only"' : ''}>${icon(s.best ? 'play' : 'cup')}<span>${esc(s.where)}: <strong${s.best ? ' data-best' : ''}>${esc(s.result)}</strong></span><span class="log__more">${s.more}</span></li>`).join('\n')}
  </ul></section>
</div>`;
  },
};
