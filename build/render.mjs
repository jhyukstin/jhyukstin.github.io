/**
 * Templates. Every page is assembled here from plain strings, with no
 * framework. The only script on the site is the game on the homepage
 * (assets/js/survive.js) and a few lines that start a video when it is clicked.
 */
import { esc, escUrl, join, list } from './lib/html.mjs';
import { abbreviateThousands } from './lib/format.mjs';
import { lettering } from './lib/color.mjs';

/* ------------------------------------------------------------------ pieces */

/** The site's own colour, used on the homepage, the contact band and the 404. */
const HOUSE = '#e5233f';

/** Paints a band in `color` with lettering that is readable on it. */
const field = (color) => `style="--field:${esc(color)};--on:${lettering(color)}"`;

/**
 * <img> with its intrinsic size baked in so nothing shifts while loading.
 * When light WebP copies exist (npm run images) the browser picks the smallest
 * one that is sharp enough for `sizes`.
 */
function image(media, base, { lazy = true, sizes = '100vw' } = {}) {
  if (!media || !media.src) return '';
  const dims = media.width && media.height ? ` width="${media.width}" height="${media.height}"` : '';
  const load = lazy ? ' loading="lazy" decoding="async"' : ' fetchpriority="high" decoding="async"';
  const focus = media.focus ? ` style="object-position:${esc(media.focus)}"` : '';
  const web = media.web || [];
  const src = web.length ? (web.find((v) => v.width >= 1280) || web.at(-1)).src : media.src;
  const set = web.length > 1
    ? ` srcset="${web.map((v) => `${escUrl(base + v.src)} ${v.width}w`).join(', ')}" sizes="${esc(sizes)}"`
    : '';
  // `dark: true` in a content file: transparent artwork drawn for a dark page.
  const dark = media.dark ? ' class="on-dark"' : '';
  return `<img${dark} src="${escUrl(base + src)}"${set} alt="${esc(media.alt || '')}"${dims}${focus}${load}>`;
}

const PLAY_ICON =
  '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" focusable="false"><path fill="currentColor" d="M7 4.5v15L19.5 12z"/></svg>';

/**
 * Click-to-play YouTube: a poster that is a plain link to the video. The script
 * below turns it into a player in place, so nothing loads from YouTube until
 * someone presses play, and it still works with JavaScript disabled.
 */
function youtubeEmbed(media, base) {
  const id = media.youtubeId;
  if (!id) return '';
  const label = media.title || 'Play video';
  const poster = media.poster
    ? image({ ...media, src: media.poster, web: media.posterWeb, alt: '' }, base, { sizes: '(min-width: 1240px) 1160px, 94vw' })
    : `<img src="${escUrl(`https://i.ytimg.com/vi/${id}/hqdefault.jpg`)}" alt="" loading="lazy" decoding="async" onerror="this.remove()">`;
  return `<div class="video">
  <a class="video__play" href="${escUrl(`https://www.youtube.com/watch?v=${id}`)}" target="_blank" rel="noopener" data-embed="${escUrl(
    `https://www.youtube-nocookie.com/embed/${id}?rel=0&autoplay=1`
  )}" data-title="${esc(label)}">
    ${poster}
    <span class="video__button">${PLAY_ICON}<span>Play video</span></span>
    <span class="visually-hidden">${esc(label)}</span>
  </a>
</div>`;
}

/** A local MP4, shown with its poster and native controls. Never autoplays. */
function localVideo(media, base) {
  return `<video class="video__file" controls preload="none"${
    media.poster ? ` poster="${escUrl(base + media.poster)}"` : ''
  }><source src="${escUrl(base + media.video)}" type="video/mp4">Your browser cannot play this video. <a href="${escUrl(
    base + media.video
  )}">Download it instead.</a></video>`;
}

/** Image, local video or YouTube, whichever the content entry describes. */
function mediaElement(media, base, opts) {
  if (!media) return '';
  if (media.youtubeId) return youtubeEmbed(media, base);
  if (media.video) return localVideo(media, base);
  return image(media, base, opts);
}

