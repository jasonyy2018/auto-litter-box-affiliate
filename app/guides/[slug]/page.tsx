import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ArrowRight, Info, ShieldCheck, Zap } from 'lucide-react';
import { generateMetadata as generateSeoMetadata, generateBreadcrumbSchema } from '@/lib/seo';
import Breadcrumb from '@/components/Breadcrumb';

const guides: Record<string, {
   title: string;
   description: string;
   readTime: string;
   factors: string[];
   content: React.ReactNode;
}> = {
   'how-to-choose': {
      title: 'How to Choose an Automatic Litter Box',
      description: 'A comprehensive guide to help you select the perfect automatic litter box for your cat and home.',
      readTime: '10 min read',
      factors: ['Size & Capacity', 'Noise Level', 'Safety Features', 'App Integration'],
      content: (
         <div className="space-y-16">
            <section>
               <div className="flex items-center gap-4 mb-8">
                  <div className="w-10 h-10 bg-primary-600 text-white rounded-lg flex items-center justify-center font-bold text-xl">1</div>
                  <h2 className="text-2xl font-bold text-[#1A1918]">Size & Space Requirements</h2>
               </div>
               <p className="text-[#6D6C6A] leading-relaxed mb-6">
                  Automatic litter boxes are significantly larger than traditional ones. Before buying, measure your intended space and ensure there is a power outlet nearby.
               </p>
               <div className="grid md:grid-cols-3 gap-6">
                  <div className="bg-white p-6 rounded-xl border border-[#E5E4E1]">
                     <div className="text-xs font-bold text-[#9C9B99] uppercase mb-2">Small Cats</div>
                     <div className="font-bold text-[#1A1918]">Any Model</div>
                  </div>
                  <div className="bg-white p-6 rounded-xl border border-[#E5E4E1]">
                     <div className="text-xs font-bold text-[#9C9B99] uppercase mb-2">Medium Cats</div>
                     <div className="font-bold text-[#1A1918]">Aura Max</div>
                  </div>
                  <div className="bg-white p-6 rounded-xl border border-[#E5E4E1]">
                     <div className="text-xs font-bold text-[#9C9B99] uppercase mb-2">Large Cats</div>
                     <div className="font-bold text-[#3D8A5A]">Nebula Pro</div>
                  </div>
               </div>
            </section>

            <section className="bg-white p-10 rounded-[24px] border border-[#E5E4E1]">
               <div className="flex items-center gap-4 mb-8">
                  <div className="w-10 h-10 bg-primary-600 text-white rounded-lg flex items-center justify-center font-bold text-xl">2</div>
                  <h2 className="text-2xl font-bold text-[#1A1918]">Noise Level</h2>
               </div>
               <p className="text-[#6D6C6A] mb-8">If the box will be near your living or sleeping areas, noise is a critical factor.</p>
               <div className="grid md:grid-cols-2 gap-8">
                  <div className="flex items-start gap-4">
                     <div className="w-12 h-12 bg-[#F5F4F1] rounded-xl flex items-center justify-center text-primary-600 flex-shrink-0">
                        <Zap className="w-6 h-6" />
                     </div>
                     <div>
                        <h4 className="font-bold text-[#1A1918] mb-1">Ultra-Quiet</h4>
                        <p className="text-sm text-[#6D6C6A]">Look for models rated under 50 dB if the box sits near living or sleeping areas.</p>
                     </div>
                  </div>
                  <div className="flex items-start gap-4">
                     <div className="w-12 h-12 bg-[#F5F4F1] rounded-xl flex items-center justify-center text-primary-600 flex-shrink-0">
                        <Info className="w-6 h-6" />
                     </div>
                     <div>
                        <h4 className="font-bold text-[#1A1918] mb-1">Standard</h4>
                        <p className="text-sm text-[#6D6C6A]">Budget models can be noisier during the cycle.</p>
                     </div>
                  </div>
               </div>
            </section>

            <section>
               <div className="flex items-center gap-4 mb-8">
                  <div className="w-10 h-10 bg-primary-600 text-white rounded-lg flex items-center justify-center font-bold text-xl">3</div>
                  <h2 className="text-2xl font-bold text-[#1A1918]">Safety Features</h2>
               </div>
               <div className="grid md:grid-cols-3 gap-6 text-center">
                  <div className="p-8">
                     <ShieldCheck className="w-10 h-10 text-primary-600 mx-auto mb-4" />
                     <h4 className="font-bold text-[#1A1918] mb-2">Weight Sensors</h4>
                     <p className="text-xs text-[#6D6C6A]">Detects cat entry immediately.</p>
                  </div>
                  <div className="p-8">
                     <Zap className="w-10 h-10 text-primary-600 mx-auto mb-4" />
                     <h4 className="font-bold text-[#1A1918] mb-2">Infrared System</h4>
                     <p className="text-xs text-[#6D6C6A]">Stops if motion is detected.</p>
                  </div>
                  <div className="p-8">
                     <Info className="w-10 h-10 text-primary-600 mx-auto mb-4" />
                     <h4 className="font-bold text-[#1A1918] mb-2">Anti-Pinch</h4>
                     <p className="text-xs text-[#6D6C6A]">Physical safety overrides.</p>
                  </div>
               </div>
            </section>
         </div>
      ),
   },
   'automatic-vs-traditional': {
      title: 'Automatic vs Traditional Litter Boxes',
      description: 'Compare automatic and traditional litter boxes to determine which is right for you.',
      readTime: '7 min read',
      factors: ['Convenience', 'Upfront Cost', 'Odor Control', 'Long-Term Value'],
      content: (
         <div className="space-y-16">
            <section>
               <h2 className="text-2xl font-bold text-[#1A1918] mb-4">The Short Answer</h2>
               <p className="text-[#6D6C6A] leading-relaxed">
                  The debate between automatic and traditional litter boxes comes down to convenience vs. upfront cost.
                  Automatic boxes eliminate daily scooping and improve odor control, while traditional boxes stay
                  affordable and simple. Here is how the two compare over a full ownership lifecycle.
               </p>
            </section>

            <section className="grid md:grid-cols-2 gap-6">
               <div className="bg-white p-8 rounded-2xl border border-[#E5E4E1]">
                  <h3 className="text-lg font-bold text-[#3D8A5A] mb-4">Automatic Litter Box</h3>
                  <ul className="space-y-2 text-sm text-[#3D8A5A]">
                     <li>✓ No daily scooping</li>
                     <li>✓ Better odor control</li>
                     <li>✓ Health &amp; weight monitoring</li>
                     <li>✓ Cleaner for your cat</li>
                     <li>✓ Less litter waste</li>
                  </ul>
                  <ul className="space-y-2 text-sm text-[#B91C1C] mt-4 pt-4 border-t border-[#E5E4E1]">
                     <li>✗ Higher upfront cost ($400–$700)</li>
                     <li>✗ Larger footprint</li>
                     <li>✗ Requires power</li>
                     <li>✗ Adjustment period needed</li>
                  </ul>
               </div>
               <div className="bg-white p-8 rounded-2xl border border-[#E5E4E1]">
                  <h3 className="text-lg font-bold text-[#1A1918] mb-4">Traditional Litter Box</h3>
                  <ul className="space-y-2 text-sm text-[#3D8A5A]">
                     <li>✓ Low cost ($20–$50)</li>
                     <li>✓ Simple design</li>
                     <li>✓ No power needed</li>
                     <li>✓ Familiar to cats</li>
                  </ul>
                  <ul className="space-y-2 text-sm text-[#B91C1C] mt-4 pt-4 border-t border-[#E5E4E1]">
                     <li>✗ Daily scooping required</li>
                     <li>✗ Weaker odor control</li>
                     <li>✗ More litter tracked through the home</li>
                     <li>✗ No health insights</li>
                  </ul>
               </div>
            </section>

            <section>
               <h2 className="text-2xl font-bold text-[#1A1918] mb-6">Cost Comparison Over 10 Years</h2>
               <div className="overflow-x-auto bg-white rounded-2xl border border-[#E5E4E1]">
                  <table className="w-full text-sm text-left">
                     <thead className="bg-[#F5F4F1] text-[#1A1918]">
                        <tr>
                           <th className="p-4 font-bold">Factor</th>
                           <th className="p-4 font-bold">Automatic</th>
                           <th className="p-4 font-bold">Traditional</th>
                        </tr>
                     </thead>
                     <tbody className="text-[#6D6C6A]">
                        <tr className="border-t border-[#E5E4E1]"><td className="p-4">Initial Cost</td><td className="p-4">$600</td><td className="p-4">$30</td></tr>
                        <tr className="border-t border-[#E5E4E1]"><td className="p-4">Litter</td><td className="p-4">$1,800</td><td className="p-4">$2,400</td></tr>
                        <tr className="border-t border-[#E5E4E1]"><td className="p-4">Replacements</td><td className="p-4">$0</td><td className="p-4">$150</td></tr>
                        <tr className="border-t border-[#E5E4E1] font-bold text-[#1A1918]"><td className="p-4">Total</td><td className="p-4">$3,000</td><td className="p-4">$3,180</td></tr>
                     </tbody>
                  </table>
               </div>
               <p className="text-[#6D6C6A] mt-4 text-sm">Surprisingly similar — but an automatic box saves hours of scooping time.</p>
            </section>

            <section className="grid md:grid-cols-2 gap-6">
               <div className="bg-[#3D8A5A] text-white p-8 rounded-2xl">
                  <h3 className="text-lg font-bold mb-4">Choose Automatic If…</h3>
                  <ul className="space-y-2 text-sm">
                     <li>• You hate scooping</li>
                     <li>• You have multiple cats</li>
                     <li>• You travel frequently</li>
                     <li>• Odor control is a priority</li>
                  </ul>
               </div>
               <div className="bg-white p-8 rounded-2xl border border-[#E5E4E1]">
                  <h3 className="text-lg font-bold text-[#1A1918] mb-4">Choose Traditional If…</h3>
                  <ul className="space-y-2 text-sm text-[#6D6C6A]">
                     <li>• Budget is tight</li>
                     <li>• Your cat is anxious</li>
                     <li>• Space is limited</li>
                     <li>• You prefer simple solutions</li>
                  </ul>
               </div>
            </section>

            <section className="bg-white p-8 rounded-2xl border border-[#E5E4E1]">
               <h2 className="text-2xl font-bold text-[#1A1918] mb-3">Our Verdict</h2>
               <p className="text-[#6D6C6A] leading-relaxed">
                  For most cat owners, automatic litter boxes are worth the investment. If you want to compare our
                  recommended models side by side, read our{' '}
                  <Link href="/compare" className="text-[#3D8A5A] font-bold underline">comparison guide</Link>{' '}
                  or try the <Link href="/quiz" className="text-[#3D8A5A] font-bold underline">30-second finder quiz</Link>.
               </p>
            </section>
         </div>
      ),
   },
};

