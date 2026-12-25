import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { decrypt } from '@/lib/encryption';
import { PayPalClient } from '@/lib/paypal';
import { getSettings } from '@/lib/settings';
import { resolveLines, calculateShippingQuote } from '@/lib/shipping';
import { validateCouponList } from '@/lib/couponSystem';

export const dynamic = 'force-dynamic';

const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

/**
 * POST /api/paypal/create-order — Create a PayPal checkout order.
 *
 * All prices, shipping and discounts are calculated server-side from the catalog
 * and Admin → Site Settings. The client only sends product ids, variants and quantities.
 *
 * Body: { items: [{ productId, variantId?, quantity }], zip?, couponCode?, customerEmail? }
 */
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { items = [], zip = '', couponCode, customerEmail } = body || {};

        if (!Array.isArray(items) || items.length === 0) {
            return NextResponse.json({ error: 'Your cart is empty.' }, { status: 400 });
        }

        const settings = await getSettings();
        const { lines, invalid } = await resolveLines(items);

        if (invalid.length > 0 || lines.length === 0) {
            return NextResponse.json(
                { error: 'Some items in your cart are no longer available. Please refresh your cart and try again.', invalid },
                { status: 400 }
            );
        }

        const subtotal = round2(lines.reduce((sum, l) => sum + l.price * l.quantity, 0));

        // Coupon (validated server-side against Admin → Site Settings)
        let discount = 0;
        let appliedCoupon: string | undefined;
        if (couponCode && String(couponCode).trim()) {
            const couponResult = validateCouponList(settings.marketing.coupons, String(couponCode), subtotal);
            if (!couponResult.isValid) {
                return NextResponse.json({ error: couponResult.message }, { status: 400 });
            }
            discount = couponResult.discountAmount;
            appliedCoupon = couponResult.coupon?.code;
        }

        // Shipping (free threshold or CJ freight / flat fallback, all from settings)
        const quote = await calculateShippingQuote({
            lines,
            zip: zip ? String(zip) : undefined,
            subtotal,
            settings,
        });

        const total = round2(Math.max(0, subtotal - discount + quote.cost));
        const currency = settings.store.currency || 'USD';

        // Get PayPal config from database
        const config = await prisma.paymentConfig.findUnique({
            where: { provider: 'paypal' },
        });

        if (!config || !config.isActive) {
            return NextResponse.json(
                { error: 'PayPal payments are not currently available' },
                { status: 503 }
            );
        }

        const clientSecret = decrypt(config.clientSecret);
        const client = new PayPalClient({
            clientId: config.clientId,
            clientSecret,
            mode: config.mode as 'sandbox' | 'live',
        });

        const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://alit.togomol.com';

        const order = await client.createOrder(
            total.toFixed(2),
            currency,
            lines.map((l) => ({
                name: l.variantName ? `${l.name} (${l.variantName})` : l.name,
                quantity: l.quantity,
                unitPrice: l.price.toFixed(2),
                currency,
            })),
            `${siteUrl}/shop/order-success`,
            `${siteUrl}/shop/cart`,
            { shipping: quote.cost.toFixed(2), discount: discount.toFixed(2) }
        );

        // Persist a PENDING order so capture can verify and fulfil from the same snapshot
        try {
            await prisma.order.create({
                data: {
                    paypalOrderId: order.id,
                    status: 'PENDING',
                    paymentMethod: 'paypal',
                    totalAmount: total,
                    currency,
                    customerEmail: typeof customerEmail === 'string' && customerEmail.trim()
                        ? customerEmail.trim().toLowerCase().slice(0, 254)
                        : undefined,
                    subtotal,
                    shippingCost: quote.cost,
                    discountAmount: discount,
                    couponCode: appliedCoupon,
                    lineItems: lines as any,
                    shippingAddress: {
                        zip: zip ? String(zip) : undefined,
                        shippingMethod: quote.method,
                    },
                },
            });
        } catch (dbErr) {
            console.error('Failed to persist pending order:', dbErr);
        }

        return NextResponse.json({
            success: true,
            orderID: order.id,
            status: order.status,
            subtotal,
            shipping: quote.cost,
            discount,
            total,
            currency,
            couponCode: appliedCoupon,
        });
    } catch (error) {
        console.error('PayPal create-order error:', error);
        return NextResponse.json(
            { error: error instanceof Error ? error.message : 'Failed to create order' },
            { status: 500 }
        );
    }
}
