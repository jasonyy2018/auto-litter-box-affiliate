import { NextResponse } from 'next/server';
import { siteConfig } from '@/lib/seo';
import { getAllUnifiedBlogs } from '@/lib/blogDb';
import { getAllProducts } from '@/lib/products';

export async function GET() {
    const baseUrl = siteConfig.url;

    let blogs: any[] = [];
    try {
        blogs = await getAllUnifiedBlogs();
    } catch {
        blogs = [];
    }

    const reviewProducts = getAllProducts();

    const rssItems = [
        ...blogs.map((post) => `
    <item>
      <title><![CDATA[${post.title}]]></title>
      <link>${baseUrl}/blog/${post.slug}</link>
      <guid>${baseUrl}/blog/${post.slug}</guid>
      <description><![CDATA[${post.description || post.title}]]></description>
      <pubDate>${new Date(post.publishedAt || Date.now()).toUTCString()}</pubDate>
      <author>${post.author || 'AutoLitterBox Pro Team'}</author>
    </item>`),
        ...reviewProducts.map((prod) => `
    <item>
      <title><![CDATA[${prod.name} Review & Buying Guide]]></title>
      <link>${baseUrl}/reviews/${prod.slug}</link>
      <guid>${baseUrl}/reviews/${prod.slug}</guid>
      <description><![CDATA[${prod.tagline || prod.description || prod.name}]]></description>
      <pubDate>${new Date(prod.lastUpdated || Date.now()).toUTCString()}</pubDate>
      <author>AutoLitterBox Pro Expert Team</author>
    </item>`)
    ].join('\n');

    const rssFeed = `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${siteConfig.name}</title>
    <link>${baseUrl}</link>
    <description>${siteConfig.description}</description>
    <language>en-US</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${baseUrl}/feed.xml" rel="self" type="application/rss+xml" />
    ${rssItems}
  </channel>
</rss>`;

    return new NextResponse(rssFeed, {
        headers: {
            'Content-Type': 'application/xml; charset=utf-8',
            'Cache-Control': 's-maxage=3600, stale-while-revalidate',
        },
    });
}
