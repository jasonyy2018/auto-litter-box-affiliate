import { NextRequest, NextResponse } from 'next/server';
import { processCustomerMessage, getAiServiceConfig } from '@/lib/aiCustomerService';

export async function GET() {
    try {
        const config = await getAiServiceConfig();
        return NextResponse.json({
            success: true,
            data: {
                enabled: config.enabled,
                botName: config.botName,
                avatarEmoji: config.avatarEmoji,
                welcomeGreeting: config.welcomeGreeting,
                suggestedQuestions: config.suggestedQuestions,
            },
        });
    } catch (error) {
        return NextResponse.json({ success: false, error: 'Failed to fetch config' }, { status: 500 });
    }
}

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { message, history = [], sessionId = 'anon', sourceUrl } = body;

        if (!message || typeof message !== 'string') {
            return NextResponse.json({ success: false, error: 'Message is required' }, { status: 400 });
        }

        const result = await processCustomerMessage(message, history, sessionId, sourceUrl);

        return NextResponse.json({
            success: true,
            data: {
                response: result.response,
            },
        });
    } catch (error: any) {
        console.error('AI chat endpoint error:', error);
        return NextResponse.json(
            { success: false, error: error?.message || 'Failed to process message' },
            { status: 500 }
        );
    }
}
