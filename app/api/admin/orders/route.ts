import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

function checkAuth(request: NextRequest): boolean {
    const authHeader = request.headers.get('authorization');
    if (!authHeader) return false;
    const password = authHeader.replace('Bearer ', '');
    return password === process.env.ADMIN_PASSWORD;
}

// GET — list all orders
export async function GET(request: NextRequest) {
    if (!checkAuth(request)) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const orders = await prisma.order.findMany({
            include: { user: true, items: true },
            orderBy: { createdAt: 'desc' },
        });
        return NextResponse.json({ success: true, data: orders });
    } catch (error) {
        console.error('Fetch orders error:', error);
        return NextResponse.json({ error: 'Failed to fetch orders' }, { status: 500 });
    }
}

// PUT — update order status & tracking info
export async function PUT(request: NextRequest) {
    if (!checkAuth(request)) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const body = await request.json();
        const { id, status, trackingNumber, carrier } = body;

        if (!id) {
            return NextResponse.json({ error: 'Order ID is required' }, { status: 400 });
        }

        const existing = await prisma.order.findUnique({ where: { id } });
        if (!existing) {
            return NextResponse.json({ error: 'Order not found' }, { status: 404 });
        }

        const currentAddress = (existing.shippingAddress as any) || {};
        const updatedAddress = {
            ...currentAddress,
            ...(trackingNumber !== undefined ? { trackingNumber } : {}),
            ...(carrier !== undefined ? { carrier } : {}),
        };

        const updatedOrder = await prisma.order.update({
            where: { id },
            data: {
                ...(status ? { status } : {}),
                shippingAddress: updatedAddress,
            },
            include: { user: true, items: true },
        });

        return NextResponse.json({ success: true, data: updatedOrder });
    } catch (error) {
        console.error('Update order error:', error);
        return NextResponse.json({ error: 'Failed to update order' }, { status: 500 });
    }
}
