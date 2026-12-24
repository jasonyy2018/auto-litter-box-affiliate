import { NextRequest, NextResponse } from 'next/server';
import { rewriteProductCopy } from '@/lib/openai';
import { updateShopProduct } from '@/lib/shopProducts';

function authenticate(request: NextRequest): boolean {
    const authHeader = request.headers.get('Authorization');
    const token = authHeader?.replace('Bearer ', '');
    const adminPassword = process.env.ADMIN_PASSWORD;
    return !!adminPassword && !!token && token === adminPassword;
}

export async function POST(request: NextRequest) {
    if (!authenticate(request)) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const body = await request.json();
        const { productId, name, rawDescription, category, applyToProduct } = body;

        if (!name && !rawDescription) {
            return NextResponse.json({ error: 'Product name or description is required' }, { status: 400 });
        }

        const rewritten = await rewriteProductCopy({
            name: name || 'Smart Cat Litter Box',
            rawDescription: rawDescription || name,
            category,
        });

        let updated = null;
        if (applyToProduct && productId) {
            updated = await updateShopProduct(productId, {
                name: rewritten.title,
                shortDescription: rewritten.shortDescription,
                description: rewritten.description,
                tags: rewritten.tags,
            });
        }

        return NextResponse.json({
            success: true,
            data: rewritten,
            updated,
            message: applyToProduct ? 'Product copy rewritten and saved!' : 'Copy rewritten successfully!',
        });
    } catch (error) {
        return NextResponse.json(
            { error: error instanceof Error ? error.message : 'AI rewrite failed' },
            { status: 500 }
        );
    }
}
