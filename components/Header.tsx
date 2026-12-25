'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Sparkles, Menu, X, ShoppingBag, User, ChevronDown, ShieldCheck, Truck, Percent } from 'lucide-react';
import { useCart } from '@/lib/CartContext';
import { useSession, signOut } from 'next-auth/react';
import type { SiteSettings } from '@/lib/settingsShared';
import { DEFAULT_SETTINGS } from '@/lib/settingsShared';

interface HeaderProps {
    settings?: SiteSettings;
}

const APPLIANCE_CARE_HREF = `/shop?category=${encodeURIComponent('Appliance Care')}`;
const CAT_BOXES_HREF = `/shop?category=${encodeURIComponent('Cat Litter Boxes & Enclosures')}`;

/** Split a store name so the tail can be highlighted (e.g. "BrightCycle" → "Bright" / "Cycle", "Acme Home" → "Acme" / " Home"). */
function splitBrand(name: string): [string, string] {
    const trimmed = (name || '').trim();
    const idx = trimmed.lastIndexOf(' ');
    if (idx > 0) return [trimmed.slice(0, idx), trimmed.slice(idx)];
    const camel = trimmed.match(/^(.+?[a-z])([A-Z][a-z]+)$/);
    if (camel) return [camel[1], camel[2]];
    return [trimmed, ''];
}

