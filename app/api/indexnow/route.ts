import { NextRequest, NextResponse } from 'next/server';
import { submitToIndexNow, INDEXNOW_KEY, INDEXNOW_KEY_LOCATION } from '@/lib/indexnow';
import { siteConfig } from '@/lib/seo';
import { getAllUnifiedBlogs } from '@/lib/blogDb';
import { getVisibleProducts } from '@/lib/shopProducts';

function authenticate(request: NextRequest): boolean {
    const authHeader = request.headers.get('Authorization');
    const token = authHeader?.replace('Bearer ', '');
    const adminPassword = process.env.ADMIN_PASSWORD;
    return !!adminPassword && !!token && token === adminPassword;
}

/**
 * GET /api/indexnow — Check IndexNow config and status
 */
export async function GET() {
    return NextResponse.json({
        success: true,
        service: 'IndexNow Protocol',
        host: siteConfig.url,
        key: INDEXNOW_KEY,
        keyLocation: INDEXNOW_KEY_LOCATION,
        engines: ['Bing', 'Yandex', 'Naver', 'Seznam'],
    });
}

/**
 * POST /api/indexnow — Submit URLs to IndexNow
 * Body: { urls?: string[], all?: boolean }
 */
export async function POST(request: NextRequest) {
    if (!authenticate(request)) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const body = await request.json().catch(() => ({}));
        let targetUrls: string[] = [];

        if (body.all) {
            // Collect all main pages, visible shop products, and published blog posts
            const baseUrl = siteConfig.url;
            const staticUrls = [
                baseUrl,
                `${baseUrl}/shop`,
                `${baseUrl}/deals`,
                `${baseUrl}/about`,
                `${baseUrl}/faq`,
                `${baseUrl}/contact`,
                `${baseUrl}/shipping`,
                `${baseUrl}/returns`,
            ];

            let blogUrls: string[] = [];
            try {
                const blogs = await getAllUnifiedBlogs();
                blogUrls = blogs.map(b => `${baseUrl}/blog/${b.slug}`);
                if (blogUrls.length > 0) blogUrls.unshift(`${baseUrl}/blog`);
            } catch { /* ignore */ }

            let shopUrls: string[] = [];
            try {
                const shopProds = await getVisibleProducts();
                shopUrls = shopProds.map(p => `${baseUrl}/shop/${p.slug}`);
            } catch { /* ignore */ }

            targetUrls = [...staticUrls, ...blogUrls, ...shopUrls];
        } else if (body.urls && Array.isArray(body.urls) && body.urls.length > 0) {
            targetUrls = body.urls;
        } else if (body.url && typeof body.url === 'string') {
            targetUrls = [body.url];
        } else {
            return NextResponse.json(
                { error: 'Please provide "urls" array or set "all": true' },
                { status: 400 }
            );
        }

        const result = await submitToIndexNow(targetUrls);
        return NextResponse.json(result);
    } catch (error) {
        return NextResponse.json(
            { error: error instanceof Error ? error.message : 'Failed to submit to IndexNow' },
            { status: 500 }
        );
    }
}
