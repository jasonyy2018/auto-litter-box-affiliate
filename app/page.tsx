import { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight, Sparkles, ShieldCheck, Truck, ShoppingBag, PackageCheck, Tag, RotateCcw,
} from 'lucide-react';
import { getAllProducts } from '@/lib/products';
import { getVisibleProducts } from '@/lib/shopProducts';
import { getSettings } from '@/lib/settings';
import { generateMetadata as generateSeoMetadata, siteConfig } from '@/lib/seo';
import ProductCard from '@/components/ProductCard';
import ShopProductCard from '@/components/ShopProductCard';
import SafeImage from '@/components/SafeImage';
import FAQ from '@/components/FAQ';
import ALitterTrustBar from '@/components/ALitterTrustBar';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = generateSeoMetadata({
  title: 'Home & Appliance Care Essentials — Cleaning Tablets & Cat Litter Boxes',
  description:
    'Shop cleaning and descaling tablets for garbage disposals, washing machines and coffee machines — plus hand-picked US-warehouse cat litter boxes and enclosures. Free US shipping over $50, 30-day returns.',
  path: '/',
});

const CATEGORY_BLURBS: Record<string, string> = {
  'Appliance Care':
    'Effervescent cleaning and descaling tablets for garbage disposals, washing machines and coffee machines.',
  'Cat Litter Boxes & Enclosures':
    'Hooded litter boxes and wooden enclosure furniture — practical, US-stocked options for your cat.',
};

const scenarios = [
  { label: 'Multi-Cat Homes', href: '/best/for-multiple-cats' },
  { label: 'Large Cats (Maine Coons)', href: '/best/for-large-cats' },
  { label: 'Apartments & Studios', href: '/best/for-small-apartments' },
  { label: 'Budget Under $199', href: '/best/budget-friendly' },
  { label: 'Smart App Tracking', href: '/best/self-cleaning' },
];

