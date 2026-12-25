import { NextRequest, NextResponse } from 'next/server';
import { PinterestClient, productToPin, blogPostToPin, getDefaultBoardId, type PinProduct } from '@/lib/pinterest';
import { getShopProductBySlug } from '@/lib/shopProducts';
import { getUnifiedBlogBySlug } from '@/lib/blogDb';
import { stripHtmlTags } from '@/lib/cjSanitizer';
import { isRetiredBlogSlug } from '@/lib/retiredRoutes';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { type, id, boardId, password } = body;

        // Authenticate
        const adminPassword = process.env.ADMIN_PASSWORD;
        if (!adminPassword || password !== adminPassword) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Validate Pinterest config
        if (!process.env.PINTEREST_ACCESS_TOKEN) {
            return NextResponse.json(
                { error: 'Pinterest API not configured. Set PINTEREST_ACCESS_TOKEN in .env' },
                { status: 500 }
            );
        }

        const client = new PinterestClient();
        const targetBoardId = boardId || getDefaultBoardId();

        if (!targetBoardId) {
            return NextResponse.json(
                { error: 'No board ID provided. Set PINTEREST_BOARD_ID in .env or pass boardId.' },
                { status: 400 }
            );
        }

        let pinParams;

        if (type === 'product') {
            const product = await getShopProductBySlug(id);
            if (!product || product.cjStatus === 'discontinued') {
                return NextResponse.json({ error: `Product not found: ${id}` }, { status: 404 });
            }
            const pinProduct: PinProduct = {
                slug: product.slug,
                name: product.name,
                description: stripHtmlTags(product.shortDescription || product.description || ''),
                price: product.price,
                originalPrice: product.originalPrice,
                image: product.images[0] || '',
                badge: product.featured ? 'Staff pick' : undefined,
            };
            pinParams = productToPin(pinProduct, targetBoardId);
        } else if (type === 'blog') {
            if (isRetiredBlogSlug(id)) {
                return NextResponse.json({ error: `Blog post not found: ${id}` }, { status: 404 });
            }
            let post: Awaited<ReturnType<typeof getUnifiedBlogBySlug>> = null;
            try {
                post = await getUnifiedBlogBySlug(id);
            } catch { /* ignore */ }
            if (!post) {
                return NextResponse.json({ error: `Blog post not found: ${id}` }, { status: 404 });
            }
            pinParams = blogPostToPin(
                { slug: post.slug, title: post.title, description: post.description },
                targetBoardId
            );
        } else {
            return NextResponse.json({ error: 'Invalid type. Use "product" or "blog".' }, { status: 400 });
        }

        const pin = await client.createPin(pinParams);

        return NextResponse.json({
            success: true,
            pin: {
                id: pin.id,
                title: pinParams.title,
                link: pinParams.link,
            },
        });
    } catch (error) {
        console.error('Pinterest publish error:', error);
        return NextResponse.json(
            { error: error instanceof Error ? error.message : 'Failed to publish pin' },
            { status: 500 }
        );
    }
}
