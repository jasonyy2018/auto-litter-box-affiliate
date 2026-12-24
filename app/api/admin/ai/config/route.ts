import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { encrypt, decrypt, maskSecret } from '@/lib/encryption';
import { testOpenAiCredentials } from '@/lib/openai';

function authenticate(request: NextRequest): boolean {
    const authHeader = request.headers.get('Authorization');
    const token = authHeader?.replace('Bearer ', '');
    const adminPassword = process.env.ADMIN_PASSWORD;
    return !!adminPassword && !!token && token === adminPassword;
}

/**
 * GET /api/admin/ai/config — Retrieve current AI configuration (masked key)
 */
export async function GET(request: NextRequest) {
    if (!authenticate(request)) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const config = await prisma.paymentConfig.findUnique({
            where: { provider: 'openai' },
        });

        if (!config) {
            // Check env fallback
            const envKey = process.env.OPENAI_API_KEY;
            return NextResponse.json({
                success: true,
                configured: !!envKey,
                data: envKey ? {
                    baseUrl: process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1',
                    model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
                    apiKeyMasked: maskSecret(envKey),
                    source: 'env',
                    isActive: true,
                } : null,
            });
        }

        const rawKey = decrypt(config.clientSecret);
        return NextResponse.json({
            success: true,
            configured: true,
            data: {
                baseUrl: config.clientId || 'https://api.openai.com/v1',
                model: config.mode || 'gpt-4o-mini',
                apiKeyMasked: maskSecret(rawKey),
                source: 'database',
                isActive: config.isActive,
                lastVerified: config.lastVerified,
            },
        });
    } catch (error) {
        return NextResponse.json(
            { error: error instanceof Error ? error.message : 'Failed to load AI config' },
            { status: 500 }
        );
    }
}

/**
 * POST /api/admin/ai/config — Save custom OpenAI configuration
 */
export async function POST(request: NextRequest) {
    if (!authenticate(request)) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const body = await request.json();
        let { apiKey, baseUrl, model } = body;

        baseUrl = (baseUrl || 'https://api.openai.com/v1').trim();
        model = (model || 'gpt-4o-mini').trim();

        // If apiKey is empty and already configured, retain existing key
        let encryptedKey = '';
        if (!apiKey) {
            const existing = await prisma.paymentConfig.findUnique({ where: { provider: 'openai' } });
            if (!existing) {
                return NextResponse.json({ error: 'API Key is required' }, { status: 400 });
            }
            encryptedKey = existing.clientSecret;
            apiKey = decrypt(existing.clientSecret);
        } else {
            apiKey = apiKey.trim();
            encryptedKey = encrypt(apiKey);
        }

        // Test credentials
        const testResult = await testOpenAiCredentials(apiKey, baseUrl, model).catch(err => ({
            success: false,
            error: err.message,
        }));

        const isSuccess = 'success' in testResult && testResult.success;

        const saved = await prisma.paymentConfig.upsert({
            where: { provider: 'openai' },
            update: {
                clientId: baseUrl,
                clientSecret: encryptedKey,
                mode: model,
                isActive: isSuccess,
                lastVerified: isSuccess ? new Date() : null,
            },
            create: {
                provider: 'openai',
                clientId: baseUrl,
                clientSecret: encryptedKey,
                mode: model,
                isActive: isSuccess,
                lastVerified: isSuccess ? new Date() : null,
            },
        });

        return NextResponse.json({
            success: true,
            verified: isSuccess,
            message: isSuccess ? 'AI configuration saved and verified successfully!' : 'Saved, but connection test failed.',
            data: {
                baseUrl: saved.clientId,
                model: saved.mode,
                apiKeyMasked: maskSecret(apiKey),
                isActive: saved.isActive,
            },
        });
    } catch (error) {
        return NextResponse.json(
            { error: error instanceof Error ? error.message : 'Failed to save AI config' },
            { status: 500 }
        );
    }
}

/**
 * DELETE /api/admin/ai/config — Remove custom AI configuration
 */
export async function DELETE(request: NextRequest) {
    if (!authenticate(request)) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        await prisma.paymentConfig.delete({
            where: { provider: 'openai' },
        }).catch(() => {});

        return NextResponse.json({ success: true, message: 'AI configuration removed' });
    } catch (error) {
        return NextResponse.json(
            { error: error instanceof Error ? error.message : 'Failed to delete' },
            { status: 500 }
        );
    }
}
