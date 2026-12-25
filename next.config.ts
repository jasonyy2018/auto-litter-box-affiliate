import type { NextConfig } from 'next';
import createMDX from '@next/mdx';
import { RETIRED_BLOG_SLUGS } from './lib/retiredRoutes';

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
      // The review-era sections (retired products, quiz, compare, guides) now point at the shop.
      { source: '/best', destination: '/shop', permanent: true },
      { source: '/best/:path*', destination: '/shop', permanent: true },
      { source: '/compare', destination: '/shop', permanent: true },
      { source: '/compare/:path*', destination: '/shop', permanent: true },
      { source: '/quiz', destination: '/shop', permanent: true },
      { source: '/reviews', destination: '/shop', permanent: true },
      { source: '/reviews/:path*', destination: '/shop', permanent: true },
      { source: '/guides', destination: '/blog', permanent: true },
      { source: '/guides/:path*', destination: '/blog', permanent: true },
      // Retired legacy demo blog posts → storefront
      ...RETIRED_BLOG_SLUGS.map((slug) => ({
        source: `/blog/${slug}`,
        destination: '/shop',
        permanent: true,
      })),
    ];
  },
};

const withMDX = createMDX({
  // Add markdown plugins here, as desired
});

export default withMDX(nextConfig);
