import { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight, Sparkles, ShieldCheck, Truck, ShoppingBag, PackageCheck, Tag, RotateCcw, Check,
} from 'lucide-react';
import { getVisibleProducts } from '@/lib/shopProducts';
import { getSettings } from '@/lib/settings';
import { generateMetadata as generateSeoMetadata, siteConfig } from '@/lib/seo';
import ShopProductCard from '@/components/ShopProductCard';
import SafeImage from '@/components/SafeImage';
import FAQ from '@/components/FAQ';
import ALitterTrustBar from '@/components/ALitterTrustBar';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = generateSeoMetadata({
  title: 'Home & Appliance Care Essentials — Cleaning Tablets & Descalers',
  description:
    'Shop cleaning and descaling tablets for garbage disposals, washing machines, coffee machines, kettles, dishwashers and ice makers — plus mop refills, tile cleaner and US-stocked cat litter boxes. Free US shipping over $50, 30-day returns.',
  path: '/',
});

const CATEGORY_BLURBS: Record<string, string> = {
  'Appliance Care':
    'Cleaning tablets and descalers for garbage disposals, washing machines, coffee machines, dishwashers, kettles and ice makers.',
  'Home Cleaning':
    'Microfiber spin-mop refills and a tile & grout cleaner for floors, kitchens and bathrooms.',
  'Cat Litter Boxes & Enclosures':
    'Hooded litter boxes with mats and scoops, plus a wooden enclosure that doubles as furniture.',
};

const CATEGORY_TAGLINES: Record<string, string> = {
  'Appliance Care': 'Tablets & descalers',
  'Home Cleaning': 'Mops & surface care',
  'Cat Litter Boxes & Enclosures': 'Boxes & enclosures',
};

