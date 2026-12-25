import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { prisma } from '@/lib/prisma';
import { getAllShopProducts, getVisibleProducts } from '@/lib/shopProducts';

export const dynamic = 'force-dynamic';

function isAuthorized(request: NextRequest): boolean {
    const authHeader = request.headers.get('authorization') || '';
    const token = authHeader.replace(/^Bearer\s+/i, '').trim();
    const adminPassword = process.env.ADMIN_PASSWORD;
    return !!token && !!adminPassword && token === adminPassword;
}

interface StockStatusFile {
    generatedAt?: string;
    checked?: number;
    inStock?: number;
    low?: number;
    outOfStock?: number;
    errors?: number;
    outOfStockList?: string[];
    lowStockList?: { id?: string; productId?: string; usStock?: number; name?: string }[];
    products?: Record<string, { inStock?: boolean; usStock?: number; low?: boolean }>;
}

function readStockStatus() {
    try {
        const file = path.join(process.cwd(), 'public', 'stock-status.json');
        if (!fs.existsSync(file)) return null;
        const raw = JSON.parse(fs.readFileSync(file, 'utf-8')) as StockStatusFile;
        const products = raw.products || {};
        const entries = Object.entries(products);
        const inStock = typeof raw.inStock === 'number'
            ? raw.inStock
            : entries.filter(([, v]) => v?.inStock).length;
        const outOfStock = typeof raw.outOfStock === 'number'
            ? raw.outOfStock
            : entries.filter(([, v]) => !v?.inStock).length;
        const low = typeof raw.low === 'number'
            ? raw.low
            : entries.filter(([, v]) => v?.inStock && v?.low).length;
        const lowStock = entries
            .filter(([, v]) => v?.inStock && v?.low)
            .map(([id, v]) => ({ id, usStock: typeof v.usStock === 'number' ? v.usStock : null }))
            .slice(0, 20);
        return {
            generatedAt: raw.generatedAt || null,
            checked: typeof raw.checked === 'number' ? raw.checked : entries.length,
            inStock,
            low,
            outOfStock,
            errors: typeof raw.errors === 'number' ? raw.errors : 0,
            lowStock,
        };
    } catch (e) {
        console.warn('[admin/stats] stock-status.json unreadable:', e instanceof Error ? e.message : e);
        return null;
    }
}

/**
 * GET /api/admin/stats — business KPIs for the admin dashboard:
 * revenue / orders / AOV, newsletter subscribers, catalog visibility and the
 * latest US stock-monitor run (public/stock-status.json).
 */
export async function GET(request: NextRequest) {
    if (!isAuthorized(request)) {
        return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const since30 = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
        const paidStatuses = ['PAID', 'PROCESSING', 'SHIPPED', 'DELIVERED'] as const;

        const [
            orderCount,
            paidCount,
            paidAgg,
            paid30Agg,
            orders30,
            recentOrders,
            subscriberCount,
            subscribers30,
            latestSubscribers,
        ] = await Promise.all([
            prisma.order.count(),
            prisma.order.count({ where: { status: { in: [...paidStatuses] } } }),
            prisma.order.aggregate({
                _sum: { totalAmount: true },
                where: { status: { in: [...paidStatuses] } },
            }),
            prisma.order.aggregate({
                _sum: { totalAmount: true },
                _count: { _all: true },
                where: { status: { in: [...paidStatuses] }, createdAt: { gte: since30 } },
            }),
            prisma.order.count({ where: { createdAt: { gte: since30 } } }),
            prisma.order.findMany({
                orderBy: { createdAt: 'desc' },
                take: 5,
                select: {
                    id: true,
                    customerEmail: true,
                    customerName: true,
                    totalAmount: true,
                    currency: true,
                    status: true,
                    paymentMethod: true,
                    createdAt: true,
                },
            }),
            prisma.newsletterSubscriber.count(),
            prisma.newsletterSubscriber.count({ where: { createdAt: { gte: since30 } } }),
            prisma.newsletterSubscriber.findMany({
                orderBy: { createdAt: 'desc' },
                take: 5,
                select: { email: true, source: true, createdAt: true },
            }),
        ]);

        const revenue = Number(paidAgg._sum.totalAmount || 0);
        const revenue30 = Number(paid30Agg._sum.totalAmount || 0);
        const paidCount30 = paid30Agg._count._all || 0;

        const allProducts = await getAllShopProducts();
        const visibleProducts = await getVisibleProducts();
        const activeVisible = visibleProducts.filter((p) => p.cjStatus !== 'discontinued');
        const categoryCounts: Record<string, number> = {};
        for (const p of activeVisible) {
            categoryCounts[p.category] = (categoryCounts[p.category] || 0) + 1;
        }

        const stockRaw = readStockStatus();
        const nameById = new Map(allProducts.map((p) => [p.id, p.name]));
        const stock = stockRaw
            ? {
                ...stockRaw,
                lowStock: stockRaw.lowStock
                    .map((s) => ({ id: s.id, name: nameById.get(s.id) || s.id, usStock: s.usStock }))
                    .filter((s) => s.usStock !== null)
                    .slice(0, 5),
            }
            : null;

        return NextResponse.json({
            success: true,
            data: {
                orders: {
                    total: orderCount,
                    paid: paidCount,
                    revenue: Math.round(revenue * 100) / 100,
                    revenue30: Math.round(revenue30 * 100) / 100,
                    orders30,
                    paid30: paidCount30,
                    avgOrderValue: paidCount > 0 ? Math.round((revenue / paidCount) * 100) / 100 : 0,
                    recent: recentOrders,
                },
                subscribers: {
                    total: subscriberCount,
                    last30: subscribers30,
                    latest: latestSubscribers,
                },
                catalog: {
                    total: allProducts.length,
                    visible: activeVisible.length,
                    hidden: Math.max(0, allProducts.length - activeVisible.length),
                    featured: activeVisible.filter((p) => p.featured).length,
                    categoryCounts,
                },
                stock,
            },
        });
    } catch (error) {
        console.error('[admin/stats] error:', error);
        return NextResponse.json(
            { success: false, error: error instanceof Error ? error.message : 'Failed to load stats' },
            { status: 500 }
        );
    }
}
