// Directory data for src/content/blog/. Every post uses the blog-post layout
// and lives at /blog/<slug>/. Posts with `draft: true` are skipped on
// `eleventy` (build) runs by the `drafts` preprocessor in .eleventy.js, so
// they never reach the live site. The dev server still shows them.
export default {
  layout: 'layouts/blog-post.njk',
  eleventyComputed: {
    permalink: (data) => `/blog/${data.page.fileSlug}/`,
  },
};
