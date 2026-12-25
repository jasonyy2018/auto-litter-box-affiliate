import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSettings } from '@/lib/settings';

export const dynamic = 'force-dynamic';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * POST /api/newsletter — subscribe an email address to the site newsletter.
 * Subscribers are stored in NewsletterSubscriber and listed in Admin → Site Settings.
 */
export async function POST(request: NextRequest) {
    try {
        const settings = await getSettings();
        if (!settings.newsletter.enabled) {
            return NextResponse.json({ success: false, error: 'Newsletter signup is currently disabled.' }, { status: 403 });
        }

        const body = await request.json().catch(() => ({}));
        const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
        const source = typeof body.source === 'string' ? body.source.trim().slice(0, 40) : 'footer';

        if (!email || email.length > 254 || !EMAIL_RE.test(email)) {
            return NextResponse.json({ success: false, error: 'Please enter a valid email address.' }, { status: 400 });
        }

        await prisma.newsletterSubscriber.upsert({
            where: { email },
            create: { email, source, isActive: true },
            update: { isActive: true, source },
        });

        return NextResponse.json({ success: true, message: settings.newsletter.successMessage });
    } catch (error) {
        console.error('Newsletter subscribe error:', error);
        return NextResponse.json(
            { success: false, error: 'Could not save your subscription right now. Please try again later.' },
            { status: 500 }
        );
    }
}