const Header = ({ settings = DEFAULT_SETTINGS }: HeaderProps) => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
    const [isReviewsOpen, setIsReviewsOpen] = useState(false);
    const { itemCount, toggleCart } = useCart();
    const { data: session } = useSession();
    const { announcement } = settings;
    const [brandLead, brandTail] = splitBrand(settings.store.name || DEFAULT_SETTINGS.store.name);
    const tagline = settings.store.tagline || DEFAULT_SETTINGS.store.tagline;

    const scenarios = [
        { label: 'Multi-Cat Homes', href: '/best/for-multiple-cats', desc: 'Listed for 2+ cat households' },
        { label: 'Large Cats (Maine Coons)', href: '/best/for-large-cats', desc: 'Wide entry, up to 25 lbs per cat' },
        { label: 'Small Apartments & Studios', href: '/best/for-small-apartments', desc: 'Compact footprint, sealed waste drawer' },
        { label: 'Budget-Friendly Under $200', href: '/best/budget-friendly', desc: 'Lowest-priced self-cleaning pick' },
        { label: 'Smart App Tracking', href: '/best/self-cleaning', desc: 'Weight trends and visit logs' },
    ];

    const reviewsLinks = [
        { label: 'Best Automatic Litter Boxes', href: '/best', desc: 'Top picks and full reviews' },
        { label: 'Compare Top Models', href: '/compare', desc: 'Side-by-side specs and prices' },
        { label: 'Litter Box Quiz', href: '/quiz', desc: '30-second match for your cat' },
    ];

    const navLinkClass = 'text-text-secondary hover:text-primary-600 font-bold text-[14px] transition-colors';

    return (
        <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-[#E5E4E1] shadow-xs font-sans">
            {/* Top Announcement Bar (managed in Admin → Site Settings) */}
            {announcement.enabled && (announcement.shippingText || announcement.promoText || announcement.returnsText) && (
                <div className="bg-slate-950 text-white text-[12px] py-2 px-4 border-b border-slate-800">
                    <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
                        {announcement.shippingText && (
                            <div className="hidden sm:flex items-center gap-2 text-slate-300 font-medium">
                                <Truck className="w-3.5 h-3.5 text-emerald-400" />
                                <span>{announcement.shippingText}</span>
                            </div>
                        )}
                        {announcement.promoText && (
                            <div className="mx-auto sm:mx-0 flex items-center gap-2 font-semibold text-amber-300">
                                <Percent className="w-3.5 h-3.5" />
                                <span>{announcement.promoText}</span>
                            </div>
                        )}
                        {announcement.returnsText && (
                            <div className="hidden lg:flex items-center gap-2 text-slate-400 text-[11px]">
                                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                                <span>{announcement.returnsText}</span>
                            </div>
                        )}
                    </div>
                </div>
            )}

            <nav className="max-w-7xl mx-auto px-6 lg:px-12">
                <div className="flex justify-between items-center h-[76px]">
                    {/* Logo (store name + tagline come from Admin → Site Settings) */}
                    <Link href="/" className="flex items-center gap-2.5 group shrink-0">
                        <div className="w-10 h-10 bg-primary-600 rounded-xl flex items-center justify-center transition-transform group-hover:scale-105 shadow-sm">
                            <Sparkles className="w-5 h-5 text-white" />
                        </div>
                        <div className="flex flex-col">
                            <span className="font-extrabold text-[21px] text-text-primary tracking-tight leading-none whitespace-nowrap">
                                {brandLead}<span className="text-primary-600">{brandTail}</span>
                            </span>
                            <span className="text-[9px] font-bold tracking-[0.12em] text-text-muted uppercase mt-0.5 whitespace-nowrap">
                                {tagline}
                            </span>
                        </div>
                    </Link>

                    {/* Desktop Navigation */}
                    <div className="hidden lg:flex items-center gap-6">
                        <Link href="/shop" className={navLinkClass}>
                            Shop
                        </Link>
                        <Link href={APPLIANCE_CARE_HREF} className={navLinkClass}>
                            Appliance Care
                        </Link>
                        <Link href={CAT_BOXES_HREF} className={navLinkClass}>
                            Cat Litter Boxes
                        </Link>

                        {/* Reviews dropdown (reviews, comparison, quiz + scenario guides) */}
                        <div
                            className="relative"
                            onMouseEnter={() => setIsReviewsOpen(true)}
                            onMouseLeave={() => setIsReviewsOpen(false)}
                        >
                            <button
                                type="button"
                                className={`${navLinkClass} flex items-center gap-1 py-2`}
                            >
                                Reviews
                                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isReviewsOpen ? 'rotate-180 text-primary-600' : ''}`} />
                            </button>

                            {isReviewsOpen && (
                                <div className="absolute top-full left-0 w-72 bg-white rounded-2xl border border-[#E5E4E1] shadow-xl p-2.5 space-y-1 animate-fade-in z-50">
                                    {reviewsLinks.map((sc) => (
                                        <Link
                                            key={sc.label}
                                            href={sc.href}
                                            className="block p-2.5 rounded-xl hover:bg-surface-bg transition-colors"
                                            onClick={() => setIsReviewsOpen(false)}
                                        >
                                            <p className="text-xs font-bold text-text-primary">{sc.label}</p>
                                            <p className="text-[11px] text-text-muted mt-0.5">{sc.desc}</p>
                                        </Link>
                                    ))}
                                    <div className="border-t border-gray-100 pt-2 mt-1 px-2.5 pb-1">
                                        <span className="text-[10px] font-bold text-text-muted uppercase tracking-wider">Best by Scenario</span>
                                    </div>
                                    <div className="space-y-0.5">
                                        {scenarios.map((sc) => (
                                            <Link
                                                key={sc.label}
                                                href={sc.href}
                                                className="block px-2.5 py-1.5 rounded-lg text-xs font-semibold text-text-secondary hover:bg-surface-bg hover:text-primary-600 transition-colors"
                                                onClick={() => setIsReviewsOpen(false)}
                                            >
                                                {sc.label}
                                            </Link>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        <Link href="/blog" className={navLinkClass}>
                            Guides
                        </Link>
                        <Link href="/about" className={navLinkClass}>
                            About
                        </Link>
                    </div>

                    {/* Cart & Actions */}
                    <div className="flex items-center gap-3">
                        <button
                            onClick={toggleCart}
                            className="relative p-2.5 bg-surface-bg hover:bg-gray-200 text-text-primary rounded-xl transition-all flex items-center gap-2 border border-[#E5E4E1]/80 shadow-xs"
                            aria-label="Shopping cart"
                        >
                            <ShoppingBag className="w-5 h-5 text-primary-700" />
                            <span className="hidden sm:inline text-xs font-extrabold">Cart</span>
                            {itemCount > 0 && (
                                <span className="w-5 h-5 bg-[#E60023] text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-bounce-in">
                                    {itemCount > 99 ? '99+' : itemCount}
                                </span>
                            )}
                        </button>

                        {session ? (
                            <div className="relative">
                                <button
                                    onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                                    className="p-2 text-text-secondary hover:text-primary-600 transition-colors flex items-center gap-1.5"
                                    aria-label="User menu"
                                >
                                    <User className="w-5 h-5" />
                                    <span className="hidden sm:inline text-xs font-bold max-w-[80px] truncate">{session.user?.name || 'Account'}</span>
                                </button>
                                {isUserMenuOpen && (
                                    <div className="absolute right-0 mt-2 w-48 bg-white border border-[#E5E4E1] rounded-2xl shadow-xl py-2 z-50">
                                        <Link href="/dashboard" className="block px-4 py-2 text-xs font-semibold text-text-secondary hover:bg-surface-bg hover:text-primary-600" onClick={() => setIsUserMenuOpen(false)}>
                                            My Orders
                                        </Link>
                                        <Link href="/shop/affiliate/dashboard" className="block px-4 py-2 text-xs font-semibold text-text-secondary hover:bg-surface-bg hover:text-primary-600" onClick={() => setIsUserMenuOpen(false)}>
                                            Affiliate Hub
                                        </Link>
                                        {session.user?.role === 'ADMIN' && (
                                            <Link href="/admin" className="block px-4 py-2 text-xs font-bold text-indigo-600 hover:bg-indigo-50" onClick={() => setIsUserMenuOpen(false)}>
                                                Admin Dashboard
                                            </Link>
                                        )}
                                        <button
                                            onClick={() => signOut()}
                                            className="w-full text-left block px-4 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors border-t border-gray-100 mt-1"
                                        >
                                            Log Out
                                        </button>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <Link
                                href="/login"
                                className="hidden sm:inline-flex text-xs font-bold text-text-secondary hover:text-primary-600 px-3 py-2 rounded-xl"
                            >
                                Sign In
                            </Link>
                        )}

                        {/* Mobile Menu Button */}
                        <button
                            onClick={() => setIsMenuOpen(!isMenuOpen)}
                            className="lg:hidden p-2 text-text-primary hover:bg-surface-bg rounded-xl"
                            aria-label="Toggle menu"
                        >
                            {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                        </button>
                    </div>
                </div>

                {/* Mobile Dropdown Menu */}
                {isMenuOpen && (
                    <div className="lg:hidden py-4 border-t border-[#E5E4E1] space-y-2 animate-fade-in">
                        <Link href="/shop" className="block px-4 py-2.5 rounded-xl font-bold text-sm text-text-primary hover:bg-surface-bg" onClick={() => setIsMenuOpen(false)}>
                            Shop All Products
                        </Link>
                        <Link href={APPLIANCE_CARE_HREF} className="block px-4 py-2.5 rounded-xl font-bold text-sm text-text-primary hover:bg-surface-bg" onClick={() => setIsMenuOpen(false)}>
                            Appliance Care Tablets
                        </Link>
                        <Link href={CAT_BOXES_HREF} className="block px-4 py-2.5 rounded-xl font-bold text-sm text-text-primary hover:bg-surface-bg" onClick={() => setIsMenuOpen(false)}>
                            Cat Litter Boxes &amp; Enclosures
                        </Link>
                        <Link href="/quiz" className="block px-4 py-2.5 rounded-xl font-bold text-sm text-primary-800 bg-primary-50" onClick={() => setIsMenuOpen(false)}>
                            Litter Box Quiz
                        </Link>
                        <Link href="/best" className="block px-4 py-2.5 rounded-xl font-bold text-sm text-text-primary hover:bg-surface-bg" onClick={() => setIsMenuOpen(false)}>
                            Reviews &amp; Top Picks
                        </Link>
                        <Link href="/compare" className="block px-4 py-2.5 rounded-xl font-bold text-sm text-text-primary hover:bg-surface-bg" onClick={() => setIsMenuOpen(false)}>
                            Side-by-Side Comparison
                        </Link>
                        <div className="pl-4 py-1 space-y-1 border-l-2 border-primary-200 my-2">
                            <span className="text-[10px] font-bold text-text-muted uppercase tracking-wider">Best by Scenario</span>
                            {scenarios.map(s => (
                                <Link key={s.label} href={s.href} className="block py-1 text-xs text-text-secondary hover:text-primary-600" onClick={() => setIsMenuOpen(false)}>
                                    {s.label}
                                </Link>
                            ))}
                        </div>
                        <Link href="/blog" className="block px-4 py-2.5 rounded-xl font-bold text-sm text-text-primary hover:bg-surface-bg" onClick={() => setIsMenuOpen(false)}>
                            Guides &amp; Blog
                        </Link>
                        <Link href="/about" className="block px-4 py-2.5 rounded-xl font-bold text-sm text-text-primary hover:bg-surface-bg" onClick={() => setIsMenuOpen(false)}>
                            About Us
                        </Link>
                        <Link href="/contact" className="block px-4 py-2.5 rounded-xl font-bold text-sm text-text-primary hover:bg-surface-bg" onClick={() => setIsMenuOpen(false)}>
                            Contact &amp; Support
                        </Link>
                        <Link href="/dashboard" className="block px-4 py-2.5 rounded-xl font-bold text-sm text-text-primary hover:bg-surface-bg" onClick={() => setIsMenuOpen(false)}>
                            Track My Order
                        </Link>
                        <Link href="/shop/affiliate/dashboard" className="block px-4 py-2.5 rounded-xl font-bold text-sm text-emerald-700 bg-emerald-50" onClick={() => setIsMenuOpen(false)}>
                            Affiliate Partner Program
                        </Link>
                    </div>
                )}
            </nav>
        </header>
    );
};

export default Header;
