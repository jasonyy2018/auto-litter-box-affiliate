import { NextRequest, NextResponse } from 'next/server';
import { getSettings } from '@/lib/settings';
import { resolveLines, calculateShippingQuote } from '@/lib/shipping';

export const dynamic = 'force-dynamic';

/**
 * POST /api/cj/shipping — calculate shipping for the cart.
 * Body: { zip: string, items: [{ productId|id, variantId?, quantity }] }
 * Prices and totals are resolved server-side; client-supplied prices are ignored.
 */
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { zip, items = [] } = body || {};

        if (!zip || !/^\d{5}$/.test(String(zip))) {
            return NextResponse.json({ error: 'A valid 5-digit US ZIP code is required' }, { status: 400 });
        }

        if (!Array.isArray(items) || items.length === 0) {
            return NextResponse.json({ shippingCost: 0, isFree: true, message: 'Cart is empty' });
        }

        const settings = await getSettings();
        const { lines, invalid } = await resolveLines(items);
        if (lines.length === 0) {
            return NextResponse.json({ error: 'No valid items in cart', invalid }, { status: 400 });
        }

        const subtotal = Math.round(lines.reduce((sum, l) => sum + l.price * l.quantity, 0) * 100) / 100;
        const quote = await calculateShippingQuote({ lines, zip: String(zip), subtotal, settings });

        return NextResponse.json({
            shippingCost: quote.cost,
            isFree: quote.isFree,
            message: quote.message,
            method: quote.method,
            subtotal,
        });
    } catch (error) {
        console.error('[Shipping API] Error calculating shipping cost:', error);
        return NextResponse.json(
            { error: error instanceof Error ? error.message : 'Internal Server Error' },
            { status: 500 }
        );
    }
}
