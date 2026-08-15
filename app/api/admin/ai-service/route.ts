import { NextRequest, NextResponse } from 'next/server';
import { getAiServiceConfig, saveAiServiceConfig } from '@/lib/aiCustomerService';

export async function GET() {
    try {
        const config = await getAiServiceConfig();
        return NextResponse.json({ success: true, data: config });
    } catch (error: any) {
        return NextResponse.json({ success: false, error: error?.message }, { status: 500 });
    }
}

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const updated = await saveAiServiceConfig(body);
        return NextResponse.json({ success: true, data: updated });
    } catch (error: any) {
        return NextResponse.json({ success: false, error: error?.message }, { status: 500 });
    }
}
