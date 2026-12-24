/**
 * CJ Dropshipping 美区本土仓（US Local Warehouse）商品抓取与同步脚本
 * 
 * 用法:
 *   npx tsx scripts/sync-cj-us-products.ts               # 抓取并同步美区本土仓商品
 *   npx tsx scripts/sync-cj-us-products.ts --dry-run     # 预览模式（不写入文件）
 *   npx tsx scripts/sync-cj-us-products.ts --keyword="automatic litter box" # 指定关键词
 */

import * as fs from 'fs';
import * as path from 'path';

// 加载环境变量
const envPath = path.join(process.cwd(), '.env');
if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, 'utf-8');
    for (const line of envContent.split('\n')) {
        const trimmed = line.trim();
        if (trimmed && !trimmed.startsWith('#') && trimmed.includes('=')) {
            const [key, ...vals] = trimmed.split('=');
            if (key && !process.env[key.trim()]) {
                process.env[key.trim()] = vals.join('=').trim();
            }
        }
    }
}
if (!process.env.CJ_API_KEY) {
    throw new Error('CJ_API_KEY environment variable is not set. Add it to .env');
}

import { searchProducts, getProductDetail } from '../lib/cjApi';
import { sanitizeCJDescription, stripHtmlTags, mapCJVariants, enrichProductImages } from '../lib/cjSanitizer';

const DATA_FILE = path.join(process.cwd(), 'data', 'shop-products.json');

// 命令行参数
const args = process.argv.slice(2);
const DRY_RUN = args.includes('--dry-run');
const customKeywordArg = args.find(a => a.startsWith('--keyword='))?.split('=')[1];

const SEARCH_KEYWORDS = customKeywordArg
    ? [customKeywordArg]
    : [
        'smart cat litter box',
        'automatic cat litter box',
        'self cleaning litter box',
        'cat litter mat'
    ];

function getDynamicMarkup(cost: number): number {
    if (cost < 10) return 3.2;
    if (cost < 50) return 2.4;
    if (cost < 150) return 2.0;
    return 1.6;
}

function sleep(ms: number) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

function generateSlug(name: string): string {
    return name
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .slice(0, 80);
}

