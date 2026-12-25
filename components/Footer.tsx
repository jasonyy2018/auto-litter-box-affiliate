'use client';

import React from 'react';
import Link from 'next/link';
import { Sparkles, ShieldCheck, Truck, RotateCcw, Lock } from 'lucide-react';
import NewsletterForm from './NewsletterForm';
import type { SiteSettings } from '@/lib/settingsShared';
import { DEFAULT_SETTINGS } from '@/lib/settingsShared';

interface FooterProps {
    settings?: SiteSettings;
}

const APPLIANCE_CARE_HREF = `/shop?category=${encodeURIComponent('Appliance Care')}`;
const HOME_CLEANING_HREF = `/shop?category=${encodeURIComponent('Home Cleaning')}`;
const CAT_BOXES_HREF = `/shop?category=${encodeURIComponent('Cat Litter Boxes & Enclosures')}`;

function splitBrand(name: string): [string, string] {
    const trimmed = (name || '').trim();
    const idx = trimmed.lastIndexOf(' ');
    if (idx > 0) return [trimmed.slice(0, idx), trimmed.slice(idx)];
    const camel = trimmed.match(/^(.+?[a-z])([A-Z][a-z]+)$/);
    if (camel) return [camel[1], camel[2]];
    return [trimmed, ''];
}

const Footer = ({ settings = DEFAULT_SETTINGS }: FooterProps) => {
    const [brandLead, brandTail] = splitBrand(settings.store.name || DEFAULT_SETTINGS.store.name);
    const tagline = settings.store.tagline || DEFAULT_SETTINGS.store.tagline;

    const footerLinks: Record<string, { label: string; href: string }[]> = {
        'Shop': [
            { label: 'Appliance Care', href: APPLIANCE_CARE_HREF },
            { label: 'Home Cleaning', href: HOME_CLEANING_HREF },
            { label: 'Cat Litter Boxes & Enclosures', href: CAT_BOXES_HREF },
            { label: 'All Products', href: '/shop' },
            { label: 'Deals & Coupons', href: '/deals' },
        ],
        'Company': [
            { label: 'About Us', href: '/about' },
            { label: 'Contact Us', href: '/contact' },
            { label: 'Track Your Order', href: '/dashboard' },
            { label: 'Affiliate Partner Program', href: '/shop/affiliate/dashboard' },
        ],
        'Help': [
            { label: 'FAQ', href: '/faq' },
            { label: 'Shipping Policy', href: '/shipping' },
            { label: 'Returns & Refunds', href: '/returns' },
            { label: 'Terms of Service', href: '/terms' },
            { label: 'Privacy Policy', href: '/privacy' },
        ],
    };

    const freeShipping = settings.shipping.freeShippingThreshold;
    const returnDays = settings.trust.returnWindowDays;

    return (
        <footer className="bg-[#0E1B14] text-slate-400 font-sans">
            {/* Newsletter */}
            <div className="border-b border-white/[0.06] py-12 sm:py-14 px-4 sm:px-6 lg:px-8 bg-white/[0.02]">
                <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-8 items-center">
                    <div>
                        <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-emerald-300 bg-emerald-400/10 px-3 py-1 rounded-full border border-emerald-400/20 inline-block mb-3">
                            Newsletter
                        </span>
                        <h3 className="text-2xl lg:text-3xl font-extrabold text-white tracking-tight">
                            {settings.newsletter.title}
                        </h3>
                        <p className="text-sm text-slate-300 mt-2 max-w-lg leading-relaxed">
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
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-10">
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-x-6 gap-y-10 mb-12">
                    {/* Brand */}
                    <div className="col-span-2 space-y-4">
                        <Link href="/" className="flex items-center gap-2.5 group">
                            <div className="w-9 h-9 bg-primary-600 rounded-xl flex items-center justify-center transition-transform group-hover:-rotate-6 shadow-sm">
                                <Sparkles className="w-5 h-5 text-white" />
                            </div>
                            <div className="flex flex-col">
                                <span className="font-extrabold text-[21px] text-white tracking-tight leading-none">
                                    {brandLead}<span className="text-emerald-400">{brandTail}</span>
                                </span>
                                <span className="text-[9px] font-bold tracking-[0.14em] text-slate-400 uppercase mt-1">
                                    {tagline}
                                </span>
                            </div>
                        </Link>
                        <p className="text-sm leading-relaxed text-slate-300 max-w-sm">
                            An independent US-warehouse store for home and appliance care essentials — cleaning tablets,
                            descalers and refills — plus a small, hand-picked range of cat litter boxes and enclosures.
                            Stock is checked daily and every order ships from the United States.
                        </p>

                        {/* Trust Badges Minimal */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 max-w-sm">
                            <div className="flex items-center gap-2 text-xs text-slate-300">
                                <Truck className="w-4 h-4 text-emerald-400 shrink-0" />
                                <span>Free US shipping over ${freeShipping}</span>
                            </div>
                            <div className="flex items-center gap-2 text-xs text-slate-300">
                                <RotateCcw className="w-4 h-4 text-sky-400 shrink-0" />
                                <span>{returnDays}-day returns</span>
                            </div>
                            <div className="flex items-center gap-2 text-xs text-slate-300">
                                <Lock className="w-4 h-4 text-amber-400 shrink-0" />
                                <span>Secure PayPal checkout</span>
                            </div>
                            <div className="flex items-center gap-2 text-xs text-slate-300">
                                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                                <span>US warehouse stock</span>
                            </div>
                        </div>
                    </div>

                    {/* Columns */}
                    {Object.entries(footerLinks).map(([category, links]) => (
                        <div key={category} className="space-y-4">
                            <h4 className="font-bold text-white text-[11px] uppercase tracking-[0.16em]">
                                {category}
                            </h4>
                            <ul className="space-y-2.5">
                                {links.map((link) => (
                                    <li key={link.label}>
                                        <Link
                                            href={link.href}
                                            className="text-[13px] text-slate-300 hover:text-white transition-colors"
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
                <div className="border-t border-white/[0.06] pt-6 pb-6">
                    <p className="text-[11px] leading-relaxed text-slate-400 max-w-4xl">
                        {settings.marketing.affiliateDisclosure}
                    </p>
                </div>

                {/* Bottom Legal */}
                <div className="border-t border-white/[0.06] pt-8 flex flex-col md:flex-row justify-between items-center gap-6 text-xs text-slate-400">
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
