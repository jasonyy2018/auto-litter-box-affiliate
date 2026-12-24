import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
    return NextResponse.json(
        {
            status: 'ok',
            service: 'autolitterbox-pro',
            timestamp: new Date().toISOString(),
            uptime: Math.round(process.uptime()),
        },
        { headers: { 'Cache-Control': 'no-store' } }
    );
}
