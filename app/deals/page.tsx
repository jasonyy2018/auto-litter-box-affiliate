import { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { Percent, Tag, ArrowRight, Clock } from 'lucide-react';
import { getAllProducts, Product } from '@/lib/products';
import { generateMetadata as generateSeoMetadata } from '@/lib/seo';
import { affiliateDisclosure } from '@/lib/affiliate';
import { getPublicSettings } from '@/lib/settings';
import BuyButton from '@/components/BuyButton';
import NewsletterForm from '@/components/NewsletterForm';

export const metadata: Metadata = generateSeoMetadata({
  title: 'Current Deals & Coupon Codes',
  description: 'Active coupon codes, multi-pack savings and free US shipping offers at AutoLitterBox Pro — plus current prices on our US-warehouse store and top picks.',
  path: '/deals',
});

function ProductDealCard({ product }: { product: Product }) {
  const hasDiscount = !!product.originalPrice && product.originalPrice > product.price;
  const save = hasDiscount ? product.originalPrice! - product.price : 0;
  const pct = hasDiscount ? Math.round((save / product.originalPrice!) * 100) : 0;

  return (
    <div className="bg-white p-6 rounded-3xl border border-[#E5E4E1] shadow-sm">
      <div className="md:flex gap-6">
        <div className="md:w-1/4 flex-shrink-0">
          <Link href={`/reviews/${product.slug}`}>
            <Image
              src={product.image}
              alt={product.name}
              width={160}
              height={160}
              className="w-full h-40 object-contain bg-white rounded-lg"
            />
          </Link>
        </div>

        <div className="md:w-3/4 mt-4 md:mt-0">
          <div className="flex flex-wrap items-center gap-3 mb-2">
            {hasDiscount ? (
              <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-bold bg-green-600 text-white">
                Save ${save.toFixed(2)} ({pct}%)
              </span>
            ) : (
              <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-bold bg-slate-100 text-slate-700">
                Standard price
              </span>
            )}
            {product.badge && (
              <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-blue-100 text-blue-700">
                {product.badge}
              </span>
            )}
          </div>

          <Link href={`/reviews/${product.slug}`}>
            <h3 className="text-xl font-bold text-gray-900 hover:text-primary-600 transition-colors">
              {product.name}
            </h3>
          </Link>

          <p className="text-gray-600 mt-2 text-sm">{product.tagline}</p>

          <div className="flex items-baseline gap-3 mt-3">
            <span className="text-2xl font-extrabold text-primary-600">${product.price.toFixed(2)}</span>
            {hasDiscount && (
              <span className="text-base text-gray-400 line-through">${product.originalPrice!.toFixed(2)}</span>
            )}
          </div>

          <div className="mt-4 flex flex-col sm:flex-row gap-3">
            <BuyButton
              productSlug={product.slug}
              productName={product.name}
              price={product.price}
              image={product.image}
              label={`Add to Cart — $${product.price.toFixed(2)}`}
              size="md"
            />
            <Link
              href={`/reviews/${product.slug}`}
              className="inline-flex items-center justify-center px-6 py-3 border border-gray-300 text-base font-medium rounded-lg text-gray-700 bg-white hover:bg-gray-50 transition-colors"
            >
              Read Review
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default async function DealsPage() {
  const products = getAllProducts();
  const settings = await getPublicSettings();
  const freeShipping = settings.shipping.freeShippingThreshold;
  const coupons = settings.marketing.coupons.filter((c) => c.isActive);

  return (
    <div className="bg-[#F5F4F1] min-h-screen">
      {/* Hero */}
      <section className="bg-white py-12 md:py-16 border-b border-[#E5E4E1]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center px-4 py-2 rounded-full bg-green-100 text-green-700 font-medium mb-4">
            <Percent className="w-5 h-5 mr-2" />
            Current Prices
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-4">
            Current Deals &amp; Coupon Codes
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Active coupon codes, multi-pack savings and free US shipping over ${freeShipping} — plus current pricing on our top picks. Enter one code at checkout; the best code for your cart is suggested automatically.
          </p>
        </div>
      </section>

      {/* Affiliate Disclosure */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="affiliate-disclosure text-sm text-gray-600 bg-white border border-[#E5E4E1] rounded-xl p-4">
          {affiliateDisclosure.short}
        </div>
      </div>

      {/* Current Deals */}
      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-extrabold text-gray-900 mb-6">Current Prices</h2>
          <div className="space-y-6">
            {products.map((product) => (
              <ProductDealCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Active coupons from admin settings */}
      {coupons.length > 0 && (
        <section className="pb-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl font-extrabold text-gray-900 mb-6">Active Coupon Codes</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {coupons.map((coupon) => (
                <div key={coupon.code} className="bg-white rounded-2xl border border-[#E5E4E1] p-5 flex items-start gap-3">
                  <Tag className="w-5 h-5 text-primary-600 mt-0.5 shrink-0" />
                  <div>
                    <p className="font-mono font-extrabold text-lg text-primary-700">{coupon.code}</p>
                    <p className="text-sm text-gray-600 mt-0.5">
                      {coupon.type === 'percentage'
                        ? `${Math.round(coupon.value * 100)}% off`
                        : `$${coupon.value.toFixed(2)} off`}
                      {coupon.minSubtotal ? ` orders of $${coupon.minSubtotal}+` : ''}
                    </p>
                    {coupon.description && <p className="text-xs text-gray-500 mt-1">{coupon.description}</p>}
                    {coupon.expiryDate && (
                      <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                        <Clock className="w-3 h-3" /> Expires {new Date(coupon.expiryDate).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
            <p className="text-xs text-gray-500 mt-3">Enter a code in the coupon field at checkout. One code per order.</p>
          </div>
        </section>
      )}

      {/* Ways to save */}
      <section className="py-12 bg-white border-y border-[#E5E4E1]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-extrabold text-gray-900 mb-8 text-center">Ways to Save</h2>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="card p-6 bg-[#F5F4F1] rounded-2xl">
              <h3 className="font-bold text-gray-900 mb-2">Free shipping over ${freeShipping}</h3>
              <p className="text-gray-600 text-sm">
                Orders of ${freeShipping} or more ship free within the contiguous US. Pairs of waste bags, liners, or filters are an easy way to reach the threshold.
              </p>
              <Link href="/shop" className="inline-flex items-center gap-1 text-sm font-bold text-primary-600 mt-3">
                Browse supplies <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="card p-6 bg-[#F5F4F1] rounded-2xl">
              <h3 className="font-bold text-gray-900 mb-2">Consumables cost less in multipacks</h3>
              <p className="text-gray-600 text-sm">
                Liners, carbon filters, and deodorizer refills are cheaper per unit in larger packs, and they are the items you will reorder most often.
              </p>
              <Link href="/shop" className="inline-flex items-center gap-1 text-sm font-bold text-primary-600 mt-3">
                Shop consumables <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="card p-6 bg-[#F5F4F1] rounded-2xl">
              <h3 className="font-bold text-gray-900 mb-2">Check the coupon field at checkout</h3>
              <p className="text-gray-600 text-sm">
                When we run a promotion, the code is listed on this page and in the site announcement bar. No code is ever required for free shipping.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="py-12">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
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