export async function generateStaticParams() {
   return Object.keys(guides).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
   const { slug } = await params;
   const guide = guides[slug];
   if (!guide) return {};

   return generateSeoMetadata({
      title: guide.title,
      description: guide.description,
      path: `/guides/${slug}`,
   });
}

export default async function GuidePage({ params }: { params: Promise<{ slug: string }> }) {
   const { slug } = await params;
   const guide = guides[slug];
   if (!guide) notFound();

   const breadcrumbSchema = generateBreadcrumbSchema([
      { name: 'Home', url: '/' },
      { name: 'Guides', url: '/guides' },
      { name: guide.title, url: `/guides/${slug}` },
   ]);

   return (
      <div className="bg-[#F5F4F1] min-h-screen font-sans">
         <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
         />
         {/* Hero Section */}
         <section className="bg-white py-10 sm:py-[80px] px-4 sm:px-6 lg:px-20 animate-fade-in border-b border-[#E5E4E1] relative z-10">
            <div className="max-w-4xl mx-auto text-center flex flex-col items-center gap-6 sm:gap-8">
               <div className="w-full text-left max-w-3xl">
                  <Breadcrumb items={[
                     { label: 'Home', href: '/' },
                     { label: 'Guides', href: '/guides' },
                     { label: guide.title },
                  ]} />
               </div>
               <div className="inline-flex items-center px-4 py-2 bg-[#3D8A5A15] rounded-full">
                  <span className="text-xs sm:text-sm font-bold text-[#3D8A5A] uppercase tracking-wider">Buyer&apos;s Guide 2026</span>
               </div>

               <h1 className="text-3xl sm:text-5xl lg:text-[52px] font-bold text-[#1A1918] leading-[1.1] tracking-tight">
                  {guide.title}
               </h1>

               <p className="text-base sm:text-xl text-[#6D6C6A] max-w-2xl font-normal leading-relaxed">
                  {guide.description}
               </p>

               <div className="flex items-center gap-4 mt-4">
                  <div className="w-[52px] h-[52px] bg-[#D89575] rounded-full flex items-center justify-center text-white font-bold text-[18px] shadow-md border-4 border-white">
                     MT
                  </div>
                  <div className="text-left">
                     <div className="text-[15px] font-bold text-[#1A1918]">Written by Michael Torres</div>
                     <div className="text-[13px] text-[#9C9B99] font-medium leading-tight">Cat behaviorist &amp; product expert · {guide.readTime}</div>
                  </div>
               </div>
            </div>
         </section>

         <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 py-10 sm:py-16 px-4 sm:px-6 lg:px-20">
            {/* Sidebar - Quick Info */}
            <aside className="hidden lg:block lg:col-span-3">
               <div className="sticky top-[120px] bg-white rounded-2xl p-8 border border-[#E5E4E1]">
                  <h3 className="text-[14px] font-bold text-[#1A1918] uppercase tracking-widest mb-6 border-b border-gray-100 pb-4">Key Factors</h3>
                  <ul className="space-y-4 text-[15px] font-medium text-[#6D6C6A]">
                     {guide.factors.map((factor) => (
                        <li key={factor} className="flex items-center gap-2">
                           <div className="w-1.5 h-1.5 rounded-full bg-[#3D8A5A]" />
                           {factor}
                        </li>
                     ))}
                  </ul>
               </div>
            </aside>

            {/* Content */}
            <div className="lg:col-span-9 min-w-0">
               <div className="animate-fade-in-up">
                  {guide.content}
               </div>

               <section className="mt-16 bg-[#3D8A5A] rounded-2xl sm:rounded-[32px] p-8 sm:p-12 text-center text-white shadow-xl">
                  <h2 className="text-2xl sm:text-[36px] font-bold mb-6">Ready to Find Your Match?</h2>
                  <p className="text-base sm:text-[18px] opacity-90 mb-8 sm:mb-10 max-w-xl mx-auto">
                     Compare three models across specs, features and price for 2026.
                  </p>
                  <Link
                     href="/best"
                     className="inline-flex items-center gap-3 px-8 sm:px-10 py-4 sm:py-5 bg-white text-[#3D8A5A] font-bold rounded-2xl hover:bg-gray-50 transition-all shadow-xl active:scale-95"
                  >
                     See Our Top Picks
                     <ArrowRight className="w-6 h-6" />
                  </Link>
               </section>
            </div>
         </div>
      </div>
   );
}
