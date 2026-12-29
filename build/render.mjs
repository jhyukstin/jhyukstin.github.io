/**
 * Templates. Every page is assembled here from plain strings, with no
 * framework. What the site looks like is decided in build/theme.mjs and
 * assets/css/theme.css: the menu, the homepage, the project lists and the footer.
 * This file holds what every look shares: pictures, videos, the project pages,
 * the About page and the data for the scoreboard.
 */
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { esc, escUrl, join, list } from './lib/html.mjs';
import { abbreviateThousands } from './lib/format.mjs';
import { lettering } from './lib/color.mjs';
import { theme } from './theme.mjs';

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

const SMALL_PLAY =
  '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" focusable="false"><path fill="currentColor" d="M7 4.5v15L19.5 12z"/></svg>';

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

/* ------------------------------------------------------------------ layout */

/**
 * The address of a stylesheet or script, ending in a fingerprint of its contents.
 * Browsers keep these files for a while; a new fingerprint makes them fetch the new
 * version, so a visitor never gets today's page with yesterday's script.
 */
const versions = new Map();
function asset(file) {
  if (!versions.has(file)) {
    const contents = readFileSync(new URL(`../${file}`, import.meta.url));
    versions.set(file, createHash('sha256').update(contents).digest('hex').slice(0, 8));
  }
  return `${file}?v=${versions.get(file)}`;
}

export function layout({ profile, base, current, title, description, path, main, ogImage, color, home = false, project = null, projects = [] }) {
  const site = profile.siteUrl.replace(/\/$/, '');
  const canonical = `${site}/${path}`.replace(/\/index\.html$/, '/');
  const og = ogImage || profile.socialPreview;
  const scripts = [
    main.includes('class="video__play"') ? VIDEO_SCRIPT : '',
    ...(theme.scripts || []).map((file) => `<script src="${escUrl(base + asset(file))}" defer></script>`),
    main.includes('data-arena') ? `<script src="${escUrl(base + asset('assets/js/survive.js'))}" defer></script>` : '',
  ].filter(Boolean);
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <script>document.documentElement.classList.add('js')</script>
  <link rel="canonical" href="${escUrl(canonical)}">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${escUrl(canonical)}">
  ${og ? `<meta property="og:image" content="${escUrl(`${site}/${og}`)}">` : ''}
  <meta name="twitter:card" content="summary_large_image">
  <meta name="theme-color" content="${esc(theme.color)}">
  ${theme.fonts.map((f) => `<link rel="preload" href="${escUrl(base + f)}" as="font" type="font/woff2" crossorigin>`).join('\n  ')}
  <link rel="stylesheet" href="${escUrl(base + asset('assets/css/base.css'))}">
  <link rel="stylesheet" href="${escUrl(base + asset('assets/css/theme.css'))}">
</head>
<body class="${home ? 'home' : 'inner'}"${color ? ` ${field(color)}` : ''}>
<a class="skip" href="#main">Skip to content</a>
${theme.header({ profile, base, current }, h)}
<main id="main">
${!home && theme.frame ? theme.frame({ main, title: title.split(' by ')[0], profile, base, current, project, projects }, h) : main}
</main>
${theme.footer({ profile, base, home, links: contactLinks(profile, base) }, h)}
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

/* -------------------------------------------------------------------- home */

/** The dot beside a result takes the colour of the medal, when there is one. */
const MEDALS = [
  [/gold|winner|champion/i, '#d9a400'],
  [/silver|runner/i, '#9aa3b2'],
  [/bronze/i, '#b8713a'],
];
const medal = (text) => MEDALS.find(([word]) => word.test(text))?.[1] || '#17131c';

/**
 * The scoreboard as data: awards, Overwatch, then the visitor's own best run.
 * `more` is ready-made HTML; everything else is plain text.
 */
function scores(profile, base) {
  const awards = (profile.awards || []).map((a) => ({
    where: [a.name, a.year].filter(Boolean).join(' '),
    result: [a.distinction, a.category].filter(Boolean).join(', '),
    more: a.projectSlug
      ? `<a href="${escUrl(`${base}projects/${a.projectSlug}.html`)}">${esc(a.project)}</a>`
      : esc(a.project),
    dot: medal(a.distinction || ''),
  }));
  const ow = profile.overwatch;
  const rank = ow && [ow.rank, ow.role].filter(Boolean).join(' ');
  return [
    ...awards,
    ...(ow
      ? [
          {
            where: ow.updated && rank ? `Overwatch, ${ow.updated}` : 'Overwatch',
            result: rank || ow.note,
            more: esc((rank ? [ow.note, ow.hours] : [ow.hours]).filter(Boolean).join(', ')),
            dot: '#f58a07',
          },
        ]
      : []),
    { where: 'Survive 20s', result: 'Your turn', more: 'Your best run', dot: HOUSE, best: true },
  ];
}

const contactLinks = (profile, base) => [
  ...(profile.resumeHref ? [{ label: 'Résumé', href: base + profile.resumeHref }] : []),
  ...profile.social.filter((s) => s.href),
];

/** The canvas the game is drawn on. Goes inside an element with data-arena. */
const GAME_CANVAS =
  '<canvas tabindex="-1" role="img" aria-label="Survive 20 seconds. Move with the mouse or arrow keys. Hold the mouse button or space to slow time. Press Escape to stop."></canvas>';

function education(profile) {
  return list(
    profile.education,
    (e) => `<p class="school"><strong>${esc(e.degree)}</strong><br>${esc([e.school, e.division].filter(Boolean).join(', '))}${
      e.period ? `<br>${esc(e.period)}` : ''
    }</p>`
  );
}

/** Everything a theme may need to build its own markup. */
const h = {
  esc, escUrl, join, list, field, image, highlights, madeWith, education, scores, SMALL_PLAY, PLAY_ICON, GAME_CANVAS,
  role: (p) => (p.roles || []).join(', '),
};

export function homePage(ctx) {
  const { profile, projects, base = '' } = ctx;
  const featured = projects.filter((p) => p.featured && p.hasPage !== false);
  const rest = projects.filter((p) => !featured.includes(p));
  return layout({
    projects: ctx.projects,
    profile,
    base,
    current: 'home',
    title: `${profile.name}, ${profile.title}`,
    description: profile.intro,
    path: 'index.html',
    main: theme.home({ profile, projects, featured, rest, base }, h),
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
${theme.list({ projects: items, base, profile }, h)}
</section>`
    ),
  ]);

  return layout({
    projects: ctx.projects,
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
    projects: ctx.projects,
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
    projects: ctx.projects,
    profile,
    base,
    current: null,
    title: `${project.title} by ${profile.name}`,
    description: project.subtitle || project.summary || project.overview?.[0] || project.title,
    path: project.url,
    ogImage: (project.hero || project.thumbnail)?.src,
    main,
    color: project.color,
    project,
  });
}

/* --------------------------------------------------------------- 404 page */

export function notFoundPage(ctx) {
  const { profile } = ctx;
  // GitHub Pages serves this file at whatever address was missing, so its
  // links start from the root of the site.
  return layout({
    projects: ctx.projects,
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
