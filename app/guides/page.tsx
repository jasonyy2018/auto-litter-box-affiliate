import { Metadata } from 'next';
import Link from 'next/link';
import { BookOpen, ArrowRight, Clock } from 'lucide-react';
import { generateMetadata as generateSeoMetadata } from '@/lib/seo';
import Breadcrumb from '@/components/Breadcrumb';

export const metadata: Metadata = generateSeoMetadata({
   title: 'Cat Litter Box Buying Guides',
   description: 'Expert guides on choosing, comparing, and transitioning to an automatic litter box for your cat.',
   path: '/guides',
});

const guideList = [
   {
      slug: 'how-to-choose',
      title: 'How to Choose an Automatic Litter Box',
      description: 'Size, noise, safety features, and app integration — everything to check before you buy.',
      readTime: '10 min read',
   },
   {
      slug: 'automatic-vs-traditional',
      title: 'Automatic vs Traditional Litter Boxes',
      description: 'A realistic 10-year cost and lifestyle comparison between automatic and traditional boxes.',
      readTime: '7 min read',
   },
];

export default function GuidesIndexPage() {
   return (
      <div className="bg-[#F5F4F1] min-h-screen font-sans">
         <section className="bg-white py-10 sm:py-16 px-4 sm:px-6 lg:px-20 border-b border-[#E5E4E1]">
            <div className="max-w-5xl mx-auto">
               <Breadcrumb items={[
                  { label: 'Home', href: '/' },
                  { label: 'Guides' },
               ]} />
               <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#3D8A5A15] rounded-full mb-4">
                  <BookOpen className="w-4 h-4 text-[#3D8A5A]" />
                  <span className="text-xs font-bold text-[#3D8A5A] uppercase tracking-wider">Buyer&apos;s Guides</span>
               </div>
               <h1 className="text-3xl sm:text-5xl font-bold text-[#1A1918] leading-tight mb-4">
                  Cat Litter Box Buying Guides
               </h1>
               <p className="text-base sm:text-lg text-[#6D6C6A] max-w-2xl">
                  Practical, test-backed guides to help you pick the right litter box for your cat, your home, and your budget.
               </p>
            </div>
         </section>

         <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-20 py-10 sm:py-16">
            <div className="grid gap-6 md:grid-cols-2">
               {guideList.map((guide) => (
                  <Link
                     key={guide.slug}
                     href={`/guides/${guide.slug}`}
                     className="group bg-white rounded-2xl border border-[#E5E4E1] p-6 sm:p-8 hover:border-[#3D8A5A] hover:shadow-xl transition-all flex flex-col justify-between"
                  >
                     <div>
                        <div className="flex items-center gap-1.5 text-xs text-[#9C9B99] font-bold mb-3">
                           <Clock className="w-3.5 h-3.5" />
                           {guide.readTime}
                        </div>
                        <h2 className="text-xl font-bold text-[#1A1918] group-hover:text-[#3D8A5A] transition-colors mb-2">
                           {guide.title}
                        </h2>
                        <p className="text-sm text-[#6D6C6A] leading-relaxed">
                           {guide.description}
                        </p>
                     </div>
                     <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#3D8A5A] mt-6">
                        Read guide <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                     </span>
                  </Link>
               ))}
            </div>
         </section>
      </div>
   );
}
