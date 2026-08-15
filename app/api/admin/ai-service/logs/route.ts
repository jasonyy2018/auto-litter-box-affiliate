import { NextRequest, NextResponse } from 'next/server';
import { getAiChatLogs, clearAiChatLogs } from '@/lib/aiCustomerService';

export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const limit = parseInt(searchParams.get('limit') || '100', 10);
        const logs = await getAiChatLogs(limit);
        return NextResponse.json({ success: true, data: logs });
    } catch (error: any) {
        return NextResponse.json({ success: false, error: error?.message }, { status: 500 });
    }
}

export async function DELETE() {
    try {
        await clearAiChatLogs();
        return NextResponse.json({ success: true, message: 'Logs cleared successfully' });
    } catch (error: any) {
        return NextResponse.json({ success: false, error: error?.message }, { status: 500 });
    }
}
