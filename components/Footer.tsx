'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Cat, Mail, ShieldCheck, Truck, RotateCcw, Lock, CheckCircle2 } from 'lucide-react';

const Footer = () => {
    const [email, setEmail] = useState('');
    const [subscribed, setSubscribed] = useState(false);

    const handleSubscribe = (e: React.FormEvent) => {
        e.preventDefault();
        if (email.includes('@')) {
            setSubscribed(true);
        }
    };

    const footerLinks = {
        'Shop by Scenario': [
            { label: 'Multi-Cat Households', href: '/best/for-multiple-cats' },
            { label: 'Large Cats (Maine Coons)', href: '/best/for-large-cats' },
            { label: 'Studio & Small Apartments', href: '/best/for-small-apartments' },
            { label: 'Budget-Friendly Picks', href: '/best/budget-friendly' },
            { label: 'Health Monitoring Tech', href: '/best/self-cleaning' },
            { label: 'All Catalog Products', href: '/shop' },
        ],
        'Lab Reviews & Tests': [
            { label: 'Whisker Litter-Robot 4', href: '/reviews/litter-robot-4' },
            { label: 'PETKIT Pura Max', href: '/reviews/petkit-pura-max' },
            { label: 'CatLink Scooper Smart Luxury', href: '/reviews/catlink-scooper' },
            { label: 'Full Comparison Matrix', href: '/compare' },
            { label: '30s Cat Match Quiz ✨', href: '/quiz' },
        ],
        'Customer Care & Trust': [
            { label: 'Track Your Order', href: '/dashboard' },
            { label: '30-Day Return Policy', href: '/terms#returns' },
            { label: 'US Express Shipping Terms', href: '/terms#shipping' },
            { label: 'Affiliate Partner Program', href: '/shop/affiliate/dashboard' },
            { label: 'Admin Login', href: '/admin/products' },
        ],
    };

    return (
        <footer className="bg-slate-950 text-slate-400 font-sans border-t border-slate-800">
            {/* Top Newsletter & Discount Card */}
            <div className="border-b border-slate-800/80 py-12 px-6 lg:px-20 bg-slate-900/60">
                <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-8 items-center">
                    <div>
                        <span className="text-[11px] font-extrabold uppercase tracking-widest text-primary-400 bg-primary-950/80 px-3 py-1 rounded-full border border-primary-800/50 inline-block mb-3">
                            🎁 Exclusive Cat Parent Club
                        </span>
                        <h3 className="text-2xl lg:text-3xl font-extrabold text-white tracking-tight">
                            Get $15 OFF Your First Order + Free Litter Care Guide
                        </h3>
                        <p className="text-sm text-slate-300 mt-2 max-w-lg">
                            Join 12,800+ cat owners receiving weekly testing insights, exclusive manufacturer secret discounts, and veterinary behavioral tips.
                        </p>
                    </div>

                    <div>
                        {subscribed ? (
                            <div className="p-4 rounded-2xl bg-emerald-950/60 border border-emerald-500/30 text-emerald-300 flex items-center gap-3">
                                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                                <div>
                                    <p className="font-bold text-sm">🎉 You are in! Use promo code:</p>
                                    <p className="font-mono text-xs font-extrabold text-white mt-0.5">SMARTCAT15 ($15 OFF applied at checkout)</p>
                                </div>
                            </div>
                        ) : (
                            <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-3">
                                <div className="relative flex-1">
                                    <Mail className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                                    <input
                                        type="email"
                                        required
                                        placeholder="Enter your email address..."
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="w-full pl-12 pr-4 py-3.5 bg-slate-950/80 border border-slate-700 rounded-xl text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-primary-500 transition-colors"
                                    />
                                </div>
                                <button
                                    type="submit"
                                    className="px-6 py-3.5 bg-primary-600 hover:bg-primary-500 text-white font-extrabold text-sm rounded-xl transition-all shadow-md active:scale-95 shrink-0"
                                >
                                    Claim $15 Coupon
                                </button>
                            </form>
                        )}
                        <p className="text-[11px] text-slate-400 mt-2.5">
                            🔒 Zero spam guarantee. Unsubscribe with 1-click anytime.
                        </p>
                    </div>
                </div>
            </div>

            {/* Main Footer Links */}
            <div className="max-w-7xl mx-auto px-6 lg:px-20 pt-16 pb-12">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 mb-12">
                    {/* Brand */}
                    <div className="lg:col-span-2 space-y-4">
                        <Link href="/" className="flex items-center gap-2.5 group">
                            <div className="w-9 h-9 bg-primary-600 rounded-xl flex items-center justify-center transition-transform group-hover:scale-105 shadow-sm">
                                <Cat className="w-5 h-5 text-white" />
                            </div>
                            <span className="font-extrabold text-[22px] text-white tracking-tight leading-none">
                                Auto<span className="text-primary-500">Litter</span>
                            </span>
                        </Link>
                        <p className="text-sm leading-relaxed text-slate-300 max-w-sm">
                            Empowering North American cat parents with independent hands-on lab testing, veterinary insights, and curated smart self-cleaning litter box solutions.
                        </p>

                        {/* Trust Badges Minimal */}
                        <div className="grid grid-cols-2 gap-3 pt-2">
                            <div className="flex items-center gap-2 text-xs text-slate-300">
                                <Truck className="w-4 h-4 text-emerald-400 shrink-0" />
                                <span>1-3 Day US Express</span>
                            </div>
                            <div className="flex items-center gap-2 text-xs text-slate-300">
                                <RotateCcw className="w-4 h-4 text-blue-400 shrink-0" />
                                <span>30-Day Guarantee</span>
                            </div>
                            <div className="flex items-center gap-2 text-xs text-slate-300">
                                <Lock className="w-4 h-4 text-amber-400 shrink-0" />
                                <span>256-Bit SSL Encrypted</span>
                            </div>
                            <div className="flex items-center gap-2 text-xs text-slate-300">
                                <ShieldCheck className="w-4 h-4 text-purple-400 shrink-0" />
                                <span>PayPal Verified Merchant</span>
                            </div>
                        </div>
                    </div>

                    {/* Columns */}
                    {Object.entries(footerLinks).map(([category, links]) => (
                        <div key={category} className="space-y-4">
                            <h4 className="font-bold text-white text-xs uppercase tracking-wider">
                                {category}
                            </h4>
                            <ul className="space-y-2.5">
                                {links.map((link) => (
                                    <li key={link.label}>
                                        <Link
                                            href={link.href}
                                            className="text-xs text-slate-300 hover:text-white transition-colors"
                                        >
                                            {link.label}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>

                {/* Bottom Legal & Payment Badges */}
                <div className="border-t border-slate-800/80 pt-8 flex flex-col md:flex-row justify-between items-center gap-6 text-xs text-slate-400">
                    <div className="flex flex-wrap items-center gap-4">
                        <p>&copy; {new Date().getFullYear()} AutoLitter Pro (alit.togomol.com). All rights reserved.</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-6">
                        <Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
                        <Link href="/terms" className="hover:text-white transition-colors">Terms of Service</Link>
                        <Link href="/sitemap.xml" className="hover:text-white transition-colors">Sitemap</Link>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
