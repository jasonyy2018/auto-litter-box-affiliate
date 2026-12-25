import { NextResponse } from 'next/server';
import { siteConfig } from '@/lib/seo';
import { getAllUnifiedBlogs } from '@/lib/blogDb';
import { getVisibleProducts } from '@/lib/shopProducts';
import { stripHtmlTags } from '@/lib/cjSanitizer';

function cdata(value: string): string {
    // Keep the feed well-formed even if a title/description contains "]]>".
    return `<![CDATA[${String(value || '').replace(/]]>/g, ']]]]><![CDATA[>')}]]>`;
}

export async function GET() {
    const baseUrl = siteConfig.url;

    let blogs: any[] = [];
    try {
        blogs = await getAllUnifiedBlogs();
    } catch {
        blogs = [];
    }

    let products: { slug: string; name: string; shortDescription?: string; description?: string; updatedAt?: string }[] = [];
    try {
        products = await getVisibleProducts();
    } catch {
        products = [];
    }

    const rssItems = [
        ...blogs.map((post) => `
    <item>
      <title>${cdata(post.title)}</title>
      <link>${baseUrl}/blog/${post.slug}</link>
      <guid>${baseUrl}/blog/${post.slug}</guid>
      <description>${cdata(post.description || post.title)}</description>
      <pubDate>${new Date(post.publishedAt || Date.now()).toUTCString()}</pubDate>
      <author>${post.author || 'BrightCycle Team'}</author>
    </item>`),
        ...products.map((prod) => `
    <item>
      <title>${cdata(prod.name)}</title>
      <link>${baseUrl}/shop/${prod.slug}</link>
      <guid>${baseUrl}/shop/${prod.slug}</guid>
      <description>${cdata(prod.shortDescription || stripHtmlTags(prod.description || '').slice(0, 240) || prod.name)}</description>
      <pubDate>${new Date(prod.updatedAt || Date.now()).toUTCString()}</pubDate>
      <author>${siteConfig.name}</author>
    </item>`),
    ].join('\n');

    const rssFeed = `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${cdata(siteConfig.name)}</title>
    <link>${baseUrl}</link>
    <description>${cdata(siteConfig.description)}</description>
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
