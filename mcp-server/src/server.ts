#!/usr/bin/env node

/**
 * AutoLitterBox Pro — OpenClaw MCP Server
 * Standard Model Context Protocol (JSON-RPC over stdio)
 * Enables AI Agents to manage orders, source dropshipping, maintain catalog, and publish SEO content.
 */

import readline from 'readline';

const STORE_BASE_URL = process.env.STORE_BASE_URL || 'https://alit.togomol.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
if (!ADMIN_PASSWORD) {
    console.error('ADMIN_PASSWORD environment variable is required');
    process.exit(1);
}

const TOOLS = [
    {
        name: 'autolitter_get_store_metrics',
        description: 'Get real-time e-commerce metrics (sales, unfulfilled orders, active catalog count, inventory sync status).',
        inputSchema: {
            type: 'object',
            properties: {},
        },
    },
    {
        name: 'autolitter_list_orders',
        description: 'Fetch customer orders filtered by fulfillment status (e.g. PAID, PROCESSING, SHIPPED, ALL).',
        inputSchema: {
            type: 'object',
            properties: {
                status: {
                    type: 'string',
                    description: 'Filter orders by status: ALL, PAID, PROCESSING, SHIPPED, DELIVERED, UNFULFILLED',
                    enum: ['ALL', 'PAID', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'UNFULFILLED'],
                },
            },
        },
    },
    {
        name: 'autolitter_source_cj_orders',
        description: 'Automatically place Dropshipping purchase order with CJDropshipping for a customer order and bind CJ Order ID.',
        inputSchema: {
            type: 'object',
            properties: {
                orderId: {
                    type: 'string',
                    description: 'The internal Order ID to source with CJ Dropshipping',
                },
            },
            required: ['orderId'],
        },
    },
    {
        name: 'autolitter_update_order_tracking',
        description: 'Update tracking number and carrier for an order and mark status as SHIPPED.',
        inputSchema: {
            type: 'object',
            properties: {
                orderId: {
                    type: 'string',
                    description: 'The internal Order ID',
                },
                trackingNumber: {
                    type: 'string',
                    description: 'Logistics tracking number (e.g. 9400111899562548901234)',
                },
                carrier: {
                    type: 'string',
                    description: 'Carrier name (e.g. USPS, UPS, FedEx)',
                    default: 'USPS',
                },
            },
            required: ['orderId', 'trackingNumber'],
        },
    },
    {
        name: 'autolitter_maintain_300_products',
        description: 'Perform automated catalog audit: checks CJ product stock, hides discontinued items, and supplements US warehouse products up to 300 active items.',
        inputSchema: {
            type: 'object',
            properties: {
                targetCount: {
                    type: 'number',
                    description: 'Target active catalog count (default: 300)',
                    default: 300,
                },
            },
        },
    },
    {
        name: 'autolitter_publish_seo_article',
        description: 'Generate and publish an in-depth SEO blog post / product review, automatically adding FAQ Schema and triggering IndexNow.',
        inputSchema: {
            type: 'object',
            properties: {
                topic: {
                    type: 'string',
                    description: 'The topic or question for the article (e.g. How to stop cat litter tracking in small apartments)',
                },
                keywords: {
                    type: 'string',
                    description: 'Target SEO keywords separated by commas',
                },
                autoPublish: {
                    type: 'boolean',
                    description: 'Whether to immediately publish live to the blog (default: true)',
                    default: true,
                },
            },
            required: ['topic'],
        },
    },
    {
        name: 'autolitter_push_indexnow',
        description: 'Push new or updated URLs to Bing, Yandex, and IndexNow search engines for instant indexing.',
        inputSchema: {
            type: 'object',
            properties: {
                url: {
                    type: 'string',
                    description: 'Path or full URL to submit (e.g. /blog/my-new-post or /reviews/nebula-pro-self-cleaning-litter-box)',
                },
            },
            required: ['url'],
        },
    },
];

async function apiRequest(path: string, options: any = {}) {
    const cleanBase = STORE_BASE_URL.replace(/\/+$/, '');
    const url = `${cleanBase}${path}`;
    const headers = {
        'Authorization': `Bearer ${ADMIN_PASSWORD}`,
        'Content-Type': 'application/json',
        ...(options.headers || {}),
    };

    const res = await fetch(url, { ...options, headers });
    if (!res.ok) {
        const errText = await res.text();
        throw new Error(`API Error (${res.status}): ${errText}`);
    }
    return res.json();
}

