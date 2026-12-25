import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

function isAuthorized(request: NextRequest): boolean {
    const authHeader = request.headers.get('Authorization');
    const token = authHeader?.replace('Bearer ', '');
    const adminPassword = process.env.ADMIN_PASSWORD;
    return !!adminPassword && !!token && token === adminPassword;
}

/**
 * GET /api/admin/newsletter — list newsletter subscribers (latest first).
 */
export async function GET(request: NextRequest) {
    if (!isAuthorized(request)) {
        return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const subscribers = await prisma.newsletterSubscriber.findMany({
            orderBy: { createdAt: 'desc' },
            take: 500,
        });
        return NextResponse.json({ success: true, data: subscribers, total: subscribers.length });
    } catch (error) {
        console.error('Admin newsletter GET error:', error);
        return NextResponse.json({ success: false, error: 'Failed to load subscribers' }, { status: 500 });
    }
}