/** Pictures open at full size, because level layouts are dense. */
function figure(media, base, opts) {
  const inner = mediaElement(media, base, opts);
  if (!inner) return '';
  const full = media.src && !media.youtubeId && !media.video ? (media.web?.at(-1)?.src || media.src) : null;
  return `<figure>${full ? `<a class="zoom" href="${escUrl(base + full)}" target="_blank" rel="noopener">${inner}</a>` : inner}${
    media.caption ? `\n<figcaption>${esc(media.caption)}</figcaption>` : ''
  }</figure>`;
}

function mediaGrid(items, base) {
  if (!items || !items.length) return '';
  const multi = items.length > 1;
  return `<div class="media${multi ? ' media--multi' : ''}">
${list(items, (m) => figure(m, base, { sizes: multi ? '(min-width: 900px) 380px, 94vw' : '(min-width: 1100px) 780px, 94vw' }))}
</div>`;
}

/** Swaps the poster for the player on click. Only emitted when needed. */
const VIDEO_SCRIPT = `<script>
document.addEventListener('click', function (event) {
  var link = event.target.closest('.video__play');
  if (!link || event.metaKey || event.ctrlKey || event.shiftKey) return;
  event.preventDefault();
  var frame = document.createElement('iframe');
  frame.src = link.dataset.embed;
  frame.title = link.dataset.title || 'Video';
  frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
  frame.referrerPolicy = 'strict-origin-when-cross-origin';
  link.replaceWith(frame);
});
</script>`;

function header(profile, base, current) {
  const link = (href, label, id) =>
    `<a href="${escUrl(base + href)}"${current === id ? ' aria-current="page"' : ''}>${esc(label)}</a>`;
  return `<header class="top">
  <div class="wrap top__row">
    <a class="top__name" href="${escUrl(base + 'index.html')}">${esc(profile.name)}</a>
    <nav aria-label="Main">
      ${link('projects.html', 'Work', 'work')}
      ${link('about.html', 'About', 'about')}
      <a href="#contact">Contact</a>
      ${profile.resumeHref ? `<a href="${escUrl(base + profile.resumeHref)}" target="_blank" rel="noopener">Résumé</a>` : ''}
    </nav>
  </div>
</header>`;
}

function contact(profile, base) {
  const links = [
    ...(profile.resumeHref ? [{ label: 'Résumé', href: base + profile.resumeHref }] : []),
    ...profile.social.filter((s) => s.href),
  ];
  const headline = [].concat(profile.contactHeadline || `Get in touch with ${profile.name}.`).join(' ');
  return `<footer class="contact" id="contact" ${field(HOUSE)}>
  <div class="wrap">
    <h2>${esc(headline)}</h2>
    <a class="contact__email" href="mailto:${esc(profile.email)}">${esc(profile.email)}</a>
    <ul class="contact__links">
${list(links, (l) => `      <li><a href="${escUrl(l.href)}" target="_blank" rel="noopener">${esc(l.label)}</a></li>`)}
    </ul>
    <p class="contact__legal">© ${new Date().getFullYear()} ${esc(profile.name)}</p>
  </div>
</footer>`;
}

/* ------------------------------------------------------------------ layout */

