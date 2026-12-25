import { NextResponse } from 'next/server';
import { getPublicSettings } from '@/lib/settings';

export const dynamic = 'force-dynamic';

/**
 * GET /api/settings — public storefront settings (shipping rules, announcements,
 * active coupons, newsletter copy, analytics ids).
 */
export async function GET() {
    try {
        const settings = await getPublicSettings();
        return NextResponse.json({ success: true, data: settings });
    } catch (error) {
        console.error('Public settings error:', error);
        return NextResponse.json({ success: false, error: 'Failed to load settings' }, { status: 500 });
    }
}
