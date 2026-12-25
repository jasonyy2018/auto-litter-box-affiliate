import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { User, Clock, ArrowRight, CheckCircle2, XCircle } from 'lucide-react';
import { generateMetadata as generateSeoMetadata } from '@/lib/seo';

import { getAllUnifiedBlogs, getUnifiedBlogBySlug } from '@/lib/blogDb';

export async function generateStaticParams() {
   const blogs = await getAllUnifiedBlogs();
   return blogs.map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
   const { slug } = await params;
   const post = await getUnifiedBlogBySlug(slug);
   if (!post) return {};

   return generateSeoMetadata({
      title: post.title,
      description: post.description,
      path: `/blog/${slug}`,
   });
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
   const { slug } = await params;
   const post = await getUnifiedBlogBySlug(slug);
   if (!post) notFound();

   return (
      <div className="bg-surface-bg min-h-screen font-sans">
         <section className="bg-white py-20 px-6 lg:px-[200px] border-b border-[#E5E4E1] animate-fade-in relative z-10">
            <div className="max-w-[1040px] mx-auto text-center flex flex-col items-center gap-8">
               <div className="inline-flex items-center px-4 py-2 bg-surface-bg rounded-full text-text-muted">
                  <span className="text-[14px] font-bold uppercase tracking-wider">Notes</span>
               </div>

               <h1 className="text-[52px] font-bold text-text-primary leading-[1.1] tracking-tight">
                  {post.title}
               </h1>

               <div className="flex flex-wrap items-center justify-center gap-12 text-[14px] font-bold text-text-muted mb-4">
                  <div className="flex items-center gap-3 text-text-primary">
                     <div className="w-[52px] h-[52px] rounded-full bg-surface-bg flex items-center justify-center text-primary-600 shadow-md border-4 border-white">
                        <User className="w-6 h-6" />
                     </div>
                     <div className="text-left">
                        <div className="text-[15px] font-bold text-text-primary">{post.author}</div>
                        <div className="text-[13px] text-text-muted font-medium leading-tight">BrightCycle</div>
                     </div>
                  </div>
                  <div className="flex items-center gap-2">
                     <Clock className="w-4.5 h-4.5" />
                     <span>{post.readTime}</span>
                  </div>
                  <div className="flex items-center gap-2">
                     <span>Updated:</span>
                     <span className="text-text-primary">{post.date}</span>
                  </div>
               </div>
            </div>
         </section>

         <div className="max-w-5xl mx-auto px-8 py-24">
            <div className="max-w-4xl mx-auto overflow-hidden markdown-body">
               {typeof post.content === 'string' ? (
                   <div dangerouslySetInnerHTML={{ __html: post.content }} />
               ) : (
                   post.content
               )}
            </div>

            <section className="mt-32 py-20 bg-[#0E1B14] rounded-[48px] text-center text-white px-8 relative overflow-hidden">
               <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-primary-300 mb-4 relative z-10">US-warehouse stock</p>
               <h2 className="text-3xl md:text-[44px] font-extrabold tracking-tight mb-6 relative z-10">Shop the essentials</h2>
               <p className="text-white/70 text-lg mb-10 font-medium max-w-xl mx-auto leading-relaxed relative z-10">Cleaning tablets, descalers and home care supplies — in stock in the US, shipped fast.</p>
               <div className="flex flex-wrap justify-center gap-4 relative z-10">
                  <Link href="/shop" className="px-10 py-4 bg-primary-500 hover:bg-primary-400 text-white font-bold rounded-full shadow-xl transition-all hover:-translate-y-0.5">
                     Browse the Shop
                  </Link>
                  <Link href="/deals" className="px-10 py-4 bg-white/10 hover:bg-white/15 text-white font-bold rounded-full transition-all border border-white/20">
                     See Deals &amp; Coupons
                  </Link>
               </div>
            </section>
         </div>
      </div>
   );
}
