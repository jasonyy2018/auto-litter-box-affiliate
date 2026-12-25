import { Metadata } from 'next';
import Link from 'next/link';
import { Truck, Package, MapPin, Mail } from 'lucide-react';
import { generateMetadata as generateSeoMetadata } from '@/lib/seo';
import { getSettings } from '@/lib/settings';
import PolicyShell from '@/components/PolicyShell';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
    const settings = await getSettings();
    return generateSeoMetadata({
        title: 'Shipping Policy',
        description: `US warehouse shipping: free standard shipping on orders over $${settings.shipping.freeShippingThreshold}, live carrier rates under that, 1–2 business day processing and delivery estimates shown on every product page.`,
        path: '/shipping',
    });
}

export default async function ShippingPage() {
    const settings = await getSettings();
    const freeThreshold = settings.shipping.freeShippingThreshold;
    const supportEmail = settings.store.supportEmail;

    return (
        <PolicyShell
            title="Shipping Policy"
            subtitle="Every product we list is stocked in and ships from a US warehouse. Here is exactly how orders are processed, priced and delivered."
            updated="December 2026"
            currentPath="/shipping"
        >
            <section className="not-prose">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="p-5 rounded-2xl border border-[#E5E4E1] bg-surface-bg/60">
                        <Truck className="w-6 h-6 text-emerald-600 mb-3" />
                        <p className="font-bold text-text-primary text-sm">Ships from the US</p>
                        <p className="text-xs text-text-muted mt-1">All listed products are held in US domestic warehouses.</p>
                    </div>
                    <div className="p-5 rounded-2xl border border-[#E5E4E1] bg-surface-bg/60">
                        <Package className="w-6 h-6 text-primary-600 mb-3" />
                        <p className="font-bold text-text-primary text-sm">Free over ${freeThreshold}</p>
                        <p className="text-xs text-text-muted mt-1">Orders at or above ${freeThreshold} ship free with standard delivery.</p>
                    </div>
                    <div className="p-5 rounded-2xl border border-[#E5E4E1] bg-surface-bg/60">
                        <MapPin className="w-6 h-6 text-amber-600 mb-3" />
                        <p className="font-bold text-text-primary text-sm">Live rates by ZIP</p>
                        <p className="text-xs text-text-muted mt-1">Below ${freeThreshold}, the exact cost is calculated for your ZIP at checkout.</p>
                    </div>
                </div>
            </section>

            <section>
                <h2>Where we ship</h2>
                <p>
                    We currently ship to addresses within the United States (all 50 states and DC). International shipping
                    is not available yet. Checkout requires a valid 5-digit US ZIP code so we can quote live carrier rates
                    for your address.
                </p>
            </section>

            <section>
                <h2>Processing time</h2>
                <p>
                    Orders are sent to our warehouse within 1–2 business days of payment confirmation. Orders placed on
                    weekends or US public holidays are processed on the next business day. If an item becomes unavailable
                    after you order, we will contact you and offer a replacement or a full refund.
                </p>
            </section>

            <section>
                <h2>Delivery estimates</h2>
                <p>
                    Estimated delivery time is shown on every product page and depends on the item and the carrier:
                </p>
                <ul>
                    <li><strong>Appliance care tablets:</strong> typically 2–8 business days after shipping.</li>
                    <li><strong>Cat litter boxes and enclosures:</strong> typically 1–3 business days after shipping.</li>
                </ul>
                <p>
                    These are estimates, not guarantees — weather, carrier delays and peak seasons can add time. If your
                    order contains items from different warehouses, they may arrive in separate packages on different days.
                </p>
            </section>

            <section>
                <h2>Shipping cost</h2>
                <ul>
                    <li>Standard US shipping is <strong>free on orders of ${freeThreshold} or more</strong> (based on your item subtotal before coupon discounts).</li>
                    <li>For orders under ${freeThreshold}, the shipping cost is calculated for your ZIP code at checkout using live carrier rates and shown before you pay. If a live rate is unavailable, the flat rate shown at checkout applies.</li>
                    <li>One coupon code can be combined with free shipping on qualifying orders.</li>
                </ul>
            </section>

            <section>
                <h2>Tracking</h2>
                <p>
                    Tracking details are added to your order as soon as the warehouse hands the parcel to the carrier. To
                    get your tracking number, email <a href={`mailto:${supportEmail}`}>{supportEmail}</a> with your order
                    reference (the ID shown on your confirmation page). We reply within one business day.
                </p>
            </section>

            <section>
                <h2>Address changes and delivery problems</h2>
                <ul>
                    <li><strong>Wrong or incomplete address:</strong> email us immediately. We can update an address only before the order has been sent to the warehouse.</li>
                    <li><strong>Package marked delivered but not found:</strong> check with neighbors and your local post office first, then contact us — we will open a trace with the carrier and make it right.</li>
                    <li><strong>Damaged in transit:</strong> take a photo of the parcel and contents and email us as soon as possible. See our <Link href="/returns">Returns &amp; Refunds</Link> page for how we handle replacements.</li>
                </ul>
            </section>

            <section>
                <h2>Questions?</h2>
                <p>
                    Email <a href={`mailto:${supportEmail}`}>{supportEmail}</a> or read the <Link href="/faq">FAQ</Link>{' '}
                    and <Link href="/returns">Returns &amp; Refunds</Link> pages.
                </p>
            </section>
        </PolicyShell>
    );
}
