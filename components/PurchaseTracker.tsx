'use client';

import { useEffect } from 'react';

interface PurchaseTrackerProps {
    orderId: string;
    value?: number;
    currency?: string;
}

/**
 * Fire purchase/conversion events for whichever analytics pixels are configured
 * in Admin → Site Settings. Fires once per order id per browser session.
 */
export default function PurchaseTracker({ orderId, value, currency = 'USD' }: PurchaseTrackerProps) {
    useEffect(() => {
        if (!orderId) return;
        const key = `purchase-tracked-${orderId}`;
        try {
            if (sessionStorage.getItem(key)) return;
            sessionStorage.setItem(key, '1');
        } catch {
            // sessionStorage unavailable — still fire once for this page view
        }

        const v = Number.isFinite(Number(value)) ? Number(value) : 0;
        const w = window as any;

        try {
            if (typeof w.gtag === 'function') {
                w.gtag('event', 'purchase', {
                    transaction_id: orderId,
                    value: v,
                    currency,
                });
            }
        } catch {}

        try {
            if (typeof w.fbq === 'function') {
                w.fbq('track', 'Purchase', { value: v, currency });
            }
        } catch {}

        try {
            if (w.ttq && typeof w.ttq.track === 'function') {
                w.ttq.track('CompletePayment', { value: v, currency });
            }
        } catch {}

        try {
            if (typeof w.pintrk === 'function') {
                w.pintrk('track', 'checkout', { value: v, currency, order_id: orderId });
            }
        } catch {}

        try {
            if (Array.isArray(w._paq)) {
                w._paq.push(['trackEvent', 'Ecommerce', 'Purchase', orderId, v]);
            }
        } catch {}
    }, [orderId, value, currency]);

    return null;
}