export function layout({ profile, base, current, title, description, path, main, ogImage, color, home = false }) {
  const site = profile.siteUrl.replace(/\/$/, '');
  const canonical = `${site}/${path}`.replace(/\/index\.html$/, '/');
  const og = ogImage || profile.socialPreview;
  const scripts = [
    main.includes('class="video__play"') ? VIDEO_SCRIPT : '',
    main.includes('data-arena') ? `<script src="${escUrl(base + 'assets/js/survive.js')}" defer></script>` : '',
  ].filter(Boolean);
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <link rel="canonical" href="${escUrl(canonical)}">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${escUrl(canonical)}">
  ${og ? `<meta property="og:image" content="${escUrl(`${site}/${og}`)}">` : ''}
  <meta name="twitter:card" content="summary_large_image">
  <meta name="theme-color" content="${esc(color || '#ffffff')}">
  <link rel="preload" href="${escUrl(base + 'assets/fonts/anybody.woff2')}" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="${escUrl(base + 'assets/fonts/instrument-sans.woff2')}" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="${escUrl(base + 'assets/css/site.css')}">
</head>
<body${home ? ' class="home"' : ''}${color ? ` ${field(color)}` : ''}>
<a class="skip" href="#main">Skip to content</a>
${header(profile, base, current)}
<main id="main">
${main}
</main>
${contact(profile, base)}
${scripts.join('\n')}
</body>
</html>
`;
}

/* ---------------------------------------------------------------- projects */

const madeWith = (project) => [project.meta?.engine, project.meta?.platform].filter(Boolean).join(', ');

/**
 * Awards, ratings and milestones from the project's `highlights`. The content
 * files keep the real figure; large ones are shortened here (2,000+ to 2k+).
 */
function highlights(project, { linked = true, awards = true } = {}) {
  const items = (project.highlights || []).filter((h) => awards || h.category !== 'Award');
  if (!items.length) return '';
  return `<ul class="results">
${list(items, (item) => {
  const text = esc(abbreviateThousands(item.text));
  return `      <li>${
    item.url && linked ? `<a href="${escUrl(item.url)}" target="_blank" rel="noopener">${text}</a>` : text
  }</li>`;
})}
    </ul>`;
}

/**
 * A featured project on the homepage: a full-bleed block in the game's colour.
 * The link sits on the title and is stretched over the block in CSS, so the
 * whole block is clickable without nesting links. Awards are left out because
 * the scoreboard right above already lists them.
 */
function tile(project, base, { wide = false, first = false } = {}) {
  const media = project.cardImage || project.hero || project.thumbnail;
  return `<article class="tile${wide ? ' tile--wide' : ''}" ${field(project.color)}>
  <div class="tile__art">${image(media, base, {
    lazy: !first,
    sizes: wide ? '(min-width: 900px) 62vw, 100vw' : '(min-width: 900px) 50vw, 100vw',
  })}</div>
  <div class="tile__text">
    <h3><a href="${escUrl(base + project.url)}">${esc(project.title)}</a></h3>
    ${project.badge ? `<p class="tile__state">${esc(project.badge)}</p>` : ''}
    <p class="tile__line">${esc(project.subtitle || project.summary || '')}</p>
    <dl class="tile__facts">
      <div><dt>My role</dt><dd>${esc((project.roles || []).join(', '))}</dd></div>
      ${madeWith(project) ? `<div><dt>Made with</dt><dd>${esc(madeWith(project))}</dd></div>` : ''}
    </dl>
    ${highlights(project, { linked: false, awards: false })}
  </div>
</article>`;
}

/** A compact row: picture, what the game is, what I did on it. */
function row(project, base, { ai = false } = {}) {
  const media = project.cardImage || project.hero || project.thumbnail;
  // Squarer artwork is shown whole on the game's colour instead of cropped.
  const whole = media?.width && media.width / media.height < 1.5;
  return `<li class="row" ${field(project.color)}>
  <div class="row__art${whole ? ' row__art--whole' : ''}">${media?.src ? image(media, base, { sizes: '(min-width: 760px) 260px, 40vw' }) : ''}</div>
  <div class="row__text">
    <h3><a href="${escUrl(base + project.url)}">${esc(project.title)}</a></h3>
    <p>${esc((ai && project.ai?.what) || project.subtitle || project.summary || '')}</p>
    ${ai && project.ai?.mine ? `<p class="row__mine">${esc(project.ai.mine)}</p>` : ''}
  </div>
  <dl class="row__facts">
    <div><dt>My role</dt><dd>${esc((project.roles || []).join(', '))}</dd></div>
    ${madeWith(project) ? `<div><dt>Made with</dt><dd>${esc(madeWith(project))}</dd></div>` : ''}
    ${project.badge ? `<div><dt>Status</dt><dd>${esc(project.badge)}</dd></div>` : ''}
  </dl>
</li>`;
}

/* -------------------------------------------------------------------- home */

/**
 * The first screen is a playable arena. Everything a visitor needs to read is
 * plain HTML, so it is complete before (and without) the game script.
 */
function arena(profile) {
  const lines = profile.name.trim().split(/\s+/);
  return `<section class="arena" data-arena aria-label="Introduction and mini-game">
  <h1 class="arena__name">${lines.map((l) => `<span>${esc(l)}</span>`).join(' ')}</h1>
  <canvas tabindex="-1" role="img" aria-label="Survive 20 seconds. Move with the mouse or arrow keys. Hold the mouse button or space to slow time. Press Escape to stop."></canvas>
  <div class="wrap arena__panel" data-intro>
    <p class="arena__title">${esc(profile.title)}</p>
    <p class="arena__say">${esc(profile.heroLine || profile.intro)}</p>
    <div class="actions">
      <button class="button js-only" type="button" data-play>Play: survive 20 seconds</button>
      <a class="quiet" href="#work">See my work</a>
    </div>
    <p class="arena__how js-only"><span class="for-mouse">Move with the mouse. Hold the mouse button to slow time.</span><span class="for-touch">Drag to move. Hold “Slow time” when it gets tight.</span></p>
  </div>
  <div class="wrap arena__panel" data-result hidden>
    <p class="arena__title" data-result-title tabindex="-1" aria-live="polite"></p>
    <p class="arena__say" data-result-best></p>
    <div class="actions">
      <button class="button" type="button" data-play>Play again</button>
      <a class="quiet" href="#work">See my work</a>
    </div>
    <p class="arena__how">Slowing time is borrowed from <a href="projects/overdawn.html">Overdawn</a>, our bullet-hell shooter.</p>
  </div>
  <p class="arena__clock" data-clock aria-hidden="true">20.0</p>
  <div class="arena__bar" aria-hidden="true"><span data-bar></span></div>
  <button class="arena__slow" type="button" data-slow>Slow time</button>
  <button class="arena__quit" type="button" data-quit>Quit</button>
</section>`;
}

/** Awards, my own rank and the visitor's best run, in one table. */
function scoreboard(profile, base) {
  const awards = (profile.awards || []).map((a) => ({
    what: [a.name, a.year].filter(Boolean).join(' '),
    score: [a.distinction, a.category].filter(Boolean).join(', '),
    where: a.project,
    href: a.projectSlug ? `${base}projects/${a.projectSlug}.html` : null,
  }));
  const ow = profile.overwatch;
  const rank = ow
    ? [
        {
          what: 'Overwatch',
          score: [ow.rank, ow.role].filter(Boolean).join(' ') || ow.note,
          where: ow.linkLabel || (ow.rank ? ow.note : ''),
          note: ow.rank ? [ow.note, ow.updated && `Checked ${ow.updated}`].filter(Boolean).join('. ') : '',
          href: ow.href ? base + ow.href : null,
        },
      ]
    : [];
  return `<section class="scores" aria-labelledby="scores-heading">
  <div class="wrap">
    <h2 id="scores-heading">Scoreboard</h2>
    <table>
      <thead class="visually-hidden"><tr><th scope="col">Where</th><th scope="col">Result</th><th scope="col">More</th></tr></thead>
      <tbody>
${list([...awards, ...rank], (r) => `        <tr><th scope="row">${esc(r.what)}</th><td class="scores__score">${esc(r.score)}${
    r.note ? `<small>${esc(r.note)}</small>` : ''
  }</td><td>${r.href ? `<a href="${escUrl(r.href)}">${esc(r.where)}</a>` : esc(r.where || '')}</td></tr>`)}
        <tr class="js-only"><th scope="row">Survive 20 seconds</th><td class="scores__score" data-best>Your turn</td><td>You</td></tr>
      </tbody>
    </table>
  </div>
</section>`;
}

/** Where AI comes into the games, and what I did on each. From `ai` in the project files. */
function aiWork(projects, base) {
  const items = projects.filter((p) => p.ai && p.hasPage !== false);
  if (!items.length) return '';
  return `<section class="band" aria-labelledby="ai-heading">
  <div class="wrap">
    <h2 id="ai-heading">Games and tools with AI inside</h2>
    <ul class="rows">
${list(items, (p) => row(p, base, { ai: true }))}
    </ul>
  </div>
</section>`;
}

function education(profile) {
  return list(
    profile.education,
    (e) => `<p class="school"><strong>${esc(e.degree)}</strong><br>${esc([e.school, e.division].filter(Boolean).join(', '))}${
      e.period ? `<br>${esc(e.period)}` : ''
    }</p>`
  );
}

export function homePage(ctx) {
  const { profile, projects, base = '' } = ctx;
  const featured = projects.filter((p) => p.featured && p.hasPage !== false);
  const rest = projects.filter((p) => !featured.includes(p) && !p.ai);

  const main = join([
    arena(profile),
    scoreboard(profile, base),
    featured.length &&
      `<section id="work" aria-labelledby="work-heading">
  <h2 class="visually-hidden" id="work-heading">Selected work</h2>
  <div class="tiles">
${list(featured, (p, i) => tile(p, base, { wide: i < 2, first: i === 0 }))}
  </div>
</section>`,
    aiWork(projects, base),
    rest.length &&
      `<section class="band band--last" aria-labelledby="more-heading">
  <div class="wrap">
    <h2 id="more-heading">More games</h2>
    <ul class="rows">
${list(rest, (p) => row(p, base))}
    </ul>
  </div>
</section>`,
    `<section class="band band--tint" aria-labelledby="about-heading">
  <div class="wrap me">
    ${profile.photo?.src ? `<div class="me__photo">${image(profile.photo, base, { sizes: '220px' })}</div>` : ''}
    <div class="me__text">
      <h2 id="about-heading">About me</h2>
      <p class="lead">${esc(profile.bio || profile.intro)}</p>
      ${education(profile)}
      <p><a href="${escUrl(base + 'about.html')}">Experience, skills and publications</a></p>
    </div>
  </div>
</section>`,
  ]);

  return layout({
    profile,
    base,
    current: 'home',
    title: `${profile.name}, ${profile.title}`,
    description: profile.intro,
    path: 'index.html',
    main,
    color: HOUSE,
    home: true,
  });
}

/* -------------------------------------------------------------------- work */

export function workPage(ctx) {
  const { profile, projects, base = '', groups } = ctx;
  const sections = Object.entries(groups)
    .map(([key, label]) => [label, projects.filter((p) => p.group === key)])
    .filter(([, items]) => items.length);
  const slug = (label) => label.toLowerCase().replace(/\s+/g, '-');

  const main = join([
    `<div class="wrap opening">
  <h1>Work</h1>
  <p class="lead">Shipped games, student projects and research. Each page shows what I designed and built myself.</p>
</div>`,
    ...sections.map(
      ([label, items]) => `<section class="wrap listing" aria-labelledby="${esc(slug(label))}-heading">
  <h2${sections.length > 1 ? '' : ' class="visually-hidden"'} id="${esc(slug(label))}-heading">${esc(label)}</h2>
  <ul class="rows">
${list(items, (p) => row(p, base))}
  </ul>
</section>`
    ),
  ]);

  return layout({
    profile,
    base,
    current: 'work',
    title: `Work by ${profile.name}`,
    description: `Games by ${profile.name}, including ${projects.slice(0, 4).map((p) => p.title).join(', ')}.`,
    path: 'projects.html',
    main,
  });
}

/* ------------------------------------------------------------------- about */

/**
 * Papers grouped by year, newest first. A title is only a link when the paper
 * has a DOI, so no entry ever leads nowhere.
 */
function publications(profile) {
  const papers = profile.publications || [];
  if (!papers.length) return '';
  const years = [...new Set(papers.map((p) => String(p.year || '')))].sort((a, b) => b.localeCompare(a));
  const entry = (p) => `          <li>
            <h4>${p.doi ? `<a href="${escUrl(p.doi)}" target="_blank" rel="noopener">${esc(p.title)}</a>` : esc(p.title)}</h4>
            <p>${esc([p.authors, p.venue, p.details].filter(Boolean).join('. '))}</p>
          </li>`;
  return `<section class="wrap split" aria-labelledby="papers-heading">
  <h2 id="papers-heading">Publications</h2>
  <div>
${list(
  years,
  (year) => `    <div class="papers">
      <h3>${esc(year)}</h3>
      <ul>
${list(papers.filter((p) => String(p.year || '') === year), entry)}
      </ul>
    </div>`
)}
  </div>
</section>`;
}

const pairs = (items) => `<dl class="pairs">
${list(items, ([term, text]) => `      <div><dt>${esc(term)}</dt><dd>${esc(text)}</dd></div>`)}
    </dl>`;

export function aboutPage(ctx) {
  const { profile, base = '' } = ctx;
  const main = join([
    `<div class="wrap opening opening--photo">
  <div>
    <h1>About me</h1>
${list(profile.about, (p) => `    <p class="lead">${esc(p)}</p>`)}
    ${
      profile.resumeHref
        ? `<div class="actions"><a class="button" href="${escUrl(base + profile.resumeHref)}" target="_blank" rel="noopener">Download résumé</a></div>`
        : ''
    }
  </div>
  ${profile.photo?.src ? `<div class="me__photo">${image(profile.photo, base, { lazy: false, sizes: '300px' })}</div>` : ''}
</div>`,
    `<section class="wrap split" aria-labelledby="exp-heading">
  <h2 id="exp-heading">Experience</h2>
  ${pairs(profile.experience.map((e) => [e.org, e.role]))}
</section>`,
    profile.education?.length &&
      `<section class="wrap split" aria-labelledby="edu-heading">
  <h2 id="edu-heading">Education</h2>
  <div>${education(profile)}</div>
</section>`,
    profile.awards?.length &&
      `<section class="wrap split" aria-labelledby="awards-heading">
  <h2 id="awards-heading">Awards</h2>
  ${pairs(
    profile.awards.map((a) => [
      [a.name, a.year].filter(Boolean).join(' '),
      [[a.distinction, a.category].filter(Boolean).join(', '), a.project && `for ${a.project}`].filter(Boolean).join(', '),
    ])
  )}
</section>`,
    `<section class="wrap split" aria-labelledby="skills-heading">
  <h2 id="skills-heading">Skills and interests</h2>
  ${pairs([
    ['Tools', profile.skills.join(', ')],
    ...profile.interests.map((i) => [i.label, i.detail]),
    ...(profile.personalInterests?.length ? [['Off the clock', profile.personalInterests.join(', ')]] : []),
  ])}
</section>`,
    publications(profile),
  ]);

  return layout({
    profile,
    base,
    current: 'about',
    title: `About ${profile.name}`,
    description: profile.about[0] || profile.intro,
    path: 'about.html',
    main,
  });
}

/* ----------------------------------------------------------- project page */

const SPEC_FIELDS = [
  ['roles', 'Role'],
  ['studio', 'Team'],
  ['engine', 'Engine'],
  ['platform', 'Platform'],
  ['genre', 'Genre'],
  ['team', 'Team size'],
  ['period', 'Timeline'],
  ['release', 'Release'],
  ['status', 'Status'],
  ['format', 'Format'],
];

function specList(project) {
  const values = { ...project.meta, roles: (project.roles || []).join(', ') };
  const rows = SPEC_FIELDS.filter(([key]) => values[key]).map(
    ([key, label]) => `    <div><dt>${esc(label)}</dt><dd>${esc(values[key])}</dd></div>`
  );
  return rows.length ? `<dl class="spec">\n${rows.join('\n')}\n  </dl>` : '';
}

/**
 * Loop diagram — a numbered chain of stages with connectors drawn between
 * them in CSS, so there is no image to keep in sync with the writing. The
 * chain runs across the page on a wide screen and stacks on a phone.
 *
 *   diagram: {
 *     steps: [{ title: 'Freeze', body: 'What happens at this stage.' }],
 *     loopLabel: 'Text for the bar that closes the loop.',
 *     note: 'Optional line under the diagram.',
 *   }
 */
function loopDiagram(diagram) {
  const steps = diagram?.steps || [];
  if (!steps.length) return '';
  const step = (s, i) => `        <li class="loop__step">
          <span class="loop__index" aria-hidden="true">${i + 1}</span>
          <h4 class="loop__title">${esc(s.title)}</h4>
          ${s.body ? `<p class="loop__text">${esc(s.body)}</p>` : ''}
        </li>`;

  return `    <div class="loop">
      <ol class="loop__steps">
${steps.map(step).join('\n')}
      </ol>
      ${
        diagram.loopLabel
          ? `<p class="loop__return"><span>${esc(diagram.loopLabel)}</span></p>`
          : ''
      }
      ${diagram.note ? `<p class="loop__note">${esc(diagram.note)}</p>` : ''}
    </div>`;
}

/**
 * Lettered sub-sections inside one block — for a section that covers two or
 * three related systems without splitting them into separate blocks.
 *
 *   parts: [{ title: 'Freeze & Thaw', body: ['…'], items: ['…'], note: '…' }]
 */
function parts(items) {
  if (!items?.length) return '';
  // A single sub-section is just a continuation of the block, so it is not
  // lettered — the A/B/C marks only earn their place in a set.
  const marked = items.length > 1;
  const part = (p, i) => `      <section class="part">
        <h4 class="part__title">${
          marked ? `<span class="part__mark" aria-hidden="true">${String.fromCharCode(65 + i)}</span>` : ''
        }${esc(p.title)}</h4>
        <div class="part__body">
${join([
  p.body?.length ? list(p.body, (t) => `          <p>${esc(t)}</p>`) : '',
  p.items?.length
    ? `          <ul class="bullets">\n${list(p.items, (t) => `            <li>${esc(t)}</li>`)}\n          </ul>`
    : '',
  p.note ? `          <p class="aside">${esc(p.note)}</p>` : '',
])}
        </div>
      </section>`;
  return `    <div class="parts">\n${list(items, part)}\n    </div>`;
}

/**
 * Reasoning frames — a small card per design decision, each one a fixed set of
 * labelled rows. Written for the "objective → decision → intended behaviour"
 * way of explaining a level, but the labels come from the content file, so any
 * repeated structure works.
 *
 *   frames: [{ title: 'Constant encounters', rows: [{ label: 'Objective', text: '…' }] }]
 */
function frames(items) {
  if (!items?.length) return '';
  const row = (r) => `            <div><dt>${esc(r.label)}</dt><dd>${esc(r.text)}</dd></div>`;
  const frame = (f) => `      <article class="frame">
        ${f.title ? `<h4 class="frame__title">${esc(f.title)}</h4>` : ''}
        <dl class="frame__rows">
${list(f.rows, row)}
        </dl>
      </article>`;
  return `    <div class="frames">\n${list(items, frame)}\n    </div>`;
}

/** One part of the write-up: the heading on the left, the work on the right. */
function block(section, base) {
  const text = join([
    section.body?.length ? list(section.body, (p) => `    <p>${esc(p)}</p>`) : '',
    section.items?.length
      ? `    <ul class="bullets">\n${list(section.items, (i) => `      <li>${esc(i)}</li>`)}\n    </ul>`
      : '',
    section.note ? `    <p class="aside">${esc(section.note)}</p>` : '',
  ]);
  const extras = join([
    loopDiagram(section.diagram),
    parts(section.parts),
    frames(section.frames),
    section.footnote ? `    <p class="aside">${esc(section.footnote)}</p>` : '',
  ]);
  const links = section.links?.length
    ? `    <ul class="links">\n${list(
        section.links,
        (l) => `      <li><a href="${escUrl(l.href)}" target="_blank" rel="noopener">${esc(l.label)}</a></li>`
      )}\n    </ul>`
    : '';
  const media = mediaGrid(section.media, base);
  const prose = text && `<div class="prose">\n${text}\n</div>`;
  return `<section class="split">
  <div class="split__head">
    <h3>${esc(section.title)}</h3>
    ${section.subtitle ? `<p>${esc(section.subtitle)}</p>` : ''}
  </div>
  <div class="split__body">
${join(section.mediaFirst ? [media, prose, extras, links] : [prose, extras, links, media])}
  </div>
</section>`;
}

export function projectPage(ctx, project, prev, next) {
  const { profile, base = '../' } = ctx;
  const heroMedia = project.hero || project.thumbnail;
  const wide = { lazy: false, sizes: '(min-width: 1240px) 1160px, 94vw' };
  const primary = project.trailer ? mediaElement(project.trailer, base) : heroMedia ? image(heroMedia, base, wide) : '';
  // Small logos keep their own size instead of being stretched.
  const small = !project.trailer && heroMedia?.width && heroMedia.width < 900 ? heroMedia.width : 0;
  const story = project.overview?.length || project.highlights?.length || project.outcomes?.length;

  const main = join([
    `<div class="game">
  <div class="wrap">
    <h1>${esc(project.title)}</h1>
    ${project.subtitle ? `<p class="game__line">${esc(project.subtitle)}</p>` : ''}
    ${
      project.links?.length
        ? `<div class="actions">\n${list(
            project.links,
            (l) => `      <a class="${l.primary ? 'button' : 'quiet'}" href="${escUrl(l.href)}" target="_blank" rel="noopener">${esc(l.label)}</a>`
          )}\n    </div>`
        : ''
    }
  </div>
</div>
${primary ? `<div class="game__media"><div class="wrap"><div class="game__frame"${small ? ` style="max-width:${small}px"` : ''}>${primary}</div></div></div>` : ''}`,

    `<div class="wrap summary${story ? '' : ' summary--facts'}">
  ${specList(project)}
  <div class="summary__text"${story ? '' : ' hidden'}>
${list(project.overview, (p) => `    <p>${esc(p)}</p>`)}
    ${highlights(project)}
    ${project.highlights?.length ? '' : list(project.outcomes, (o) => `<p>${esc(o)}</p>`)}
  </div>
</div>`,

    project.showcase?.length && `<div class="wrap writeup">
${list(project.showcase, (s) => block(s, base))}
</div>`,

    project.sections?.length &&
      `<div class="wrap writeup">
  <h2>${esc(project.sectionsTitle || 'What I did')}</h2>
${list(project.sections, (s) => block(s, base))}
</div>`,

    project.process?.length &&
      `<div class="wrap writeup">
  <h2>Design process</h2>
${list(project.process, (s) => block(s, base))}
</div>`,

    project.gallery?.items?.length &&
      `<div class="wrap writeup">
  <h2>${esc(project.gallery.title || 'Gallery')}</h2>
  <div class="media media--multi">
${list(project.gallery.items, (m) => figure(m, base, { sizes: '(min-width: 900px) 380px, 94vw' }))}
  </div>
</div>`,

    project.credits &&
      `<div class="wrap writeup">
  <h2>Credits</h2>
  <div class="prose">
    ${project.credits.text ? `<p>${esc(project.credits.text)}</p>` : ''}
    ${
      project.credits.items?.length
        ? `<ul class="bullets">\n${list(project.credits.items, (c) => `      <li>${esc(c)}</li>`)}\n    </ul>`
        : ''
    }
  </div>
</div>`,

    `<nav class="pager" aria-label="More projects">
${join(
  [
    prev && ['Previous game', prev],
    next && ['Next game', next],
    !next && ['', { title: 'All work', url: 'projects.html', color: '#17131c' }],
  ].filter(Boolean).map(
    ([label, p]) => `  <a href="${escUrl(base + p.url)}" ${field(p.color)}>${label ? `<span>${label}</span>` : ''}<strong>${esc(p.title)}</strong></a>`
  )
)}
</nav>`,
  ]);

  return layout({
    profile,
    base,
    current: null,
    title: `${project.title} by ${profile.name}`,
    description: project.subtitle || project.summary || project.overview?.[0] || project.title,
    path: project.url,
    ogImage: (project.hero || project.thumbnail)?.src,
    main,
    color: project.color,
  });
}

/* --------------------------------------------------------------- 404 page */

export function notFoundPage(ctx) {
  const { profile } = ctx;
  // GitHub Pages serves this file at whatever address was missing, so its
  // links start from the root of the site.
  return layout({
    profile,
    base: '/',
    current: null,
    title: `Page not found, ${profile.name}`,
    description: 'The page you were looking for does not exist.',
    path: '404.html',
    main: `<div class="wrap opening">
  <h1>Page not found</h1>
  <p class="lead">This address has moved or never existed. Everything I have made is on the work page.</p>
  <div class="actions"><a class="button" href="/projects.html">See my work</a><a class="quiet" href="/">Go to the homepage</a></div>
</div>`,
  });
}

/** Static redirect page for an old URL. */
export function redirectPage(target, title) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${esc(title)}</title>
<link rel="canonical" href="${escUrl(target)}">
<meta http-equiv="refresh" content="0; url=${escUrl(target)}">
<meta name="robots" content="noindex">
</head>
<body>
<p>This page has moved to <a href="${escUrl(target)}">${esc(title)}</a>.</p>
</body>
</html>
`;
}
