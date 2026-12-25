import React from 'react';
import Link from 'next/link';
import Breadcrumb from '@/components/Breadcrumb';
import { ArrowRight, BookOpen, Mail, Truck, RotateCcw, HelpCircle } from 'lucide-react';

export const HELP_LINKS = [
    { href: '/about', label: 'About Us', desc: 'Who we are and how we choose products', icon: BookOpen },
    { href: '/contact', label: 'Contact Us', desc: 'Reach our support team by email', icon: Mail },
    { href: '/shipping', label: 'Shipping Policy', desc: 'US warehouse, rates and delivery times', icon: Truck },
    { href: '/returns', label: 'Returns & Refunds', desc: '30-day return window and how to start', icon: RotateCcw },
    { href: '/faq', label: 'FAQ', desc: 'Answers to common questions', icon: HelpCircle },
];

interface PolicyShellProps {
    title: string;
    subtitle?: string;
    updated?: string;
    /** Path of the current page, so it is not listed again in the "Help & Policies" grid. */
    currentPath?: string;
    /** Hide the "other help pages" grid when the page already links them (FAQ). */
    showHelpLinks?: boolean;
    children: React.ReactNode;
}

/**
 * Shared layout for trust / policy pages (About, Contact, Shipping, Returns, FAQ).
 * Server-safe: no client hooks.
 */
export default function PolicyShell({ title, subtitle, updated, currentPath, showHelpLinks = true, children }: PolicyShellProps) {
    return (
        <div className="bg-white min-h-screen font-sans">
            <div className="bg-gradient-to-b from-surface-bg to-white border-b border-[#E5E4E1]">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-6 pb-10">
                    <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: title }]} />
                    <h1 className="text-3xl sm:text-4xl font-black text-text-primary tracking-tight">{title}</h1>
                    {subtitle && (
                        <p className="text-text-secondary mt-3 text-sm sm:text-base leading-relaxed max-w-2xl">{subtitle}</p>
                    )}
                    {updated && <p className="text-xs text-text-muted mt-4">Last updated: {updated}</p>}
                </div>
            </div>

            <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
                <div className="space-y-8 text-[15px] leading-relaxed text-text-secondary [&_h2]:text-xl [&_h2]:font-extrabold [&_h2]:text-text-primary [&_h2]:tracking-tight [&_h2]:mb-3 [&_h3]:text-base [&_h3]:font-bold [&_h3]:text-text-primary [&_h3]:mb-1.5 [&_p+p]:mt-3 [&_p_a]:text-primary-700 [&_p_a]:font-semibold [&_p_a:hover]:underline [&_li_a]:text-primary-700 [&_li_a]:font-semibold [&_li_a:hover]:underline [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1.5 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:space-y-1.5 [&_strong]:text-text-primary">
                    {children}
                </div>

                {showHelpLinks && (
                    <div className="mt-14 pt-10 border-t border-[#E5E4E1]">
                        <h2 className="text-xs font-extrabold uppercase tracking-widest text-text-muted mb-4">Help &amp; Policies</h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                            {HELP_LINKS.filter((l) => l.href !== currentPath).map((l) => {
                                const Icon = l.icon;
                                return (
                                    <Link
                                        key={l.href}
                                        href={l.href}
                                        className="group flex items-start gap-3 p-4 rounded-2xl border border-[#E5E4E1] bg-white hover:border-primary-300 hover:shadow-md transition-all"
                                    >
                                        <span className="w-9 h-9 rounded-xl bg-primary-50 text-primary-700 flex items-center justify-center shrink-0">
                                            <Icon className="w-4 h-4" />
                                        </span>
                                        <span className="min-w-0 flex-1">
                                            <span className="block text-sm font-bold text-text-primary group-hover:text-primary-700">{l.label}</span>
                                            <span className="block text-xs text-text-muted mt-0.5">{l.desc}</span>
                                        </span>
                                        <ArrowRight className="w-4 h-4 text-text-muted group-hover:text-primary-600 group-hover:translate-x-0.5 transition-all shrink-0 mt-1" />
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
