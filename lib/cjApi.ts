// CJDropshipping API 2.0 Client
// Documentation: https://developers.cjdropshipping.com/api2.0/v1

const CJ_BASE_URL = 'https://developers.cjdropshipping.com/api2.0/v1';

import dns from 'node:dns';
import https from 'node:https';

try {
    dns.setDefaultResultOrder('ipv4first');
} catch (e) {
    // Ignore in edge environments
}

// Token cache
let cachedToken: { accessToken: string; expiry: number } | null = null;

// Native HTTPS wrapper to bypass NextJS undici connection pool bugs
function httpsFetch(url: string, options: any = {}): Promise<any> {
    return new Promise((resolve, reject) => {
        const urlObj = new URL(url);
        const reqOptions = {
            hostname: urlObj.hostname,
            path: urlObj.pathname + urlObj.search,
            method: options.method || 'GET',
            headers: options.headers || {},
        };

        const req = https.request(reqOptions, (res) => {
            let body = '';
            res.on('data', (chunk) => body += chunk);
            res.on('end', () => {
                const response = {
                    ok: res.statusCode !== undefined && res.statusCode >= 200 && res.statusCode < 300,
                    status: res.statusCode,
                    statusText: res.statusMessage,
                    json: async () => {
                        try {
                            return JSON.parse(body);
                        } catch (err) {
                            console.error('CJ JSON parse error:', body.substring(0, 200));
                            throw err;
                        }
                    }
                };
                resolve(response);
            });
        });

        req.on('error', reject);
        req.setTimeout(8000, () => { // 8s timeout to avoid serverless gateway 504 execution limit kills
             req.destroy();
             reject(new Error('CJ API Proxy/Timeout Error'));
        });

        if (options.body) {
            req.write(options.body);
        }
        req.end();
    });
}

export interface CJProduct {
    pid: string;
    productName: string;
    productNameEn: string;
    productSku: string;
    productImage: string;
    productWeight: number;
    productType: number;
    productUnit: string;
    sellPrice: number;
    categoryId: string;
    categoryName: string;
    sourceFrom: number;
    remark: string;
    createrTime: string;
    productImageSet: string[];
    variants: CJVariant[];
    description: string;
    packingWeight: number;
    packingLength: number;
    packingWidth: number;
    packingHeight: number;
    entryCode: string;
    entryNameEn: string;
    materialNameEn: string;
    materialKey: string;
    packingKey: string;
    productKey: string;
    productBrief: string;
    supplierName: string;
}

export interface CJVariant {
    vid: string;
    pid: string;
    variantName: string;
    variantNameEn: string;
    variantSku: string;
    variantUnit: string;
    variantProperty: string;
    variantKey: string;
    variantLength: number;
    variantWidth: number;
    variantHeight: number;
    variantWeight: number;
    variantVolume: number;
    variantSellPrice: number;
    variantImage: string;
    createTime: string;
}

export interface CJSearchResult {
    pageNum: number;
    pageSize: number;
    total: number;
    list: CJProduct[];
}

export interface CJApiResponse<T> {
    code: number;
    result: boolean;
    /** Some CJ endpoints (e.g. /product/stock/getInventoryByPid) return `success` instead of `result`. */
    success?: boolean;
    message: string;
    data: T;
    requestId: string;
}

/**
 * Get CJ Access Token using API Key
 */
export async function getAccessToken(): Promise<string> {
    // Check cache
    if (cachedToken && Date.now() < cachedToken.expiry) {
        return cachedToken.accessToken;
    }

    const apiKey = process.env.CJ_API_KEY;
    if (!apiKey) {
        throw new Error('CJ_API_KEY environment variable is not set');
    }

    const response = await httpsFetch(`${CJ_BASE_URL}/authentication/getAccessToken`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ apiKey }),
    });

    if (!response.ok) {
        throw new Error(`CJ Auth failed: ${response.status} ${response.statusText}`);
    }

    const data: CJApiResponse<{ accessToken: string; refreshToken: string }> = await response.json();

    if (!data.result) {
        throw new Error(`CJ Auth error: ${data.message}`);
    }

    // Cache token for 14 days (token valid for 15 days, refresh early)
    cachedToken = {
        accessToken: data.data.accessToken,
        expiry: Date.now() + 14 * 24 * 60 * 60 * 1000,
    };

    return data.data.accessToken;
}

