import { EleventyHtmlBasePlugin } from '@11ty/eleventy';
import eleventyImage from '@11ty/eleventy-img';
import nunjucks from 'nunjucks';
import { registerComponents, registerImageShortcode } from '@veil-ncss/components/eleventy.config.js';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { findFaviconSource, generateFavicons } from './lib/favicons.js';
import site from './src/_data/site.js';
import { absoluteUrl, organizationJsonLd, projectJsonLd } from './lib/structured-data.js';

export default function (eleventyConfig) {
  const here = path.dirname(fileURLToPath(import.meta.url));
  const repoRoot = path.resolve(here, '../..');

  const { srcDir: componentsSrc } = registerComponents(eleventyConfig);

  // Wire Nunjucks to resolve component includes from the shared package.
  const njkEnv = new nunjucks.Environment(
    new nunjucks.FileSystemLoader([
      path.join(here, 'src/_includes'),
      componentsSrc,
    ]),
    { autoescape: true, throwOnUndefined: false },
  );
  eleventyConfig.setLibrary('njk', njkEnv);

  eleventyConfig.addPassthroughCopy({
    [path.join(repoRoot, 'packages/tokens-base/dist')]: 'styles/tokens-base',
    [path.join(repoRoot, 'packages/tokens-ncss/dist')]: 'styles/tokens-ncss',
  });
  eleventyConfig.addPassthroughCopy('src/assets');
  eleventyConfig.addPassthroughCopy('src/styles');
  eleventyConfig.addPassthroughCopy('src/admin');
  eleventyConfig.addPassthroughCopy('src/_redirects');

  eleventyConfig.addPlugin(EleventyHtmlBasePlugin);

  // Build-time year, used in site-footer copyright.
  eleventyConfig.addGlobalData('siteYear', () => new Date().getFullYear());

  // Current brand — projects with a `brands: [...]` frontmatter field that
  // doesn't include this value are filtered out of the projects collection
  // AND get permalink: false from portfolio.11tydata.js, so they don't
  // ship on this build at all.
  eleventyConfig.addGlobalData('currentBrand', 'ncss');

  // `arr | take(n)` — first n elements. Used to surface "recent projects" on home.
  eleventyConfig.addFilter('take', (arr, n) => (Array.isArray(arr) ? arr.slice(0, n) : []));

  // `groups | itemCount` — total items across [{ items: [] }] groups. Used for
  // the per-category counts in the manufacturers product-lines menu.
  eleventyConfig.addFilter('itemCount', (groups) =>
    Array.isArray(groups) ? groups.reduce((n, g) => n + (Array.isArray(g?.items) ? g.items.length : 0), 0) : 0,
  );

  // SEO head helpers (see lib/structured-data.js and layouts/base.njk).
  // `path | absoluteUrl(site.url)` makes a /-rooted path absolute.
  eleventyConfig.addFilter('absoluteUrl', (src, siteUrl) => absoluteUrl(src, siteUrl));
  // Organization + one LocalBusiness per office, from src/content/offices.md.
  eleventyConfig.addFilter('organizationJsonLd', (site, all) => {
    const officesPage = (all ?? []).find((p) => p.inputPath.endsWith('/content/offices.md'));
    return organizationJsonLd(site, officesPage?.data.offices);
  });
  eleventyConfig.addFilter('projectJsonLd', (project, site) => projectJsonLd(project, site));
  // `date | postDate` — "December 8, 2026". UTC so a bare YYYY-MM-DD never
  // slips a day in the build machine's timezone.
  eleventyConfig.addFilter('postDate', (value) => {
    const d = value ? new Date(value) : null;
    return d && !Number.isNaN(d.getTime())
      ? d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' })
      : '';
  });

  // Favicons: generated from src/assets/favicon/source.svg|png when it exists
  // (see lib/favicons.js). base.njk reads `favicon` to emit the head tags.
  const faviconSource = findFaviconSource(here);
  eleventyConfig.addGlobalData('favicon', {
    available: Boolean(faviconSource),
    svg: Boolean(faviconSource?.endsWith('.svg')),
  });
  eleventyConfig.on('eleventy.before', async () => {
    const written = await generateFavicons({
      siteRoot: here,
      outputDir: path.join(here, '_site'),
      site,
      themeColor: '#05674C',
      backgroundColor: '#ffffff',
    });
    if (!written.length) console.warn('[favicon] no src/assets/favicon/source.svg or source.png; skipping favicon set');
  });

  // Local-image responsive pipeline (avif/webp + srcset + width/height).
  // Shared logic lives in the components package so both brands stay in sync.
  registerImageShortcode(eleventyConfig, { eleventyImage, siteRoot: here });

  // Portfolio: every markdown under content/portfolio/ except the index (its
  // fileSlug is "portfolio", not "index", so match on the file name).
  // Sorted by frontmatter `date` DESCENDING so the most recently added show first.
  eleventyConfig.addCollection('projects', (api) => {
    const projects = api
      .getFilteredByGlob('src/content/portfolio/*.md')
      .filter((p) => path.basename(p.inputPath) !== 'index.md')
      .filter((p) => !p.data.brands || p.data.brands.includes('ncss'))
      .sort((a, b) => {
        const da = a.data.date ? new Date(a.data.date).getTime() : 0;
        const db = b.data.date ? new Date(b.data.date).getTime() : 0;
        return db - da;
      });

    return projects;
  });

  // `draft: true` pages are skipped on `eleventy` (build) and shown on
  // `eleventy --serve`, so a draft never ships but can be previewed locally.
  eleventyConfig.addPreprocessor('drafts', '*', (data) => {
    if (data.draft && process.env.ELEVENTY_RUN_MODE === 'build') return false;
  });

  // Blog posts, newest first.
  eleventyConfig.addCollection('blog', (api) =>
    api.getFilteredByGlob('src/content/blog/*.md').sort((a, b) => b.date - a.date),
  );

  return {
    dir: {
      input: 'src',
      output: '_site',
      includes: '_includes',
      data: '_data',
    },
    templateFormats: ['md', 'njk', 'html'],
    markdownTemplateEngine: 'njk',
    htmlTemplateEngine: 'njk',
  };
}
