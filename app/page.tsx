import { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight, Sparkles, Star, CheckCircle2, ShieldCheck,
  Truck, Zap, Flame, ShoppingBag, MoveRight
} from 'lucide-react';
import { getAllProducts } from '@/lib/products';
import { getVisibleProducts } from '@/lib/shopProducts';
import { generateMetadata as generateSeoMetadata } from '@/lib/seo';
import ProductCard from '@/components/ProductCard';
import ShopProductCard from '@/components/ShopProductCard';
import ComparisonTable from '@/components/ComparisonTable';
import FAQ from '@/components/FAQ';
import ALitterTrustBar from '@/components/ALitterTrustBar';
import VideoWithFallback from '@/components/VideoWithFallback';

export const metadata: Metadata = generateSeoMetadata({
  title: 'Best Automatic Litter Boxes 2026 - AutoLitter Verified Reviews & Shop',
  description: 'Never scoop cat litter again. Discover the best self-cleaning automatic litter boxes for multi-cat homes, large breeds, and small apartments with free 1-3 day US shipping.',
  path: '/',
});

const scenarios = [
  {
    icon: '🏠',
    title: 'Multi-Cat Homes',
    desc: 'Heavy-duty 2+ cat capacity with rapid auto-cycling & anti-jam sensors',
    href: '/best/for-multiple-cats',
    badge: 'Popular',
  },
  {
    icon: '🐈',
    title: 'Large Cats (Maine Coons)',
    desc: 'Extra-wide entry & spacious 65L+ globes for cats up to 25 lbs',
    href: '/best/for-large-cats',
    badge: 'Spacious',
  },
  {
    icon: '🏢',
    title: 'Apartments & Studios',
    desc: 'Whisper-quiet (<35dB) with active carbon & ozone odor elimination',
    href: '/best/for-small-apartments',
    badge: 'Odor Proof',
  },
  {
    icon: '💰',
    title: 'Budget Under $199',
    desc: 'Affordable self-cleaning reliability without high price tags',
    href: '/best/budget-friendly',
    badge: 'Best Value',
  },
  {
    icon: '🤖',
    title: 'Smart Health Care',
    desc: 'App health tracking, cat weight logs, and auto deodorizing',
    href: '/best/self-cleaning',
    badge: 'Smart Care',
  },
];

const faqs = [
  {
    question: 'How do automatic self-cleaning litter boxes actually work?',
    answer: 'Automatic litter boxes utilize intelligent weight sensors and infrared beams to detect when your cat enters and leaves the unit. After a preset safety delay (typically 3 to 15 minutes), the motorized drum rotates or a rake system sifts the litter, depositing waste clumps into a sealed, odor-trapping bottom drawer while preserving clean litter.',
  },
  {
    question: 'Are automatic litter boxes completely safe for kittens and small cats?',
    answer: 'All top-rated 2026 models feature multi-point anti-pinch safety sensors, microwave radar, and weight scales that automatically pause the cleaning cycle if a cat approaches or enters during rotation. For kittens under 3.5 lbs, we recommend keeping the unit in manual mode until they reach the required minimum weight.',
  },
  {
    question: 'How much money and time can an automatic litter box save me?',
    answer: 'Lab testing confirms automatic litter boxes save an average of 14 hours of manual scooping every month. Furthermore, because the precision sifting mechanisms only remove waste clumps without wasting clean granules, cat parents report saving $250 to $350 annually on cat litter refills.',
  },
  {
    question: 'How often does the waste drawer need to be emptied?',
    answer: 'For a single-cat household, the sealed carbon-filtered waste drawer holds 7 to 14 days worth of waste. In multi-cat households (2-3 cats), emptying every 3 to 5 days is recommended. The companion smartphone app alerts you whenever the bin is nearing full capacity.',
  },
  {
    question: 'What type of cat litter works best with self-cleaning boxes?',
    answer: 'High-quality fast-clumping clay litter, mixed tofu-bentonite litter, and fine grain mineral litters deliver the best performance. Lightweight plant-based non-clumping or large pellet litters may not sift properly through rotating grids.',
  },
];