/**
 * Search CJ products
 */
export async function searchProducts(
    keyword: string,
    page = 1,
    size = 20,
    options?: {
        categoryId?: string;
        countryCode?: string;
        startSellPrice?: number;
        endSellPrice?: number;
    }
): Promise<CJSearchResult> {
    const token = await getAccessToken();

    const params = new URLSearchParams({
        keyWord: keyword,
        page: page.toString(),
        size: size.toString(),
    });

    if (options?.categoryId) params.set('categoryId', options.categoryId);
    if (options?.countryCode) params.set('countryCode', options.countryCode);
    if (options?.startSellPrice !== undefined) params.set('startSellPrice', options.startSellPrice.toString());
    if (options?.endSellPrice !== undefined) params.set('endSellPrice', options.endSellPrice.toString());

    const response = await httpsFetch(`${CJ_BASE_URL}/product/listV2?${params.toString()}`, {
        method: 'GET',
        headers: {
            'CJ-Access-Token': token,
            'Content-Type': 'application/json',
        },
    });

    if (!response.ok) {
        throw new Error(`CJ Search failed: ${response.status} ${response.statusText}`);
    }

    const data: CJApiResponse<any> = await response.json();

    if (!data.result) {
        throw new Error(`CJ Search error: ${data.message}`);
    }

    // CJ API v2 listV2 response format varies:
    // - May return { content: [{ productList: [...] }], totalRecords, pageNumber }
    // - Or { list: [...], total, pageNum }
    // Normalize to our CJSearchResult format: { list, total, pageNum, pageSize }
    const raw = data.data;
    const normalized: CJSearchResult = {
        pageNum: raw.pageNumber ?? raw.pageNum ?? 1,
        pageSize: raw.pageSize ?? size,
        total: raw.totalRecords ?? raw.total ?? 0,
        list: [],
    };

    // Extract products from whichever format CJ returns
    let rawProducts: any[] = [];
    if (raw.list && Array.isArray(raw.list)) {
        rawProducts = raw.list;
    } else if (raw.content) {
        if (Array.isArray(raw.content) && raw.content.length > 0 && raw.content[0].productList) {
            rawProducts = raw.content[0].productList;
        } else if (raw.content.productList) {
            rawProducts = raw.content.productList;
        }
    }

    // Map CJ v2 field names to our CJProduct interface
    normalized.list = rawProducts.map((p: any) => ({
        pid: p.pid || p.id || '',
        productName: p.productName || p.nameEn || p.name || '',
        productNameEn: p.productNameEn || p.nameEn || p.name || '',
        productSku: p.productSku || p.sku || '',
        productImage: p.productImage || p.bigImage || '',
        productWeight: p.productWeight ?? p.weight ?? 0,
        productType: p.productType ?? 0,
        productUnit: p.productUnit || '',
        sellPrice: typeof p.sellPrice === 'string' ? parseFloat(p.sellPrice) : (p.sellPrice ?? 0),
        categoryId: p.categoryId || '',
        categoryName: p.categoryName || p.threeCategoryName || p.oneCategoryName || '',
        sourceFrom: p.sourceFrom ?? 0,
        remark: p.remark || '',
        createrTime: p.createrTime || p.createAt || '',
        productImageSet: p.productImageSet || (p.bigImage ? [p.bigImage] : []),
        variants: p.variants || [],
        description: p.description || '',
        packingWeight: p.packingWeight ?? 0,
        packingLength: p.packingLength ?? 0,
        packingWidth: p.packingWidth ?? 0,
        packingHeight: p.packingHeight ?? 0,
        entryCode: p.entryCode || '',
        entryNameEn: p.entryNameEn || '',
        materialNameEn: p.materialNameEn || '',
        materialKey: p.materialKey || '',
        packingKey: p.packingKey || '',
        productKey: p.productKey || '',
        productBrief: p.productBrief || p.description || '',
        supplierName: p.supplierName || '',
    }));

    return normalized;
}

