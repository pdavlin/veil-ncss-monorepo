// Directory data for src/content/portfolio/.
//
// permalink is computed per-project against the current build's `brands` field:
//   - field absent → render on every brand (shared project)
//   - field present → only render if it includes the current brand
//                     (set in this site's .eleventy.js via addGlobalData)
//
// permalink: false makes Eleventy skip writing the detail page for that
// project on this build, which combined with the `projects` collection
// filter in .eleventy.js keeps brand-restricted projects fully invisible
// on the brands they don't belong to.
// First paragraph of a markdown write-up as plain text, cut to about 160
// characters at a word boundary. Fallback meta description for projects
// that have no description of their own.
const MAX_DESCRIPTION = 160;
function excerpt(markdown) {
  if (typeof markdown !== 'string') return '';
  const body = markdown.replace(/^---[\s\S]*?\n---\s*\n/, '');
  const paragraph = body
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .find((p) => p && !/^(#|<|!\[|\{%|-{3,})/.test(p));
  if (!paragraph) return '';
  const text = paragraph
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, '')
    .replace(/[*_`]+/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (text.length <= MAX_DESCRIPTION) return text;
  const cut = text.slice(0, MAX_DESCRIPTION - 1);
  return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[\s,;:.\u2013\u2014-]+$/, '')}\u2026`;
}

export default {
  eleventyComputed: {
    // Link previews (og:image) use the project's card image.
    ogImage: (data) =>
      data.page.fileSlug !== 'portfolio' && data.cardImage?.src
        ? { src: data.cardImage.src, alt: data.cardImage.alt }
        : undefined,
    // base.njk renders metaDescription in place of description when set.
    metaDescription: (data) => {
      if (data.page.fileSlug === 'portfolio') return data.description;
      return data.description || excerpt(data.page.rawInput) || undefined;
    },
    // Image for the grid and home cards. Uses the card image when one is set,
    // else the video poster, else the first gallery image, else a neutral
    // placeholder, so a project saved without a card image still shows up.
    cardImageResolved: (data) => {
      if (data.cardImage?.src) {
        return { src: data.cardImage.src, alt: data.cardImage.alt || data.title };
      }
      if (data.featuredVideo?.poster) {
        return { src: data.featuredVideo.poster, alt: data.featuredVideo.alt || data.title };
      }
      const firstImage = (data.media ?? []).find((m) => m?.type === 'image' && m.src);
      if (firstImage) return { src: firstImage.src, alt: firstImage.alt || data.title };
      return { src: '/assets/img/portfolio/placeholder-card.png', alt: data.title };
    },
    permalink: (data) => {
      // portfolio/index.md has fileSlug === 'portfolio' (Eleventy uses the
      // parent dir name when the file is named index). Leave the listing
      // page's frontmatter permalink alone.
      if (data.page.fileSlug === 'portfolio') return data.permalink;

      const brands = data.brands;
      if (!brands || brands.length === 0) {
        return `/portfolio/${data.page.fileSlug}/`;
      }
      return brands.includes(data.currentBrand)
        ? `/portfolio/${data.page.fileSlug}/`
        : false;
    },
  },
};