export default async function HomePage() {
  const labProducts = getAllProducts().slice(0, 3);
  const shopProducts = (await getVisibleProducts()).slice(0, 8);

  return (
    <div className="bg-surface-bg font-sans min-h-screen">
      {/* ALitter Trust Signals Top Banner */}
      <ALitterTrustBar />

      {/* ========================================================================= */}
      {/* 1. HERO SECTION                                                           */}
      {/* ========================================================================= */}
      <section className="py-10 sm:py-16 lg:py-20 px-4 sm:px-6 lg:px-20 relative overflow-hidden bg-gradient-to-b from-white via-surface-bg to-surface-bg">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
          {/* Left Content */}
          <div className="flex flex-col items-start text-left">
            {/* Social proof rating pill */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-emerald-50 border border-emerald-200/80 rounded-full mb-5 shadow-2xs">
              <div className="flex text-amber-400">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-current text-amber-400" />
                ))}
              </div>
              <span className="text-[11px] sm:text-xs font-black text-emerald-950">
                4.9/5 Rating (12,800+ North American Cat Parents)
              </span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-[60px] font-black text-text-primary leading-[1.1] tracking-tight mb-5">
              Never Scoop Cat Litter Again.
            </h1>

            <p className="text-base sm:text-lg text-text-secondary leading-relaxed mb-7 font-medium max-w-[560px]">
              Eliminate daily odors and scooping chores forever. Save <strong className="text-primary-700 font-bold">$350+/year on litter</strong> with whisper-quiet, vet-tested self-cleaning pet technology.
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 mb-8 w-full sm:w-auto">
              <Link
                href="/quiz"
                className="inline-flex items-center justify-center gap-2 px-7 py-4 bg-primary-600 hover:bg-primary-500 text-white font-extrabold text-sm sm:text-base rounded-2xl transition-all shadow-lg hover:shadow-xl active:scale-95 text-center"
              >
                <Sparkles className="w-4 h-4 text-amber-300 animate-pulse" />
                <span>Find Your Cat&apos;s Match (30s Quiz)</span>
              </Link>
              <Link
                href="/shop"
                className="inline-flex items-center justify-center gap-2 px-7 py-4 bg-white hover:bg-gray-50 text-text-primary font-extrabold text-sm sm:text-base rounded-2xl transition-all border border-[#D1D0CD] shadow-2xs active:scale-95 text-center"
              >
                <ShoppingBag className="w-4 h-4 text-primary-600" />
                <span>Shop US Warehouse Deals</span>
              </Link>
            </div>

            {/* Trust Badges */}
            <div className="flex flex-wrap items-center gap-4 sm:gap-6 pt-3 border-t border-[#E5E4E1] w-full">
              <div className="flex items-center gap-1.5 text-text-secondary text-xs font-bold">
                <Truck className="w-4 h-4 text-emerald-600" />
                <span>1-3 Day US Express</span>
              </div>
              <div className="flex items-center gap-1.5 text-text-secondary text-xs font-bold">
                <ShieldCheck className="w-4 h-4 text-primary-600" />
                <span>30-Day In-Home Trial</span>
              </div>
              <div className="flex items-center gap-1.5 text-text-secondary text-xs font-bold">
                <Zap className="w-4 h-4 text-amber-500" />
                <span>Whisper-Quiet &lt;35dB</span>
              </div>
            </div>
          </div>

          {/* Right Showcase Video / Demo */}
          <div className="relative w-full">
            <div className="relative aspect-4/3 rounded-3xl sm:rounded-[36px] overflow-hidden shadow-2xl border-4 border-white bg-slate-900">
              <VideoWithFallback
                videoSrc="/videos/smart-litter-box-demo.mp4"
                fallbackSrc="https://oss-cf.cjdropshipping.com/product/2026/01/16/05/2ba585fa-1b3a-4d1d-af02-6edb2d516ff2_trans.jpeg"
                alt="Automatic self-cleaning litter box demonstration"
                className="w-full h-full object-cover"
              />
              {/* Floating Overlay Card */}
              <div className="absolute bottom-3 left-3 right-3 sm:bottom-4 sm:left-4 sm:right-4 p-3 bg-slate-950/85 backdrop-blur-md rounded-2xl border border-white/20 text-white flex items-center justify-between shadow-xl">
                <div className="flex items-center gap-2.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping shrink-0" />
                  <div>
                    <p className="text-xs font-extrabold">Auto-Sifting Cycle in Progress</p>
                    <p className="text-[10px] text-slate-300">Infrared Anti-Pinch Radar Active</p>
                  </div>
                </div>
                <span className="text-[10px] font-extrabold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 px-2 py-0.5 rounded-full uppercase">
                  Odor Sealed
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 2. SCENARIO QUICK HUB (MOBILE 2-COL / DESKTOP 5-COL)                       */}
      {/* ========================================================================= */}
      <section className="py-12 sm:py-16 px-4 sm:px-6 lg:px-20 bg-white border-y border-[#E5E4E1]">
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="text-center max-w-2xl mx-auto">
            <div className="inline-block px-3.5 py-1 bg-primary-100 text-primary-800 rounded-full text-xs font-extrabold uppercase tracking-wider mb-2">
              Tailored Cat Solutions
            </div>
            <h2 className="text-2xl sm:text-4xl font-black text-text-primary tracking-tight">
              Choose the Best Setup for Your Cat
            </h2>
            <p className="text-text-secondary text-xs sm:text-sm mt-1.5 font-medium">
              Every home is unique. Select your scenario for tailored recommendations and lab tests.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
            {scenarios.map((sc) => (
              <Link
                key={sc.title}
                href={sc.href}
                className="group p-4 sm:p-5 rounded-2xl sm:rounded-3xl bg-surface-bg hover:bg-white border border-[#E5E4E1] hover:border-primary-500 hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-2xl">{sc.icon}</span>
                    <span className="text-[9px] sm:text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-primary-50 text-primary-700 border border-primary-100">
                      {sc.badge}
                    </span>
                  </div>
                  <h3 className="font-extrabold text-xs sm:text-sm text-text-primary group-hover:text-primary-600 transition-colors line-clamp-1">
                    {sc.title}
                  </h3>
                  <p className="text-[11px] sm:text-xs text-text-muted mt-1 leading-relaxed line-clamp-2">
                    {sc.desc}
                  </p>
                </div>

                <div className="pt-3 mt-3 border-t border-gray-100 flex items-center text-[11px] font-bold text-primary-600 group-hover:translate-x-1 transition-transform">
                  <span>Explore Picks</span>
                  <MoveRight className="w-3 h-3 ml-1" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 3. TRENDING DIRECT-BUY SHOP PRODUCTS (2-COL MOBILE / 4-COL DESKTOP)       */}
      {/* ========================================================================= */}
      <section className="py-14 sm:py-20 px-4 sm:px-6 lg:px-20 bg-surface-bg">
        <div className="max-w-7xl mx-auto space-y-8 sm:space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1 px-3 py-1 bg-amber-100 text-amber-800 rounded-full text-xs font-extrabold uppercase tracking-wider mb-2">
                <Flame className="w-3.5 h-3.5 text-amber-600" /> Best Sellers in US Warehouse
              </div>
              <h2 className="text-2xl sm:text-4xl font-black text-text-primary tracking-tight">
                Top Rated Smart Cat Products
              </h2>
              <p className="text-text-secondary text-xs sm:text-sm mt-1 font-medium">
                In-stock items ready to ship in 1-3 business days across the United States.
              </p>
            </div>

            <Link
              href="/shop"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-white hover:bg-gray-50 text-primary-700 font-extrabold text-xs sm:text-sm rounded-xl border border-[#E5E4E1] shadow-2xs transition-all self-start sm:self-auto shrink-0"
            >
              <span>View All 300+ Products</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
            {shopProducts.map((product) => (
              <ShopProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 4. 30-SECOND INTERACTIVE QUIZ & SAVINGS BANNER                            */}
      {/* ========================================================================= */}
      <section className="py-12 sm:py-16 px-6 sm:px-12 bg-gradient-to-r from-emerald-900 via-primary-950 to-slate-900 text-white rounded-3xl my-6 max-w-7xl mx-auto shadow-2xl relative overflow-hidden">
        <div className="grid lg:grid-cols-12 gap-8 items-center relative z-10">
          <div className="lg:col-span-8 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 rounded-full text-xs font-bold text-amber-300 border border-white/10">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              Interactive Litter Box Finder
            </div>
            <h3 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
              Unsure Which Model Fits Your Cat Best?
            </h3>
            <p className="text-slate-300 text-xs sm:text-base leading-relaxed max-w-2xl font-medium">
              Take our 30-second interactive matching quiz. Tell us your cat count, weight, and budget, and our algorithm will calculate your exact annual litter savings and match the top 3 compatible boxes.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-1">
              <div className="flex items-center gap-1.5 text-xs text-slate-200">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Personalized Size Matching</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-slate-200">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Annual ROI Calculator ($350/yr)</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 flex flex-col items-center lg:items-end">
            <Link
              href="/quiz"
              className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-black text-sm sm:text-base rounded-2xl shadow-xl transition-all hover:scale-105 active:scale-95 text-center flex items-center justify-center gap-2"
            >
              <span>Start 30s Quiz Now</span>
              <ArrowRight className="w-4 h-4 text-slate-950" />
            </Link>
            <span className="text-[11px] text-slate-400 mt-2">Takes less than 30 seconds</span>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 5. LAB TESTED TOP PICKS (TOP 3 GOLD STANDARD MODELS)                      */}
      {/* ========================================================================= */}
      <section id="top-picks" className="py-14 sm:py-20 px-4 sm:px-6 lg:px-20 bg-white">
        <div className="max-w-7xl mx-auto space-y-10 sm:space-y-12">
          <div className="text-center max-w-2xl mx-auto">
            <div className="inline-block px-3.5 py-1 bg-white border border-[#E5E4E1] rounded-full text-xs font-bold text-text-primary uppercase tracking-wider mb-2 shadow-2xs">
              Lab Tested Recommendations
            </div>
            <h2 className="text-2xl sm:text-4xl font-black text-text-primary tracking-tight">
              Top 3 Gold Standard Models of 2026
            </h2>
            <p className="text-text-secondary text-xs sm:text-sm mt-1.5 font-medium">
              Tested over 6 continuous months in multi-cat households for odor seal, anti-stick drum coating, and cat behavioral acceptance.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            {labProducts.map((product) => (
              <ProductCard key={product.id} product={product} variant="vertical" />
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 6. SIDE-BY-SIDE FEATURE COMPARISON MATRIX (STICKY MOBILE TABLE)           */}
      {/* ========================================================================= */}
      <section className="py-14 sm:py-20 px-4 sm:px-6 lg:px-20 bg-surface-bg border-t border-[#E5E4E1]">
        <div className="max-w-7xl mx-auto space-y-8 sm:space-y-10">
          <div className="text-center max-w-2xl mx-auto">
            <div className="inline-block px-3.5 py-1 bg-surface-bg rounded-full text-xs font-bold text-text-muted uppercase tracking-wider mb-2">
              Side-by-Side Analysis
            </div>
            <h2 className="text-2xl sm:text-4xl font-black text-text-primary tracking-tight">
              Compare Specifications &amp; Lab Scores
            </h2>
            <p className="text-text-secondary text-xs sm:text-sm mt-1 font-medium">
              Noise levels, waste bin capacity, app connectivity, and anti-pinch safety ratings.
            </p>
          </div>

          <ComparisonTable products={labProducts} />
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 7. REAL CUSTOMER STORIES & REVIEWS                                       */}
      {/* ========================================================================= */}
      <section className="py-14 sm:py-20 px-4 sm:px-6 lg:px-20 bg-white border-t border-[#E5E4E1]">
        <div className="max-w-7xl mx-auto space-y-10 sm:space-y-12">
          <div className="text-center max-w-2xl mx-auto">
            <div className="inline-block px-3.5 py-1 bg-emerald-100 text-emerald-800 rounded-full text-xs font-bold uppercase tracking-wider mb-2">
              Verified Buyer Stories
            </div>
            <h2 className="text-2xl sm:text-4xl font-black text-text-primary tracking-tight">
              Real Cat Parents. Real Results.
            </h2>
            <p className="text-text-secondary text-xs sm:text-sm mt-1 font-medium">
              Here is what real owners say after switching from manual scooping to smart automated care.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            {[
              {
                name: 'Sarah M.',
                location: 'Austin, TX',
                breed: '2 Maine Coons (18 lbs & 21 lbs)',
                text: 'The Galaxy Smart Pro Max has completely changed our multi-cat apartment life. Odor is practically zero, and my huge 21lb boy hopped right in on day one. Worth every single penny!',
                model: 'Galaxy Smart Pro Max',
                rating: 5,
              },
              {
                name: 'Michael D.',
                location: 'Portland, OR',
                breed: 'Ragdoll & British Shorthair',
                text: 'Switched from a manual box 4 months ago. The app notifications for cat weight tracking gave us early notice when our senior cat was losing weight. Truly lifesaving tech.',
                model: 'Pura Max Pro Pod',
                rating: 5,
              },
              {
                name: 'Emily & David R.',
                location: 'Chicago, IL',
                breed: '3 Rescued Domestic Shorthairs',
                text: 'We used to scoop 3 times a day. Now we just pull the sealed trash bag once a week. We calculated we are saving almost $30 a month on wasted clay litter!',
                model: 'CatLink Smart Luxury',
                rating: 5,
              },
            ].map((t, idx) => (
              <div key={idx} className="bg-surface-bg p-6 sm:p-8 rounded-3xl border border-[#E5E4E1] flex flex-col justify-between hover:shadow-xl transition-all duration-300">
                <div className="space-y-3 sm:space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex text-amber-400">
                      {[...Array(t.rating)].map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-current text-amber-400" />
                      ))}
                    </div>
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Verified Buyer
                    </span>
                  </div>

                  <p className="text-text-secondary text-xs sm:text-sm leading-relaxed font-medium">
                    &ldquo;{t.text}&rdquo;
                  </p>
                </div>

                <div className="pt-4 sm:pt-6 mt-4 sm:mt-6 border-t border-gray-200/60 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-primary-700 rounded-full flex items-center justify-center text-white font-black text-xs">
                      {t.name[0]}
                    </div>
                    <div>
                      <p className="font-extrabold text-xs text-text-primary">{t.name}</p>
                      <p className="text-[10px] text-text-muted">{t.location}</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold text-primary-700 bg-primary-50 px-2 py-1 rounded-lg">
                    {t.model}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 8. FAQ SECTION WITH STRUCTURED DATA                                      */}
      {/* ========================================================================= */}
      <section id="faq" className="py-14 sm:py-20 px-4 sm:px-6 lg:px-20 bg-surface-bg border-t border-[#E5E4E1]">
        <div className="max-w-4xl mx-auto">
          <FAQ items={faqs} title="Frequently Asked Questions (Cat Parent FAQ)" />
        </div>
      </section>
    </div>
  );
}
