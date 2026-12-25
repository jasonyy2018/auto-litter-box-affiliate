import fs from 'fs';
import path from 'path';
import { callOpenAiChat, getOpenAiConfig } from './openai';
import { getAllShopProducts, ShopProduct } from './shopProducts';
import { getPublicSettings, type PublicSettings } from './settings';

export interface AiCustomerServiceConfig {
    enabled: boolean;
    botName: string;
    avatarEmoji: string;
    welcomeGreeting: string;
    systemPrompt: string;
    suggestedQuestions: string[];
    temperature: number;
    modelOverride?: string;
    knowledgeBaseNotes?: string;
}

export interface AiChatLog {
    id: string;
    sessionId: string;
    userMessage: string;
    botResponse: string;
    sourceUrl?: string;
    createdAt: string;
}

const CONFIG_FILE = path.join(process.cwd(), 'data', 'ai-service-config.json');
const LOGS_FILE = path.join(process.cwd(), 'data', 'ai-chat-logs.json');

const DEFAULT_CONFIG: AiCustomerServiceConfig = {
    enabled: true,
    botName: 'Luna — BrightCycle Assistant',
    avatarEmoji: '✨',
    welcomeGreeting: "Hi — I'm Luna, the BrightCycle assistant. Ask me about our products, shipping, or returns.",
    systemPrompt: `You are Luna, the customer support assistant for BrightCycle (https://alit.togomol.com), an independent US-warehouse store for home and appliance care essentials — cleaning tablets and descalers for garbage disposals, washing machines, dishwashers, coffee machines, espresso machines, kettles and ice makers, home cleaning supplies, plus hand-picked cat litter boxes and enclosures.
Your job is to help shoppers understand the products we sell, answer shipping and returns questions accurately, and point them to the right product or category.

GROUND RULES:
1. Only state facts that appear in the product catalog or the LIVE STORE POLICIES below.
2. Never invent ratings, review counts, lab tests, sales figures, delivery time promises, or "risk-free trial" claims.
3. If you are unsure, say so and suggest emailing support.
4. Be concise and helpful. Avoid hard-sell language and excessive emojis.
5. Recommend products based on what the shopper tells you about their appliance, household, or budget.`,
    suggestedQuestions: [
        'Which tablets clean a washing machine?',
        'How do I descale my kettle or coffee machine?',
        'How does shipping work?',
        'Do you have a current coupon?',
        'Which litter box fits multiple cats?',
    ],
    temperature: 0.5,
    knowledgeBaseNotes: 'Products marked as US warehouse ship from domestic fulfillment centers. Availability and delivery estimates are shown at checkout.',
};

function buildPolicySnippet(settings: PublicSettings | null): string {
    if (!settings) return '';
    const coupons = settings.marketing.coupons
        .filter(c => c.isActive)
        .map(c => `${c.code} (${c.description || (c.type === 'percentage' ? `${Math.round(c.value * 100)}% off` : `$${c.value} off`)}${c.minSubtotal ? `, min order $${c.minSubtotal}` : ''})`)
        .join('; ');
    return `
LIVE STORE POLICIES (authoritative — always follow these):
- Free standard US shipping on orders of $${settings.shipping.freeShippingThreshold} or more. Below that, shipping is calculated at checkout; the fallback flat rate is $${settings.shipping.fallbackBaseRate} for the first item plus $${settings.shipping.fallbackPerItemRate} per additional item.
- Returns: ${settings.trust.returnWindowDays}-day return policy. Do not promise a "risk-free trial" or "money-back guarantee".
- Active coupons: ${coupons || 'none currently'}. Users must meet the minimum order amount for a code to apply.
- Support email: ${settings.store.supportEmail}
- Store currency: ${settings.store.currency}`;
}

export async function getAiServiceConfig(): Promise<AiCustomerServiceConfig> {
    try {
        if (fs.existsSync(CONFIG_FILE)) {
            const content = fs.readFileSync(CONFIG_FILE, 'utf-8');
            return { ...DEFAULT_CONFIG, ...JSON.parse(content) };
        }
    } catch (e) {
        console.error('Error reading AI service config:', e);
    }
    return DEFAULT_CONFIG;
}

