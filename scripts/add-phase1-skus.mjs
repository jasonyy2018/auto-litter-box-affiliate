#!/usr/bin/env node
/**
 * Phase 1 seed: add the first three US-warehouse cleaning consumables to the storefront catalog.
 *
 * Verified by the Phase 0 audit (data/cj-sku-audit-report.md) and re-checked live:
 *   - 2135668947522326529  Garbage Disposal Cleaner Tablets, 24-Pack (US 177, cost $3.61, USPS US 3-7d $5.67)
 *   - 2136303565572599809  Washing Machine Drum Cleaning Tablets, 12-Pack (US 669, cost $3.61, USPS US 3-7d $5.67)
 *   - 2118460334976778242  Coffee Machine Cleaning Tablets, 74 g (US 1468, cost $6.09, Yanwen US 2-8d $7.88)
 *
 * Prices: $16.99 / $14.99 / $21.99 (net margin after shipping + PayPal ≈ 40% / 33% / 32%).
 * Multi-pack offer: SAVE10 = 10% off orders $29+, SAVE15 = 15% off orders $44+ (site coupons).
 *
 * Usage: node scripts/add-phase1-skus.mjs [--file=data/shop-products.json] [--dry-run]
 * Idempotent: re-running replaces the entries with the same id / cjPid / slug.
 */
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const getArg = (name, def) => {
    const hit = args.find((a) => a.startsWith(`--${name}=`));
    return hit ? hit.slice(name.length + 3) : def;
};
const FILE = getArg('file', path.join(process.cwd(), 'data', 'shop-products.json'));
const DRY = args.includes('--dry-run');

const IMG = {
    disposalMain: 'https://cf.cjdropshipping.com/17979840/c2c3cc56-8dda-49da-8385-3474609d2b56.jpg',
    disposalDetail: 'https://cf.cjdropshipping.com/17979840/0876a02d-a522-4a4c-a27b-1182b05c2b31.jpg',
    washerMain: 'https://cf.cjdropshipping.com/17981568/e7c9b2ce-4816-4a73-8c0a-a9b1e85f0fb7.jpg',
    washerDetail: 'https://cf.cjdropshipping.com/17981568/5cc36054-3e74-440c-ba0e-64d4fb035fb2.jpg',
    coffee1: 'https://cf.cjdropshipping.com/17938368/c9b5fc59-c10a-4a89-992c-3b671deb5ceb.jpg',
    coffee2: 'https://cf.cjdropshipping.com/17938368/d80f4d1f-767e-4055-b61e-6248fb14da37.jpg',
    coffee3: 'https://cf.cjdropshipping.com/17938368/e27c5107-bcd1-4e1e-a7d9-46fb4959e789.jpg',
    coffee4: 'https://cf.cjdropshipping.com/17938368/e4bda231-3e8b-46ac-b3e8-4289a5049da4.jpg',
};

const MULTIPACK_NOTE =
    '<p><b>Multi-pack savings</b><br/>Buy 2 packs and use code <b>SAVE10</b> at checkout for 10% off orders of $29 or more. Buy 3 and use <b>SAVE15</b> for 15% off orders of $44 or more.</p>';
const SHIPPING_NOTE =
    '<p><b>Shipping</b><br/>Ships from our US warehouse — free shipping on orders over $50.</p>';

