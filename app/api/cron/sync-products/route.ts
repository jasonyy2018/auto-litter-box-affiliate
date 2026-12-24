import { NextRequest, NextResponse } from 'next/server';
import { maintainAndFill300Products } from '@/scripts/auto-maintain-300-products';

function isAuthorized(request: NextRequest): boolean {
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.replace('Bearer ', '');
    const adminPassword = process.env.ADMIN_PASSWORD;
    const cronSecret = process.env.CRON_SECRET;

    // Check against either admin password or cron secret
    if (token && ((adminPassword && token === adminPassword) || (cronSecret && token === cronSecret))) {
        return true;
    }

    // Also check query param ?secret=
    const { searchParams } = new URL(request.url);
    const querySecret = searchParams.get('secret');
    if (querySecret && ((adminPassword && querySecret === adminPassword) || (cronSecret && querySecret === cronSecret))) {
        return true;
    }

    return false;
}

/**
 * GET or POST /api/cron/sync-products
 * Daily maintenance endpoint: Checks status, supplements catalog to 300 active items.
 */
export async function GET(request: NextRequest) {
    if (!isAuthorized(request)) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const { searchParams } = new URL(request.url);
        const target = parseInt(searchParams.get('target') || '300', 10);

        const logs: string[] = [];
        const result = await maintainAndFill300Products({
            targetCount: target,
            onProgress: (msg) => logs.push(msg),
        });

        return NextResponse.json({
            success: true,
            message: `Catalog sync complete. Total: ${result.total}, Active: ${result.active}, Newly Added: ${result.added}`,
            data: result,
            logs: logs.slice(-20), // Return recent 20 log lines
        });
    } catch (error: any) {
        console.error('Cron product sync failed:', error);
        return NextResponse.json(
            { error: error?.message || 'Sync operation failed' },
            { status: 500 }
        );
    }
}

export async function POST(request: NextRequest) {
    return GET(request);
}
