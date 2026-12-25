import { Metadata } from 'next';
import Link from 'next/link';
import { generateMetadata as generateSeoMetadata } from '@/lib/seo';
import { getSettings } from '@/lib/settings';
import PolicyShell from '@/components/PolicyShell';
import { ShieldCheck, PackageCheck, BadgeDollarSign, MessageCircle } from 'lucide-react';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
    const settings = await getSettings();
    return generateSeoMetadata({
        title: `About ${settings.store.name}`,
        description: 'Who we are, how we choose the home and appliance care essentials we sell, and the standards we hold ourselves to.',
        path: '/about',
    });
}

const principles = [
    {
        icon: PackageCheck,
        title: 'US stock, checked every day',
        text: 'A stock check runs against every listed product each morning. When an item sells out we hide it from the store instead of taking backorders or promising dates we cannot keep.',
    },
    {
        icon: BadgeDollarSign,
        title: 'Honest listings, clear prices',
        text: 'Listings show the pack size, count and weight we receive from the warehouse. Multi-pack savings are published up front as simple codes — no inflated list prices, no fake countdown timers.',
    },
    {
        icon: ShieldCheck,
        title: 'Secure, verifiable checkout',
        text: 'Payments are processed by PayPal, so you get PayPal Buyer Protection and we never see or store your card details. Totals are recalculated on our server when you pay.',
    },
    {
        icon: MessageCircle,
        title: 'Support with a real reply',
        text: 'Email us and a person answers — usually within one business day. Every order keeps a reference you can quote so nothing gets lost.',
    },
];

export default async function AboutPage() {
    const settings = await getSettings();
    const storeName = settings.store.name;
    const supportEmail = settings.store.supportEmail;
    const returnDays = settings.trust.returnWindowDays;

    return (
        <PolicyShell
            title={`About ${storeName}`}
            subtitle="An independent US-warehouse store for home and appliance care essentials — plus a small, hand-picked range of cat litter boxes and enclosures."
            updated="December 2026"
            currentPath="/about"
        >
            <section>
                <h2>What we do</h2>
                <p>
                    {storeName} is an independent online store. Our core line is appliance care: cleaning tablets and
                    descalers for garbage disposals, washing machines, dishwashers, coffee and espresso machines, kettles
                    and ice makers — practical consumables that help the machines you already own run cleaner and last
                    longer. We also carry a focused Home Cleaning range (spin mop refills and tile &amp; grout cleaner)
                    and a small, hand-picked selection of US-stocked cat litter boxes and enclosures.
                </p>
                <p>
                    We keep the catalog deliberately small. Every item is something we can stock in a US warehouse, ship
                    quickly, and restock reliably — rather than a long list of listings that are out of stock when you
                    click through.
                </p>
            </section>

            <section>
                <h2>How we choose what to sell</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                    {principles.map((item) => {
                        const Icon = item.icon;
                        return (
                            <div key={item.title} className="p-5 rounded-2xl border border-[#E5E4E1] bg-surface-bg/60">
                                <div className="w-10 h-10 rounded-xl bg-primary-600 text-white flex items-center justify-center mb-3">
                                    <Icon className="w-5 h-5" />
                                </div>
                                <h3>{item.title}</h3>
                                <p className="text-sm text-text-secondary">{item.text}</p>
                            </div>
                        );
                    })}
                </div>
            </section>

            <section>
                <h2>What we don&apos;t do</h2>
                <ul>
                    <li>We don&apos;t publish invented star ratings, review counts or third-party review scores. Until real customers leave reviews, our pages show specs, facts and our own notes only.</li>
                    <li>We don&apos;t add surprise fees. Shipping is calculated by your ZIP code at checkout, and orders over ${settings.shipping.freeShippingThreshold} ship free.</li>
                    <li>We don&apos;t list products we can&apos;t ship. If an item sells out at the warehouse, it comes off the store until it is back.</li>
                </ul>
            </section>

            <section>
                <h2>Our promise to you</h2>
                <p>
                    Every order is backed by a {returnDays}-day return window and email support at{' '}
                    <a href={`mailto:${supportEmail}`}>{supportEmail}</a>. If something arrives damaged, is not what you
                    ordered, or simply isn&apos;t right for you, tell us and we will make it right.
                </p>
                <div className="flex flex-wrap gap-3 mt-5 not-prose">
                    <Link href="/shop" className="px-5 py-3 rounded-xl bg-primary-600 hover:bg-primary-500 text-white font-bold text-sm no-underline transition-colors">
                        Shop All Products
                    </Link>
                    <Link href="/contact" className="px-5 py-3 rounded-xl bg-white border border-[#E5E4E1] hover:border-primary-300 text-text-primary font-bold text-sm no-underline transition-colors">
                        Contact Us
                    </Link>
                </div>
            </section>
        </PolicyShell>
    );
}
