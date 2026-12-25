'use client';

import React from 'react';
import Link from 'next/link';
import { Cat, ShieldCheck, Truck, RotateCcw, Lock } from 'lucide-react';
import NewsletterForm from './NewsletterForm';
import type { SiteSettings } from '@/lib/settingsShared';
import { DEFAULT_SETTINGS } from '@/lib/settingsShared';

interface FooterProps {
    settings?: SiteSettings;
}

const Footer = ({ settings = DEFAULT_SETTINGS }: FooterProps) => {
    const footerLinks = {
        'Shop by Scenario': [
            { label: 'Multi-Cat Households', href: '/best/for-multiple-cats' },
            { label: 'Large Cats (Maine Coons)', href: '/best/for-large-cats' },
            { label: 'Studio & Small Apartments', href: '/best/for-small-apartments' },
            { label: 'Budget-Friendly Picks', href: '/best/budget-friendly' },
            { label: 'Smart App Picks', href: '/best/self-cleaning' },
            { label: 'All Catalog Products', href: '/shop' },
        ],
        'Reviews & Comparisons': [
            { label: 'Nebula Pro Self-Cleaning Litter Box', href: '/reviews/nebula-pro-self-cleaning-litter-box' },
            { label: 'Aura Max Odor-Control Litter Box', href: '/reviews/aura-max-odor-control-litter-box' },
            { label: 'Orbit Smart Self-Cleaning Litter Box', href: '/reviews/orbit-smart-litter-box' },
            { label: 'Full Comparison', href: '/compare' },
            { label: 'Litter Box Quiz', href: '/quiz' },
        ],
        'Customer Care': [
            { label: 'Track Your Order', href: '/dashboard' },
            { label: `${settings.trust.returnWindowDays}-Day Return Policy`, href: '/terms#returns' },
            { label: 'Shipping Terms', href: '/terms#shipping' },
            { label: 'Affiliate Partner Program', href: '/shop/affiliate/dashboard' },
            { label: 'Admin Login', href: '/admin/products' },
        ],
    };

    const freeShipping = settings.shipping.freeShippingThreshold;

    return (
        <footer className="bg-slate-950 text-slate-400 font-sans border-t border-slate-800">
            {/* Newsletter */}
            <div className="border-b border-slate-800/80 py-12 px-6 lg:px-20 bg-slate-900/60">
                <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-8 items-center">
                    <div>
                        <span className="text-[11px] font-extrabold uppercase tracking-widest text-primary-400 bg-primary-950/80 px-3 py-1 rounded-full border border-primary-800/50 inline-block mb-3">
                            Newsletter
                        </span>
                        <h3 className="text-2xl lg:text-3xl font-extrabold text-white tracking-tight">
                            {settings.newsletter.title}
                        </h3>
                        <p className="text-sm text-slate-300 mt-2 max-w-lg">
                            {settings.newsletter.description}
                        </p>
                    </div>

                    <div>
                        <NewsletterForm
                            variant="footer"
                            source="footer"
                            enabled={settings.newsletter.enabled}
                            buttonLabel={settings.newsletter.buttonLabel}
                            successMessage={settings.newsletter.successMessage}
                            placeholder={settings.newsletter.placeholder}
                            privacyNote={settings.newsletter.privacyNote}
                        />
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
                            An independent shop and review site for self-cleaning litter boxes, litter box accessories, and everyday cat supplies. Ships from our US warehouse.
                        </p>

                        {/* Trust Badges Minimal */}
                        <div className="grid grid-cols-2 gap-3 pt-2">
                            <div className="flex items-center gap-2 text-xs text-slate-300">
                                <Truck className="w-4 h-4 text-emerald-400 shrink-0" />
                                <span>Free US shipping over ${freeShipping}</span>
                            </div>
                            <div className="flex items-center gap-2 text-xs text-slate-300">
                                <RotateCcw className="w-4 h-4 text-blue-400 shrink-0" />
                                <span>{settings.trust.returnWindowDays}-Day Returns</span>
                            </div>
                            <div className="flex items-center gap-2 text-xs text-slate-300">
                                <Lock className="w-4 h-4 text-amber-400 shrink-0" />
                                <span>Secure Checkout</span>
                            </div>
                            <div className="flex items-center gap-2 text-xs text-slate-300">
                                <ShieldCheck className="w-4 h-4 text-purple-400 shrink-0" />
                                <span>US Warehouse Stock</span>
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

                {/* Disclosure */}
                <div className="border-t border-slate-800/80 pt-6 pb-6">
                    <p className="text-[11px] leading-relaxed text-slate-400 max-w-4xl">
                        {settings.marketing.affiliateDisclosure}
                    </p>
                </div>

                {/* Bottom Legal */}
                <div className="border-t border-slate-800/80 pt-8 flex flex-col md:flex-row justify-between items-center gap-6 text-xs text-slate-400">
                    <div className="flex flex-wrap items-center gap-4">
                        <p>&copy; {new Date().getFullYear()} {settings.store.name}. All rights reserved.</p>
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
