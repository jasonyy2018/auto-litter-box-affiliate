/**
 * OpenAI / Compatible LLM Client Service
 * Supports official OpenAI API and any custom OpenAI-compatible endpoints
 * (e.g. OpenRouter, Azure OpenAI, OneAPI, DeepSeek, Cloudflare AI Gateway).
 */

import { prisma } from './prisma';
import { decrypt, maskSecret } from './encryption';

export interface OpenAiConfig {
    apiKey: string;
    baseUrl: string;
    model: string;
    isActive: boolean;
    lastVerified?: string | null;
}

/**
 * Get active OpenAI configuration from DB with environment fallback
 */
export async function getOpenAiConfig(): Promise<OpenAiConfig | null> {
    try {
        const config = await prisma.paymentConfig.findUnique({
            where: { provider: 'openai' },
        });

        if (config && config.clientSecret) {
            const rawApiKey = decrypt(config.clientSecret);
            return {
                apiKey: rawApiKey,
                baseUrl: config.clientId || 'https://api.openai.com/v1',
                model: config.mode || 'gpt-4o-mini',
                isActive: config.isActive,
                lastVerified: config.lastVerified?.toISOString() || null,
            };
        }
    } catch {
        // Fallback to env
    }

    if (process.env.OPENAI_API_KEY) {
        return {
            apiKey: process.env.OPENAI_API_KEY,
            baseUrl: process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1',
            model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
            isActive: true,
            lastVerified: null,
        };
    }

    return null;
}

/**
 * Make an authenticated completion call to OpenAI-compatible endpoint
 */
export async function callOpenAiChat(messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>, options?: {
    temperature?: number;
    jsonMode?: boolean;
    customConfig?: { apiKey: string; baseUrl: string; model: string };
}): Promise<string> {
    const config = options?.customConfig || (await getOpenAiConfig());

    if (!config || !config.apiKey) {
        throw new Error('OpenAI API Key is not configured. Please configure it in Admin Settings.');
    }

    const cleanBaseUrl = config.baseUrl.replace(/\/+$/, '');
    const endpoint = `${cleanBaseUrl}/chat/completions`;

    const body: Record<string, any> = {
        model: config.model || 'gpt-4o-mini',
        messages,
        temperature: options?.temperature ?? 0.7,
    };

    if (options?.jsonMode) {
        body.response_format = { type: 'json_object' };
    }

    const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${config.apiKey}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
    });

    if (!res.ok) {
        const errorData = await res.json().catch(() => ({ error: { message: res.statusText } }));
        throw new Error(`OpenAI API error (${res.status}): ${errorData?.error?.message || errorData?.message || res.statusText}`);
    }

    const data = await res.json();
    return data.choices?.[0]?.message?.content?.trim() || '';
}

/**
 * Test custom OpenAI credentials
 */
export async function testOpenAiCredentials(apiKey: string, baseUrl: string = 'https://api.openai.com/v1', model: string = 'gpt-4o-mini') {
    const startTime = Date.now();
    const result = await callOpenAiChat([
        { role: 'user', content: 'Respond with exactly the word "CONNECTED" in all caps.' }
    ], {
        temperature: 0.1,
        customConfig: { apiKey, baseUrl, model },
    });
    const latency = Date.now() - startTime;

    return {
        success: result.includes('CONNECTED') || result.length > 0,
        response: result,
        latencyMs: latency,
    };
}

/**
 * Generate full SEO Blog Article
 */
