import { Metadata } from 'next';
import Link from 'next/link';
import { RotateCcw, Mail, Camera, Clock } from 'lucide-react';
import { generateMetadata as generateSeoMetadata } from '@/lib/seo';
import { getSettings } from '@/lib/settings';
import PolicyShell from '@/components/PolicyShell';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
    const settings = await getSettings();
    return generateSeoMetadata({
        title: 'Returns & Refunds',
        description: `Our ${settings.trust.returnWindowDays}-day return policy: how to start a return, what can be returned, and when refunds are issued.`,
        path: '/returns',
    });
}

export default async function ReturnsPage() {
    const settings = await getSettings();
    const returnDays = settings.trust.returnWindowDays;
    const supportEmail = settings.store.supportEmail;

    return (
        <PolicyShell
            title="Returns & Refunds"
            subtitle={`Every order is covered by our ${returnDays}-day return window from the delivery date. If something isn't right, tell us and we'll sort it out.`}
            updated="December 2026"
            currentPath="/returns"
        >
            <section className="not-prose">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="p-5 rounded-2xl border border-[#E5E4E1] bg-surface-bg/60">
                        <Clock className="w-6 h-6 text-primary-600 mb-3" />
                        <p className="font-bold text-text-primary text-sm">{returnDays} days to decide</p>
                        <p className="text-xs text-text-muted mt-1">The window starts on the delivery date recorded by the carrier.</p>
                    </div>
                    <div className="p-5 rounded-2xl border border-[#E5E4E1] bg-surface-bg/60">
                        <Camera className="w-6 h-6 text-amber-600 mb-3" />
                        <p className="font-bold text-text-primary text-sm">Damaged? Send a photo</p>
                        <p className="text-xs text-text-muted mt-1">We replace or refund damaged and defective items at no cost to you.</p>
                    </div>
                    <div className="p-5 rounded-2xl border border-[#E5E4E1] bg-surface-bg/60">
                        <RotateCcw className="w-6 h-6 text-emerald-600 mb-3" />
                        <p className="font-bold text-text-primary text-sm">Refund to PayPal</p>
                        <p className="text-xs text-text-muted mt-1">Refunds go back to the original payment method after inspection.</p>
                    </div>
                </div>
            </section>

            <section>
                <h2>What can be returned</h2>
                <p>To qualify for a return, the item must be:</p>
                <ul>
                    <li>Requested within {returnDays} days of the delivery date;</li>
                    <li>Unused and in resalable condition, with the original packaging and all accessories included;</li>
                    <li>Accompanied by your order reference.</li>
                </ul>
                <p>
                    For hygiene and safety reasons, opened consumables (such as cleaning tablets) and used cat litter boxes
                    and enclosures cannot be returned unless they arrived damaged, defective or incorrect — in which case
                    they are fully covered below.
                </p>
            </section>

            <section>
                <h2>How to start a return</h2>
                <ol>
                    <li>
                        Email <a href={`mailto:${supportEmail}?subject=Return%20request`}>{supportEmail}</a> with your order
                        reference, the item you want to return and the reason.
                    </li>
                    <li>We reply within 1 business day with the return address and simple instructions.</li>
                    <li>Pack the item securely and ship it back. We recommend a tracked service so the parcel can be located.</li>
                    <li>We inspect the item when it arrives and issue your refund to the original PayPal payment method.</li>
                </ol>
            </section>

            <section>
                <h2>Refunds</h2>
                <ul>
                    <li>Approved refunds are issued within 3–5 business days of the returned item being inspected. PayPal may take a few additional days to post the funds to your account.</li>
                    <li>Refunds are sent to the original payment method. We cannot refund a different card or PayPal account.</li>
                    <li>Original shipping charges are refunded only when the entire order is returned because of our error (damaged, defective or wrong item).</li>
                </ul>
            </section>

            <section>
                <h2>Who pays return shipping</h2>
                <ul>
                    <li><strong>Damaged, defective or wrong item:</strong> we cover it — usually we send a replacement or issue a refund without needing the item back.</li>
                    <li><strong>Change of mind or ordered by mistake:</strong> return shipping is the customer&apos;s responsibility.</li>
                </ul>
            </section>

            <section>
                <h2>Damaged, defective or wrong items</h2>
                <p>
                    Email <a href={`mailto:${supportEmail}?subject=Damaged%20item`}>{supportEmail}</a> as soon as you notice,
                    with your order reference and a photo of the item and packaging. Once we can see what happened we will
                    send a replacement or refund you in full — whichever you prefer. Please report damage within 7 days of
                    delivery so we can file a claim with the carrier.
                </p>
            </section>

            <section>
                <h2>Order never arrived</h2>
                <p>
                    If tracking has not moved for 10 business days, or the parcel is marked delivered but is missing, contact
                    us. We will open a trace with the carrier and, if the parcel cannot be located, send a replacement or
                    refund in full.
                </p>
            </section>

            <section>
                <h2>Exchanges</h2>
                <p>
                    The fastest way to exchange an item is to return it for a refund and place a new order — the new order
                    ships right away instead of waiting for the return to arrive.
                </p>
            </section>

            <section>
                <h2>Questions?</h2>
                <p>
                    See the <Link href="/faq">FAQ</Link>, our <Link href="/shipping">Shipping Policy</Link>, or email{' '}
                    <a href={`mailto:${supportEmail}`}>{supportEmail}</a>.
                </p>
            </section>
        </PolicyShell>
    );
}
