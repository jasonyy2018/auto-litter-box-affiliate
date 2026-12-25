import type { NextConfig } from 'next';
import createMDX from '@next/mdx';

const nextConfig: NextConfig = {
  output: 'standalone',
  pageExtensions: ['js', 'jsx', 'md', 'mdx', 'ts', 'tsx'],
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '**' },
      { protocol: 'http', hostname: '**' },
    ],
  },
  async redirects() {
    return [
      { source: '/reviews/litter-robot-4', destination: '/reviews/nebula-pro-self-cleaning-litter-box', permanent: true },
      { source: '/reviews/petkit-pura-max', destination: '/reviews/aura-max-odor-control-litter-box', permanent: true },
      { source: '/reviews/catlink-scooper', destination: '/reviews/orbit-smart-litter-box', permanent: true },
      { source: '/compare/litter-robot-vs-petkit', destination: '/compare/nebula-vs-aura', permanent: true },
      { source: '/compare/petkit-vs-catlink', destination: '/compare/aura-vs-orbit', permanent: true },
      // Retired legacy demo blog posts -> buying guides
      { source: '/blog/is-automatic-litter-box-worth-it', destination: '/guides', permanent: true },
      { source: '/blog/benefits-of-automatic-litter-boxes', destination: '/guides', permanent: true },
      { source: '/blog/litter-robot-4-review-2026', destination: '/reviews/nebula-pro-self-cleaning-litter-box', permanent: true },
      { source: '/blog/petsafe-scoopfree-review', destination: '/guides', permanent: true },
      { source: '/blog/how-to-choose-automatic-litter-box', destination: '/guides', permanent: true },
      { source: '/blog/best-litter-box-multiple-cats', destination: '/best/for-multiple-cats', permanent: true },
      { source: '/blog/best-litter-box-large-cats', destination: '/best/for-large-cats', permanent: true },
      { source: '/blog/are-automatic-litter-boxes-safe', destination: '/guides', permanent: true },
      { source: '/blog/common-automatic-litter-box-problems', destination: '/guides', permanent: true },
      { source: '/blog/litter-robot-3-vs-4-comparison', destination: '/compare', permanent: true },
      { source: '/blog/litter-robot-vs-petsafe', destination: '/compare', permanent: true },
      { source: '/blog/automatic-litter-box-cleaning-guide', destination: '/guides', permanent: true },
      { source: '/blog/litter-robot-4-accessories', destination: '/shop', permanent: true },
      { source: '/blog/petkit-pura-x-review', destination: '/reviews/aura-max-odor-control-litter-box', permanent: true },
      { source: '/blog/popur-x5-review', destination: '/best', permanent: true },
      { source: '/blog/automatic-litter-box-electricity-cost', destination: '/guides', permanent: true },
      { source: '/blog/cat-refuses-to-use-litter-robot', destination: '/guides', permanent: true },
      { source: '/blog/best-litter-for-automatic-litter-box', destination: '/guides', permanent: true },
      { source: '/blog/automatic-litter-boxes-and-pregnancy', destination: '/guides', permanent: true },
      { source: '/blog/history-of-automatic-litter-boxes', destination: '/guides', permanent: true },
      { source: '/blog/future-of-pet-tech', destination: '/guides', permanent: true },
    ];
  },
};

const withMDX = createMDX({
  // Add markdown plugins here, as desired
});

export default withMDX(nextConfig);
