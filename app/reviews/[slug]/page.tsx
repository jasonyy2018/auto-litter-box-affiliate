import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, ShieldCheck, CheckCircle2, XCircle, Clock, Smartphone, Sparkles, Truck } from 'lucide-react';
import SafeImage from '@/components/SafeImage';
import StickyMobileBuyBar from '@/components/StickyMobileBuyBar';
import PriceAlertTrigger from '@/components/PriceAlertTrigger';
import { getProductBySlug, getAllProducts } from '@/lib/products';
import { generateMetadata as generateSeoMetadata, generateProductSchema, generateBreadcrumbSchema } from '@/lib/seo';
import Rating from '@/components/Rating';
import BuyButton from '@/components/BuyButton';
import FAQ from '@/components/FAQ';
import Breadcrumb from '@/components/Breadcrumb';
import SocialShareBar from '@/components/SocialShareBar';

export async function generateStaticParams() {
  const products = getAllProducts();
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) return {};

  const ogUrl = `/api/og?title=${encodeURIComponent(`${product.name} Review 2026`)}&subtitle=${encodeURIComponent(product.tagline)}&price=${product.price}&badge=${encodeURIComponent(product.badge || 'Review')}`;

  return generateSeoMetadata({
    title: `${product.name} Review 2026`,
    description: product.description,
    path: `/reviews/${product.slug}`,
    image: ogUrl,
    type: 'article',
  });
}