function build() {
    const now = new Date().toISOString();
    const base = { currency: 'USD', inStock: true, visible: true, featured: false, warehouse: 'US', shippingOrigin: 'US Domestic Warehouse', cjStatus: 'active', lastSyncedAt: now, createdAt: now, updatedAt: now };

    return [
        {
            ...base,
            id: 'cj-2135668947522326529',
            cjPid: '2135668947522326529',
            slug: 'garbage-disposal-cleaner-tablets-24-pack',
            name: 'Garbage Disposal Cleaner Tablets, 24-Pack',
            shortDescription:
                'Individually wrapped tablets for cleaning kitchen sink disposals — 24 per carton, made with sodium bicarbonate and citric acid.',
            category: 'Appliance Care',
            images: [IMG.disposalMain, IMG.disposalDetail],
            price: 16.99,
            costPrice: 3.61,
            originalPrice: 19.99,
            weight: 72,
            sku: 'CJQX3861527',
            shippingTime: '3-7 Business Days',
            tags: ['appliance-care', 'garbage-disposal', 'cleaning-tablets', 'us-warehouse', 'cj-import'],
            variants: [
                {
                    id: '2135668947618795522',
                    name: '24 Tablets',
                    sku: 'CJQX38615270001',
                    price: 16.99,
                    costPrice: 3.61,
                    originalPrice: 19.99,
                    image: IMG.disposalMain,
                    properties: '24 tablets per carton',
                    inStock: true,
                },
            ],
            description:
                '<p><b>What it is</b><br/>Individually wrapped cleaning tablets for kitchen sink disposals. Each carton contains 24 tablets made with sodium bicarbonate and citric acid.</p>' +
                '<p><b>How to use</b><br/>Use as directed on the carton, then rinse with running water. Keep away from children.</p>' +
                MULTIPACK_NOTE +
                SHIPPING_NOTE +
                `<p><img src="${IMG.disposalDetail}" alt="Garbage Disposal Cleaner Tablets, 24-Pack — label and how-to-use card" loading="lazy"/></p>`,
        },
        {
            ...base,
            id: 'cj-2136303565572599809',
            cjPid: '2136303565572599809',
            slug: 'washing-machine-drum-cleaning-tablets-12-pack',
            name: 'Washing Machine Drum Cleaning Tablets, 12-Pack',
            shortDescription:
                'A retail box of 12 tablets for cleaning the drum of a compatible washing machine.',
            category: 'Appliance Care',
            images: [IMG.washerMain, IMG.washerDetail],
            price: 14.99,
            costPrice: 3.61,
            originalPrice: 17.99,
            weight: 181,
            sku: 'CJQX3869055',
            shippingTime: '3-7 Business Days',
            tags: ['appliance-care', 'washing-machine', 'cleaning-tablets', 'us-warehouse', 'cj-import'],
            variants: [
                {
                    id: '2136303565828452354',
                    name: '12 Tablets',
                    sku: 'CJQX38690550001',
                    price: 14.99,
                    costPrice: 3.61,
                    originalPrice: 17.99,
                    image: IMG.washerMain,
                    properties: '1 box of 12 cleaning tablets',
                    inStock: true,
                },
            ],
            description:
                '<p><b>What it is</b><br/>A retail box of 12 cleaning tablets for the drum of a compatible washing machine.</p>' +
                '<p><b>How to use</b><br/>Use only in an empty compatible washing machine, as directed. Do not mix with other cleaners.</p>' +
                MULTIPACK_NOTE +
                SHIPPING_NOTE +
                `<p><img src="${IMG.washerDetail}" alt="Washing Machine Drum Cleaning Tablets, 12-Pack — label and how-to-use card" loading="lazy"/></p>`,
        },
        {
            ...base,
            id: 'cj-2118460334976778242',
            cjPid: '2118460334976778242',
            slug: 'coffee-machine-cleaning-tablets-74g',
            name: 'Coffee Machine Cleaning Tablets, 74 g',
            shortDescription:
                'Effervescent tablets for compatible coffee machines — help lift scale and coffee residue from the brew path.',
            category: 'Appliance Care',
            images: [IMG.coffee3, IMG.coffee1, IMG.coffee4, IMG.coffee2],
            price: 21.99,
            costPrice: 6.09,
            originalPrice: 25.99,
            weight: 74,
            sku: 'CJQX3578983',
            shippingTime: '2-8 Business Days',
            tags: ['appliance-care', 'coffee-machine', 'cleaning-tablets', 'us-warehouse', 'cj-import'],
            variants: [
                {
                    id: '2118460335110995970',
                    name: '74 g Pack',
                    sku: 'CJQX35789830001',
                    price: 21.99,
                    costPrice: 6.09,
                    originalPrice: 25.99,
                    image: IMG.coffee3,
                    properties: '74 g pack of effervescent tablets',
                    inStock: true,
                },
            ],
            description:
                '<p><b>What it is</b><br/>Effervescent cleaning tablets for compatible coffee machines, made with sodium bicarbonate and sodium dodecylbenzene sulfonate. 74 g pack.</p>' +
                '<p><b>How to use</b><br/>Clean the filter basket and filter first, place a tablet in the basket, add water and run a cleaning cycle. Follow your machine manual for compatible use.</p>' +
                MULTIPACK_NOTE +
                SHIPPING_NOTE +
                `<p><img src="${IMG.coffee4}" alt="Coffee Machine Cleaning Tablets, 74 g" loading="lazy"/></p>`,
        },
    ];
}

const products = JSON.parse(fs.readFileSync(FILE, 'utf8'));
if (!Array.isArray(products)) throw new Error('Unexpected catalog format in ' + FILE);

const incoming = build();
const incomingIds = new Set(incoming.map((p) => p.id));
const incomingPids = new Set(incoming.map((p) => p.cjPid));
const incomingSlugs = new Set(incoming.map((p) => p.slug));

const before = products.length;
const kept = products.filter(
    (p) => !incomingIds.has(p.id) && !incomingPids.has(p.cjPid) && !incomingSlugs.has(p.slug)
);
const next = [...incoming, ...kept];

// Guard against duplicate ids/slugs/skus sneaking in
for (const key of ['id', 'slug', 'sku', 'cjPid']) {
    const seen = new Set();
    for (const p of next) {
        if (seen.has(p[key])) throw new Error(`Duplicate ${key}: ${p[key]}`);
        seen.add(p[key]);
    }
}

console.log(`catalog: ${before} -> ${next.length} (replaced ${before - kept.length}, added ${incoming.length})`);
for (const p of incoming) {
    console.log(`  + ${p.id} | ${p.name} | $${p.price.toFixed(2)} (cost $${p.costPrice.toFixed(2)}) | ${p.category} | slug ${p.slug}`);
}

if (DRY) {
    console.log('dry run — nothing written');
} else {
    fs.writeFileSync(FILE, JSON.stringify(next, null, 2) + '\n', 'utf8');
    console.log('written:', FILE);
}
