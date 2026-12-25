'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Sparkles, Menu, X, ShoppingBag, User, ShieldCheck, Truck, Percent, ArrowRight } from 'lucide-react';
import { useCart } from '@/lib/CartContext';
import { useSession, signOut } from 'next-auth/react';
import type { SiteSettings } from '@/lib/settingsShared';
import { DEFAULT_SETTINGS } from '@/lib/settingsShared';

interface HeaderProps {
    settings?: SiteSettings;
}

const CATEGORY_LINKS = [
    { label: 'Appliance Care', href: `/shop?category=${encodeURIComponent('Appliance Care')}`, desc: 'Tablets & descalers for kitchen and laundry appliances' },
    { label: 'Home Cleaning', href: `/shop?category=${encodeURIComponent('Home Cleaning')}`, desc: 'Mop refills and tile & grout care' },
    { label: 'Cat Litter Boxes', href: `/shop?category=${encodeURIComponent('Cat Litter Boxes & Enclosures')}`, desc: 'Hooded boxes and wooden enclosures' },
];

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
    const { itemCount, toggleCart } = useCart();
    const { data: session } = useSession();
    const pathname = usePathname();
    const { announcement } = settings;
    const [brandLead, brandTail] = splitBrand(settings.store.name || DEFAULT_SETTINGS.store.name);
    const tagline = settings.store.tagline || DEFAULT_SETTINGS.store.tagline;

    const navLinkClass = (active: boolean) =>
        `relative py-2 text-[14px] transition-colors after:absolute after:inset-x-0 after:-bottom-0.5 after:h-[2px] after:rounded-full after:bg-primary-600 after:origin-left after:transition-transform after:duration-200 ${
            active
                ? 'text-primary-700 font-bold after:scale-x-100'
                : 'text-text-secondary font-semibold hover:text-primary-700 after:scale-x-0 hover:after:scale-x-100'
        }`;

    const closeMenu = () => setIsMenuOpen(false);

    return (
        <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-xl border-b border-black/[0.06] font-sans">
            {/* Top Announcement Bar (managed in Admin → Site Settings) */}
            {announcement.enabled && (announcement.shippingText || announcement.promoText || announcement.returnsText) && (
                <div className="bg-[#0E1B14] text-white text-[12px] py-2 px-4">
                    <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
                        {announcement.shippingText && (
                            <div className="hidden sm:flex items-center gap-2 text-emerald-100/80 font-medium">
                                <Truck className="w-3.5 h-3.5 text-emerald-400" />
                                <span>{announcement.shippingText}</span>
                            </div>
                        )}
                        {announcement.promoText && (
                            <div className="mx-auto sm:mx-0 flex items-center gap-2 font-semibold text-amber-200">
                                <Percent className="w-3.5 h-3.5" />
                                <span>{announcement.promoText}</span>
                            </div>
                        )}
                        {announcement.returnsText && (
                            <div className="hidden lg:flex items-center gap-2 text-emerald-100/70 text-[11px]">
                                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                                <span>{announcement.returnsText}</span>
                            </div>
                        )}
                    </div>
                </div>
            )}

            <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-[72px]">
                    {/* Logo (store name + tagline come from Admin → Site Settings) */}
                    <Link href="/" className="flex items-center gap-2.5 group shrink-0">
                        <div className="w-10 h-10 bg-primary-600 rounded-2xl flex items-center justify-center transition-transform duration-300 group-hover:-rotate-6 shadow-sm shadow-primary-900/20">
                            <Sparkles className="w-5 h-5 text-white" />
                        </div>
                        <div className="flex flex-col">
                            <span className="font-extrabold text-[21px] text-text-primary tracking-tight leading-none whitespace-nowrap">
                                {brandLead}<span className="text-primary-600">{brandTail}</span>
                            </span>
                            <span className="text-[9px] font-bold tracking-[0.14em] text-text-muted uppercase mt-1 whitespace-nowrap">
                                {tagline}
                            </span>
                        </div>
                    </Link>

                    {/* Desktop Navigation */}
                    <div className="hidden lg:flex items-center gap-8">
                        <Link href="/shop" className={navLinkClass(pathname === '/shop')}>
                            Shop All
                        </Link>
                        <Link
                            href={CATEGORY_LINKS[0].href}
                            className={navLinkClass(false)}
                        >
                            Appliance Care
                        </Link>
                        <Link
                            href={CATEGORY_LINKS[1].href}
                            className={navLinkClass(false)}
                        >
                            Home Cleaning
                        </Link>
                        <Link
                            href={CATEGORY_LINKS[2].href}
                            className={navLinkClass(false)}
                        >
                            Cat Litter
                        </Link>
                        <Link href="/deals" className={navLinkClass(pathname === '/deals')}>
                            Deals
                        </Link>
                        <Link href="/about" className={navLinkClass(pathname === '/about')}>
                            About
                        </Link>
                    </div>

                    {/* Cart & Actions */}
                    <div className="flex items-center gap-2 sm:gap-3">
                        <button
                            onClick={toggleCart}
                            className="relative h-10 px-3 sm:px-4 bg-surface-bg hover:bg-[#ECEAE5] text-text-primary rounded-full transition-all flex items-center gap-2 border border-black/[0.06]"
                            aria-label="Shopping cart"
                        >
                            <ShoppingBag className="w-[18px] h-[18px] text-primary-700" />
                            <span className="hidden sm:inline text-xs font-bold">Cart</span>
                            {itemCount > 0 && (
                                <span className="min-w-5 h-5 px-1 bg-primary-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                                    {itemCount > 99 ? '99+' : itemCount}
                                </span>
                            )}
                        </button>

                        {session ? (
                            <div className="relative">
                                <button
                                    onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                                    className="h-10 p-2.5 text-text-secondary hover:text-primary-700 transition-colors flex items-center gap-1.5 rounded-full hover:bg-surface-bg"
                                    aria-label="User menu"
                                >
                                    <User className="w-[18px] h-[18px]" />
                                    <span className="hidden sm:inline text-xs font-bold max-w-[80px] truncate">{session.user?.name || 'Account'}</span>
                                </button>
                                {isUserMenuOpen && (
                                    <div className="absolute right-0 mt-2 w-48 bg-white border border-black/[0.06] rounded-2xl shadow-xl py-2 z-50">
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
                                className="hidden sm:inline-flex h-10 items-center text-xs font-bold text-text-secondary hover:text-primary-700 px-3 rounded-full hover:bg-surface-bg transition-colors"
                            >
                                Sign In
                            </Link>
                        )}

                        {/* Mobile Menu Button */}
                        <button
                            onClick={() => setIsMenuOpen(!isMenuOpen)}
                            className="lg:hidden w-10 h-10 flex items-center justify-center text-text-primary hover:bg-surface-bg rounded-full transition-colors"
                            aria-label="Toggle menu"
                            aria-expanded={isMenuOpen}
                        >
                            {isMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                        </button>
                    </div>
                </div>

                {/* Mobile Dropdown Menu */}
                {isMenuOpen && (
                    <div className="lg:hidden pb-6 pt-2 border-t border-black/[0.06] animate-fade-in">
                        <div className="space-y-1 pt-2">
                            <Link href="/shop" className="flex items-center justify-between px-4 py-3 rounded-2xl font-bold text-sm text-text-primary hover:bg-surface-bg" onClick={closeMenu}>
                                Shop All Products
                                <ArrowRight className="w-4 h-4 text-text-muted" />
                            </Link>
                            <p className="px-4 pt-3 pb-1 text-[10px] font-bold text-text-muted uppercase tracking-[0.14em]">Categories</p>
                            {CATEGORY_LINKS.map((c) => (
                                <Link key={c.label} href={c.href} className="block px-4 py-3 rounded-2xl hover:bg-surface-bg" onClick={closeMenu}>
                                    <span className="block font-bold text-sm text-text-primary">{c.label}</span>
                                    <span className="block text-[11px] text-text-muted mt-0.5">{c.desc}</span>
                                </Link>
                            ))}
                        </div>
                        <div className="mt-3 pt-3 border-t border-black/[0.06] grid grid-cols-2 gap-1">
                            <Link href="/deals" className="px-4 py-2.5 rounded-xl font-semibold text-sm text-text-secondary hover:bg-surface-bg hover:text-primary-700" onClick={closeMenu}>
                                Deals &amp; Coupons
                            </Link>
                            <Link href="/about" className="px-4 py-2.5 rounded-xl font-semibold text-sm text-text-secondary hover:bg-surface-bg hover:text-primary-700" onClick={closeMenu}>
                                About Us
                            </Link>
                            <Link href="/contact" className="px-4 py-2.5 rounded-xl font-semibold text-sm text-text-secondary hover:bg-surface-bg hover:text-primary-700" onClick={closeMenu}>
                                Contact &amp; Support
                            </Link>
                            <Link href="/dashboard" className="px-4 py-2.5 rounded-xl font-semibold text-sm text-text-secondary hover:bg-surface-bg hover:text-primary-700" onClick={closeMenu}>
                                Track My Order
                            </Link>
                            <Link href="/shop/affiliate/dashboard" className="col-span-2 px-4 py-2.5 rounded-xl font-semibold text-sm text-emerald-700 bg-emerald-50" onClick={closeMenu}>
                                Affiliate Partner Program
                            </Link>
                        </div>
                    </div>
                )}
            </nav>
        </header>
    );
};

export default Header;
