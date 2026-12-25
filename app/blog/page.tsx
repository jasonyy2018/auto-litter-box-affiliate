import Link from 'next/link';
import { getAllUnifiedBlogs } from '@/lib/blogDb';
import { ArrowRight, Calendar, Clock } from 'lucide-react';
import { generateMetadata as generateSeoMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export const metadata = generateSeoMetadata({
    title: 'Notes — Appliance Care & Home Cleaning Tips',
    description: 'Practical notes on descaling kettles and coffee machines, cleaning dishwashers and washing machines, and keeping a home that runs cleaner for longer.',
    path: '/blog',
});

export default async function BlogIndexPage() {
    const posts = await getAllUnifiedBlogs();

    return (
        <div className="bg-white min-h-screen font-sans">
            {/* Hero */}
            <section className="relative overflow-hidden bg-gradient-to-b from-[#F4F7F2] via-[#FAFBF9] to-white border-b border-black/[0.06]">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 text-center">
                    <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-black/[0.06] text-[11px] font-bold uppercase tracking-[0.16em] text-primary-700 mb-5">
                        BrightCycle Notes
                    </span>
                    <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-text-primary mb-5">
                        A cleaner home, one routine at a time
                    </h1>
                    <p className="text-base sm:text-lg text-text-secondary max-w-2xl mx-auto">
                        Short, practical notes on appliance care and home cleaning — when to descale, how often to run a cleaning cycle, and which routine actually keeps things working.
                    </p>
                </div>
            </section>

            {/* Grid */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
                {posts.length === 0 && (
                    <div className="max-w-xl mx-auto text-center rounded-[28px] border border-black/[0.06] bg-[#FAF9F6] p-8 sm:p-12">
                        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-primary-700/80 mb-3">Coming soon</p>
                        <h2 className="text-xl sm:text-2xl font-extrabold text-text-primary mb-3">New notes are on the way</h2>
                        <p className="text-text-secondary text-sm sm:text-base mb-7">
                            In the meantime, every product page includes practical usage notes, and our full US-stocked range is a click away.
                        </p>
                        <Link
                            href="/shop"
                            className="inline-flex items-center gap-2 h-12 px-6 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-full shadow-[0_14px_28px_-14px_rgba(22,101,52,0.75)] transition-colors"
                        >
                            Browse the shop <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>
                )}
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-7">
                    {posts.map((post) => (
                        <Link key={post.slug} href={`/blog/${post.slug}`} className="group bg-white rounded-[26px] p-6 sm:p-8 border border-black/[0.07] hover:shadow-[0_24px_50px_-28px_rgba(14,27,20,0.35)] hover:-translate-y-1 transition-all flex flex-col">
                            <div className="mb-5">
                                <div className="flex items-center gap-1.5 text-[11px] font-bold text-primary-700/80 uppercase tracking-[0.14em] mb-3">
                                    <Clock className="w-3.5 h-3.5" />
                                    {post.readTime}
                                </div>
                                <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-text-primary group-hover:text-primary-700 transition-colors mb-3 leading-tight">{post.title}</h2>
                                <p className="text-text-secondary text-sm leading-relaxed line-clamp-3">{post.description}</p>
                            </div>
                            <div className="mt-auto flex items-center justify-between pt-5 border-t border-black/[0.06]">
                                <div className="flex items-center gap-1.5 text-xs font-semibold text-text-muted">
                                    <Calendar className="w-4 h-4" />
                                    {post.date}
                                </div>
                                <div className="w-9 h-9 rounded-full bg-[#F7F6F2] flex items-center justify-center text-text-primary group-hover:bg-[#0E1B14] group-hover:text-white transition-colors">
                                    <ArrowRight className="w-4 h-4" />
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            </section>
        </div>
    );
}
