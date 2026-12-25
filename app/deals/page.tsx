import { Metadata } from 'next';
import Link from 'next/link';
import { Percent, Tag, ArrowRight, Clock, Truck, ShieldCheck, Layers } from 'lucide-react';
import { getVisibleProducts } from '@/lib/shopProducts';
import { generateMetadata as generateSeoMetadata } from '@/lib/seo';
import { getPublicSettings } from '@/lib/settings';
import ShopProductCard from '@/components/ShopProductCard';
import NewsletterForm from '@/components/NewsletterForm';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = generateSeoMetadata({
  title: 'Current Deals & Coupon Codes',
  description: 'Active coupon codes, multi-pack savings and free US shipping offers at BrightCycle — plus current prices on every in-stock US-warehouse product.',
  path: '/deals',
});

export default async function DealsPage() {
  const [products, settings] = await Promise.all([getVisibleProducts(), getPublicSettings()]);
  const freeShipping = settings.shipping.freeShippingThreshold;
  const coupons = settings.marketing.coupons.filter((c) => c.isActive);

  return (
    <div className="bg-[#FAF9F6] min-h-screen font-sans">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-white to-[#F4F3EE] border-b border-black/[0.05] py-12 sm:py-16 px-4 sm:px-6 lg:px-8">
        <div aria-hidden className="pointer-events-none absolute -top-24 right-0 w-[420px] h-[420px] rounded-full bg-[radial-gradient(closest-side,rgba(61,138,90,0.14),transparent)]" />
        <div className="relative max-w-3xl mx-auto text-center">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-primary-50 text-primary-800 border border-primary-100 text-[11px] font-bold uppercase tracking-[0.14em] mb-4">
            <Percent className="w-3.5 h-3.5" />
            Current offers
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-text-primary tracking-tight mb-4">
            Deals &amp; coupon codes
          </h1>
          <p className="text-sm sm:text-base text-text-secondary leading-relaxed max-w-xl mx-auto">
            Active coupon codes, multi-pack savings and free US shipping over ${freeShipping} — plus current pricing on
            every in-stock product. Enter one code at checkout; the best code for your cart is suggested automatically.
          </p>
        </div>
      </section>

      {/* Active coupons from admin settings */}
      {coupons.length > 0 && (
        <section className="py-12 sm:py-14 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-end justify-between gap-4 mb-6">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-primary-700 mb-2">Coupon codes</p>
                <h2 className="text-xl sm:text-3xl font-extrabold text-text-primary tracking-tight">Active codes</h2>
              </div>
              <p className="hidden sm:block text-xs text-text-muted font-medium">One code per order · entered at checkout</p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {coupons.map((coupon) => (
                <div key={coupon.code} className="bg-white rounded-[24px] border border-dashed border-primary-300/80 p-5 sm:p-6 flex items-start gap-4 shadow-[0_1px_2px_rgba(16,24,20,0.03)]">
                  <div className="w-11 h-11 rounded-2xl bg-primary-50 text-primary-700 border border-primary-100 flex items-center justify-center shrink-0">
                    <Tag className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-mono font-extrabold text-lg text-primary-700 tracking-wide">{coupon.code}</p>
                    <p className="text-sm font-semibold text-text-primary mt-0.5">
                      {coupon.type === 'percentage'
                        ? `${Math.round(coupon.value * 100)}% off`
                        : `$${coupon.value.toFixed(2)} off`}
                      {coupon.minSubtotal ? ` orders of $${coupon.minSubtotal}+` : ''}
                    </p>
                    {coupon.description && <p className="text-xs text-text-secondary mt-1 leading-relaxed">{coupon.description}</p>}
                    {coupon.expiryDate && (
                      <p className="text-[11px] text-text-muted mt-2 flex items-center gap-1">
                        <Clock className="w-3 h-3" /> Expires {new Date(coupon.expiryDate).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' })}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Current prices — live shop catalog */}
      <section className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 bg-white border-y border-black/[0.05]">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-primary-700 mb-2">Current prices</p>
              <h2 className="text-xl sm:text-3xl font-extrabold text-text-primary tracking-tight">Every in-stock product</h2>
            </div>
            <Link href="/shop" className="inline-flex items-center gap-1.5 text-sm font-bold text-primary-700 hover:text-primary-800">
              Browse the shop
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {products.length > 0 ? (
            <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-5">
              {products.map((product) => (
                <ShopProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <p className="text-sm text-text-secondary">No products are listed right now — check back soon.</p>
          )}
        </div>
      </section>

      {/* Ways to save */}
      <section className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-8">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-primary-700 mb-2">Ways to save</p>
            <h2 className="text-xl sm:text-3xl font-extrabold text-text-primary tracking-tight">Three simple ways to pay less</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-4 sm:gap-6">
            <div className="p-6 bg-white rounded-[24px] border border-black/[0.06]">
              <div className="w-10 h-10 rounded-2xl bg-primary-50 text-primary-700 flex items-center justify-center mb-4">
                <Truck className="w-5 h-5" />
              </div>
              <h3 className="font-extrabold text-text-primary mb-1.5">Free shipping over ${freeShipping}</h3>
              <p className="text-text-secondary text-[13px] leading-relaxed">
                Orders of ${freeShipping} or more ship free within the contiguous US. A two- or three-pack is an easy way to reach the threshold.
              </p>
              <Link href="/shop" className="inline-flex items-center gap-1 text-sm font-bold text-primary-700 mt-4">
                Browse the shop <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="p-6 bg-white rounded-[24px] border border-black/[0.06]">
              <div className="w-10 h-10 rounded-2xl bg-primary-50 text-primary-700 flex items-center justify-center mb-4">
                <Layers className="w-5 h-5" />
              </div>
              <h3 className="font-extrabold text-text-primary mb-1.5">Consumables cost less in multipacks</h3>
              <p className="text-text-secondary text-[13px] leading-relaxed">
                Cleaning tablets and descalers are the things you reorder most often. Pick 2 or 3 packs on the product page and the matching code is applied automatically at checkout.
              </p>
              <Link href={`/shop?category=${encodeURIComponent('Appliance Care')}`} className="inline-flex items-center gap-1 text-sm font-bold text-primary-700 mt-4">
                Shop appliance care <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="p-6 bg-white rounded-[24px] border border-black/[0.06]">
              <div className="w-10 h-10 rounded-2xl bg-primary-50 text-primary-700 flex items-center justify-center mb-4">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="font-extrabold text-text-primary mb-1.5">Check the coupon field at checkout</h3>
              <p className="text-text-secondary text-[13px] leading-relaxed">
                When we run a promotion, the code is listed on this page and in the announcement bar. Free shipping is never gated behind a code.
              </p>
              <Link href="/faq" className="inline-flex items-center gap-1 text-sm font-bold text-primary-700 mt-4">
                Read the FAQ <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <NewsletterForm
            variant="inline"
            source="deals"
            title={settings.newsletter.title}
            description={settings.newsletter.description}
            buttonLabel={settings.newsletter.buttonLabel}
            successMessage={settings.newsletter.successMessage}
            enabled={settings.newsletter.enabled}
          />
        </div>
      </section>
    </div>
  );
}
