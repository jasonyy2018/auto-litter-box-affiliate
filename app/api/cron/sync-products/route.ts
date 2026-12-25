import { NextResponse } from 'next/server';

/**
 * GET/POST /api/cron/sync-products
 *
 * DISABLED. This endpoint used to auto-fill the catalog back up to 300 bulk pet
 * products from CJ Dropshipping, which conflicts with the curated storefront
 * catalog (Appliance Care + a small set of US-stocked cat products).
 *
 * US stock status is refreshed every morning by scripts/cj-stock-monitor.mjs,
 * which writes public/stock-status.json and hides out-of-stock items at runtime.
 */
export async function GET() {
    return NextResponse.json(
        {
            success: false,
            error: 'Catalog auto-fill is disabled. The storefront catalog is curated; use scripts/cj-stock-monitor.mjs to refresh US stock status.',
        },
        { status: 410 }
    );
}

export async function POST() {
    return GET();
}
