import fs from 'fs';
import path from 'path';
import { callOpenAiChat, getOpenAiConfig } from './openai';
import { getAllShopProducts, ShopProduct } from './shopProducts';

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
    botName: 'Luna — Smart Cat Concierge',
    avatarEmoji: '🐱',
    welcomeGreeting: "Hi there! 👋 I'm Luna, your 24/7 Smart Cat Care Specialist at AutoLitterBox Pro. How can I help you choose the best self-cleaning litter box or answer your questions today?",
    systemPrompt: `You are Luna, the friendly, expert 24/7 AI Pet Care Concierge for AutoLitterBox Pro (https://alit.togomol.com).
Your mission is to help cat parents find the perfect automatic self-cleaning litter box, understand litter compatibility, and provide warm, reassuring support.

KEY STORE POLICIES & INFORMATION:
1. Free 1-3 Day US Express Shipping on all orders over $49 across the contiguous United States.
2. 30-Day Risk-Free In-Home Trial: Customers can test the litter box at home for 30 days. If not satisfied, easy returns.
3. 256-Bit SSL Encrypted Checkout & PayPal Buyer Protection.
4. Active $15 OFF Promo Code: "SMARTCAT15" (for first-time orders over $150).
5. All products in the store are 100% genuine smart pet appliances with full manufacturer warranty.

RECOMMENDATION RULES:
- Multi-Cat Homes: Recommend high-capacity models with rapid rotation and anti-pinch safety (e.g. Galaxy MAX2, Litter-Robot 4).
- Large Cats (Maine Coons 15-25 lbs): Recommend extra-wide 19" open entry models.
- Small Apartments: Recommend whisper-quiet (<35dB) models with sealed magnetic deodorizing trapdoors.
- Budgets under $200: Highlight our best-value smart self-cleaning boxes priced at $180-$260.

Tone: Warm, empathetic, pet-loving, professional, and concise. Use clear bullet points and emojis. When recommending a product, provide direct recommendations.`,
    suggestedQuestions: [
        '🐱 Which model is best for 2+ cats?',
        '🐈 Will a large Maine Coon fit?',
        '📦 How fast is US shipping?',
        '💰 Do you have a discount coupon?',
        '🧼 How does the auto-cleaning work?',
    ],
    temperature: 0.7,
    knowledgeBaseNotes: 'All products ship from US domestic warehouses via USPS/UPS. Orders placed before 2 PM EST ship same-day.',
};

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

    if (!config.enabled) {
        return {
            response: "Our live pet care concierge is currently offline. Please email our support team at support@alit.togomol.com, and we'll reply within 2 hours!",
        };
    }

    // Get catalog snapshot for product grounding
    let catalogSnippet = '';
    try {
        const products = (await getAllShopProducts()).slice(0, 8);
        catalogSnippet = products.map(p => `- ${p.name} ($${p.price.toFixed(2)}) | Category: ${p.category} | Link: /shop/${p.slug}`).join('\n');
    } catch (e) {
        catalogSnippet = '- Smart Fully Enclosed Cat Litter Box ($258.99) - /shop/smart-fully-enclosed-cat-litter-box';
    }

    const systemPromptWithContext = `${config.systemPrompt}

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

    // Intelligent Fallback Concierge Engine if OpenAI key is not set or failed
    if (!aiResponseText) {
        const msg = userMessage.toLowerCase();
        if (msg.includes('shipping') || msg.includes('delivery') || msg.includes('how long')) {
            aiResponseText = `📦 **US Express Shipping Guarantee:**\n\n• **Speed:** 1-3 Business Days via USPS Priority / UPS Express.\n• **Cost:** **FREE** on all orders over $49 (under $49 is flat $4.99).\n• **Origin:** Ships directly from our certified US domestic fulfillment centers.\n• **Tracking:** Real-time tracking number emailed as soon as your order is dispatched!`;
        } else if (msg.includes('coupon') || msg.includes('discount') || msg.includes('promo') || msg.includes('save') || msg.includes('deal')) {
            aiResponseText = `🎉 **Exclusive Cat Parent Discount:**\n\nUse promo code **SMARTCAT15** at checkout for **$15 OFF** on orders over $150!\n\nPlus, all orders over $49 qualify for **FREE 1-3 Day US Express Shipping** automatically.`;
        } else if (msg.includes('return') || msg.includes('warranty') || msg.includes('trial') || msg.includes('guarantee')) {
            aiResponseText = `🛡️ **30-Day Risk-Free In-Home Trial:**\n\nWe want you and your feline friends to love your new setup!\n\n• **30-Day Trial:** Test the unit in your home. If your cat doesn't adapt, return it for a full refund.\n• **Warranty:** 1-Year Comprehensive Manufacturer Warranty included.\n• **Support:** 24/7 US customer support for troubleshooting and replacement parts.`;
        } else if (msg.includes('maine coon') || msg.includes('large cat') || msg.includes('big cat') || msg.includes('heavy') || msg.includes('fat cat')) {
            aiResponseText = `🐈 **Best Choice for Large Cats (Maine Coons up to 25 lbs):**\n\nFor larger felines, you need an extra-wide entry and a spacious 65L+ globe:\n\n• **Top Pick:** [Smart Fully Enclosed Cat Litter Box](/shop/smart-fully-enclosed-cat-litter-box) ($258.99)\n• **Why:** 19" wide panoramic entryway, high interior ceiling, and heavy-duty 25lb weight sensors that never falsely pause mid-cycle.`;
        } else if (msg.includes('multi') || msg.includes('two cat') || msg.includes('2 cat') || msg.includes('3 cat') || msg.includes('multiple')) {
            aiResponseText = `🏠 **Best Choice for Multi-Cat Households (2-4 Cats):**\n\n• **Top Pick:** [Galaxy Smart Self-Cleaning Litter Box MAX2](/shop/smart-fully-enclosed-cat-litter-box) ($258.99)\n• **Features:** Rapid 3-minute auto-sifting cycle, 10-day capacity sealed waste drawer, and multi-cat individual health tracking so you know which cat visited!`;
        } else if (msg.includes('litter') || msg.includes('tofu') || msg.includes('clay') || msg.includes('pellet')) {
            aiResponseText = `🐱 **Cat Litter Compatibility Guide:**\n\n• **Best Results:** Standard fast-clumping bentonite clay litter, mixed tofu-bentonite litter, or fine-grain plant litters.\n• **Not Recommended:** Large non-clumping wood pellets or crystal pearls (they may get stuck in the sifting grid).\n\n💡 *Tip: Filling to the 'MAX' line ensures clean rotation without litter stickiness.*`;
        } else {
            aiResponseText = `👋 Hello! Thanks for reaching out to AutoLitterBox Pro.\n\nI can help you with:\n• 🐱 **Personalized Recommendations** for your cat count & breed\n• 📦 **Shipping & Delivery** (1-3 Day US Express)\n• 💰 **$15 OFF Coupon Code** (\`SMARTCAT15\`)\n• 🛡️ **30-Day Risk-Free In-Home Trial**\n\nWhat would you like to know more about?`;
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