export default async function HomePage() {
  const [settings, visibleProducts] = await Promise.all([getSettings(), getVisibleProducts()]);

  const storeName = settings.store.name;
  const tagline = settings.store.tagline;
  const supportEmail = settings.store.supportEmail;
  const freeThreshold = settings.shipping.freeShippingThreshold;
  const returnDays = settings.trust.returnWindowDays;

  const now = new Date();
  const activeCoupons = settings.marketing.coupons
    .filter((c) => c.isActive && (!c.expiryDate || new Date(c.expiryDate) > now))
    .sort((a, b) => (a.minSubtotal ?? 0) - (b.minSubtotal ?? 0));

  const heroProduct = visibleProducts.find((p) => p.featured) || visibleProducts[0];
  const secondaryProduct = visibleProducts.find((p) => p.id !== heroProduct?.id && p.featured) || visibleProducts[1];
  const catProducts = visibleProducts.filter((p) => p.category === 'Cat Litter Boxes & Enclosures');

  // Group visible products by category (Appliance Care first, then the rest in catalog order).
  const categoryMap = new Map<string, { name: string; count: number; image: string }>();
  for (const p of visibleProducts) {
    const existing = categoryMap.get(p.category);
    if (existing) {
      existing.count += 1;
    } else {
      categoryMap.set(p.category, { name: p.category, count: 1, image: p.images[0] || '' });
    }
  }
  const categories = Array.from(categoryMap.values()).sort((a, b) => {
    if (a.name === 'Appliance Care') return -1;
    if (b.name === 'Appliance Care') return 1;
    return b.count - a.count;
  });

  const couponSummary = activeCoupons
    .map((c) => `${c.code}${c.description ? ` (${c.description})` : ''}`)
    .join('; ');

  const faqs = [
    {
      question: 'Where do orders ship from?',
      answer: `Every listed product is stocked in and ships from a US warehouse. Orders are sent to the warehouse within 1–2 business days; most arrive 2–8 business days later depending on the item and carrier. The product page shows the current estimate for each item.`,
    },
    {
      question: 'How much is shipping?',
      answer: `Standard US shipping is free on orders over $${freeThreshold}. For orders under $${freeThreshold}, the exact cost is calculated for your ZIP code at checkout using live carrier rates and shown before you pay.`,
    },
    {
      question: 'How do coupon codes and multi-pack savings work?',
      answer: `${couponSummary ? `Current codes: ${couponSummary}. ` : ''}Enter one code in the “Coupon code” box at checkout before paying. The best code for your cart is suggested automatically, and free shipping on orders over $${freeThreshold} can be combined with a coupon.`,
    },
    {
      question: 'What happens when a product sells out?',
      answer: 'We re-check stock against every listed product each morning. When an item sells out it is hidden from the store instead of being sold on backorder — so anything you can add to your cart is in stock in the US.',
    },
    {
      question: 'Are these products safe for my appliances?',
      answer: 'Each product page lists what the cleaner is made for and how to use it. Always follow your appliance maker’s care guide and the product label — and never mix cleaners.',
    },
    {
      question: 'What is your return policy?',
      answer: `Every order is covered by a ${returnDays}-day return window from delivery. Unused items in their original packaging can be returned; damaged, defective or wrong items are replaced or refunded in full. See the Returns & Refunds page for details.`,
    },
    {
      question: 'How do I contact support?',
      answer: `Email ${supportEmail} with your order reference. We reply within one business day (Monday–Friday).`,
    },
  ];

  const storeSchema = {
    '@context': 'https://schema.org',
    '@type': 'OnlineStore',
    name: storeName,
    slogan: tagline,
    url: siteConfig.url,
    email: supportEmail,
    description: siteConfig.description,
    currenciesAccepted: settings.store.currency,
    paymentAccepted: 'PayPal, Credit Card, Debit Card',
  };

  const heroDiscount = heroProduct?.originalPrice && heroProduct.originalPrice > heroProduct.price
    ? Math.round(((heroProduct.originalPrice - heroProduct.price) / heroProduct.originalPrice) * 100)
    : 0;

  return (
    <div className="bg-[#FAF9F6] font-sans min-h-screen">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(storeSchema) }} />

      {/* ========================================================================= */}
      {/* 1. HERO                                                                   */}
      {/* ========================================================================= */}
      <section className="relative overflow-hidden bg-gradient-to-b from-white via-[#F7F6F2] to-[#F4F3EE]">
        {/* Decorative background */}
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="absolute -top-40 -right-24 w-[560px] h-[560px] rounded-full bg-[radial-gradient(closest-side,rgba(61,138,90,0.16),transparent)]" />
          <div className="absolute -bottom-48 -left-24 w-[480px] h-[480px] rounded-full bg-[radial-gradient(closest-side,rgba(230,180,80,0.12),transparent)]" />
          <div className="absolute inset-0 opacity-[0.35] [background-image:radial-gradient(rgba(20,40,30,0.10)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:linear-gradient(to_bottom,black,transparent_70%)]" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 lg:py-20 grid lg:grid-cols-[1.05fr_0.95fr] gap-10 lg:gap-14 items-center">
          {/* Left Content */}
          <div className="flex flex-col items-start text-left">
            <div className="inline-flex flex-wrap items-center gap-2 rounded-full bg-white border border-black/[0.07] pl-1.5 pr-3.5 py-1.5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] mb-6">
              <span className="bg-primary-600 text-white text-[10px] font-extrabold uppercase tracking-[0.12em] px-2.5 py-1 rounded-full">
                US stock
              </span>
              <span className="text-[11px] sm:text-xs font-semibold text-text-secondary">
                Ships in 1–2 business days · Free shipping over ${freeThreshold}
              </span>
            </div>

            <h1 className="text-[40px] leading-[1.04] sm:text-6xl lg:text-[66px] font-extrabold text-text-primary tracking-[-0.03em]">
              Cleaner appliances,<br />
              <span className="text-primary-600">less scrubbing.</span>
            </h1>

            <p className="mt-5 sm:mt-6 text-base sm:text-lg text-text-secondary leading-relaxed max-w-[560px]">
              Effervescent tablets and descalers for the machines you use every day — garbage disposals, washing
              machines, coffee makers, kettles, dishwashers and ice makers.{' '}
              <strong className="text-text-primary font-semibold">Every item is in stock in a US warehouse</strong> and
              ready to ship.
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto mt-7 sm:mt-8">
              <Link
                href={`/shop?category=${encodeURIComponent('Appliance Care')}`}
                className="inline-flex items-center justify-center gap-2 h-13 px-7 py-4 bg-primary-600 hover:bg-primary-700 text-white font-bold text-sm sm:text-[15px] rounded-full transition-all shadow-[0_14px_28px_-14px_rgba(22,101,52,0.7)] hover:shadow-[0_18px_34px_-14px_rgba(22,101,52,0.75)] active:scale-[0.98]"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Shop Appliance Care</span>
              </Link>
              <Link
                href="/shop"
                className="inline-flex items-center justify-center gap-2 h-13 px-7 py-4 bg-white hover:bg-[#FBFAF8] text-text-primary font-bold text-sm sm:text-[15px] rounded-full transition-all border border-black/[0.09] hover:border-primary-500/50 shadow-[0_1px_2px_rgba(0,0,0,0.04)] active:scale-[0.98]"
              >
                <span>Browse all {visibleProducts.length} products</span>
                <ArrowRight className="w-4 h-4 text-primary-600" />
              </Link>
            </div>

            {/* Inline assurances */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mt-7 text-xs font-semibold text-text-secondary">
              {[`Free US shipping over $${freeThreshold}`, `${returnDays}-day returns`, 'PayPal protected checkout'].map((t) => (
                <span key={t} className="inline-flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center">
                    <Check className="w-2.5 h-2.5" strokeWidth={3} />
                  </span>
                  {t}
                </span>
              ))}
            </div>
          </div>

          {/* Right: Featured Product Showcase */}
          {heroProduct && (
            <div className="relative w-full max-w-xl mx-auto lg:mx-0 lg:justify-self-end">
              {/* Backdrop card */}
              <div aria-hidden className="absolute inset-x-6 -bottom-3 top-8 rounded-[36px] bg-primary-600/10 rotate-[2.5deg]" />
              <div className="relative rounded-[28px] sm:rounded-[34px] bg-white border border-black/[0.06] shadow-[0_36px_70px_-36px_rgba(15,40,25,0.45)] overflow-hidden">
                <div className="absolute top-4 left-4 z-10 flex items-center gap-1.5 bg-amber-50/95 border border-amber-200 text-amber-900 text-[11px] font-extrabold px-3 py-1.5 rounded-full">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                  Best seller
                </div>
                <div className="absolute top-4 right-4 z-10 flex items-center gap-1.5 bg-white/90 backdrop-blur-sm border border-black/[0.06] text-text-primary text-[11px] font-bold px-3 py-1.5 rounded-full">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  In stock · Ships from US
                </div>

                <Link href={`/shop/${heroProduct.slug}`} className="block relative aspect-[4/3] bg-gradient-to-br from-[#F5F4F0] via-[#FAF9F6] to-white">
                  {heroProduct.images[0] ? (
                    <SafeImage
                      src={heroProduct.images[0]}
                      alt={heroProduct.name}
                      fill
                      className="object-contain p-6 sm:p-10"
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      priority
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-text-muted">
                      <ShoppingBag className="w-16 h-16" />
                    </div>
                  )}
                  {heroDiscount > 0 && (
                    <div className="absolute bottom-4 right-4 bg-white rounded-2xl border border-black/[0.06] shadow-lg px-4 py-2.5 text-right">
                      <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-primary-700">Save {heroDiscount}%</p>
                      <div className="flex items-baseline gap-1.5 justify-end">
                        <span className="text-xl font-extrabold text-text-primary tracking-tight">${heroProduct.price.toFixed(2)}</span>
                        <span className="text-xs text-text-muted line-through">${heroProduct.originalPrice!.toFixed(2)}</span>
                      </div>
                    </div>
                  )}
                </Link>

                <div className="p-5 sm:p-6 flex items-center justify-between gap-4 border-t border-black/[0.05]">
                  <div className="min-w-0">
                    <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-primary-700">{heroProduct.category}</p>
                    <p className="font-bold text-text-primary text-sm sm:text-base leading-snug mt-1 line-clamp-1">{heroProduct.name}</p>
                  </div>
                  <Link
                    href={`/shop/${heroProduct.slug}`}
                    className="shrink-0 inline-flex items-center gap-1.5 h-10 px-5 bg-[#0E1B14] hover:bg-primary-700 text-white rounded-full text-xs sm:text-sm font-bold transition-colors"
                  >
                    View
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>

              {/* Floating secondary product chip */}
              {secondaryProduct && (
                <Link
                  href={`/shop/${secondaryProduct.slug}`}
                  className="hidden sm:flex absolute -bottom-7 left-4 lg:-left-8 items-center gap-3 bg-white rounded-2xl border border-black/[0.07] shadow-[0_18px_36px_-18px_rgba(15,40,25,0.35)] p-2.5 pr-5 hover:-translate-y-0.5 transition-transform"
                >
                  <div className="relative w-14 h-14 rounded-xl bg-[#F5F4F0] overflow-hidden shrink-0">
                    {secondaryProduct.images[0] && (
                      <SafeImage src={secondaryProduct.images[0]} alt={secondaryProduct.name} fill className="object-contain p-1.5" sizes="56px" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-[9.5px] font-bold uppercase tracking-[0.12em] text-text-muted">{secondaryProduct.category}</p>
                    <p className="text-xs font-bold text-text-primary line-clamp-1 max-w-[170px]">{secondaryProduct.name}</p>
                    <p className="text-xs font-extrabold text-primary-700">${secondaryProduct.price.toFixed(2)}</p>
                  </div>
                </Link>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Trust signals (thresholds come from Admin → Site Settings) */}
      <ALitterTrustBar freeShippingThreshold={freeThreshold} returnWindowDays={returnDays} />

      {/* ========================================================================= */}
      {/* 2. SHOP BY CATEGORY                                                       */}
      {/* ========================================================================= */}
      {categories.length > 0 && (
        <section className="py-14 sm:py-20 px-4 sm:px-6 lg:px-8 bg-white">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-10">
              <div className="max-w-2xl">
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-primary-700 mb-2.5">Shop by category</p>
                <h2 className="text-2xl sm:text-4xl font-extrabold text-text-primary tracking-tight">
                  Focused ranges, stocked in the US
                </h2>
              </div>
              <p className="text-sm text-text-secondary max-w-sm sm:text-right">
                A tight edit of consumables that are easy to reorder — no endless catalog, no guesswork.
              </p>
            </div>

            <div className={`grid grid-cols-1 ${categories.length >= 3 ? 'md:grid-cols-3' : categories.length === 2 ? 'sm:grid-cols-2' : ''} gap-4 sm:gap-6`}>
              {categories.map((cat) => (
                <Link
                  key={cat.name}
                  href={`/shop?category=${encodeURIComponent(cat.name)}`}
                  className="group flex flex-col rounded-[28px] bg-[#F7F6F2] hover:bg-white border border-black/[0.05] hover:border-primary-500/30 hover:shadow-[0_24px_50px_-28px_rgba(22,101,52,0.35)] transition-all duration-300 overflow-hidden"
                >
                  <div className="relative aspect-[16/10] bg-gradient-to-br from-white via-[#FBFAF8] to-[#F1F0EB] overflow-hidden">
                    <span className="absolute top-4 left-4 z-10 bg-white/90 backdrop-blur-sm border border-black/[0.06] rounded-full px-3 py-1 text-[11px] font-bold text-text-primary">
                      {cat.count} {cat.count === 1 ? 'product' : 'products'}
                    </span>
                    {cat.image && (
                      <SafeImage
                        src={cat.image}
                        alt={cat.name}
                        fill
                        className="object-contain p-6 sm:p-8 transition-transform duration-500 group-hover:scale-[1.05]"
                        sizes="(max-width: 768px) 100vw, 33vw"
                      />
                    )}
                  </div>
                  <div className="p-5 sm:p-6 flex flex-col flex-1">
                    <span className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-primary-700">
                      {CATEGORY_TAGLINES[cat.name] || 'Shop'}
                    </span>
                    <h3 className="font-extrabold text-lg text-text-primary mt-1.5 group-hover:text-primary-700 transition-colors">
                      {cat.name}
                    </h3>
                    <p className="text-[13px] text-text-secondary mt-1.5 leading-relaxed line-clamp-2 flex-1">
                      {CATEGORY_BLURBS[cat.name] || 'More from our US warehouse.'}
                    </p>
                    <span className="inline-flex items-center gap-2 mt-4 text-[13px] font-bold text-text-primary group-hover:text-primary-700">
                      Explore range
                      <span className="w-7 h-7 rounded-full bg-white border border-black/[0.07] flex items-center justify-center transition-all group-hover:bg-primary-600 group-hover:border-primary-600 group-hover:text-white">
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ========================================================================= */}
      {/* 3. ALL IN-STOCK PRODUCTS                                                  */}
      {/* ========================================================================= */}
      {visibleProducts.length > 0 && (
        <section className="py-14 sm:py-20 px-4 sm:px-6 lg:px-8 bg-[#FAF9F6] border-y border-black/[0.05]">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-10">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-primary-700 mb-2.5 inline-flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  In stock now
                </p>
                <h2 className="text-2xl sm:text-4xl font-extrabold text-text-primary tracking-tight">
                  The full range
                </h2>
                <p className="text-sm text-text-secondary mt-1.5">
                  {visibleProducts.length} products in stock in US warehouses — every one ships within 1–2 business days.
                </p>
              </div>

              <Link
                href="/shop"
                className="inline-flex items-center gap-2 h-11 px-5 bg-white hover:bg-[#FBFAF8] text-text-primary font-bold text-xs sm:text-sm rounded-full border border-black/[0.08] hover:border-primary-500/50 transition-all self-start sm:self-auto shrink-0"
              >
                <span>Open the shop</span>
                <ArrowRight className="w-4 h-4 text-primary-600" />
              </Link>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-5">
              {visibleProducts.map((product) => (
                <ShopProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ========================================================================= */}
      {/* 4. BUNDLE & SAVE (driven by Admin → Site Settings coupons)                */}
      {/* ========================================================================= */}
      <section className="py-14 sm:py-20 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-10">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-primary-700 mb-2.5">Ways to save</p>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-text-primary tracking-tight">
              Buy more, save more — no hoops
            </h2>
            <p className="text-sm text-text-secondary mt-2 leading-relaxed">
              Add the code at checkout. The best code for your cart is suggested automatically before you pay.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {activeCoupons.slice(0, 3).map((c) => (
              <div key={c.code} className="relative p-5 sm:p-6 rounded-[24px] bg-[#FAF9F6] border border-dashed border-primary-300/80 flex flex-col">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono font-extrabold text-[17px] text-primary-700 tracking-wide">{c.code}</span>
                  <span className="px-2.5 py-1 bg-primary-600 text-white rounded-full text-[11px] font-extrabold tracking-wide">
                    {c.type === 'percentage' ? `${Math.round(c.value * 100)}% OFF` : `$${c.value} OFF`}
                  </span>
                </div>
                <p className="text-[13px] text-text-secondary mt-3 flex-1 leading-relaxed">
                  {c.description || (c.type === 'percentage' ? `${Math.round(c.value * 100)}% off your order` : `$${c.value} off your order`)}
                </p>
                <p className="text-[11px] text-text-muted mt-4 font-semibold">
                  {c.minSubtotal ? `Orders of $${c.minSubtotal}+` : 'No minimum order'}
                </p>
              </div>
            ))}
            <div className="p-5 sm:p-6 rounded-[24px] bg-[#0E1B14] text-white flex flex-col relative overflow-hidden">
              <div aria-hidden className="absolute -top-16 -right-16 w-44 h-44 rounded-full bg-emerald-400/20 blur-2xl" />
              <div className="relative flex items-center justify-between gap-2">
                <span className="font-extrabold text-[17px] tracking-wide text-emerald-300">FREE SHIPPING</span>
                <Truck className="w-5 h-5 text-emerald-300" />
              </div>
              <p className="relative text-[13px] text-emerald-50/80 mt-3 flex-1 leading-relaxed">
                Standard US shipping is on us — combine it with any coupon code.
              </p>
              <p className="relative text-[11px] text-emerald-200/70 mt-4 font-semibold">
                Orders over ${freeThreshold}
              </p>
            </div>
          </div>

          <div className="text-center mt-7">
            <Link
              href="/deals"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-primary-700 hover:text-primary-800"
            >
              See all current deals
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 5. WHY SHOP WITH US                                                       */}
      {/* ========================================================================= */}
      <section className="py-14 sm:py-20 px-4 sm:px-6 lg:px-8 bg-[#FAF9F6] border-y border-black/[0.05]">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-[0.85fr_1.15fr] gap-10 lg:gap-16 items-start">
          <div className="lg:sticky lg:top-28">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-primary-700 mb-2.5">Why {storeName}</p>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-text-primary tracking-tight leading-[1.1]">
              What you can count on with every order
            </h2>
            <p className="text-sm sm:text-[15px] text-text-secondary mt-4 leading-relaxed max-w-md">
              We keep the range small on purpose: a handful of genuinely useful consumables, bought in US stock, priced
              plainly and shipped fast.
            </p>
            <Link
              href="/about"
              className="inline-flex items-center gap-2 mt-6 h-11 px-5 rounded-full bg-[#0E1B14] hover:bg-primary-700 text-white text-xs sm:text-sm font-bold transition-colors"
            >
              How we choose products
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              {
                icon: PackageCheck,
                title: 'US stock, checked daily',
                text: 'A stock check runs against every listed product each morning. Sold-out items are hidden — never sold on backorder.',
                href: '/about',
                cta: 'How we choose products',
              },
              {
                icon: Tag,
                title: 'Straightforward savings',
                text: `Multi-pack codes up front and free shipping over $${freeThreshold}. No fake countdowns, no inflated list prices.`,
                href: '/deals',
                cta: 'View current deals',
              },
              {
                icon: ShieldCheck,
                title: 'Secure PayPal checkout',
                text: 'Pay with PayPal or major cards. Totals are recalculated on our server, and we never see or store card details.',
                href: '/faq',
                cta: 'Read the FAQ',
              },
              {
                icon: RotateCcw,
                title: `${returnDays}-day returns & real support`,
                text: `Email ${supportEmail} and a person replies within one business day. Damaged items are replaced or refunded.`,
                href: '/returns',
                cta: 'Returns & refunds',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="bg-white p-6 sm:p-7 rounded-[26px] border border-black/[0.06] flex flex-col shadow-[0_1px_2px_rgba(16,24,20,0.03)]">
                  <div className="w-11 h-11 rounded-2xl bg-primary-50 text-primary-700 border border-primary-100 flex items-center justify-center mb-5">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-extrabold text-base text-text-primary mb-1.5">{item.title}</h3>
                  <p className="text-text-secondary text-[13.5px] leading-relaxed flex-1">{item.text}</p>
                  <Link href={item.href} className="inline-flex items-center gap-1 mt-4 text-xs font-bold text-primary-700 hover:text-primary-800">
                    {item.cta}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 6. CAT RANGE — in-stock boxes & enclosures (real products only)           */}
      {/* ========================================================================= */}
      {catProducts.length > 0 && (
        <section className="py-14 sm:py-20 px-4 sm:px-6 lg:px-8 bg-white">
          <div className="max-w-7xl mx-auto rounded-[32px] bg-[#0E1B14] text-white p-5 sm:p-10 lg:p-12 relative overflow-hidden">
            <div aria-hidden className="pointer-events-none absolute -top-32 -right-24 w-[420px] h-[420px] rounded-full bg-[radial-gradient(closest-side,rgba(52,211,153,0.22),transparent)]" />
            <div className="relative flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
              <div className="max-w-xl">
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-300 mb-2.5">Also in stock</p>
                <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-[1.1]">
                  Cat litter boxes &amp; enclosures
                </h2>
                <p className="text-sm text-emerald-50/70 mt-3 leading-relaxed">
                  A small, practical range for cat households — hooded boxes with mats and scoops, and a wooden enclosure
                  that hides the tray in plain sight.
                </p>
              </div>
              <Link
                href={`/shop?category=${encodeURIComponent('Cat Litter Boxes & Enclosures')}`}
                className="inline-flex items-center gap-2 h-11 px-5 rounded-full bg-white hover:bg-emerald-50 text-[#0E1B14] text-xs sm:text-sm font-bold transition-colors self-start shrink-0"
              >
                Shop the cat range
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="relative grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
              {catProducts.map((product) => (
                <ShopProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ========================================================================= */}
      {/* 7. STORE FAQ (with structured data)                                       */}
      {/* ========================================================================= */}
      <section id="faq" className="py-14 sm:py-20 px-4 sm:px-6 lg:px-8 bg-[#FAF9F6] border-t border-black/[0.05]">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-8">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-primary-700 mb-2.5">Help center</p>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-text-primary tracking-tight">
              Frequently asked questions
            </h2>
          </div>
          <FAQ items={faqs} />
          <div className="text-center mt-6">
            <Link href="/faq" className="inline-flex items-center gap-1.5 text-sm font-bold text-primary-700 hover:text-primary-800">
              Visit the help center for more answers
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
