/**
 * Automated 300 Products Maintainer & Daily CJ Synchronizer
 * 
 * 1. Verifies CJ Dropshipping status for all existing products.
 * 2. Marks discontinued/invalid items as 'discontinued' and hides them.
 * 3. Supplements high-quality US pet supplies until the active catalog reaches 300 products.
 * 4. Applies .99 Charm Pricing, US Warehouse tagging, and cleans HTML specs.
 */

import fs from 'fs';
import path from 'path';
import { searchProducts, getProductDetail } from '../lib/cjApi';
import { sanitizeCJDescription, stripHtmlTags } from '../lib/cjSanitizer';

const DATA_FILE = path.join(process.cwd(), 'data', 'shop-products.json');
const TARGET_PRODUCT_COUNT = 300;

const CURATED_SEARCH_KEYWORDS = [
    // Core Automatic Litter Boxes & Toilets
    'automatic cat litter box',
    'smart cat litter box',
    'self cleaning cat litter box',
    'fully enclosed cat litter box',
    'electric cat toilet',
    'cat litter box large',
    // Consumables, Liners, Deodorizers & Mats
    'cat litter mat',
    'cat litter trash bag',
    'cat litter deodorizer',
    'cat litter box liner',
    'cat litter scoop ergonomic',
    'cat litter filter carbon',
    // Smart Feeding & Hydration Tech
    'smart cat water fountain',
    'automatic cat feeder',
    'timed pet feeder',
    'cat water dispenser stainless',
    // Cat Comfort, Wellness & Travel
    'cat scratching post board',
    'cat tree tower modern',
    'cat bed soothing',
    'cat carrier backpack space',
    'cat grooming brush self cleaning',
    'smart interactive cat toy'
];

function sleep(ms: number) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

function toCharmPrice(val: number): number {
    if (!val || val <= 0) return 0;
    if (val < 10) {
        return Math.floor(val) + 0.99;
    }
    const rounded = Math.ceil(val);
    return rounded - 0.01;
}

function getDynamicMarkup(cost: number): number {
    if (cost <= 10) return 3.5;
    if (cost <= 50) return 2.6;
    if (cost <= 100) return 2.2;
    if (cost <= 180) return 1.9;
    return 1.6;
}

function generateSlug(name: string): string {
    return name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '')
        .slice(0, 70);
}

