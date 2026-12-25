'use client';

import React, { Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { CheckCircle } from 'lucide-react';
import PurchaseTracker from '@/components/PurchaseTracker';

function OrderSuccessContent() {
    const searchParams = useSearchParams();
    const orderId = searchParams.get('orderId') || '';
    const value = parseFloat(searchParams.get('value') || '');
    const currency = searchParams.get('currency') || 'USD';

    return (
        <div className="bg-white p-8 rounded-3xl shadow-xl border border-[#E5E4E1] max-w-lg w-full text-center">
            <PurchaseTracker orderId={orderId} value={Number.isFinite(value) ? value : undefined} currency={currency} />
            <CheckCircle className="w-20 h-20 text-primary-600 mx-auto mb-6" />
            <h1 className="text-3xl font-bold text-text-primary mb-4">Payment Successful!</h1>
            <p className="text-text-secondary leading-relaxed mb-8">
                Thank you for your order. We&apos;re preparing it for shipment from our US warehouse — orders are usually handed to the carrier within 1–2 business days. Keep your order reference below: you will need it if you contact support about this order.
            </p>
            {orderId && (
                <div className="bg-surface-bg p-4 rounded-xl mb-6">
                    <p className="text-sm font-bold text-text-primary">Order Reference ID</p>
                    <p className="text-lg font-mono text-text-muted mt-1 break-all">{orderId}</p>
                    {Number.isFinite(value) && value > 0 && (
                        <p className="text-sm text-text-secondary mt-2">
                            Total paid: <span className="font-bold text-text-primary">${value.toFixed(2)} {currency}</span>
                        </p>
                    )}
                </div>
            )}
            <p className="text-xs text-text-muted mb-6">
                Need tracking or have a question? Email{' '}
                <a href="mailto:support@alit.togomol.com" className="text-primary-700 font-semibold hover:underline">support@alit.togomol.com</a>{' '}
                with your order reference — we reply within 1 business day. See our{' '}
                <Link href="/shipping" className="text-primary-700 font-semibold hover:underline">Shipping Policy</Link> and{' '}
                <Link href="/returns" className="text-primary-700 font-semibold hover:underline">Returns</Link> pages.
            </p>
            <Link
                href="/shop"
                className="inline-block w-full py-4 bg-primary-600 hover:bg-[#2D6A44] text-white font-bold text-lg rounded-xl transition-all shadow-lg"
            >
                Continue Shopping
            </Link>
        </div>
    );
}

export default function OrderSuccessPage() {
    return (
        <div className="min-h-screen bg-surface-bg flex items-center justify-center p-6 pt-24 pb-24">
            <Suspense fallback={<div className="animate-pulse w-20 h-20 bg-gray-200 rounded-full"></div>}>
                <OrderSuccessContent />
            </Suspense>
        </div>
    );
}