async function handleToolCall(name: string, args: any) {
    switch (name) {
        case 'autolitter_get_store_metrics': {
            const ordersRes = await apiRequest('/api/admin/orders');
            const orders = ordersRes.data || [];
            const unfulfilled = orders.filter((o: any) => o.status === 'PAID' || o.status === 'PROCESSING').length;
            const sourced = orders.filter((o: any) => o.shippingAddress?.cjOrderId).length;

            return {
                content: [{
                    type: 'text',
                    text: JSON.stringify({
                        totalSalesOrders: orders.length,
                        unfulfilledOrders: unfulfilled,
                        sourcedOrders: sourced,
                        deliveredOrders: orders.filter((o: any) => o.status === 'DELIVERED').length,
                        targetCatalogSize: 300,
                        storeUrl: STORE_BASE_URL,
                    }, null, 2),
                }],
            };
        }

        case 'autolitter_list_orders': {
            const ordersRes = await apiRequest('/api/admin/orders');
            let orders = ordersRes.data || [];
            if (args.status && args.status !== 'ALL') {
                if (args.status === 'UNFULFILLED') {
                    orders = orders.filter((o: any) => o.status === 'PAID' || o.status === 'PROCESSING');
                } else {
                    orders = orders.filter((o: any) => o.status === args.status);
                }
            }
            return {
                content: [{
                    type: 'text',
                    text: JSON.stringify({ count: orders.length, orders }, null, 2),
                }],
            };
        }

        case 'autolitter_source_cj_orders': {
            const result = await apiRequest('/api/admin/orders/source', {
                method: 'POST',
                body: JSON.stringify({ orderId: args.orderId }),
            });
            return {
                content: [{
                    type: 'text',
                    text: JSON.stringify(result, null, 2),
                }],
            };
        }

        case 'autolitter_update_order_tracking': {
            const result = await apiRequest('/api/admin/orders', {
                method: 'PUT',
                body: JSON.stringify({
                    id: args.orderId,
                    trackingNumber: args.trackingNumber,
                    carrier: args.carrier || 'USPS',
                    status: 'SHIPPED',
                }),
            });
            return {
                content: [{
                    type: 'text',
                    text: JSON.stringify({ success: true, message: `Order ${args.orderId} updated to SHIPPED with tracking ${args.trackingNumber}` }, null, 2),
                }],
            };
        }

        case 'autolitter_maintain_300_products': {
            const target = args.targetCount || 300;
            const result = await apiRequest(`/api/cron/sync-products?target=${target}`, {
                method: 'POST',
            });
            return {
                content: [{
                    type: 'text',
                    text: JSON.stringify(result, null, 2),
                }],
            };
        }

        case 'autolitter_publish_seo_article': {
            const result = await apiRequest('/api/admin/ai/generate-blog', {
                method: 'POST',
                body: JSON.stringify({
                    topic: args.topic,
                    keywords: args.keywords,
                    autoPublish: args.autoPublish !== false,
                }),
            });
            return {
                content: [{
                    type: 'text',
                    text: JSON.stringify(result, null, 2),
                }],
            };
        }

        case 'autolitter_push_indexnow': {
            const result = await apiRequest('/api/indexnow', {
                method: 'POST',
                body: JSON.stringify({ url: args.url }),
            });
            return {
                content: [{
                    type: 'text',
                    text: JSON.stringify(result, null, 2),
                }],
            };
        }

        default:
            throw new Error(`Unknown tool: ${name}`);
    }
}

// JSON-RPC stdio Handler
const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    terminal: false,
});

function sendResponse(id: any, result: any = null, error: any = null) {
    const msg: any = { jsonrpc: '2.0', id };
    if (error) {
        msg.error = { code: -32000, message: error.message || String(error) };
    } else {
        msg.result = result;
    }
    process.stdout.write(JSON.stringify(msg) + '\n');
}

rl.on('line', async (line) => {
    if (!line.trim()) return;
    try {
        const req = JSON.parse(line);
        const { id, method, params } = req;

        if (method === 'initialize') {
            sendResponse(id, {
                protocolVersion: '2024-11-05',
                capabilities: { tools: {} },
                serverInfo: {
                    name: 'autolitterbox-mcp-server',
                    version: '1.0.0',
                },
            });
            return;
        }

        if (method === 'notifications/initialized') {
            return; // No response required for notifications
        }

        if (method === 'tools/list') {
            sendResponse(id, { tools: TOOLS });
            return;
        }

        if (method === 'tools/call') {
            const toolName = params?.name;
            const toolArgs = params?.arguments || {};
            try {
                const toolResult = await handleToolCall(toolName, toolArgs);
                sendResponse(id, toolResult);
            } catch (err: any) {
                sendResponse(id, null, err);
            }
            return;
        }

        // Unhandled method
        sendResponse(id, null, { message: `Method not implemented: ${method}` });
    } catch (e: any) {
        console.error('Failed to parse line:', e);
    }
});
