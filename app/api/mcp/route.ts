import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { generateSeoBlog } from '@/lib/openai';
import { createCJOrder, getProductDetail } from '@/lib/cjApi';
import { getShopProductById } from '@/lib/shopProducts';
import { maintainAndFill300Products } from '@/scripts/auto-maintain-300-products';
import { submitToIndexNow } from '@/lib/indexnow';

function checkAuth(request: NextRequest): boolean {
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.replace('Bearer ', '');
    const adminPassword = process.env.ADMIN_PASSWORD;
    return !!adminPassword && !!token && token === adminPassword;
}

const TOOLS = [
    {
        name: 'autolitter_get_store_metrics',
        description: 'Get real-time e-commerce metrics (sales, unfulfilled orders, active catalog count, inventory sync status).',
        inputSchema: { type: 'object', properties: {} },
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

async function handleToolCall(name: string, args: any) {
    switch (name) {
        case 'autolitter_get_store_metrics': {
            const orders = await prisma.order.findMany({ include: { items: true } });
            const unfulfilled = orders.filter((o: any) => o.status === 'PAID' || o.status === 'PROCESSING').length;
            const sourced = orders.filter((o: any) => (o.shippingAddress as any)?.cjOrderId).length;

            return {
                content: [{
                    type: 'text',
                    text: JSON.stringify({
                        totalSalesOrders: orders.length,
                        unfulfilledOrders: unfulfilled,
                        sourcedOrders: sourced,
                        deliveredOrders: orders.filter((o: any) => o.status === 'DELIVERED').length,
                        targetCatalogSize: 300,
                        storeUrl: 'https://alit.togomol.com',
                    }, null, 2),
                }],
            };
        }

        case 'autolitter_list_orders': {
            let orders = await prisma.order.findMany({
                include: { user: true, items: true },
                orderBy: { createdAt: 'desc' },
            });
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
            const order = await prisma.order.findUnique({
                where: { id: args.orderId },
                include: { items: true },
            });
            if (!order) throw new Error(`Order ${args.orderId} not found`);

            const address = order.shippingAddress as any;
            if (!address) throw new Error('Missing shipping address');

            const cjProducts: any[] = [];
            for (const item of order.items) {
                const product = await getShopProductById(item.productId);
                if (product && product.cjPid) {
                    let vid = '';
                    if (item.variantId && item.variantId !== 'cj-var-default') {
                        vid = item.variantId.startsWith('cj-var-') ? item.variantId.replace('cj-var-', '') : item.variantId;
                    }
                    if (!vid || vid === 'default' || vid === 'cj-var-default') {
                        const detail = await getProductDetail(product.cjPid);
                        if (detail?.variants?.length > 0) vid = detail.variants[0].vid;
                    }
                    if (vid) cjProducts.push({ vid, quantity: item.quantity });
                }
            }

            const cjResult = await createCJOrder({
                orderNumber: order.paypalOrderId || order.id,
                shippingCustomerName: address.fullName,
                shippingCountry: 'US',
                shippingState: address.state,
                shippingCity: address.city,
                shippingAddress: address.streetAddress || address.street || '',
                shippingZip: address.zip,
                shippingPhone: address.phone || '1234567890',
                products: cjProducts,
            });

            await prisma.order.update({
                where: { id: args.orderId },
                data: {
                    shippingAddress: {
                        ...address,
                        cjOrderId: cjResult.cjOrderId,
                        cjStatus: cjResult.status,
                    },
                },
            });

            return {
                content: [{
                    type: 'text',
                    text: JSON.stringify({ success: true, cjOrderId: cjResult.cjOrderId, status: cjResult.status }, null, 2),
                }],
            };
        }

        case 'autolitter_update_order_tracking': {
            const existing = await prisma.order.findUnique({ where: { id: args.orderId } });
            if (!existing) throw new Error(`Order ${args.orderId} not found`);

            const currentAddress = (existing.shippingAddress as any) || {};
            await prisma.order.update({
                where: { id: args.orderId },
                data: {
                    status: 'SHIPPED',
                    shippingAddress: {
                        ...currentAddress,
                        trackingNumber: args.trackingNumber,
                        carrier: args.carrier || 'USPS',
                    },
                },
            });

            return {
                content: [{
                    type: 'text',
                    text: JSON.stringify({ success: true, message: `Order ${args.orderId} marked as SHIPPED with tracking ${args.trackingNumber}` }, null, 2),
                }],
            };
        }

        case 'autolitter_maintain_300_products': {
            const target = args.targetCount || 300;
            const result = await maintainAndFill300Products({ targetCount: target });
            return {
                content: [{
                    type: 'text',
                    text: JSON.stringify(result, null, 2),
                }],
            };
        }

        case 'autolitter_publish_seo_article': {
            const blogData = await generateSeoBlog({
                topic: args.topic,
                targetKeywords: args.keywords,
            });

            let finalSlug = blogData.slug;
            const existing = await prisma.blogPost.findUnique({ where: { slug: finalSlug } });
            if (existing) finalSlug = `${finalSlug}-${Date.now().toString().slice(-4)}`;

            const savedPost = await prisma.blogPost.create({
                data: {
                    slug: finalSlug,
                    title: blogData.title,
                    description: blogData.excerpt,
                    content: blogData.content,
                    faqs: blogData.faqs as any,
                    author: 'AutoLitter Pro Team',
                    readTime: '6 min read',
                    published: true,
                },
            });

            submitToIndexNow(`/blog/${finalSlug}`).catch(() => {});

            return {
                content: [{
                    type: 'text',
                    text: JSON.stringify({ success: true, slug: finalSlug, url: `https://alit.togomol.com/blog/${finalSlug}`, title: blogData.title }, null, 2),
                }],
            };
        }

        case 'autolitter_push_indexnow': {
            const res = await submitToIndexNow(args.url);
            return {
                content: [{
                    type: 'text',
                    text: JSON.stringify(res, null, 2),
                }],
            };
        }

        default:
            throw new Error(`Unknown tool: ${name}`);
    }
}

/**
 * POST /api/mcp
 * Native HTTP MCP JSON-RPC Server
 */
export async function POST(request: NextRequest) {
    if (!checkAuth(request)) {
        return NextResponse.json({ jsonrpc: '2.0', error: { code: -32000, message: 'Unauthorized. Provide Bearer <ADMIN_PASSWORD> header.' } }, { status: 401 });
    }

    try {
        const body = await request.json();
        const { id, method, params } = body;

        if (method === 'initialize') {
            return NextResponse.json({
                jsonrpc: '2.0',
                id,
                result: {
                    protocolVersion: '2024-11-05',
                    capabilities: { tools: {} },
                    serverInfo: {
                        name: 'autolitterbox-pro-mcp',
                        version: '1.0.0',
                    },
                },
            });
        }

        if (method === 'tools/list') {
            return NextResponse.json({
                jsonrpc: '2.0',
                id,
                result: { tools: TOOLS },
            });
        }

        if (method === 'tools/call') {
            const toolName = params?.name;
            const toolArgs = params?.arguments || {};
            const result = await handleToolCall(toolName, toolArgs);
            return NextResponse.json({ jsonrpc: '2.0', id, result });
        }

        return NextResponse.json({
            jsonrpc: '2.0',
            id,
            error: { code: -32601, message: `Method not found: ${method}` },
        });
    } catch (error: any) {
        return NextResponse.json({
            jsonrpc: '2.0',
            error: { code: -32000, message: error.message || 'Internal MCP Error' },
        }, { status: 500 });
    }
}

/**
 * GET /api/mcp — Manifest & Discovery Info
 */
export async function GET() {
    return NextResponse.json({
        name: 'autolitterbox-pro-mcp',
        protocol: 'MCP / JSON-RPC over HTTP',
        version: '1.0.0',
        endpoint: 'https://alit.togomol.com/api/mcp',
        toolsCount: TOOLS.length,
        tools: TOOLS.map(t => ({ name: t.name, description: t.description })),
    });
}