/**
 * Get CJ product details by PID
 */
export async function getProductDetail(pid: string): Promise<CJProduct> {
    const token = await getAccessToken();

    const response = await httpsFetch(`${CJ_BASE_URL}/product/query?pid=${pid}`, {
        method: 'GET',
        headers: {
            'CJ-Access-Token': token,
            'Content-Type': 'application/json',
        },
    });

    if (!response.ok) {
        throw new Error(`CJ Product detail failed: ${response.status} ${response.statusText}`);
    }

    const data: CJApiResponse<CJProduct> = await response.json();

    if (!data.result) {
        throw new Error(`CJ Product detail error: ${data.message}`);
    }

    return data.data;
}

export interface CJWarehouseInventory {
    countryCode?: string;
    areaEn?: string;
    totalInventory?: number;
    cjInventory?: number;
    factoryInventory?: number;
    verifiedWarehouse?: number;
    stock?: Array<{ stockId: string; inventory: number; factoryInventory: number }>;
}

export interface CJVariantInventory {
    vid: string;
    warehouses: CJWarehouseInventory[];
}

function normalizeWarehouse(w: any): CJWarehouseInventory {
    return {
        countryCode: w.countryCode,
        areaEn: w.areaEn,
        totalInventory: w.totalInventory ?? w.totalInventoryNum ?? 0,
        cjInventory: w.cjInventory ?? w.cjInventoryNum ?? 0,
        factoryInventory: w.factoryInventory ?? w.factoryInventoryNum ?? 0,
        verifiedWarehouse: w.verifiedWarehouse,
        stock: w.stock,
    };
}

/** CJ responses are inconsistent: most use `result`, stock endpoints use `success`. */
function isCjSuccess(data: CJApiResponse<any>): boolean {
    if (data.result === true || data.success === true) return true;
    if (data.result === false || data.success === false) return false;
    return data.code === 200;
}

/**
 * Get stock per warehouse for a single variant (vid).
 * Endpoint: GET /product/stock/queryByVid?vid=
 */
export async function getVariantStock(vid: string): Promise<CJWarehouseInventory[]> {
    const token = await getAccessToken();

    const response = await httpsFetch(`${CJ_BASE_URL}/product/stock/queryByVid?vid=${encodeURIComponent(vid)}`, {
        method: 'GET',
        headers: {
            'CJ-Access-Token': token,
            'Content-Type': 'application/json',
        },
    });

    if (!response.ok) {
        throw new Error(`CJ stock query failed: ${response.status} ${response.statusText}`);
    }

    const data: CJApiResponse<CJWarehouseInventory[]> = await response.json();

    if (!isCjSuccess(data)) {
        throw new Error(`CJ stock query error: ${data.message}`);
    }

    return (data.data || []).map(normalizeWarehouse);
}

/**
 * Get stock per warehouse for every variant of a product (pid).
 * Endpoint: GET /product/stock/getInventoryByPid?pid=
 */
export async function getProductInventory(pid: string): Promise<CJVariantInventory[]> {
    const token = await getAccessToken();

    const response = await httpsFetch(`${CJ_BASE_URL}/product/stock/getInventoryByPid?pid=${encodeURIComponent(pid)}`, {
        method: 'GET',
        headers: {
            'CJ-Access-Token': token,
            'Content-Type': 'application/json',
        },
    });

    if (!response.ok) {
        throw new Error(`CJ inventory query failed: ${response.status} ${response.statusText}`);
    }

    const data: CJApiResponse<any> = await response.json();

    if (!isCjSuccess(data)) {
        throw new Error(`CJ inventory query error: ${data.message}`);
    }

    const variantInventories: any[] = data.data?.variantInventories || [];
    return variantInventories.map((v: any) => ({
        vid: String(v.vid),
        warehouses: (v.inventory || []).map(normalizeWarehouse),
    }));
}