async function main() {
    console.log('');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('  🇺🇸 CJ Dropshipping 美区本土仓（US Warehouse）同步系统');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`  模式:        ${DRY_RUN ? '🔍 预览模式（Dry Run）' : '✏️ 实际写入'}`);
    console.log(`  目标区域:    🇺🇸 美区本土仓 (countryCode: 'US')`);
    console.log(`  关键词:      ${SEARCH_KEYWORDS.join(', ')}`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('');

    // 读取现有商品库
    let existingProducts: any[] = [];
    if (fs.existsSync(DATA_FILE)) {
        try {
            existingProducts = JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
        } catch (e) {
            console.error('⚠️ 读取商品文件异常，将初始化新列表');
        }
    }

    const existingMap = new Map<string, any>();
    for (const p of existingProducts) {
        if (p.cjPid) existingMap.set(p.cjPid, p);
    }
    console.log(`📦 当前本地商品总数: ${existingProducts.length}（包含 ${existingMap.size} 个 CJ 商品）`);
    console.log('');

    const collectedNewPids: any[] = [];

    for (const keyword of SEARCH_KEYWORDS) {
        console.log(`🔍 正在向 CJ API 检索美区本土仓商品: "${keyword}"...`);
        try {
            // 明确指定 countryCode: 'US' 过滤美区本土仓
            const searchRes = await searchProducts(keyword, 1, 20, { countryCode: 'US' });
            const list = searchRes.list || [];
            console.log(`   ✅ 找到 ${list.length} 款美区本土商品（CJ 库总数: ${searchRes.total || list.length}）`);

            for (const item of list) {
                if (item.pid && !collectedNewPids.some(c => c.pid === item.pid)) {
                    collectedNewPids.push(item);
                }
            }
        } catch (err: any) {
            console.error(`   ❌ 检索 "${keyword}" 失败:`, err.message);
        }

        // 间隔以防 API 限频
        await sleep(2000);
    }

    console.log('');
    console.log(`📊 共筛选出 ${collectedNewPids.length} 款美区本土仓候选商品`);
    if (collectedNewPids.length === 0) {
        console.log('💡 未发现新增商品或 API 受限，若需要请稍后重试。');
        return;
    }

    let syncedCount = 0;
    const usedSlugs = new Set(existingProducts.map(p => p.slug));

    for (let i = 0; i < collectedNewPids.length; i++) {
        const item = collectedNewPids[i];
        console.log(`[${i + 1}/${collectedNewPids.length}] 正在深度同步 PID ${item.pid}: ${item.productNameEn || item.productName}...`);

        try {
            const detail = await getProductDetail(item.pid);

            // 1. 计算价格
            const costs = (detail.variants || []).map((v: any) => parseFloat(v.variantSellPrice)).filter((c: number) => !isNaN(c) && c > 0);
            const maxCost = Math.max(...costs, detail.sellPrice || 0);
            const threshold = maxCost > 50 ? Math.max(30, maxCost * 0.25) : 0;
            const mainVariants = (detail.variants || []).filter((v: any) => v.variantSellPrice >= threshold);
            const primaryVariant = mainVariants.length
                ? mainVariants.sort((a: any, b: any) => a.variantSellPrice - b.variantSellPrice)[0]
                : detail.variants?.[0];

            const costPrice = primaryVariant ? primaryVariant.variantSellPrice : (detail.sellPrice || item.sellPrice || 0);
            const markup = getDynamicMarkup(costPrice);
            const price = parseFloat((costPrice * markup).toFixed(2));
            const originalPrice = parseFloat((price * 1.25).toFixed(2));

            // 2. 映射变体
            const mappedVariants = mapCJVariants(
                detail.variants || [],
                detail.productSku || item.productSku,
                costPrice,
                getDynamicMarkup
            );

            // 3. 画廊图片
            const fullImages = enrichProductImages(
                detail.productImage || item.productImage,
                detail.productImageSet,
                mappedVariants
            );

            // 4. 清洗文案
            const rawDesc = detail.description || detail.productBrief || item.description || '';
            const cleanDesc = sanitizeCJDescription(rawDesc);
            const rawName = detail.productNameEn || detail.productName || item.productNameEn || item.productName;

            // 5. 检查是否已存在
            let existing = existingMap.get(item.pid);
            if (existing) {
                // 更新现有商品
                existing.name = rawName;
                existing.price = price;
                existing.costPrice = costPrice;
                existing.originalPrice = originalPrice;
                existing.variants = mappedVariants;
                existing.images = fullImages;
                existing.description = cleanDesc;
                existing.cjStatus = 'active';
                existing.warehouse = 'US'; // 标记美区本土仓
                existing.shippingOrigin = 'US Local Warehouse';
                existing.shippingTime = '2-5 Business Days';
                if (!existing.tags.includes('us-warehouse')) existing.tags.push('us-warehouse');
                if (!existing.tags.includes('fast-shipping')) existing.tags.push('fast-shipping');
                existing.lastSyncedAt = new Date().toISOString();
            } else {
                // 新建商品
                let slug = generateSlug(rawName);
                let counter = 1;
                const originalSlug = slug;
                while (usedSlugs.has(slug)) {
                    slug = `${originalSlug}-${counter}`;
                    counter++;
                }
                usedSlugs.add(slug);

                const newProd = {
                    id: `cj-${item.pid}`,
                    cjPid: item.pid,
                    slug,
                    name: rawName,
                    description: cleanDesc,
                    shortDescription: stripHtmlTags(detail.productBrief || rawDesc).slice(0, 200),
                    category: detail.categoryName || item.categoryName || 'Smart Cat Litter Box',
                    images: fullImages,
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
                    warehouse: 'US',
                    shippingOrigin: 'US Local Warehouse',
                    shippingTime: '2-5 Business Days',
                    tags: ['smart-litter-box', 'us-warehouse', 'fast-shipping', 'cj-import'],
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString(),
                    cjStatus: 'active',
                    lastSyncedAt: new Date().toISOString()
                };
                existingProducts.unshift(newProd);
                existingMap.set(item.pid, newProd);
            }

            syncedCount++;
            console.log(`   ✅ [US 仓同步成功] $${price} | ${mappedVariants.length} 个变体 | ${fullImages.length} 张图片`);
        } catch (err: any) {
            console.error(`   ❌ PID ${item.pid} 同步错误:`, err.message);
        }

        // 间隔 1.5s
        await sleep(1500);
    }

    if (!DRY_RUN) {
        fs.writeFileSync(DATA_FILE, JSON.stringify(existingProducts, null, 2), 'utf-8');
        console.log('');
        console.log(`💾 数据已成功持久化至: ${DATA_FILE}`);
    }

    console.log('');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('  🎉 美区本土仓商品同步完成！');
    console.log(`  成功同步/更新: ${syncedCount} 款商品`);
    console.log(`  商品库现有总量: ${existingProducts.length} 款`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('');
}

main().catch(err => {
    console.error('Fatal error:', err);
    process.exit(1);
});
