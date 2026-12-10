// Directory data for src/content/markets/.
//
// A market page ships only when its `published` toggle is on. Unpublished
// pages get no URL and stay out of every collection (so sitemaps and
// listings never see them). The Decap config defaults `published` to off.
export default {
  eleventyComputed: {
    permalink: (data) => (data.published === true ? `/offices/${data.page.fileSlug}/` : false),
    eleventyExcludeFromCollections: (data) => data.published !== true,
  },
};