export default async function ReviewPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) notFound();

  const productSchema = generateProductSchema({
    name: product.name,
    description: product.description,
    image: product.image,
    price: product.price,
    brand: product.brand,
    sku: product.id,
    url: `https://alit.togomol.com/reviews/${product.slug}`,
  });

  const faqs = [
    {
      question: `Is the ${product.name} worth the investment?`,
      answer: `That depends on your household. The ${product.name} is a good fit if you want automatic sifting, app-based visit and weight logs, and a sealed waste drawer, and its price sits below the flagship brands. Read the pros and cons above to see whether the trade-offs work for you.`,
    },
    {
      question: `How many cats can use one ${product.name}?`,
      answer: `The ${product.name} is listed for ${product.specs.capacity.toLowerCase()}. If you have more cats than that, plan to empty the waste drawer more often.`,
    },
    {
      question: `What is the warranty coverage?`,
      answer: `It comes with a ${product.specs.warranty}. Keep your order number handy if you need to make a claim.`,
    },
  ];

  // Generate breadcrumb schema for SEO
  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: 'Home', url: '/' },
    { name: 'Top Picks', url: '/best' },
    { name: `${product.name} Review`, url: `/reviews/${product.slug}` },
  ]);

  return (
    <div className="bg-[#F5F4F1] min-h-screen font-sans overflow-x-hidden">
      {/* Schema Scripts */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      {/* Hero Section */}
      <section className="bg-white py-10 sm:py-16 lg:py-20 px-4 sm:px-6 lg:px-20 border-b border-[#E5E4E1] animate-fade-in relative z-10">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-8 lg:gap-16">
          <div className="flex-1 w-full">
            <Link href="/best" className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#9C9B99] hover:text-[#3D8A5A] transition-colors mb-4 sm:mb-6">
              <Breadcrumb items={[
                { label: 'Home', href: '/' },
                { label: 'Top Picks', href: '/best' },
              ]} />
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              back to top picks
            </Link>

            <div className="inline-flex items-center px-3 py-1 bg-[#C8F0D8] rounded-full mb-4 sm:mb-6">
              <span className="text-[11px] sm:text-xs font-bold text-[#3D8A5A] uppercase tracking-widest">{product.badge || 'Review'}</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-[56px] font-black text-[#1A1918] leading-[1.1] tracking-tight mb-4 sm:mb-6">
              {product.name} Review 2026
            </h1>

            <p className="text-base sm:text-xl text-[#6D6C6A] leading-relaxed mb-6 sm:mb-8 max-w-[580px] font-medium">
              {product.tagline}
            </p>

            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6 mb-6 sm:mb-8">
              <div className="bg-[#F5F4F1] p-4 sm:p-6 rounded-2xl sm:rounded-[32px] flex flex-col items-center text-center group hover:bg-white border-2 border-transparent hover:border-[#3D8A5A20] transition-all shadow-2xs">
                <div className="flex items-center gap-2 text-[#3D8A5A] mb-2">
                  <Truck className="w-5 h-5" />
                  <span className="text-sm sm:text-base font-black">US Stock</span>
                </div>
                <div className="text-[10px] sm:text-[11px] font-bold text-[#9C9B99] uppercase tracking-wider">Ships from US warehouse</div>
              </div>
              <div className="bg-[#F5F4F1] p-4 sm:p-6 rounded-2xl sm:rounded-[32px] flex flex-col items-center text-center group hover:bg-white border-2 border-transparent hover:border-[#3D8A5A20] transition-all shadow-2xs">
                <div className="text-2xl sm:text-4xl font-black text-[#1A1918] leading-none mb-1.5">${product.price}</div>
                {product.originalPrice && product.originalPrice > product.price ? (
                  <div className="px-2 py-0.5 bg-[#C8F0D8] text-[#3D8A5A] text-[9px] sm:text-[10px] font-bold uppercase rounded-md mb-1.5">Save ${Math.round(product.originalPrice - product.price)}</div>
                ) : (
                  <div className="px-2 py-0.5 bg-[#C8F0D8] text-[#3D8A5A] text-[9px] sm:text-[10px] font-bold uppercase rounded-md mb-1.5">US Stock</div>
                )}
                <div className="text-[10px] sm:text-[11px] font-bold text-[#9C9B99] uppercase tracking-wider">Current Price</div>
              </div>
              <div className="bg-[#F5F4F1] p-4 sm:p-6 rounded-2xl sm:rounded-[32px] flex flex-col items-center text-center group hover:bg-white border-2 border-transparent hover:border-[#3D8A5A20] transition-all shadow-2xs col-span-2 lg:col-span-1">
                <div className="text-xl sm:text-2xl font-black text-[#1A1918] leading-none mb-2">{product.specs.warranty}</div>
                <div className="text-[10px] sm:text-[11px] font-bold text-[#9C9B99] uppercase tracking-wider">Warranty</div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row flex-wrap gap-3 sm:gap-4 items-stretch sm:items-center">
              <BuyButton
                productSlug={product.slug}
                productName={product.name}
                price={product.price}
                image={product.image}
                className="w-full sm:w-auto px-8 py-4 text-base font-extrabold rounded-2xl shadow-xl"
                showTrustBadges={true}
              />
              <PriceAlertTrigger productName={product.name} productSlug={product.slug} price={product.price} />
              <Link
                href="#full-review"
                className="inline-flex items-center justify-center px-6 py-4 bg-white border border-[#D1D0CD] text-[#1A1918] font-bold text-sm rounded-2xl hover:bg-gray-50 transition-all active:scale-95 text-center"
              >
                Full Review
              </Link>
            </div>
          </div>

          <div className="flex-1 w-full max-w-[540px]">
            <div className="relative aspect-square bg-white rounded-3xl sm:rounded-[48px] p-6 sm:p-12 flex items-center justify-center border border-[#E5E4E1] shadow-xl overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-white to-[#F5F4F1] z-0" />
              <SafeImage
                src={product.image}
                alt={product.name}
                fill
                className="object-contain transform hover:scale-105 transition-transform duration-700 relative z-10 p-4"
                sizes="(max-width: 768px) 90vw, 540px"
                priority
              />
            </div>
          </div>
        </div>
      </section>

      {/* Quick Summary Section */}
      <section className="py-12 sm:py-20 px-4 sm:px-6 lg:px-20 bg-[#F5F4F1] relative z-10" id="full-review">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-10 sm:mb-14 gap-4">
            <div className="max-w-2xl">
              <div className="text-xs font-bold text-[#3D8A5A] uppercase tracking-wider mb-2">The Verdict</div>
              <h2 className="text-2xl sm:text-4xl font-black text-[#1A1918] leading-tight">Quick Performance Summary</h2>
            </div>
            <p className="text-xs sm:text-base text-[#6D6C6A] font-medium max-w-[400px]">
              A summary of the {product.name} based on its published specifications, listed features, and the trade-offs buyers should weigh.
            </p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
            {[
              { label: 'Odor Control', val: 'Excellent', icon: <Sparkles className="w-6 h-6 sm:w-8 sm:h-8" /> },
              { label: 'Safety System', val: 'Secure & Smart', icon: <ShieldCheck className="w-6 h-6 sm:w-8 sm:h-8" /> },
              { label: 'Maintenance', val: 'Very Easy', icon: <Clock className="w-6 h-6 sm:w-8 sm:h-8" /> },
              { label: 'App Experience', val: 'Smart App', icon: <Smartphone className="w-6 h-6 sm:w-8 sm:h-8" /> },
            ].map((item, i) => (
              <div key={i} className="bg-white p-5 sm:p-8 rounded-2xl sm:rounded-[32px] border border-[#E5E4E1] shadow-2xs hover:shadow-xl transition-all group">
                <div className="w-12 h-12 sm:w-14 sm:h-14 bg-[#F5F4F1] rounded-xl flex items-center justify-center text-[#3D8A5A] mb-4 group-hover:bg-[#3D8A5A] group-hover:text-white transition-all">
                  {item.icon}
                </div>
                <div className="text-[10px] sm:text-[11px] font-bold text-[#9C9B99] uppercase tracking-wider mb-1">{item.label}</div>
                <div className="text-base sm:text-xl font-black text-[#1A1918]">{item.val}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pros & Cons Section */}
      <section className="py-12 sm:py-16 px-4 sm:px-6 lg:px-20 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 gap-6 sm:gap-10">
            {/* Pros */}
            <div className="bg-emerald-50/60 p-6 sm:p-8 rounded-2xl sm:rounded-3xl border border-emerald-100">
              <h3 className="text-lg sm:text-xl font-black text-emerald-950 flex items-center gap-2 mb-4">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                What We Love (Pros)
              </h3>
              <ul className="space-y-3">
                {product.pros.map((pro, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs sm:text-sm text-emerald-900 font-medium leading-relaxed">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{pro}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Cons */}
            <div className="bg-rose-50/60 p-6 sm:p-8 rounded-2xl sm:rounded-3xl border border-rose-100">
              <h3 className="text-lg sm:text-xl font-black text-rose-950 flex items-center gap-2 mb-4">
                <XCircle className="w-5 h-5 text-rose-600" />
                Things to Consider (Cons)
              </h3>
              <ul className="space-y-3">
                {product.cons.map((con, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs sm:text-sm text-rose-900 font-medium leading-relaxed">
                    <XCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                    <span>{con}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Social Share & FAQ */}
      <section className="py-12 sm:py-16 px-4 sm:px-6 lg:px-20 bg-[#F5F4F1] border-t border-[#E5E4E1]">
        <div className="max-w-4xl mx-auto space-y-12">
          <SocialShareBar url={`https://alit.togomol.com/reviews/${product.slug}`} title={`${product.name} Review 2026`} />
          <p className="text-xs text-[#9C9B99] leading-relaxed">
            Disclosure: AutoLitterBox Pro sells this product directly and may earn a commission from links on this site. Specifications and prices are those listed at the time of writing and may change.
          </p>
          <FAQ items={faqs} title={`${product.name} - Frequently Asked Questions`} />
        </div>
      </section>

      {/* Sticky Mobile Buy Bar */}
      <StickyMobileBuyBar
        productSlug={product.slug}
        productName={product.name}
        price={product.price}
        image={product.image}
      />
    </div>
  );
}
