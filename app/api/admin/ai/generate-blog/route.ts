import { NextRequest, NextResponse } from 'next/server';
import { generateSeoBlog } from '@/lib/openai';
import { prisma } from '@/lib/prisma';
import { submitToIndexNow } from '@/lib/indexnow';

function authenticate(request: NextRequest): boolean {
    const authHeader = request.headers.get('Authorization');
    const token = authHeader?.replace('Bearer ', '');
    const adminPassword = process.env.ADMIN_PASSWORD;
    return !!adminPassword && !!token && token === adminPassword;
}

export async function POST(request: NextRequest) {
    if (!authenticate(request)) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const body = await request.json();
        const { topic, keywords, tone, autoPublish } = body;

        if (!topic) {
            return NextResponse.json({ error: 'Topic is required' }, { status: 400 });
        }

        const blogData = await generateSeoBlog({
            topic,
            targetKeywords: keywords,
            tone,
        });

        let savedPost = null;
        if (autoPublish) {
            // Check slug uniqueness
            let finalSlug = blogData.slug;
            const existing = await prisma.blogPost.findUnique({ where: { slug: finalSlug } });
            if (existing) {
                finalSlug = `${finalSlug}-${Date.now().toString().slice(-4)}`;
            }

            savedPost = await prisma.blogPost.create({
                data: {
                    slug: finalSlug,
                    title: blogData.title,
                    description: blogData.excerpt,
                    content: blogData.content,
                    faqs: blogData.faqs as any,
                    author: 'AutoLitter Pro Team',
                    readTime: '6 min read',
                    published: true,
                },
            });

            // Trigger instant IndexNow submission
            submitToIndexNow(`/blog/${finalSlug}`).catch(() => {});
        }

        return NextResponse.json({
            success: true,
            data: blogData,
            savedPost,
            message: autoPublish ? 'Article generated and published to live blog!' : 'Article generated successfully!',
        });
    } catch (error) {
        return NextResponse.json(
            { error: error instanceof Error ? error.message : 'AI generation failed' },
            { status: 500 }
        );
    }
}
