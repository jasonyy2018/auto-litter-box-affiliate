'use client';

import React from 'react';
import { Truck, RotateCcw, ShieldCheck, HeartHandshake } from 'lucide-react';

export const ALitterTrustBar: React.FC = () => {
    const trustItems = [
        {
            icon: Truck,
            title: 'Free US Shipping Over $50',
            subtitle: 'Orders under $50 ship at a flat standard rate',
            badge: 'US WAREHOUSE',
            badgeColor: 'bg-emerald-500/10 text-emerald-400',
        },
        {
            icon: RotateCcw,
            title: '30-Day Return Policy',
            subtitle: 'See our terms page for return details',
            badge: 'RETURNS',
            badgeColor: 'bg-blue-500/10 text-blue-400',
        },
        {
            icon: ShieldCheck,
            title: 'Secure PayPal Checkout',
            subtitle: 'Pay with PayPal or major cards',
            badge: 'PAYMENT',
            badgeColor: 'bg-purple-500/10 text-purple-400',
        },
        {
            icon: HeartHandshake,
            title: 'Consumables in Stock',
            subtitle: 'Liners, carbon filters, and deodorizer refills',
            badge: 'REFILLS',
            badgeColor: 'bg-amber-500/10 text-amber-400',
        },
    ];

    return (
        <section className="w-full bg-gradient-to-r from-slate-900 via-primary-950 to-slate-900 text-white py-6 border-y border-slate-800">
            <div className="max-w-7xl mx-auto px-6 lg:px-20">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {trustItems.map((item, idx) => {
                        const Icon = item.icon;
                        return (
                            <div
                                key={idx}
                                className="flex items-start gap-4 p-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all duration-200"
                            >
                                <div className="p-2.5 rounded-lg bg-primary-600/20 text-primary-400 shrink-0 mt-0.5">
                                    <Icon className="w-6 h-6" />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                                        <h4 className="font-semibold text-[14px] text-white tracking-tight">
                                            {item.title}
                                        </h4>
                                        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${item.badgeColor}`}>
                                            {item.badge}
                                        </span>
                                    </div>
                                    <p className="text-[12px] text-slate-300 leading-snug">
                                        {item.subtitle}
                                    </p>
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