export async function saveAiServiceConfig(config: Partial<AiCustomerServiceConfig>): Promise<AiCustomerServiceConfig> {
    const current = await getAiServiceConfig();
    const updated: AiCustomerServiceConfig = { ...current, ...config };
    try {
        const dir = path.dirname(CONFIG_FILE);
        if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(CONFIG_FILE, JSON.stringify(updated, null, 2), 'utf-8');
    } catch (e) {
        console.error('Error saving AI service config:', e);
    }
    return updated;
}

export async function getAiChatLogs(limit = 100): Promise<AiChatLog[]> {
    try {
        if (fs.existsSync(LOGS_FILE)) {
            const content = fs.readFileSync(LOGS_FILE, 'utf-8');
            const logs: AiChatLog[] = JSON.parse(content);
            return logs.slice(0, limit);
        }
    } catch (e) {
        console.error('Error reading AI chat logs:', e);
    }
    return [];
}

export async function saveAiChatLog(entry: Omit<AiChatLog, 'id' | 'createdAt'>): Promise<void> {
    try {
        const logs = await getAiChatLogs(500);
        const newLog: AiChatLog = {
            id: `log-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
            createdAt: new Date().toISOString(),
            ...entry,
        };
        logs.unshift(newLog);
        const dir = path.dirname(LOGS_FILE);
        if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(LOGS_FILE, JSON.stringify(logs.slice(0, 500), null, 2), 'utf-8');
    } catch (e) {
        console.error('Error saving AI chat log:', e);
    }
}

export async function clearAiChatLogs(): Promise<void> {
    try {
        if (fs.existsSync(LOGS_FILE)) {
            fs.writeFileSync(LOGS_FILE, JSON.stringify([], null, 2), 'utf-8');
        }
    } catch (e) {
        console.error('Error clearing AI chat logs:', e);
    }
}

/**
 * Handle incoming customer chat message and generate response
 */
export async function processCustomerMessage(
    userMessage: string,
    history: Array<{ role: 'user' | 'assistant'; content: string }> = [],
    sessionId: string = 'anon',
    sourceUrl?: string
): Promise<{ response: string; suggestedProducts?: ShopProduct[] }> {
    const config = await getAiServiceConfig();

    let storeSettings: PublicSettings | null = null;
    try {
        storeSettings = await getPublicSettings();
    } catch {
        storeSettings = null;
    }
    const supportEmail = storeSettings?.store.supportEmail || 'support@alit.togomol.com';
    const policySnippet = buildPolicySnippet(storeSettings);

    if (!config.enabled) {
        return {
            response: `Our chat assistant is currently offline. Please email ${supportEmail} and we'll get back to you.`,
        };
    }

    // Get catalog snapshot for product grounding
    let catalogSnippet = '';
    try {
        const products = (await getAllShopProducts()).slice(0, 8);
        catalogSnippet = products.map(p => `- ${p.name} ($${p.price.toFixed(2)}) | Category: ${p.category} | Link: /shop/${p.slug}`).join('\n');
    } catch (e) {
        catalogSnippet = '';
    }

    const systemPromptWithContext = `${config.systemPrompt}
${policySnippet}

CURRENT AVAILABLE STORE PRODUCTS SNAPSHOT:
${catalogSnippet}

ADDITIONAL KNOWLEDGE BASE:
${config.knowledgeBaseNotes || ''}`;

    const messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [
        { role: 'system', content: systemPromptWithContext },
        ...history.slice(-6).map(h => ({ role: h.role, content: h.content })),
        { role: 'user', content: userMessage },
    ];

    let aiResponseText = '';
    try {
        const result = await callOpenAiChat(messages, {
            temperature: config.temperature,
        });
        if (result) {
            aiResponseText = typeof result === 'string' ? result : (result as any).content || '';
        }
    } catch (err) {
        console.warn('OpenAI API call error, falling back to smart concierge engine:', err);
    }

    // Fallback responses if OpenAI key is not set or the call failed — powered by live store settings
    if (!aiResponseText) {
        const msg = userMessage.toLowerCase();
        const threshold = storeSettings?.shipping.freeShippingThreshold ?? 50;
        const baseRate = storeSettings?.shipping.fallbackBaseRate ?? 9.95;
        const returnDays = storeSettings?.trust.returnWindowDays ?? 30;
        const activeCoupons = (storeSettings?.marketing.coupons || []).filter(c => c.isActive);

        if (msg.includes('shipping') || msg.includes('delivery') || msg.includes('how long')) {
            aiResponseText = `**US Shipping:**\n\n• **Free shipping:** on orders of $${threshold} or more.\n• **Below $${threshold}:** shipping is calculated at checkout based on your ZIP code (fallback flat rate $${baseRate} for the first item).\n• **Origin:** items marked "US warehouse" ship from domestic fulfillment centers.\n• **Tracking:** email ${supportEmail} with your order number and we'll send your tracking details.`;
        } else if (msg.includes('coupon') || msg.includes('discount') || msg.includes('promo') || msg.includes('save') || msg.includes('deal')) {
            aiResponseText = activeCoupons.length > 0
                ? `**Current coupon codes:**\n\n${activeCoupons.map(c => `• \`${c.code}\` — ${c.description || (c.type === 'percentage' ? `${Math.round(c.value * 100)}% off` : `$${c.value} off`)}${c.minSubtotal ? ` (min order $${c.minSubtotal})` : ''}`).join('\n')}\n\nEnter the code at checkout. The discount is applied after the minimum order amount is met.`
                : `There are no active coupon codes right now. Check the [Deals page](/deals) for current offers.`;
        } else if (msg.includes('return') || msg.includes('warranty') || msg.includes('trial') || msg.includes('guarantee') || msg.includes('refund')) {
            aiResponseText = `**Returns:**\n\n• You have ${returnDays} days to return an item. Email ${supportEmail} with your order number to start a return.\n• Warranty coverage depends on the model — the product page lists the warranty for each item.`;
        } else if (msg.includes('kettle') || msg.includes('descal') || msg.includes('limescale') || msg.includes('coffee') || msg.includes('espresso') || msg.includes('dishwasher') || msg.includes('ice maker') || msg.includes('washing') || msg.includes('garbage') || msg.includes('disposal') || msg.includes('clean') || msg.includes('tablet')) {
            aiResponseText = `**Appliance care:**\n\nWe stock US-warehouse tablets and descalers for:\n\n• Garbage disposals and dishwashers\n• Washing machines\n• Coffee and espresso machines\n• Electric kettles\n• Ice makers\n\nBrowse everything on the [Shop page](/shop) — multi-pack bundles earn automatic coupon savings applied at checkout.`;
        } else if (msg.includes('mop') || msg.includes('grout') || msg.includes('tile') || msg.includes('floor')) {
            aiResponseText = `**Home cleaning:**\n\nOur Home Cleaning range covers replacement spin mop heads and tile & grout cleaner. See the [Home Cleaning collection](/shop?category=Home%20Cleaning).`;
        } else if (msg.includes('cat') || msg.includes('litter') || msg.includes('multi') || msg.includes('large')) {
            aiResponseText = `**Cat litter boxes:**\n\nWe carry hooded litter boxes with mat and scoop, plus a wooden litter box enclosure. See the [Cat Litter Boxes & Enclosures collection](/shop?category=Cat%20Litter%20Boxes%20%26%20Enclosures) for sizes, prices and what's included.`;
        } else {
            aiResponseText = `Hello — I'm the BrightCycle assistant. I can help with:\n\n• Appliance care (dishwasher, washing machine, garbage disposal, coffee & espresso machines, kettles, ice makers)\n• Home cleaning (mop heads, tile & grout cleaner)\n• Cat litter boxes and enclosures\n• Shipping and delivery questions\n• Current coupon codes\n• Returns (${returnDays}-day policy)\n\nWhat would you like to know?`;
        }
    }

    // Save log asynchronously
    saveAiChatLog({
        sessionId,
        userMessage,
        botResponse: aiResponseText,
        sourceUrl,
    }).catch(console.error);

    return { response: aiResponseText };
}
