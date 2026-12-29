/**
 * PROFILE — everything about you, in one place.
 *
 * Edit this file to change your name, title, bio, contact links and resume.
 * Then run:  npm run build
 */

export default {
  // ---------------------------------------------------------------- identity
  name: 'Jaehyuk Choi',

  // Shown under your name on the homepage and in the browser tab.
  title: 'AI Game Developer',

  // ---------------------------------------------------------- first screen
  // The sentence under your title, next to the Play button.
  heroLine: 'I build games with AI, and AI into games.',

  // Used by search engines and link previews. 2-3 sentences, plain text.
  intro:
    'AI game developer and USC graduate. I build games with AI, and AI into games: ' +
    'a bullet-time shooter on Steam, VR defense levels, and a game that teaches probability and AI.',

  /**
   * PROFILE PHOTOGRAPH — the circular portrait in the About Me block.
   *
   * To use a real photograph: save it as `assets/images/profile.jpg`
   * (a square image works best, roughly 800x800) and it is picked up
   * automatically. While that file is missing, the build falls back to your
   * avatar at `assets/images/logo.png` and prints a reminder.
   */
  photo: {
    src: 'assets/images/profile.jpg',
    fallback: 'assets/images/logo.png',
    alt: 'Portrait of Jaehyuk Choi',
  },

  // ------------------------------------------------------------------- about
  // The About Me paragraph on the homepage. Aim for 3-5 lines.
  bio:
    'I’m an AI game developer who came up through gameplay and level design. I co-founded Overdawn Studio, ' +
    'where I lead design on Overdawn and direct THANG!, and I’ve built levels, combat and interfaces ' +
    'for VR, mobile and AR at FoundrySix, USC Games and Aria Spark.',

  // Each entry becomes a paragraph in the Background section of the About page.
  about: [
    'I’m Jaehyuk, an AI game developer and a graduate of USC’s School of Cinematic Arts. I came up through gameplay and level design, and I now build games with AI and put AI into games.',
    'I’ve designed combat, systems and levels for PC, mobile, VR and AR. I like getting an idea playable quickly, watching people play it, and changing it until it feels right.',
  ],

  // ---------------------------------------------------------------- education
  // Shown in the compact Education & Awards strip. Add more entries if needed.
  education: [
    {
      school: 'University of Southern California',
      division: 'School of Cinematic Arts',
      degree: 'BFA, Interactive Media & Game Design',
      // period: '2022 – 2026',   // optional — uncomment and fill in if you want it shown
    },
  ],

  /**
   * AWARDS & RECOGNITION
   * `distinction` is the exact standing (Finalist, Winner, Runner Up, Nominee).
   * `project` links to that project's page when the slug matches a content file.
   * Leave `year` out when it isn't documented — nothing is guessed.
   */
  awards: [
    {
      name: 'Game Without Borders',
      distinction: 'Tencent Games Student Bronze',
      year: '2025',
      project: 'Overdawn',
      projectSlug: 'overdawn',
    },
    {
      name: 'GDWC',
      distinction: 'Finalist',
      category: 'Best Student Game',
      year: '2025',
      project: 'Overdawn',
      projectSlug: 'overdawn',
    },
    {
      name: 'SAGE',
      distinction: 'Runner Up',
      category: 'Design',
      project: 'Overdawn',
      projectSlug: 'overdawn',
    },
  ],

  /**
   * OVERWATCH
   * The Overwatch line on the homepage scoreboard. While `rank` is empty the
   * line shows `note` and `hours`. Example: rank: 'Grandmaster 3', role: 'Support',
   * updated: 'January 2027'. Remove the whole block to take the line away.
   */
  overwatch: {
    rank: '',
    role: '',
    updated: '',
    note: 'Retired esports player',
    hours: '4,500+ hours',
    // Optional link, e.g. href: 'projects/overwatch-hero-design.html', linkLabel: 'My hero design'
  },

  // Grouped interests shown on the About page.
  interests: [
    { label: 'Game Design', detail: 'Gameplay Design and Level Design' },
    { label: 'XR Development', detail: 'HCI research and UI & UX' },
    { label: 'AI Applications', detail: 'Computer Vision and HCI' },
  ],

  // Shown as one compact line under Interests on the About page. These are
  // hobbies — the professional `interests` list above is separate.
  personalInterests: ['Running', 'Watching sports', 'Playing music (drums, guitar, bass, and keyboard)'],

  // Tools and languages.
  skills: ['Unity', 'Unreal Engine 5', 'Maya', 'C#', 'C++', 'Python', 'Figma'],

  // Professional experience. Newest first.
  experience: [
    { org: 'Overdawn Studio', role: 'Co-Founder, Lead Designer, Lead Usability' },
    { org: 'Foundry Six', role: 'VR Game Development Intern' },
    { org: 'USC Institute of Creative Technologies', role: 'Researcher, Game Developer' },
    { org: 'USC Games', role: 'Student Assistant' },
    { org: 'USC Esports', role: 'Content Lead, Overwatch Team' },
  ],

  /**
   * PUBLICATIONS
   * Grouped by `year` on the About page, newest year first. `doi` is optional:
   * leave it out and the citation renders without a link rather than a broken
   * button. Order within a year follows this array.
   */
  publications: [
    {
      year: '2026',
      title:
        'Multimodal Data Analysis in the Digital Game Industry: Success Prediction, Recommendation Systems, Trend Analysis, and Branding Strategy Validation',
      authors: 'Choi, J., & Choi, Y.',
      venue: 'HCI in Games, HCII 2026',
      details: 'LNCS 16740, 186–204',
      doi: 'https://doi.org/10.1007/978-3-032-30408-7_11',
    },
    {
      year: '2025',
      title: 'Unlocking Player Engagement for Game Design',
      authors: 'Choi, J., et al.',
      venue: '7th International Conference on HCI in Games (HCI-Games 2025)',
      doi: 'https://doi.org/10.1007/978-3-031-94162-7_27',
    },
    {
      year: '2025',
      title:
        'The Influence of Social Distance Perception Among Gamers on Relationships Between Game Motivation and Interpersonal Competency',
      authors: 'Choi, J., & Choi, Y.',
      venue: 'Entertainment Computing',
      details: '52, 100903',
      doi: 'https://doi.org/10.1016/j.entcom.2024.100903',
    },
    {
      year: '2025',
      title:
        'Examining the Influence of Avatar Identification on Sharing Intention in the Metaverse: The Mediating Role of Immersion and Moderating Effect of Perceived Social Distance',
      authors: 'Choi, J., & Choi, Y.',
      venue: 'World of Media',
      details: '1, 54–78',
      // DOI intentionally omitted: the CV lists the same DOI as the
      // Entertainment Computing paper above, which cannot be correct for both.
      // Add the real DOI here once you have it.
    },
    {
      year: '2024',
      title:
        'The Relationship Between Avatar Identification Factors and Vicarious Pleasure: The Moderating Role of Affect Intensity in the Metaverse',
      authors: 'Choi, J., et al.',
      venue: 'Journal of Metaverse',
      details: '4(2), 138–145',
      doi: 'https://doi.org/10.57019/jmv.1557144',
    },
    {
      year: '2022',
      title: 'Integrating the Mobile Game Item and Customer Loyalty Mileage in NFT',
      authors: 'Choi, J., & Choi, J. W.',
      venue: 'International Journal of Current Science Research and Review',
      details: '5(2), 553–558',
      doi: 'https://doi.org/10.47191/IJCSRR/V5-i2-30',
    },
  ],

  // ----------------------------------------------------------------- contact
  // Headline above your email in the contact block at the bottom of every
  // page. Each string is its own line.
  contactHeadline: ['Have something in mind?', 'Let’s talk.'],

  email: 'jaehyuk@usc.edu',

  // Only links with a real `href` are rendered. Delete or comment out any you don't use.
  social: [
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/jaehyuk-choi-583a85289/' },
    { label: 'GitHub', href: 'https://github.com/jhyukstin' },
  ],

  /**
   * RESUME
   * Drop your PDF at the path below and it appears automatically in the header,
   * the hero and the About page. While the file is missing, every resume link is
   * omitted from the site (the build prints a warning, it does not fail).
   */
  resume: 'assets/resume/Jaehyuk-Choi-Resume.pdf',

  // ------------------------------------------------------------------ site
  // Used for <link rel="canonical">, sitemap.xml and social preview tags.
  siteUrl: 'https://jhyukstin.github.io',

  // Image used when the site is shared on Slack / Discord / LinkedIn.
  socialPreview: 'assets/images/social-preview.jpg',
};