export async function generateSeoBlog(params: {
    topic: string;
    targetKeywords?: string;
    tone?: string;
}): Promise<{
    title: string;
    slug: string;
    excerpt: string;
    content: string;
    faqs: Array<{ question: string; answer: string }>;
    seoTitle: string;
    seoDescription: string;
    tags: string[];
}> {
    const systemPrompt = `You are a world-class home care and appliance care specialist and e-commerce SEO content creator for "BrightCycle" (https://alit.togomol.com).
Your goal is to write authoritative, deeply engaging, and conversion-optimized articles on home and appliance care (washing machines, coffee machines, garbage disposals, descaling and cleaning routines) and, where relevant, cat litter boxes and enclosures.

Format your entire response as a valid JSON object matching this schema:
{
  "title": "Compelling, high-CTR article title (e.g. Is the Litter-Robot 4 Worth It for Multiple Cats? (2026 In-Depth Analysis))",
  "slug": "url-friendly-slug",
  "excerpt": "Engaging 2-sentence summary hook",
  "content": "Full markdown formatted article with # H2, ## H3 headings, bold key takeaways, bulleted lists, practical maintenance tips, and natural mentions of the product categories we carry. Min 800 words.",
  "faqs": [
    {"question": "FAQ Question 1", "answer": "Detailed answer 1"},
    {"question": "FAQ Question 2", "answer": "Detailed answer 2"},
    {"question": "FAQ Question 3", "answer": "Detailed answer 3"}
  ],
  "seoTitle": "SEO Title under 60 chars",
  "seoDescription": "Meta description under 155 chars with call to action",
  "tags": ["appliance-care", "how-to", "cleaning", "home-care"]
}`;

    const userPrompt = `Topic: "${params.topic}"
Target Keywords: "${params.targetKeywords || 'appliance care, cleaning tablets, descaling'}"
Tone: "${params.tone || 'Expert, informative, empathetic, engaging'}"

Generate a complete, publish-ready SEO blog post in JSON format.`;

    const rawResponse = await callOpenAiChat([
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
    ], {
        temperature: 0.7,
        jsonMode: true,
    });

    return JSON.parse(rawResponse);
}

/**
 * Rewrite Product Title & Description for US E-Commerce
 */
export async function rewriteProductCopy(params: {
    name: string;
    rawDescription: string;
    category?: string;
}): Promise<{
    title: string;
    shortDescription: string;
    description: string;
    highlights: string[];
    tags: string[];
}> {
    const systemPrompt = `You are an elite Amazon / Shopify US e-commerce copywriter specializing in home and appliance care essentials.
Transform rough supplier/factory product descriptions into polished, high-converting American retail copy.

Return a valid JSON object matching:
{
  "title": "Clean, punchy, keyword-optimized US product title",
  "shortDescription": "2-sentence compelling product hook",
  "description": "Clean Markdown formatted product overview including: ### Key Benefits, ### Why You'll Love It, ### Specifications & Sizing, ### What's Included",
  "highlights": ["4-5 concise bullet point benefits"],
  "tags": ["appliance-care", "us-warehouse", "cleaning"]
}`;

    const userPrompt = `Product Name: ${params.name}
Category: ${params.category || 'Home & Appliance Care'}
Raw Supplier Description:
${params.rawDescription}

Rewrite into premium US e-commerce copy.`;

    const rawResponse = await callOpenAiChat([
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
    ], {
        temperature: 0.6,
        jsonMode: true,
    });

    return JSON.parse(rawResponse);
}

/**
 * Generate Viral Social Copy (Pinterest, X/Twitter, Reddit)
 */
export async function generateSocialMarketingCopy(params: {
    title: string;
    url: string;
    summary?: string;
}): Promise<{
    pinterest: { title: string; description: string; hashtags: string };
    twitter: { tweet: string };
    reddit: { postTitle: string; postBody: string };
}> {
    const systemPrompt = `You are a viral social media manager for home and appliance care brand BrightCycle.
Follow each platform's community rules: no spam, no hard-sell claims, and no invented facts or reviews.
Return a valid JSON object with tailored promotional copy for Pinterest, X (Twitter), and Reddit.`;

    const userPrompt = `Title: ${params.title}
Link: ${params.url}
Summary: ${params.summary || ''}`;

    const rawResponse = await callOpenAiChat([
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
    ], {
        temperature: 0.7,
        jsonMode: true,
    });

    return JSON.parse(rawResponse);
}
