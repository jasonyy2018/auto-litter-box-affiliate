import { prisma } from '@/lib/prisma';

export interface UnifiedBlogPost {
    id: string;
    slug: string;
    title: string;
    description: string;
    readTime: string;
    date: string;
    author: string;
    content: string | import('react').ReactNode;
    faqs: { question: string; answer: string }[];
}

/**
 * Gets published blog posts from the database (authored in the admin AI Studio).
 * Legacy hard-coded demo posts were retired so only reviewed content is published.
 */
export async function getAllUnifiedBlogs(): Promise<UnifiedBlogPost[]> {
    try {
        const dbBlogs = await prisma.blogPost.findMany({
            where: { published: true },
            orderBy: { publishedAt: 'desc' }
        });

        return dbBlogs.map((b: any) => ({
            ...b,
            date: b.publishedAt ? b.publishedAt.toLocaleDateString() : '',
            faqs: typeof b.faqs === 'string' ? JSON.parse(b.faqs) : (b.faqs as any),
            author: b.author || 'AutoLitterBox Pro',
            readTime: b.readTime || '5 min read',
        }));
    } catch {
        return [];
    }
}

export async function getUnifiedBlogBySlug(slug: string): Promise<UnifiedBlogPost | null> {
    try {
        const dbBlog = await prisma.blogPost.findUnique({ where: { slug } });
        if (dbBlog) {
            return {
                ...dbBlog,
                date: dbBlog.publishedAt ? dbBlog.publishedAt.toLocaleDateString() : '',
                faqs: typeof dbBlog.faqs === 'string' ? JSON.parse(dbBlog.faqs) : (dbBlog.faqs as any),
                author: dbBlog.author || 'AutoLitterBox Pro',
                readTime: dbBlog.readTime || '5 min read',
            };
        }
    } catch {
        // Database unavailable
    }

    return null;
}
