export default {
  name: 'NCSS',
  shortName: 'NCSS',
  wordmark: 'ncss',
  logo: {
    src: '/assets/img/brand/ncss-logo-horiz.png',
    alt: 'NCSS',
    width: 1600,
    height: 567,
  },
  headerLogo: {
    src: '/assets/img/brand/ncss-logo-horiz.png',
    alt: 'NCSS',
    width: 1600,
    height: 567,
  },
  tagline: 'National Commercial Shading Solutions',
  // Default link-preview image (og:image / twitter:image). 1200x630, cut
  // from the Arthur project card. Pages can override with `ogImage`.
  ogImage: {
    src: '/assets/img/social/og-default.jpg',
    alt: 'Black roller shades over tall windows in a lounge at The Arthur',
    width: 1200,
    height: 630,
  },
  url: 'https://ncss.build',
  // Sitemap per the 2026-09 copy rewrite. "about." is a dropdown (client
  // note: "drop-down tab at the top, re. Contexture") grouping the
  // who-we-are pages; its landing page is the first child because the
  // disclosure button has no href of its own.
  // Home hero has no dropdown support: it lists the same pages flat. Primary
  // carries the top level, secondary the about group, so the stacked
  // left-aligned column still reads in the header's order.
  nav: {
    full: [
      { label: 'portfolio.', href: '/portfolio/' },
      { label: 'capabilities.', href: '/capabilities/' },
      { label: 'manufacturers.', href: '/manufacturers/' },
      { label: 'offices.', href: '/offices/' },
      {
        label: 'about.',
        children: [
          { label: 'our story.', href: '/about/' },
          { label: 'team.', href: '/team/' },
          { label: 'research.', href: '/research/' },
        ],
      },
      { label: 'contact.', href: '/contact/' },
    ],
    homePrimary: [
      { label: 'portfolio.', href: '/portfolio/' },
      { label: 'capabilities.', href: '/capabilities/' },
      { label: 'manufacturers.', href: '/manufacturers/' },
      { label: 'offices.', href: '/offices/' },
    ],
    homeSecondary: [
      { label: 'about.', href: '/about/' },
      { label: 'team.', href: '/team/' },
      { label: 'research.', href: '/research/' },
      { label: 'contact.', href: '/contact/' },
    ],
  },
  social: [],
  // Founder email + phone intentionally omitted — direct addresses get
  // scraped by bots. Contact form is the public path. Components gate on
  // {% if founder.email %} / {% if founder.phone %} so they render
  // cleanly without these fields.
  founders: [
    { name: 'Ben MacKenzie, PE', role: 'Founder' },
    { name: 'Adam MacKenzie, PE', role: 'Founder' },
  ],
};