/**
 * Check CJ product availability status
 * Returns whether the product is still active on CJDropshipping
 */
export async function checkProductStatus(pid: string): Promise<{
    status: 'active' | 'discontinued' | 'unknown';
    reason?: string;
}> {
    try {
        const token = await getAccessToken();

        const response = await httpsFetch(`${CJ_BASE_URL}/product/query?pid=${pid}`, {
            method: 'GET',
            headers: {
                'CJ-Access-Token': token,
                'Content-Type': 'application/json',
            },
        });

        if (!response.ok) {
            // HTTP error - could be network issue or product not found
            if (response.status === 404) {
                return { status: 'discontinued', reason: 'Product not found on CJDropshipping (404)' };
            }
            return { status: 'unknown', reason: `HTTP error: ${response.status}` };
        }

        const data: CJApiResponse<any> = await response.json();

        if (!data.result) {
            // API returned error - check message for clues
            const msg = (data.message || '').toLowerCase();
            if (
                msg.includes('not found') ||
                msg.includes('does not exist') ||
                msg.includes('no product') ||
                msg.includes('invalid') ||
                msg.includes('offline') ||
                msg.includes('下架') ||
                msg.includes('不存在')
            ) {
                return { status: 'discontinued', reason: `CJ API: ${data.message}` };
            }
            // Other API errors (rate limit, auth, etc.) - treat as unknown
            return { status: 'unknown', reason: `CJ API error: ${data.message}` };
        }

        // Product found and active
        const product = data.data;
        if (!product || !product.pid) {
            return { status: 'discontinued', reason: 'Product data empty or invalid' };
        }

        return { status: 'active' };
    } catch (err: any) {
        const msg = (err?.message || '').toLowerCase();
        if (msg.includes('timeout') || msg.includes('proxy')) {
            return { status: 'unknown', reason: `Network error: ${err.message}` };
        }
        return { status: 'unknown', reason: `Error: ${err.message}` };
    }
}

/**
 * Get CJ product categories
 */
export async function getCategories(): Promise<unknown[]> {
    const token = await getAccessToken();

    const response = await httpsFetch(`${CJ_BASE_URL}/product/getCategory`, {
        method: 'GET',
        headers: {
            'CJ-Access-Token': token,
            'Content-Type': 'application/json',
        },
    });

    if (!response.ok) {
        throw new Error(`CJ Categories failed: ${response.status} ${response.statusText}`);
    }

    const data: CJApiResponse<unknown[]> = await response.json();

    if (!data.result) {
        throw new Error(`CJ Categories error: ${data.message}`);
    }

    return data.data;
}

export interface CJFreightProduct {
    quantity: number;
    vid: string;
}

export interface CJFreightRequest {
    startCountryCode?: string;
    endCountryCode: string;
    zip?: string;
    products: CJFreightProduct[];
}

export interface CJFreightResponse {
    logisticName: string;
    freightPrice: number;
    shippingTime: string;
}

/**
 * Calculate dynamic shipping freight using CJ Dropshipping API
 */
