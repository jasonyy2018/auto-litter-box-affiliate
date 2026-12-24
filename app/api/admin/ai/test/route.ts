import { NextRequest, NextResponse } from 'next/server';
import { testOpenAiCredentials, getOpenAiConfig } from '@/lib/openai';

function authenticate(request: NextRequest): boolean {
    const authHeader = request.headers.get('Authorization');
    const token = authHeader?.replace('Bearer ', '');
    const adminPassword = process.env.ADMIN_PASSWORD;
    return !!adminPassword && !!token && token === adminPassword;
}

export async function POST(request: NextRequest) {
    if (!authenticate(request)) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const body = await request.json().catch(() => ({}));
        let { apiKey, baseUrl, model } = body;

        if (!apiKey) {
            const saved = await getOpenAiConfig();
            if (!saved) {
                return NextResponse.json({ error: 'No API Key provided or found in config' }, { status: 400 });
            }
            apiKey = saved.apiKey;
            baseUrl = baseUrl || saved.baseUrl;
            model = model || saved.model;
        }

        const result = await testOpenAiCredentials(
            apiKey,
            baseUrl || 'https://api.openai.com/v1',
            model || 'gpt-4o-mini'
        );

        return NextResponse.json({
            ...result,
            message: result.success ? `Connection verified! Latency: ${result.latencyMs}ms` : 'Test failed',
        });
    } catch (error) {
        return NextResponse.json(
            { error: error instanceof Error ? error.message : 'Connection test failed' },
            { status: 500 }
        );
    }
}
