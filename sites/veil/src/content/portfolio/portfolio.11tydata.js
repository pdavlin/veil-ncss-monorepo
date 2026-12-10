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
export default {
  eleventyComputed: {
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
