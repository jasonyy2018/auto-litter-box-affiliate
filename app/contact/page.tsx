import { Metadata } from 'next';
import Link from 'next/link';
import { Mail, Clock, PackageSearch, RotateCcw, HelpCircle } from 'lucide-react';
import { generateMetadata as generateSeoMetadata } from '@/lib/seo';
import { getSettings } from '@/lib/settings';
import PolicyShell from '@/components/PolicyShell';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
    const settings = await getSettings();
    return generateSeoMetadata({
        title: `Contact ${settings.store.name}`,
        description: 'Questions about an order, a product or a return? Email our support team — we reply within one business day.',
        path: '/contact',
    });
}

export default async function ContactPage() {
    const settings = await getSettings();
    const supportEmail = settings.store.supportEmail;
    const returnDays = settings.trust.returnWindowDays;

    return (
        <PolicyShell
            title="Contact Us"
            subtitle="Questions about an order, a product or a return? Email is the fastest way to reach us — every request gets a written reply and a record."
            currentPath="/contact"
        >
            <section className="not-prose">
                <div className="p-6 sm:p-8 rounded-3xl bg-slate-950 text-white flex flex-col sm:flex-row sm:items-center gap-5">
                    <div className="w-14 h-14 rounded-2xl bg-primary-600 flex items-center justify-center shrink-0">
                        <Mail className="w-7 h-7 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold uppercase tracking-widest text-slate-400">Email Support</p>
                        <a href={`mailto:${supportEmail}`} className="mt-1 inline-block text-xl sm:text-2xl font-extrabold text-white hover:text-primary-300 break-all">
                            {supportEmail}
                        </a>
                        <p className="text-sm text-slate-300 mt-1.5 flex items-center gap-1.5">
                            <Clock className="w-4 h-4 text-emerald-400" />
                            We reply within 1 business day (Monday–Friday).
                        </p>
                    </div>
                    <a
                        href={`mailto:${supportEmail}?subject=Order%20support%20request`}
                        className="px-5 py-3 rounded-xl bg-white text-slate-950 font-extrabold text-sm text-center hover:bg-slate-100 transition-colors"
                    >
                        Write to us
                    </a>
                </div>
            </section>

            <section>
                <h2>Before you write</h2>
                <p>Including a few details helps us solve your issue on the first reply:</p>
                <ul>
                    <li><strong>Order questions:</strong> your order reference (shown on the confirmation page after checkout, e.g. your PayPal order ID) and the email address you used.</li>
                    <li><strong>Damaged or wrong item:</strong> your order reference and a photo of the item and the packaging.</li>
                    <li><strong>Returns:</strong> your order reference and which item you would like to return.</li>
                </ul>
            </section>

            <section>
                <h2>Common requests — self service</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4 not-prose">
                    <Link href="/dashboard" className="p-5 rounded-2xl border border-[#E5E4E1] bg-white hover:border-primary-300 hover:shadow-md transition-all">
                        <PackageSearch className="w-6 h-6 text-primary-600 mb-3" />
                        <p className="font-bold text-text-primary text-sm">Track your order</p>
                        <p className="text-xs text-text-muted mt-1">Sign in to see your order history, or email us with your order reference.</p>
                    </Link>
                    <Link href="/returns" className="p-5 rounded-2xl border border-[#E5E4E1] bg-white hover:border-primary-300 hover:shadow-md transition-all">
                        <RotateCcw className="w-6 h-6 text-primary-600 mb-3" />
                        <p className="font-bold text-text-primary text-sm">Start a return</p>
                        <p className="text-xs text-text-muted mt-1">Everything you need to know about our {returnDays}-day return window.</p>
                    </Link>
                    <Link href="/faq" className="p-5 rounded-2xl border border-[#E5E4E1] bg-white hover:border-primary-300 hover:shadow-md transition-all">
                        <HelpCircle className="w-6 h-6 text-primary-600 mb-3" />
                        <p className="font-bold text-text-primary text-sm">Read the FAQ</p>
                        <p className="text-xs text-text-muted mt-1">Shipping times, payments, coupons and product questions.</p>
                    </Link>
                </div>
            </section>
        </PolicyShell>
    );
}
