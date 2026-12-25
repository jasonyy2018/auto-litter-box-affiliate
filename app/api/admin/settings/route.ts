import { NextRequest, NextResponse } from 'next/server';
import { getSettings, saveSettings } from '@/lib/settings';

export const dynamic = 'force-dynamic';

function isAuthorized(request: NextRequest): boolean {
    const authHeader = request.headers.get('Authorization');
    const token = authHeader?.replace('Bearer ', '');
    const adminPassword = process.env.ADMIN_PASSWORD;
    return !!adminPassword && !!token && token === adminPassword;
}

/**
 * GET /api/admin/settings — full site settings for the admin settings page.
 */
export async function GET(request: NextRequest) {
    if (!isAuthorized(request)) {
        return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const settings = await getSettings();
        return NextResponse.json({ success: true, data: settings });
    } catch (error) {
        console.error('Admin settings GET error:', error);
        return NextResponse.json({ success: false, error: 'Failed to load settings' }, { status: 500 });
    }
}

/**
 * PUT /api/admin/settings — save site settings (merged with defaults & validated).
 */
export async function PUT(request: NextRequest) {
    if (!isAuthorized(request)) {
        return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const body = await request.json();
        const data = body?.data ?? body;
        if (!data || typeof data !== 'object') {
            return NextResponse.json({ success: false, error: 'Invalid settings payload' }, { status: 400 });
        }

        const saved = await saveSettings(data);
        return NextResponse.json({ success: true, message: 'Settings saved', data: saved });
    } catch (error) {
        console.error('Admin settings PUT error:', error);
        return NextResponse.json(
            { success: false, error: error instanceof Error ? error.message : 'Failed to save settings' },
            { status: 500 }
        );
    }
}