export async function calculateFreight(req: CJFreightRequest): Promise<CJFreightResponse[]> {
    const token = await getAccessToken();

    const body = {
        startCountryCode: req.startCountryCode || 'CN',
        endCountryCode: req.endCountryCode,
        zip: req.zip,
        products: req.products,
    };

    const response = await httpsFetch(`${CJ_BASE_URL}/logistic/freightCalculate`, {
        method: 'POST',
        headers: {
            'CJ-Access-Token': token,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
    });

    if (!response.ok) {
        throw new Error(`CJ Freight Calculation failed: ${response.status} ${response.statusText}`);
    }

    const data: CJApiResponse<any> = await response.json();

    if (!data.result) {
        throw new Error(`CJ Freight Calculation error: ${data.message}`);
    }

    // Normalizing the freight results.
    // CJ returns { logisticName, logisticPrice, logisticAging, totalPostageFee } (NOT
    // freightPrice/shippingTime; note the field is spelled "logisticPrice", not "logisticsPrice").
    // Older/sandbox payloads may still use freightPrice/shippingTime, so accept both.
    const list = data.data || [];
    return list.map((item: any) => {
        const rawPrice = item.logisticPrice ?? item.logisticsPrice ?? item.freightPrice ?? item.totalPostageFee ?? 0;
        const price = typeof rawPrice === 'number' ? rawPrice : parseFloat(String(rawPrice)) || 0;
        return {
            logisticName: item.logisticName || item.logisticsName || item.name || 'Standard Shipping',
            freightPrice: Number.isFinite(price) ? price : 0,
            shippingTime: item.logisticAging || item.shippingTime || '7-15 days',
        };
    });
}

export interface CJOrderProduct {
    vid: string;
    quantity: number;
}

export interface CJOrderRequest {
    orderNumber: string;
    shippingCustomerName: string;
    shippingCountry: string;
    shippingState: string;
    shippingCity: string;
    shippingAddress: string;
    shippingZip: string;
    shippingPhone: string;
    products: CJOrderProduct[];
}

/**
 * Automate Sourcing: Place a draft dropshipping order directly on CJDropshipping
 */
export async function createCJOrder(req: CJOrderRequest): Promise<{ cjOrderId: string; status: string }> {
    const token = await getAccessToken();

    const body = {
        orderNumber: req.orderNumber,
        shippingCustomerName: req.shippingCustomerName,
        shippingCountry: req.shippingCountry || 'US',
        shippingState: req.shippingState,
        shippingCity: req.shippingCity,
        shippingAddress: req.shippingAddress,
        shippingZip: req.shippingZip,
        shippingPhone: req.shippingPhone || '1234567890',
        products: req.products,
    };

    const response = await httpsFetch(`${CJ_BASE_URL}/order/createV2`, {
        method: 'POST',
        headers: {
            'CJ-Access-Token': token,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
    });

    if (!response.ok) {
        throw new Error(`CJ Order Creation failed: ${response.status} ${response.statusText}`);
    }

    const data: CJApiResponse<any> = await response.json();

    if (!data.result) {
        throw new Error(`CJ Order Creation error: ${data.message}`);
    }

    return {
        cjOrderId: data.data?.cjOrderId || data.data?.id || 'CJ-DRAFT-' + Date.now(),
        status: data.data?.status || 'Draft'
    };
}

/**
 * Query live tracking details from CJDropshipping
 */
export async function getCJTracking(orderNumber: string): Promise<{
    trackingNumber: string | null;
    carrier: string | null;
    status: 'pending' | 'processing' | 'shipped' | 'delivered';
    trackingLogs: Array<{ time: string; event: string }>;
}> {
    try {
        const token = await getAccessToken();

        const response = await httpsFetch(`${CJ_BASE_URL}/order/getTrackingNumber?orderNumber=${orderNumber}`, {
            method: 'GET',
            headers: {
                'CJ-Access-Token': token,
                'Content-Type': 'application/json',
            },
        });

        if (!response.ok) {
            return { trackingNumber: null, carrier: null, status: 'pending', trackingLogs: [] };
        }

        const data: CJApiResponse<any> = await response.json();

        if (!data.result || !data.data) {
            return { trackingNumber: null, carrier: null, status: 'pending', trackingLogs: [] };
        }

        const shipData = data.data;
        const trackingNumber = shipData.trackingNumber || shipData.trackNumber || null;
        const carrier = shipData.logisticName || shipData.carrier || null;
        
        let status: 'pending' | 'processing' | 'shipped' | 'delivered' = 'processing';
        if (trackingNumber) status = 'shipped';
        if (shipData.delivered || shipData.status === 'Delivered') status = 'delivered';

        const rawLogs = shipData.trackingLogs || shipData.logs || [];
        const trackingLogs = rawLogs.map((l: any) => ({
            time: l.time || l.date || '',
            event: l.event || l.remark || 'Status Update'
        }));

        return {
            trackingNumber,
            carrier,
            status,
            trackingLogs
        };
    } catch {
        return { trackingNumber: null, carrier: null, status: 'processing', trackingLogs: [] };
    }
}


