import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { decrypt } from '@/lib/encryption';
import { PayPalClient } from '@/lib/paypal';

export const dynamic = 'force-dynamic';

/**
 * POST /api/paypal/capture-order — Capture an approved PayPal order.
 * Body: { orderID, shippingAddress?, referredBy? }
 * Order items and totals come from the PENDING order stored at create-order time.
 */
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { orderID, referredBy, shippingAddress } = body || {};

        if (!orderID) {
            return NextResponse.json(
                { error: 'Order ID is required' },
                { status: 400 }
            );
        }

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

        const captureResult = await client.captureOrder(orderID);

        if (captureResult.status !== 'COMPLETED') {
            return NextResponse.json({
                success: false,
                status: captureResult.status,
                error: `Payment not completed. Status: ${captureResult.status}`,
            });
        }

        const capture = captureResult.purchase_units?.[0]?.payments?.captures?.[0];
        const capturedValue = capture?.amount?.value ? parseFloat(capture.amount.value) : undefined;

        // Find the PENDING order created by /api/paypal/create-order
        let order: any = null;
        try {
            order = await prisma.order.findUnique({ where: { paypalOrderId: orderID } });
        } catch (e) {
            console.error('Order lookup failed:', e);
        }

        // Sanity check the captured amount against the stored order total
        if (order && capturedValue !== undefined && Math.abs(capturedValue - order.totalAmount) > 0.01) {
            console.warn('[capture-order] Captured amount differs from order total', {
                orderID,
                capturedValue,
                orderTotal: order.totalAmount,
            });
        }

        const address = shippingAddress && typeof shippingAddress === 'object' ? shippingAddress : {};
        const mergedAddress = {
            ...((order?.shippingAddress as any) || {}),
            ...(address.fullName ? { fullName: String(address.fullName).slice(0, 120) } : {}),
            ...(address.streetAddress ? { streetAddress: String(address.streetAddress).slice(0, 200) } : {}),
            ...(address.city ? { city: String(address.city).slice(0, 80) } : {}),
            ...(address.state ? { state: String(address.state).slice(0, 40) } : {}),
            ...(address.zip ? { zip: String(address.zip).slice(0, 12) } : {}),
            ...(address.phone ? { phone: String(address.phone).slice(0, 30) } : {}),
        };

        // Mark the order as paid, or create one for legacy orders created before persistence existed
        try {
            if (order) {
                order = await prisma.order.update({
                    where: { paypalOrderId: orderID },
                    data: {
                        status: 'PAID',
                        paypalPaymentId: capture?.id,
                        customerName: mergedAddress.fullName || order.customerName || undefined,
                        customerEmail: captureResult.payer?.email_address || order.customerEmail || undefined,
                        shippingAddress: mergedAddress,
                    },
                });
            } else {
                order = await prisma.order.create({
                    data: {
                        paypalOrderId: orderID,
                        paypalPaymentId: capture?.id,
                        status: 'PAID',
                        paymentMethod: 'paypal',
                        totalAmount: capturedValue ?? 0,
                        currency: capture?.amount?.currency_code || 'USD',
                        customerName: mergedAddress.fullName || undefined,
                        customerEmail: captureResult.payer?.email_address || undefined,
                        shippingAddress: mergedAddress,
                    },
                });
            }
        } catch (dbErr) {
            console.error('Failed to record paid order:', dbErr);
        }

        // Snapshot of what was purchased (authoritative: stored line items)
        const storedLines: Array<{ productId: string; variantId?: string; quantity: number; price: number; name?: string }> =
            Array.isArray(order?.lineItems) ? (order.lineItems as any[]) : [];
        const clientItems: Array<{ productId: string; variantId?: string; quantity: number; price: number; name?: string }> =
            Array.isArray(body.items) ? body.items : [];
        const items = storedLines.length > 0 ? storedLines : clientItems;
        const orderSubtotal = typeof order?.subtotal === 'number'
            ? order.subtotal
            : items.reduce((sum, i) => sum + (Number(i.price) || 0) * (Number(i.quantity) || 0), 0);

        // Register referred order in the affiliate system
        if (referredBy && items.length > 0) {
            try {
                const { addReferredOrder } = require('@/lib/affiliateSystem');
                addReferredOrder(orderID, referredBy, orderSubtotal, items);
            } catch (affiliateErr) {
                console.error('Failed to log referred order to affiliate system:', affiliateErr);
            }
        }

        // Auto place order on CJDropshipping using the stored order lines
        if (items.length > 0 && mergedAddress.streetAddress && mergedAddress.zip && process.env.CJ_API_KEY) {
            try {
                const { createCJOrder, getProductDetail } = require('@/lib/cjApi');
                const { getShopProductById } = require('@/lib/shopProducts');

                const cjProducts: Array<{ vid: string; quantity: number }> = [];
                for (const item of items) {
                    const product = await getShopProductById(item.productId);
                    if (product && product.cjPid) {
                        let vid = '';
                        if (item.variantId && item.variantId !== 'cj-var-default') {
                            vid = item.variantId.startsWith('cj-var-')
                                ? item.variantId.replace('cj-var-', '')
                                : item.variantId;
                        }

                        if (!vid || vid === 'default' || vid === 'cj-var-default') {
                            const detail = await getProductDetail(product.cjPid);
                            if (detail?.variants?.length > 0) {
                                vid = detail.variants[0].vid;
                            }
                        }

                        if (vid) cjProducts.push({ vid, quantity: item.quantity });
                    }
                }

                if (cjProducts.length > 0 && mergedAddress.fullName) {
                    const cjResult = await createCJOrder({
                        orderNumber: orderID,
                        shippingCustomerName: mergedAddress.fullName,
                        shippingCountry: 'US',
                        shippingState: mergedAddress.state || '',
                        shippingCity: mergedAddress.city || '',
                        shippingAddress: mergedAddress.streetAddress,
                        shippingZip: mergedAddress.zip,
                        shippingPhone: mergedAddress.phone || '1234567890',
                        products: cjProducts,
                    });
                    console.log('Successfully placed auto-dropship order on CJ:', cjResult);

                    try {
                        await prisma.order.update({
                            where: { paypalOrderId: orderID },
                            data: {
                                status: 'PROCESSING',
                                shippingAddress: {
                                    ...mergedAddress,
                                    cjOrderId: cjResult.cjOrderId,
                                    cjStatus: cjResult.status,
                                },
                            },
                        });
                    } catch (updateErr) {
                        console.error('Failed to save CJ order id:', updateErr);
                    }
                }
            } catch (cjErr) {
                console.error('Failed to auto place dropshipping order on CJ:', cjErr);
            }
        }

        return NextResponse.json({
            success: true,
            status: 'COMPLETED',
            captureId: capture?.id,
            amount: capture?.amount,
            orderId: order?.id,
            payer: {
                email: captureResult.payer?.email_address,
                name: captureResult.payer?.name
                    ? `${captureResult.payer.name.given_name} ${captureResult.payer.name.surname}`
                    : undefined,
            },
        });
    } catch (error) {
        console.error('PayPal capture-order error:', error);
        return NextResponse.json(
            { error: error instanceof Error ? error.message : 'Failed to capture payment' },
            { status: 500 }
        );
    }
}