export async function maintainAndFill300Products(options?: { targetCount?: number; onProgress?: (msg: string) => void }) {
    const target = options?.targetCount || TARGET_PRODUCT_COUNT;
    const log = (msg: string) => {
        console.log(msg);
        if (options?.onProgress) options.onProgress(msg);
    };

    log(`🚀 Starting Catalog Maintainer (Target: ${target} Active Products)...`);

    let existingProducts: any[] = [];
    if (fs.existsSync(DATA_FILE)) {
        try {
            existingProducts = JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
        } catch {
            existingProducts = [];
        }
    }

    const existingMap = new Map<string, any>();
    for (const p of existingProducts) {
        if (p.cjPid) existingMap.set(p.cjPid, p);
    }

    let activeCount = existingProducts.filter(p => p.visible && p.cjStatus !== 'discontinued').length;
    log(`📦 Current Local Catalog: ${existingProducts.length} total (${activeCount} active in-stock)`);

    // 1. Audit and Check Existing Products Status (Sample / Batch)
    log(`🔍 Checking CJ status for active products...`);
    let checkedCount = 0;
    let discontinuedFound = 0;

    for (let i = 0; i < Math.min(20, existingProducts.length); i++) {
        const prod = existingProducts[i];
        if (!prod.cjPid) continue;

        try {
            const detail = await getProductDetail(prod.cjPid);
            if (!detail || !detail.pid) {
                prod.cjStatus = 'discontinued';
                prod.discontinuedReason = 'CJ API: Item no longer available';
                prod.visible = false;
                discontinuedFound++;
            } else {
                prod.cjStatus = 'active';
            }
            checkedCount++;
            await sleep(1500); // Respect rate limit
        } catch (e: any) {
            // API rate limit or error, keep existing status
        }
    }

    activeCount = existingProducts.filter(p => p.visible && p.cjStatus !== 'discontinued').length;
    log(`✅ Status Check Complete: ${checkedCount} checked, ${discontinuedFound} marked discontinued. Active available: ${activeCount}`);

    // 2. Check if we need to supplement up to Target
    const needed = Math.max(0, target - activeCount);
    log(`🎯 Products Needed to Reach ${target}: ${needed} items`);

    if (needed === 0) {
        fs.writeFileSync(DATA_FILE, JSON.stringify(existingProducts, null, 2), 'utf-8');
        log(`🎉 Catalog is already complete with ${activeCount} active products!`);
        return { total: existingProducts.length, active: activeCount, added: 0 };
    }

    // 3. Search and Supplement from CJ API
    let addedCount = 0;
    const usedSlugs = new Set(existingProducts.map(p => p.slug));

    for (const keyword of CURATED_SEARCH_KEYWORDS) {
        if (activeCount + addedCount >= target) break;

        log(`🔎 Searching CJ for "${keyword}" (US Warehouse Priority)...`);
        try {
            // Try US warehouse first
            let searchRes = await searchProducts(keyword, 1, 20, { countryCode: 'US' }).catch(() => null);
            let list = searchRes?.list || [];

            // Fallback to global if US returns few
            if (list.length < 5) {
                const fallbackRes = await searchProducts(keyword, 1, 20).catch(() => null);
                if (fallbackRes?.list?.length) {
                    list = [...list, ...fallbackRes.list];
                }
            }

            for (const item of list) {
                if (activeCount + addedCount >= target) break;
                if (!item.pid || existingMap.has(item.pid)) continue;

                // Fetch detail
                try {
                    await sleep(1800);
                    const detail = await getProductDetail(item.pid);
                    if (!detail || !detail.pid) continue;

                    // Pricing logic
                    const costs = (detail.variants || []).map((v: any) => parseFloat(v.variantSellPrice)).filter((c: number) => !isNaN(c) && c > 0);
                    const maxCost = Math.max(...costs, detail.sellPrice || 0);
                    const threshold = maxCost > 50 ? Math.max(30, maxCost * 0.25) : 0;
                    const mainVariants = (detail.variants || []).filter((v: any) => v.variantSellPrice >= threshold);
                    const primaryVariant = mainVariants.length
                        ? mainVariants.sort((a: any, b: any) => a.variantSellPrice - b.variantSellPrice)[0]
                        : detail.variants?.[0];

                    const costPrice = primaryVariant ? primaryVariant.variantSellPrice : (detail.sellPrice || item.sellPrice || 0);
                    if (costPrice <= 0) continue;

                    const rawPrice = costPrice * getDynamicMarkup(costPrice);
                    const price = toCharmPrice(rawPrice);
                    const originalPrice = toCharmPrice(price * 1.25);

                    // Variants mapping
                    const mappedVariants = (detail.variants || []).map((v: any, idx: number) => {
                        const vCost = parseFloat(v.variantSellPrice) || costPrice;
                        const vPrice = toCharmPrice(vCost * getDynamicMarkup(vCost));
                        return {
                            id: `cj-var-${v.vid || idx}`,
                            vid: v.vid,
                            name: v.variantNameEn || v.variantName || `Option ${idx + 1}`,
                            price: vPrice,
                            costPrice: vCost,
                            originalPrice: toCharmPrice(vPrice * 1.25),
                            sku: v.variantSku || `${detail.productSku}-${idx}`,
                            image: v.variantImage || detail.productImage,
                            inStock: true,
                        };
                    });

                    // Images
                    const rawImages = [
                        detail.productImage || item.productImage,
                        ...(detail.productImageSet || []),
                        ...mappedVariants.map((v: any) => v.image)
                    ].filter(Boolean);
                    const images = Array.from(new Set(rawImages)).slice(0, 8);

                    // Name & Description
                    const rawName = detail.productNameEn || detail.productName || item.productNameEn || item.productName || 'Smart Pet Accessory';
                    const rawDesc = detail.description || detail.productBrief || item.description || '';
                    const cleanDesc = sanitizeCJDescription(rawDesc);

                    // Unique slug
                    let slug = generateSlug(rawName);
                    let counter = 1;
                    const originalSlug = slug;
                    while (usedSlugs.has(slug)) {
                        slug = `${originalSlug}-${counter}`;
                        counter++;
                    }
                    usedSlugs.add(slug);

                    const isUsStock = !!((detail as any).warehouse === 'US' || (detail as any).shippingOrigin?.includes('US'));

                    const newProduct = {
                        id: `cj-${item.pid}`,
                        cjPid: item.pid,
                        slug,
                        name: rawName,
                        description: cleanDesc,
                        shortDescription: stripHtmlTags(detail.productBrief || rawDesc).slice(0, 200),
                        category: detail.categoryName || item.categoryName || 'Smart Pet Supplies',
                        images,
                        price,
                        costPrice,
                        originalPrice,
                        currency: 'USD',
                        variants: mappedVariants,
                        weight: detail.productWeight || item.productWeight || 0,
                        sku: detail.productSku || item.productSku || `CJ-${item.pid}`,
                        inStock: true,
                        visible: true,
                        featured: false,
                        warehouse: isUsStock ? 'US' : 'Global',
                        shippingOrigin: isUsStock ? 'US Local Warehouse' : 'Express Air Logistics',
                        shippingTime: isUsStock ? '2-5 Business Days' : '5-9 Business Days',
                        tags: ['smart-pet', 'auto-litter', isUsStock ? 'us-warehouse' : 'fast-shipping'],
                        createdAt: new Date().toISOString(),
                        updatedAt: new Date().toISOString(),
                        cjStatus: 'active',
                        lastSyncedAt: new Date().toISOString(),
                    };

                    existingProducts.push(newProduct);
                    existingMap.set(item.pid, newProduct);
                    addedCount++;

                    log(`   ✨ [${activeCount + addedCount}/${target}] Added: ${rawName.slice(0, 45)} ($${price})`);
                } catch (itemErr: any) {
                    // Skip problematic product
                }
            }
        } catch (searchErr: any) {
            log(`   ⚠️ Search keyword "${keyword}" issue: ${searchErr.message}`);
        }

        // Save progress incrementally
        fs.writeFileSync(DATA_FILE, JSON.stringify(existingProducts, null, 2), 'utf-8');
        await sleep(2500);
    }

    const finalActive = existingProducts.filter(p => p.visible && p.cjStatus !== 'discontinued').length;
    log(`🏁 Catalog Maintenance Complete! Total in store: ${existingProducts.length}, Active: ${finalActive}`);

    return {
        total: existingProducts.length,
        active: finalActive,
        added: addedCount,
    };
}

// Direct CLI invocation
if (require.main === module) {
    maintainAndFill300Products()
        .then(() => process.exit(0))
        .catch(err => {
            console.error('Fatal error during auto maintenance:', err);
            process.exit(1);
        });
}
