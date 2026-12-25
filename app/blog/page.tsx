import Link from 'next/link';
import { getAllUnifiedBlogs } from '@/lib/blogDb';
import { ArrowRight, Calendar, Clock, User } from 'lucide-react';
import { generateMetadata as generateSeoMetadata } from '@/lib/seo';

export const metadata = generateSeoMetadata({
    title: 'Blog - Litter Box Guides & Cat Care Notes',
    description: 'Practical guides and notes on automatic litter boxes, litter, odor control and cat care.',
    path: '/blog',
});

export default async function BlogIndexPage() {
    const posts = await getAllUnifiedBlogs();

    return (
        <div className="bg-surface-bg min-h-screen font-sans">
            {/* Hero */}
            <section className="bg-white py-20 px-6 border-b border-[#E5E4E1]">
                <div className="max-w-7xl mx-auto text-center">
                    <h1 className="text-5xl font-bold text-text-primary mb-6">Litter Box Guides &amp; Notes</h1>
                    <p className="text-xl text-text-secondary max-w-2xl mx-auto">Practical articles on choosing, setting up and living with an automatic litter box.</p>
                </div>
            </section>

            {/* Grid */}
            <section className="max-w-7xl mx-auto px-6 py-20">
                {posts.length === 0 && (
                    <div className="text-center py-16">
                        <p className="text-text-secondary text-lg mb-6">New articles are on the way. In the meantime, browse our buying guides.</p>
                        <Link href="/guides" className="inline-flex items-center gap-2 px-6 py-3 bg-primary-600 hover:bg-[#2D6A44] text-white font-bold rounded-xl">
                            Read Buying Guides <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>
                )}
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {posts.map((post) => (
                        <Link key={post.slug} href={`/blog/${post.slug}`} className="group bg-white rounded-[32px] p-8 border border-[#E5E4E1] hover:shadow-xl transition-all hover:-translate-y-1 flex flex-col">
                            <div className="mb-6">
                                <div className="flex items-center gap-2 text-[11px] font-bold text-primary-600 uppercase tracking-[2px] mb-3">
                                    <Clock className="w-3 h-3" />
                                    {post.readTime}
                                </div>
                                <h2 className="text-2xl font-bold text-text-primary group-hover:text-primary-600 transition-colors mb-3 leading-tight">{post.title}</h2>
                                <p className="text-text-secondary line-clamp-3 leading-relaxed">{post.description}</p>
                            </div>
                            <div className="mt-auto flex items-center justify-between pt-6 border-t border-gray-100">
                                <div className="flex items-center gap-2 text-xs font-bold text-text-muted">
                                    <Calendar className="w-4 h-4" />
                                    {post.date}
                                </div>
                                <div className="w-8 h-8 rounded-full bg-surface-bg flex items-center justify-center text-text-primary group-hover:bg-primary-600 group-hover:text-white transition-colors">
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
