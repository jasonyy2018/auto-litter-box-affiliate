import { Metadata } from 'next';
import Link from 'next/link';
import { ChevronDown } from 'lucide-react';
import { generateMetadata as generateSeoMetadata, generateFAQSchema } from '@/lib/seo';
import { getSettings } from '@/lib/settings';
import PolicyShell from '@/components/PolicyShell';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
    const settings = await getSettings();
    return generateSeoMetadata({
        title: 'Frequently Asked Questions',
        description: `Answers about ordering, PayPal payment, US shipping (free over $${settings.shipping.freeShippingThreshold}), coupons, returns and product stock at ${settings.store.name}.`,
        path: '/faq',
    });
}

interface QA {
    q: string;
    a: string;
}

export default async function FaqPage() {
    const settings = await getSettings();
    const freeThreshold = settings.shipping.freeShippingThreshold;
    const returnDays = settings.trust.returnWindowDays;
    const supportEmail = settings.store.supportEmail;
    const activeCoupons = settings.marketing.coupons.filter((c) => c.isActive && (!c.expiryDate || new Date(c.expiryDate) > new Date()));
    const couponList = activeCoupons
        .map((c) => `${c.code}${c.description ? ` — ${c.description}` : ''}`)
        .join('; ');

    const sections: { heading: string; items: QA[] }[] = [
        {
            heading: 'Ordering & payment',
            items: [
                {
                    q: 'What payment methods do you accept?',
                    a: 'Checkout is handled by PayPal. You can pay with your PayPal balance, a linked bank account, or a major credit or debit card through PayPal’s secure checkout.',
                },
                {
                    q: 'Is checkout secure?',
                    a: 'Yes. Payment details are entered on PayPal’s secure pages and processed by PayPal — we never see or store your card number. Your order total, including shipping and any coupon, is recalculated on our server when you pay.',
                },
                {
                    q: 'Do I need an account to order?',
                    a: 'No. Guest checkout works with just a shipping address and ZIP code. Creating an account is optional and lets you view your order history.',
                },
                {
                    q: 'How do coupon codes work?',
                    a: `Enter your code in the “Coupon code” box at checkout before paying. One code can be used per order. ${couponList ? `Current codes: ${couponList}.` : 'Any codes currently available are shown automatically at checkout when your order qualifies.'} Free shipping on orders over $${freeThreshold} can be combined with a coupon.`,
                },
                {
                    q: 'Can I change or cancel my order?',
                    a: `Email ${supportEmail} with your order reference as soon as possible. We can change or cancel an order only before it has been sent to the warehouse (usually within a few hours of payment).`,
                },
            ],
        },
        {
            heading: 'Shipping & delivery',
            items: [
                {
                    q: 'Where do orders ship from?',
                    a: 'All listed products are stocked in and shipped from US domestic warehouses.',
                },
                {
                    q: 'How long will my order take?',
                    a: 'Orders are sent to the warehouse within 1–2 business days. After that, appliance care tablets typically arrive in 2–8 business days and cat litter boxes and enclosures in 1–3 business days. Each product page shows the current estimate for that item.',
                },
                {
                    q: 'How much does shipping cost?',
                    a: `Standard US shipping is free on orders of $${freeThreshold} or more. For orders under $${freeThreshold}, the exact cost is calculated for your ZIP code at checkout using live carrier rates and shown before you pay.`,
                },
                {
                    q: 'Do you ship internationally?',
                    a: 'Not yet — we currently ship within the United States only.',
                },
                {
                    q: 'How do I track my order?',
                    a: `Tracking details are added to your order as soon as the warehouse releases the parcel to the carrier. Email ${supportEmail} with your order reference (shown on your confirmation page) and we will send your tracking number within one business day.`,
                },
            ],
        },
        {
            heading: 'Products & stock',
            items: [
                {
                    q: 'How do I know a product is actually in stock?',
                    a: 'We run a stock check against every listed product each morning. When an item sells out we hide it from the store rather than accepting backorders — so if you can add it to your cart, it is in stock in a US warehouse.',
                },
                {
                    q: 'Are the product photos and pack sizes accurate?',
                    a: 'Listings state the pack size, count or weight we receive from the warehouse (for example “24-Pack” or “74 g”). Product photos are supplied by the manufacturer and may show serving suggestions — always check the listing’s pack size before ordering.',
                },
                {
                    q: 'Are the cleaning tablets safe for my appliance?',
                    a: 'Our cleaning tablets are intended for compatible garbage disposals, washing machines and coffee machines as described on each product page. Always follow the instructions and dosage on the product label and check your appliance manual for any restrictions.',
                },
                {
                    q: 'Will buying more than one pack save me money?',
                    a: `Yes. Multi-pack codes are applied at checkout: ${couponList || 'see the checkout for current multi-pack codes'}. The product page shows bundle options with the price after each code, and the best code for your order is suggested automatically at checkout.`,
                },
            ],
        },
        {
            heading: 'Returns & support',
            items: [
                {
                    q: 'What is your return policy?',
                    a: `Unused items in their original packaging can be returned within ${returnDays} days of delivery. Opened consumables and used cat litter boxes cannot be returned unless they arrived damaged, defective or incorrect. Full details are on our Returns & Refunds page.`,
                },
                {
                    q: 'What if my item arrives damaged or I receive the wrong item?',
                    a: `Email ${supportEmail} with your order reference and a photo of the item and packaging. We will send a replacement or issue a full refund — whichever you prefer — at no cost to you.`,
                },
                {
                    q: 'How do I contact support?',
                    a: `Email ${supportEmail}. We reply within one business day (Monday–Friday).`,
                },
                {
                    q: 'Do you have an affiliate or partner program?',
                    a: 'Yes — content creators can join our Affiliate Partner Program from the “Affiliate Partner Program” link in the footer. For wholesale enquiries, email us.',
                },
            ],
        },
    ];

    const allItems = sections.flatMap((s) => s.items);
    const faqSchema = generateFAQSchema(allItems.map((i) => ({ question: i.q, answer: i.a })));

    return (
        <PolicyShell
            title="Frequently Asked Questions"
            subtitle="Quick answers about ordering, payment, shipping, stock and returns. Can’t find what you need? Email us — we reply within one business day."
            currentPath="/faq"
        >
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />

            {sections.map((section) => (
                <section key={section.heading}>
                    <h2>{section.heading}</h2>
                    <div className="space-y-3 mt-4">
                        {section.items.map((item) => (
                            <details
                                key={item.q}
                                className="group rounded-2xl border border-[#E5E4E1] bg-white open:border-primary-300 open:shadow-sm transition-all"
                            >
                                <summary className="flex items-center justify-between gap-4 cursor-pointer list-none px-5 py-4">
                                    <span className="font-bold text-sm sm:text-[15px] text-text-primary">{item.q}</span>
                                    <ChevronDown className="w-4 h-4 text-text-muted shrink-0 transition-transform group-open:rotate-180" />
                                </summary>
                                <div className="px-5 pb-5 text-sm text-text-secondary leading-relaxed">{item.a}</div>
                            </details>
                        ))}
                    </div>
                </section>
            ))}

            <section className="rounded-2xl bg-surface-bg border border-[#E5E4E1] p-6 flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
                <div>
                    <p className="font-bold text-text-primary">Still have a question?</p>
                    <p className="text-sm text-text-secondary">
                        Email <a href={`mailto:${supportEmail}`} className="font-semibold text-primary-700">{supportEmail}</a> — we reply within one business day.
                    </p>
                </div>
                <Link href="/contact" className="px-5 py-3 rounded-xl bg-primary-600 hover:bg-primary-500 text-white font-bold text-sm no-underline text-center transition-colors shrink-0">
                    Contact Us
                </Link>
            </section>
        </PolicyShell>
    );
}
