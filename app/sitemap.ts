import { MetadataRoute } from 'next';
import { siteConfig } from '@/lib/seo';
import { getAllUnifiedBlogs } from '@/lib/blogDb';
import { getVisibleProducts } from '@/lib/shopProducts';

// Rendered per request: shop visibility depends on the runtime US-stock override
// (public/stock-status.json), so a build-time sitemap would list hidden products.
export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = siteConfig.url;
  const now = new Date();

  // Published blog posts (legacy demo posts are excluded by getAllUnifiedBlogs)
  let blogPosts: { slug: string }[] = [];
  try {
    blogPosts = await getAllUnifiedBlogs();
  } catch {
    blogPosts = [];
  }

  // In-stock shop products
  let shopProducts: { slug: string; updatedAt?: string }[] = [];
  try {
    const prods = await getVisibleProducts();
    shopProducts = prods.map(p => ({ slug: p.slug, updatedAt: p.updatedAt }));
  } catch {
    shopProducts = [];
  }

  const staticPages: MetadataRoute.Sitemap = [
    { url: baseUrl, lastModified: now, changeFrequency: 'weekly', priority: 1 },
    { url: `${baseUrl}/shop`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${baseUrl}/deals`, lastModified: now, changeFrequency: 'daily', priority: 0.8 },
    { url: `${baseUrl}/about`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${baseUrl}/faq`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${baseUrl}/contact`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${baseUrl}/shipping`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${baseUrl}/returns`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${baseUrl}/terms`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${baseUrl}/privacy`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
  ];

  // Only list the blog index when there are published posts to read.
  if (blogPosts.length > 0) {
    staticPages.push({ url: `${baseUrl}/blog`, lastModified: now, changeFrequency: 'weekly', priority: 0.6 });
  }

  const shopPageList: MetadataRoute.Sitemap = shopProducts.map((product) => ({
    url: `${baseUrl}/shop/${product.slug}`,
    lastModified: product.updatedAt ? new Date(product.updatedAt) : now,
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }));

  const blogPageList: MetadataRoute.Sitemap = blogPosts.map((post) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    lastModified: now,
    changeFrequency: 'monthly' as const,
    priority: 0.6,
  }));

  return [...staticPages, ...shopPageList, ...blogPageList];
}
