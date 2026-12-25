/**
 * Routes and content slugs retired with the review-era storefront.
 * Legacy pages are kept out of the sitemap, feed and blog index, and the
 * matching public URLs are 308-redirected in next.config.ts.
 */
export const RETIRED_BLOG_SLUGS = [
  'is-automatic-litter-box-worth-it',
  'benefits-of-automatic-litter-boxes',
  'litter-robot-4-review-2026',
  'petsafe-scoopfree-review',
  'how-to-choose-automatic-litter-box',
  'best-litter-box-multiple-cats',
  'best-litter-box-large-cats',
  'are-automatic-litter-boxes-safe',
  'common-automatic-litter-box-problems',
  'litter-robot-3-vs-4-comparison',
  'litter-robot-vs-petsafe',
  'automatic-litter-box-cleaning-guide',
  'litter-robot-4-accessories',
  'petkit-pura-x-review',
  'popur-x5-review',
  'automatic-litter-box-electricity-cost',
  'cat-refuses-to-use-litter-robot',
  'best-litter-for-automatic-litter-box',
  'automatic-litter-boxes-and-pregnancy',
  'history-of-automatic-litter-boxes',
  'future-of-pet-tech',
] as const;

export function isRetiredBlogSlug(slug: string): boolean {
  return (RETIRED_BLOG_SLUGS as readonly string[]).includes(slug);
}