export default async function HomePage() {
  const [settings, visibleProducts] = await Promise.all([getSettings(), getVisibleProducts()]);
  const labProducts = getAllProducts().slice(0, 3);

  const storeName = settings.store.name;
  const tagline = settings.store.tagline;
  const supportEmail = settings.store.supportEmail;
  const freeThreshold = settings.shipping.freeShippingThreshold;
  const returnDays = settings.trust.returnWindowDays;

  const now = new Date();
  const activeCoupons = settings.marketing.coupons
    .filter((c) => c.isActive && (!c.expiryDate || new Date(c.expiryDate) > now))
    .sort((a, b) => (a.minSubtotal ?? 0) - (b.minSubtotal ?? 0));
  const maxPercent = Math.max(0, ...activeCoupons.filter((c) => c.type === 'percentage').map((c) => c.value));

  const heroProduct = visibleProducts.find((p) => p.featured) || visibleProducts[0];

  // Group visible products by category (order: Appliance Care first, then by count).
  const categoryMap = new Map<string, { name: string; count: number; image: string }>();
  for (const p of visibleProducts) {
    const existing = categoryMap.get(p.category);
    if (existing) {
      existing.count += 1;
      if (!existing.image && p.images[0]) existing.image = p.images[0];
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

  return (
    <div className="bg-surface-bg font-sans min-h-screen">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(storeSchema) }} />

      {/* Trust Signals Bar (thresholds come from Admin → Site Settings) */}
      <ALitterTrustBar freeShippingThreshold={freeThreshold} returnWindowDays={returnDays} />

      {/* ========================================================================= */}
      {/* 1. STOREFRONT HERO                                                        */}
      {/* ========================================================================= */}
      <section className="py-10 sm:py-16 lg:py-20 px-4 sm:px-6 lg:px-20 relative overflow-hidden bg-gradient-to-b from-white via-surface-bg to-surface-bg">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
          {/* Left Content */}
          <div className="flex flex-col items-start text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-emerald-50 border border-emerald-200/80 rounded-full mb-5 shadow-2xs">
              <Truck className="w-3.5 h-3.5 text-emerald-700" />
              <span className="text-[11px] sm:text-xs font-black text-emerald-950">
                Ships from US warehouses · Free shipping over ${freeThreshold} · {returnDays}-day returns
              </span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-[60px] font-black text-text-primary leading-[1.08] tracking-tight mb-5">
              Cleaner appliances,<br />
              <span className="text-primary-600">less scrubbing.</span>
            </h1>

            <p className="text-base sm:text-lg text-text-secondary leading-relaxed mb-7 font-medium max-w-[560px]">
              Cleaning and descaling tablets for garbage disposals, washing machines and coffee machines — plus
              hand-picked cat litter boxes and enclosures. <strong className="text-text-primary font-bold">Every item is in stock in a US warehouse</strong> and ready to ship.
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 mb-8 w-full sm:w-auto">
              <Link
                href={`/shop?category=${encodeURIComponent('Appliance Care')}`}
                className="inline-flex items-center justify-center gap-2 px-7 py-4 bg-primary-600 hover:bg-primary-500 text-white font-extrabold text-sm sm:text-base rounded-2xl transition-all shadow-lg hover:shadow-xl active:scale-95 text-center"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Shop Appliance Care</span>
              </Link>
              <Link
                href="/shop"
                className="inline-flex items-center justify-center gap-2 px-7 py-4 bg-white hover:bg-gray-50 text-text-primary font-extrabold text-sm sm:text-base rounded-2xl transition-all border border-[#D1D0CD] shadow-2xs active:scale-95 text-center"
              >
                <span>Browse All Products</span>
                <ArrowRight className="w-4 h-4 text-primary-600" />
              </Link>
            </div>

            {/* Trust Badges */}
            <div className="flex flex-wrap items-center gap-4 sm:gap-6 pt-3 border-t border-[#E5E4E1] w-full">
              <div className="flex items-center gap-1.5 text-text-secondary text-xs font-bold">
                <Truck className="w-4 h-4 text-emerald-600" />
                <span>US Warehouse Shipping</span>
              </div>
              <div className="flex items-center gap-1.5 text-text-secondary text-xs font-bold">
                <ShieldCheck className="w-4 h-4 text-primary-600" />
                <span>{returnDays}-Day Returns</span>
              </div>
              <div className="flex items-center gap-1.5 text-text-secondary text-xs font-bold">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <span>
                  {maxPercent > 0 ? `Save up to ${Math.round(maxPercent * 100)}% on multi-packs` : `Free shipping over $${freeThreshold}`}
                </span>
              </div>
            </div>
          </div>

          {/* Right: Featured Product Showcase */}
          {heroProduct && (
            <div className="relative w-full max-w-xl mx-auto lg:mx-0 lg:justify-self-end">
              <div className="relative rounded-3xl sm:rounded-[36px] bg-white border border-[#E5E4E1] shadow-2xl overflow-hidden">
                <div className="absolute top-4 left-4 z-10 flex items-center gap-1.5 bg-slate-950/90 text-white text-[11px] font-extrabold px-3 py-1.5 rounded-full">
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  Featured in the US Warehouse
                </div>
                <div className="absolute top-4 right-4 z-10 bg-emerald-50 text-emerald-800 border border-emerald-200 text-[11px] font-extrabold px-3 py-1.5 rounded-full">
                  In Stock · Ships from US
                </div>
                <Link href={`/shop/${heroProduct.slug}`} className="block relative aspect-[4/3] bg-[#FBFBFA]">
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
                </Link>
                <div className="p-5 sm:p-6 flex items-center justify-between gap-4 border-t border-[#E5E4E1]">
                  <div className="min-w-0">
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-primary-700">{heroProduct.category}</p>
                    <p className="font-extrabold text-text-primary text-sm sm:text-base leading-snug mt-0.5 line-clamp-1">{heroProduct.name}</p>
                    <div className="flex items-baseline gap-2 mt-1">
                      <span className="text-xl font-black text-primary-700">${heroProduct.price.toFixed(2)}</span>
                      {heroProduct.originalPrice && heroProduct.originalPrice > heroProduct.price && (
                        <>
                          <span className="text-sm text-text-muted line-through">${heroProduct.originalPrice.toFixed(2)}</span>
                          <span className="text-[11px] font-black text-red-600 bg-red-50 px-1.5 py-0.5 rounded">
                            Save ${(heroProduct.originalPrice - heroProduct.price).toFixed(2)}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                  <Link
                    href={`/shop/${heroProduct.slug}`}
                    className="shrink-0 inline-flex items-center gap-1.5 px-4 sm:px-5 py-3 bg-primary-600 hover:bg-primary-500 text-white rounded-xl text-xs sm:text-sm font-extrabold transition-colors"
                  >
                    View
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 2. SHOP BY CATEGORY                                                       */}
      {/* ========================================================================= */}
      {categories.length > 0 && (
        <section className="py-12 sm:py-16 px-4 sm:px-6 lg:px-20 bg-white border-y border-[#E5E4E1]">
          <div className="max-w-7xl mx-auto space-y-8">
            <div className="text-center max-w-2xl mx-auto">
              <div className="inline-block px-3.5 py-1 bg-primary-100 text-primary-800 rounded-full text-xs font-extrabold uppercase tracking-wider mb-2">
                Shop by Category
              </div>
              <h2 className="text-2xl sm:text-4xl font-black text-text-primary tracking-tight">
                Stocked in the US, ready to ship
              </h2>
              <p className="text-text-secondary text-xs sm:text-sm mt-1.5 font-medium">
                Two focused ranges — everyday appliance care and practical cat essentials.
              </p>
            </div>

            <div className={`grid grid-cols-1 ${categories.length >= 3 ? 'md:grid-cols-3' : 'sm:grid-cols-2'} gap-4 sm:gap-6`}>
              {categories.map((cat) => (
                <Link
                  key={cat.name}
                  href={`/shop?category=${encodeURIComponent(cat.name)}`}
                  className="group flex items-center gap-4 sm:gap-6 p-4 sm:p-6 rounded-3xl bg-surface-bg hover:bg-white border border-[#E5E4E1] hover:border-primary-500 hover:shadow-xl transition-all duration-300"
                >
                  <div className="relative w-24 h-24 sm:w-32 sm:h-32 rounded-2xl bg-white border border-[#E5E4E1] overflow-hidden shrink-0">
                    {cat.image ? (
                      <SafeImage src={cat.image} alt={cat.name} fill className="object-contain p-2" sizes="128px" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-text-muted">
                        <ShoppingBag className="w-8 h-8" />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="inline-block text-[10px] font-extrabold uppercase tracking-wider text-primary-700 bg-primary-50 border border-primary-100 px-2 py-0.5 rounded-full">
                      {cat.count} {cat.count === 1 ? 'product' : 'products'} in stock
                    </span>
                    <h3 className="font-extrabold text-base sm:text-lg text-text-primary group-hover:text-primary-700 transition-colors mt-2">
                      {cat.name}
                    </h3>
                    <p className="text-[11px] sm:text-xs text-text-muted mt-1 leading-relaxed line-clamp-2">
                      {CATEGORY_BLURBS[cat.name] || 'More from our US warehouse.'}
                    </p>
                    <span className="inline-flex items-center gap-1 mt-2.5 text-[11px] sm:text-xs font-bold text-primary-600 group-hover:translate-x-1 transition-transform">
                      Shop {cat.name}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ========================================================================= */}
      {/* 3. FEATURED PRODUCTS                                                      */}
      {/* ========================================================================= */}
      {visibleProducts.length > 0 && (
        <section className="py-14 sm:py-20 px-4 sm:px-6 lg:px-20 bg-surface-bg">
          <div className="max-w-7xl mx-auto space-y-8 sm:space-y-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-1 px-3 py-1 bg-amber-100 text-amber-800 rounded-full text-xs font-extrabold uppercase tracking-wider mb-2">
                  <Sparkles className="w-3.5 h-3.5 text-amber-600" /> In Stock in the US Warehouse
                </div>
                <h2 className="text-2xl sm:text-4xl font-black text-text-primary tracking-tight">
                  Featured Products
                </h2>
                <p className="text-text-secondary text-xs sm:text-sm mt-1 font-medium">
                  In-stock items ready to ship across the United States.
                </p>
              </div>

              <Link
                href="/shop"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-white hover:bg-gray-50 text-primary-700 font-extrabold text-xs sm:text-sm rounded-xl border border-[#E5E4E1] shadow-2xs transition-all self-start sm:self-auto shrink-0"
              >
                <span>View All Products</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
              {visibleProducts.slice(0, 8).map((product) => (
                <ShopProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ========================================================================= */}
      {/* 4. BUNDLE & SAVE (driven by Admin → Site Settings coupons)                */}
      {/* ========================================================================= */}
      <section className="py-12 sm:py-16 px-4 sm:px-6 lg:px-20 bg-gradient-to-r from-emerald-50 via-white to-amber-50 border-y border-[#E5E4E1]">
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="text-center max-w-2xl mx-auto">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-100 text-emerald-800 rounded-full text-xs font-extrabold uppercase tracking-wider mb-2">
              <Tag className="w-3.5 h-3.5" /> Ways to Save
            </div>
            <h2 className="text-2xl sm:text-4xl font-black text-text-primary tracking-tight">
              Buy more, save more — no hoops
            </h2>
            <p className="text-text-secondary text-xs sm:text-sm mt-1.5 font-medium">
              Add the code at checkout. The best code for your cart is suggested automatically before you pay.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {activeCoupons.slice(0, 3).map((c) => (
              <div key={c.code} className="p-5 rounded-2xl bg-white border border-[#E5E4E1] shadow-2xs flex flex-col">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono font-black text-base text-primary-700 tracking-wide">{c.code}</span>
                  <span className="px-2.5 py-1 bg-amber-100 text-amber-900 rounded-lg text-xs font-black">
                    {c.type === 'percentage' ? `${Math.round(c.value * 100)}% OFF` : `$${c.value} OFF`}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-text-secondary mt-2.5 flex-1 leading-relaxed">
                  {c.description || (c.type === 'percentage' ? `${Math.round(c.value * 100)}% off your order` : `$${c.value} off your order`)}
                </p>
                <p className="text-[11px] text-text-muted mt-3 font-semibold">
                  {c.minSubtotal ? `Orders of $${c.minSubtotal}+` : 'No minimum order'}
                </p>
              </div>
            ))}
            <div className="p-5 rounded-2xl bg-slate-950 text-white border border-slate-800 shadow-2xs flex flex-col">
              <div className="flex items-center justify-between gap-2">
                <span className="font-black text-base tracking-wide text-emerald-300">FREE SHIPPING</span>
                <Truck className="w-5 h-5 text-emerald-300" />
              </div>
              <p className="text-xs sm:text-sm text-slate-300 mt-2.5 flex-1 leading-relaxed">
                Standard US shipping is on us — combine it with any coupon code.
              </p>
              <p className="text-[11px] text-slate-400 mt-3 font-semibold">
                Orders over ${freeThreshold}
              </p>
            </div>
          </div>

          <div className="text-center">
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
      <section className="py-14 sm:py-20 px-4 sm:px-6 lg:px-20 bg-white">
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="text-center max-w-2xl mx-auto">
            <div className="inline-block px-3.5 py-1 bg-emerald-100 text-emerald-800 rounded-full text-xs font-bold uppercase tracking-wider mb-2">
              Why {storeName}
            </div>
            <h2 className="text-2xl sm:text-4xl font-black text-text-primary tracking-tight">
              What you can count on with every order
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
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
                <div key={item.title} className="bg-surface-bg p-6 rounded-3xl border border-[#E5E4E1] flex flex-col">
                  <div className="w-11 h-11 rounded-2xl bg-primary-600 text-white flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-extrabold text-base text-text-primary mb-1.5">{item.title}</h3>
                  <p className="text-text-secondary text-sm leading-relaxed font-medium flex-1">{item.text}</p>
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
      {/* 6. CAT CORNER — reviews & buying tools (secondary to the storefront)      */}
      {/* ========================================================================= */}
      <section className="py-14 sm:py-20 px-4 sm:px-6 lg:px-20 bg-surface-bg border-t border-[#E5E4E1]">
        <div className="max-w-7xl mx-auto space-y-10 sm:space-y-12">
          <div className="text-center max-w-2xl mx-auto">
            <div className="inline-block px-3.5 py-1 bg-white border border-[#E5E4E1] rounded-full text-xs font-bold text-text-primary uppercase tracking-wider mb-2 shadow-2xs">
              Cat Corner
            </div>
            <h2 className="text-2xl sm:text-4xl font-black text-text-primary tracking-tight">
              Self-Cleaning Litter Box Reviews &amp; Buying Tools
            </h2>
            <p className="text-text-secondary text-xs sm:text-sm mt-1.5 font-medium">
              Our independent reviews cover the features that matter for real households — and the litter boxes and enclosures we stock in the US sit right beside them.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            {labProducts.map((product) => (
              <ProductCard key={product.id} product={product} variant="vertical" />
            ))}
          </div>

          <div className="flex flex-wrap justify-center gap-2">
            {scenarios.map((s) => (
              <Link
                key={s.href}
                href={s.href}
                className="px-4 py-2 bg-white hover:bg-primary-50 text-text-secondary hover:text-primary-700 border border-[#E5E4E1] hover:border-primary-300 rounded-full text-xs font-bold transition-colors"
              >
                {s.label}
              </Link>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row flex-wrap justify-center gap-3">
            <Link
              href="/quiz"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-primary-600 hover:bg-primary-500 text-white font-extrabold text-sm rounded-2xl transition-all shadow-md"
            >
              <Sparkles className="w-4 h-4 text-amber-300" />
              Take the 30-Second Litter Box Quiz
            </Link>
            <Link
              href="/compare"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-white hover:bg-gray-50 text-text-primary font-extrabold text-sm rounded-2xl border border-[#D1D0CD] transition-all"
            >
              Compare Specs Side-by-Side
            </Link>
            <Link
              href={`/shop?category=${encodeURIComponent('Cat Litter Boxes & Enclosures')}`}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-white hover:bg-gray-50 text-text-primary font-extrabold text-sm rounded-2xl border border-[#D1D0CD] transition-all"
            >
              Shop Cat Litter Boxes
              <ArrowRight className="w-4 h-4 text-primary-600" />
            </Link>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 7. STORE FAQ (with structured data)                                       */}
      {/* ========================================================================= */}
      <section id="faq" className="py-14 sm:py-20 px-4 sm:px-6 lg:px-20 bg-white border-t border-[#E5E4E1]">
        <div className="max-w-4xl mx-auto">
          <FAQ items={faqs} title="Frequently Asked Questions" />
          <div className="text-center">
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
