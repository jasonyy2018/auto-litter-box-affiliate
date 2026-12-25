'use client';

import React from 'react';
import { Truck, RotateCcw, ShieldCheck, PackageCheck } from 'lucide-react';

interface ALitterTrustBarProps {
    freeShippingThreshold?: number;
    returnWindowDays?: number;
}

export const ALitterTrustBar: React.FC<ALitterTrustBarProps> = ({
    freeShippingThreshold = 50,
    returnWindowDays = 30,
}) => {
    const trustItems = [
        {
            icon: Truck,
            title: `Free US shipping over $${freeShippingThreshold}`,
            subtitle: 'Below that, live carrier rates at checkout',
        },
        {
            icon: PackageCheck,
            title: 'Stock checked every morning',
            subtitle: 'Sold-out items are hidden — never backordered',
        },
        {
            icon: RotateCcw,
            title: `${returnWindowDays}-day returns`,
            subtitle: 'Unused items in original packaging',
        },
        {
            icon: ShieldCheck,
            title: 'Secure PayPal checkout',
            subtitle: 'PayPal or major cards — we never store card details',
        },
    ];

    return (
        <section className="w-full bg-white border-b border-black/[0.06]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-black/[0.06]">
                    {trustItems.map((item, idx) => {
                        const Icon = item.icon;
                        return (
                            <div
                                key={idx}
                                className={`flex items-center gap-3 py-4 sm:py-5 ${idx === 0 ? 'sm:pr-5' : 'sm:px-5'} ${idx === 3 ? 'sm:pr-0' : ''} ${idx >= 2 ? 'sm:pt-5' : ''} ${idx === 0 ? 'sm:pl-0' : ''}`}
                            >
                                <div className="w-10 h-10 rounded-2xl bg-primary-50 text-primary-700 flex items-center justify-center shrink-0 border border-primary-100">
                                    <Icon className="w-[18px] h-[18px]" />
                                </div>
                                <div className="min-w-0">
                                    <p className="text-[13px] font-bold text-text-primary leading-tight">{item.title}</p>
                                    <p className="text-[11.5px] text-text-muted leading-snug mt-0.5">{item.subtitle}</p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
};

export default ALitterTrustBar;
