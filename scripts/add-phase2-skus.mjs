#!/usr/bin/env node
/**
 * Phase 2 catalog refresh:
 *   1. Removes the legacy cat-litter-box listings that were left over from the review era
 *      (zero US stock in production) — keeping only the categories we actually sell today:
 *      Appliance Care, Home Cleaning, Cat Litter Boxes & Enclosures.
 *   2. Adds six new US-warehouse SKUs verified live against CJ inventory + US freight
 *      (raw responses in data/cj-phase2-raw/, 2026-12-25):
 *        - 2097288082857938946  Kettle Descaler Powder, 6 × 30 g       (US 685, cost $3.61, USPS 3–7d $5.67) → $14.99
 *        - 2135138035068882945  Dishwasher Cleaner Tablets, 12-Pack    (US 295, cost $3.61, USPS 3–7d $5.67) → $14.99
 *        - 1924716207562600450  Ice Maker Cleaner, 3-Pack (100 ml)     (US 362, cost $17.97, free US freight 3–5d) → $29.99
 *        - 2135038763307970561  Espresso Machine Cleaning Tablets 100g (US 49,  cost $3.61, USPS 3–7d $5.67) → $15.99
 *        - 2097552363392442369  Replacement Spin Mop Heads, 6-Pack     (US 96,  cost $15.33, free US freight 3–5d) → $24.99
 *        - 2095372107440119810  Tile & Grout Cleaner, 237 ml           (US 113, cost $3.61, USPS 3–7d $5.67) → $13.99
 *   3. Cleans up existing listings: strips supplier <img> embeds from descriptions, rewrites the
 *      cat listings in store voice, trims a stray leading space and hides a duplicate listing.
 *
 * Usage: node scripts/add-phase2-skus.mjs [--file=data/shop-products.json] [--dry-run]
 * Idempotent: re-running produces the same catalog.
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

const KEEP_CATEGORIES = new Set(['Appliance Care', 'Cat Litter Boxes & Enclosures']);

const MULTIPACK_NOTE =
    '<p><b>Multi-pack savings</b><br/>Buy 2 packs and use code <b>SAVE10</b> at checkout for 10% off orders of $29 or more. Buy 3 and use <b>SAVE15</b> for 15% off orders of $44 or more.</p>';
const SHIPPING_NOTE =
    '<p><b>Shipping</b><br/>Ships from our US warehouse — free shipping on orders over $50.</p>';

const IMG = {
    kettle: [
        'https://cf.cjdropshipping.com/17888256/6a24eee0-f0be-4882-8168-c4362808652d.jpg',
        'https://cf.cjdropshipping.com/17888256/9a9f5f04-efeb-41b9-8f5c-7c98151c6b8c.jpg',
        'https://cf.cjdropshipping.com/17888256/64b191d4-7e69-4440-a86f-6005f5cd50c6.jpg',
        'https://cf.cjdropshipping.com/17888256/ea53c253-34fd-4a23-b73a-7bcfc451a99d.jpg',
    ],
    dishwasher: [
        'https://cf.cjdropshipping.com/17978112/5d27f3b6-0109-43a2-a76c-f46f1bf95291.jpg',
        'https://cf.cjdropshipping.com/17978112/50722ca3-4a22-44a7-811f-c8d70d22460e.jpg',
        'https://cf.cjdropshipping.com/17978112/c600202e-78b5-4d3d-96a5-3f5b6b42cd35.jpg',
    ],
    iceMaker: [
        'https://cf.cjdropshipping.com/5c7e19c5-8deb-4976-98fa-3747e2a287e3.jpg',
        'https://cf.cjdropshipping.com/b7b38508-0a35-4122-966f-d00c919b3055.png',
        'https://cf.cjdropshipping.com/df4a0567-4887-4564-81cb-a1fbd296ee60.jpg',
        'https://cf.cjdropshipping.com/e943b189-ccd0-4709-8074-eb955fe5bcd6.jpg',
    ],
    espresso: [
        'https://cf.cjdropshipping.com/17978112/aa3b2066-57f1-4268-b88b-86f0c08eb3c4.jpg',
        'https://cf.cjdropshipping.com/17978112/3011ae36-fadf-4113-9560-b1314be04adc.jpg',
    ],
    mop: [
        'https://cf.cjdropshipping.com/doba-import/1e500dc781fd4e638ebd99c285ef1abc.jpg',
        'https://cf.cjdropshipping.com/doba-import/8acd9809abe4472c9efdafa44fde86cc.jpg',
        'https://cf.cjdropshipping.com/doba-import/ed6bc122e7ad4992822a5007b365d6ac.jpg',
        'https://cf.cjdropshipping.com/doba-import/f017afb82c7b4eebbca99f6dd0c060d5.jpg',
    ],
    grout: [
        'https://cf.cjdropshipping.com/17883936/99ef1b2b-953b-431e-87be-c9698c2136b7.jpg',
        'https://cf.cjdropshipping.com/17883936/0c46ffbb-adea-4b5f-ab2e-46f582662f3e.jpg',
        'https://cf.cjdropshipping.com/17883936/e3d4a661-cd92-4605-8ee4-52ea6c751970.jpg',
        'https://cf.cjdropshipping.com/17883936/1de5ceca-45fe-4798-9138-76b3100fad8c.jpg',
    ],
};

const CAT_TEXT = {
    hoodedShort:
        'Enclosed hooded litter box with a pull-out drawer, two deodorizer pouches, a scoop and a litter-trapping mat — 18.5" W × 17.75" D × 16.5" H.',
    hoodedDesc:
        '<p><b>What it is</b><br/>A fully enclosed, hooded cat litter box with a house-style silhouette and a covered push-door entrance. The hood keeps odors in and gives your cat privacy; two deodorizer pouches tuck into the top chimney to keep the air fresh.</p>' +
        '<p><b>Why you\'ll like it</b></p>' +
        '<ul>' +
        '<li><b>Pull-out drawer tray</b> — slide it out to change litter instead of lifting the whole lid.</li>' +
        '<li><b>Two deodorizer pouches</b> included; stash them in the chimney to help control odors.</li>' +
        '<li><b>Scoop and litter mat included</b> — the mat catches tracked litter at the entrance.</li>' +
        '<li><b>Dimensions:</b> overall 18.5" W × 17.75" D × 16.5" H · front door 8" W × 7" H · weight capacity 18 lbs (suitable for cats up to 10 lbs).</li>' +
        '</ul>' +
        SHIPPING_NOTE,
    vevorShort:
        'Wooden cat litter box enclosure in a white furniture finish — a cabinet-style unit that hides the litter tray in plain sight.',
    vevorDesc:
        '<p><b>What it is</b><br/>A wooden cat litter box enclosure with a white furniture finish — a cabinet-style unit designed to hold a litter tray out of sight so it reads as a piece of furniture, not a litter box.</p>' +
        '<p><b>Good to know</b><br/>Check the internal dimensions against your litter tray and your cat\'s headroom before ordering. Wipe clean with a damp cloth.</p>' +
        SHIPPING_NOTE,
};

function buildNew(now) {
    const base = { currency: 'USD', inStock: true, visible: true, warehouse: 'US', shippingOrigin: 'US Domestic Warehouse', cjStatus: 'active', lastSyncedAt: now, createdAt: now, updatedAt: now };

    return [
        {
            ...base,
            featured: true,
            id: 'cj-2097288082857938946',
            cjPid: '2097288082857938946',
            slug: 'kettle-descaler-powder-6-packets',
            name: 'Kettle Descaler Powder, 6 × 30 g Packets',
            shortDescription:
                'Six single-use 30 g sachets that dissolve limescale from electric kettles — no scrubbing, better-tasting water.',
            category: 'Appliance Care',
            images: IMG.kettle,
            price: 14.99,
            costPrice: 3.61,
            originalPrice: 17.99,
            weight: 204,
            sku: 'CJQX31455360001',
            shippingTime: '3-7 Business Days',
            tags: ['appliance-care', 'kettle', 'descaler', 'us-warehouse', 'cj-import'],
            variants: [
                {
                    id: '2097288083000545282',
                    name: '6 × 30 g Packets',
                    sku: 'CJQX31455360001',
                    price: 14.99,
                    costPrice: 3.61,
                    originalPrice: 17.99,
                    image: IMG.kettle[0],
                    properties: '6 packets × 30 g',
                    inStock: true,
                },
            ],
            description:
                '<p><b>What it is</b><br/>Six single-use 30 g sachets of kettle descaler powder (180 g total) for a practical household descaling routine.</p>' +
                '<p><b>How to use</b><br/>Follow the packet dosage and water-temperature directions. Dissolve the powder in water, let it sit for the labelled contact time, discard the solution and rinse the kettle thoroughly several times before boiling drinking water again.</p>' +
                '<p><b>Good to know</b><br/>Use only where the kettle maker\'s care guide permits descaling powder. Do not ingest, avoid eyes and skin, keep away from children, and never mix with another cleaner.</p>' +
                MULTIPACK_NOTE +
                SHIPPING_NOTE,
        },
        {
            ...base,
            featured: true,
            id: 'cj-2135138035068882945',
            cjPid: '2135138035068882945',
            slug: 'dishwasher-cleaner-tablets-12-pack',
            name: 'Dishwasher Cleaner Tablets, 12-Pack',
            shortDescription:
                'A 12-tablet pack for cleaning the interior of a compatible dishwasher — helps lift grease and limescale between washes.',
            category: 'Appliance Care',
            images: IMG.dishwasher,
            price: 14.99,
            costPrice: 3.61,
            originalPrice: 17.99,
            weight: 68,
            sku: 'CJQX38536930001',
            shippingTime: '3-7 Business Days',
            tags: ['appliance-care', 'dishwasher', 'cleaning-tablets', 'us-warehouse', 'cj-import'],
            variants: [
                {
                    id: '2135138035182129154',
                    name: '12 Tablets',
                    sku: 'CJQX38536930001',
                    price: 14.99,
                    costPrice: 3.61,
                    originalPrice: 17.99,
                    image: IMG.dishwasher[0],
                    properties: '1 pack of 12 tablets',
                    inStock: true,
                },
            ],
            description:
                '<p><b>What it is</b><br/>A pack of 12 tablets for cleaning the interior of a compatible dishwasher — one tablet per cleaning cycle.</p>' +
                '<p><b>How to use</b><br/>Follow the pack label and your dishwasher manual. Do not mix with other cleaners and keep out of reach of children.</p>' +
                MULTIPACK_NOTE +
                SHIPPING_NOTE,
        },
        {
            ...base,
            featured: true,
            id: 'cj-1924716207562600450',
            cjPid: '1924716207562600450',
            slug: 'ice-maker-cleaner-3-pack',
            name: 'Ice Maker Cleaner, 3-Pack (100 ml)',
            shortDescription:
                'Three 100 ml bottles of liquid cleaner for countertop and portable ice makers — dissolves mineral buildup and helps ice taste fresh.',
            category: 'Appliance Care',
            images: IMG.iceMaker,
            price: 29.99,
            costPrice: 17.97,
            originalPrice: 34.99,
            weight: 123,
            sku: 'CJJT238089403CX',
            shippingTime: '3-5 Business Days',
            tags: ['appliance-care', 'ice-maker', 'descaler', 'us-warehouse', 'cj-import'],
            variants: [
                {
                    id: '1924716207688429571',
                    name: '3 Bottles',
                    sku: 'CJJT238089403CX',
                    price: 29.99,
                    costPrice: 17.97,
                    originalPrice: 34.99,
                    image: IMG.iceMaker[0],
                    properties: '3 × 100 ml bottles',
                    inStock: true,
                },
            ],
            description:
                '<p><b>What it is</b><br/>A three-pack of liquid ice maker cleaner (3 × 100 ml). Helps dissolve oil, mineral scale and residue that builds up in countertop and portable ice makers.</p>' +
                '<p><b>How to use</b><br/>Switch off and unplug the ice maker, remove the ice and drain the tank. Add cleaner and water to the water tank in a 1:1 ratio, run a cleaning cycle, then drain, rinse with clean water and wipe the inside with a damp cloth.</p>' +
                '<p><b>Good to know</b><br/>Use only in ice makers whose care guide allows liquid cleaner. Keep away from children and avoid contact with eyes and skin.</p>' +
                MULTIPACK_NOTE +
                SHIPPING_NOTE,
        },
        {
            ...base,
            featured: true,
            id: 'cj-2097552363392442369',
            cjPid: '2097552363392442369',
            slug: 'replacement-spin-mop-heads-6-pack',
            name: 'Replacement Spin Mop Heads, 6-Pack',
            shortDescription:
                'Six machine-washable microfiber refill heads for 360° spin mops — fits mop bases with a 6–6.5 inch inner diameter.',
            category: 'Home Cleaning',
            images: IMG.mop,
            price: 24.99,
            costPrice: 15.33,
            originalPrice: 29.99,
            weight: 454,
            sku: 'CJGJ31478410001',
            shippingTime: '3-5 Business Days',
            tags: ['home-cleaning', 'mop-heads', 'microfiber', 'us-warehouse', 'cj-import'],
            variants: [
                {
                    id: '2097552363631517698',
                    name: '6-Pack',
                    sku: 'CJGJ31478410001',
                    price: 24.99,
                    costPrice: 15.33,
                    originalPrice: 29.99,
                    image: IMG.mop[0],
                    properties: '6 microfiber mop heads (pole not included)',
                    inStock: true,
                },
            ],
            description:
                '<p><b>What it is</b><br/>Six replacement microfiber mop heads for 360° spin mops — a year\'s worth of refills for regular home cleaning.</p>' +
                '<p><b>How to use</b><br/>Check your mop base diameter before ordering: the plastic dome measures 6.5" and fits mop heads with a 6–6.5" inner diameter. Socket the head onto your mop until it clicks into place.</p>' +
                '<p><b>Good to know</b><br/>Machine washable for repeated use. Super-absorbent microfiber strands work wet or dry on tile, wood, laminate, windows and cars without scratching. Pole not included.</p>' +
                SHIPPING_NOTE,
        },
        {
            ...base,
            featured: true,
            id: 'cj-2095372107440119810',
            cjPid: '2095372107440119810',
            slug: 'tile-grout-cleaner-237ml',
            name: 'Tile & Grout Cleaner, 237 ml',
            shortDescription:
                'A concentrated descaling cleaner for glazed ceramic tile and grout lines — lifts grime, haze and water stains.',
            category: 'Home Cleaning',
            images: IMG.grout,
            price: 13.99,
            costPrice: 3.61,
            originalPrice: 16.99,
            weight: 281,
            sku: 'CJQX31230650001',
            shippingTime: '3-7 Business Days',
            tags: ['home-cleaning', 'tile-cleaner', 'grout', 'us-warehouse', 'cj-import'],
            variants: [
                {
                    id: '2095372107666612226',
                    name: '237 ml Bottle',
                    sku: 'CJQX31230650001',
                    price: 13.99,
                    costPrice: 3.61,
                    originalPrice: 16.99,
                    image: IMG.grout[0],
                    properties: '1 × 237 ml bottle',
                    inStock: true,
                },
            ],
            description:
                '<p><b>What it is</b><br/>A liquid acid descaling cleaner in a 237 ml bottle for glazed ceramic tile and grout lines — for grime, haze and water stains in kitchens, bathrooms and entryways.</p>' +
                '<p><b>How to use</b><br/>Ventilate the area, wear gloves and eye protection, and test a hidden spot first. Apply with a damp cloth as labelled, then rinse thoroughly with clean water.</p>' +
                '<p><b>Good to know</b><br/>Use only on compatible glazed ceramic tile and grout. Avoid natural stone, metal, painted or coated finishes unless their care guide permits it. Never mix with acids, ammonia, bleach or other cleaners.</p>' +
                SHIPPING_NOTE,
        },
        {
            ...base,
            featured: false,
            id: 'cj-2135038763307970561',
            cjPid: '2135038763307970561',
            slug: 'espresso-machine-cleaning-tablets-100g',
            name: 'Espresso Machine Cleaning Tablets, 100 g',
            shortDescription:
                'Pre-measured cleaning tablets for compatible espresso machines — one 100 g bottle for routine cleaning.',
            category: 'Appliance Care',
            images: IMG.espresso,
            price: 15.99,
            costPrice: 3.61,
            originalPrice: 18.99,
            weight: 125,
            sku: 'CJQX38532880001',
            shippingTime: '3-7 Business Days',
            tags: ['appliance-care', 'espresso-machine', 'cleaning-tablets', 'us-warehouse', 'cj-import'],
            variants: [
                {
                    id: '2135038763387662337',
                    name: '100 g Bottle',
                    sku: 'CJQX38532880001',
                    price: 15.99,
                    costPrice: 3.61,
                    originalPrice: 18.99,
                    image: IMG.espresso[0],
                    properties: '1 bottle of 100 g tablets',
                    inStock: true,
                },
            ],
            description:
                '<p><b>What it is</b><br/>Pre-measured cleaning tablets for compatible espresso machines, supplied in a 100 g bottle so you can dose one tablet at a time.</p>' +
                '<p><b>How to use</b><br/>Follow your machine manual and the product label for compatibility, dosing and rinsing. Keep separate from food.</p>' +
                MULTIPACK_NOTE +
                SHIPPING_NOTE,
        },
    ];
}

/** Clean up the listings we keep from earlier phases. */
function cleanExisting(p) {
    const out = { ...p };

    // Strip supplier <img> embeds from descriptions (images are shown in the gallery instead).
    if (typeof out.description === 'string') {
        out.description = out.description
            .replace(/<p>\s*<img\b[^>]*\/?>\s*<\/p>/gi, '')
            .replace(/<img\b[^>]*\/?>/gi, '')
            .trim();
    }
    if (typeof out.name === 'string') out.name = out.name.replace(/\s+/g, ' ').trim();
    if (typeof out.shortDescription === 'string') out.shortDescription = out.shortDescription.replace(/\s+/g, ' ').trim();

    // Cat listings: bring copy into the store's voice and refresh tags / variant names.
    if (out.category === 'Cat Litter Boxes & Enclosures') {
        const isVevor = out.id === 'cj-1905633337470636033';
        if (isVevor) {
            out.name = 'VEVOR Wooden Cat Litter Box Enclosure, White';
            out.shortDescription = CAT_TEXT.vevorShort;
            out.description = CAT_TEXT.vevorDesc;
            out.tags = ['cat-litter-box', 'enclosure', 'furniture', 'us-warehouse', 'cj-import'];
        } else {
            const isGray = out.id === 'cj-2009539717532475394';
            out.name = `Hooded Cat Litter Box with Litter Mat & Scoop, ${isGray ? 'Gray' : 'Light Blue'}`;
            out.shortDescription = CAT_TEXT.hoodedShort;
            out.description = CAT_TEXT.hoodedDesc;
            out.tags = ['cat-litter-box', 'hooded', 'enclosed', 'us-warehouse', 'cj-import'];
            // The $42.99 listing is a duplicate of the same Light Blue hooded box from another CJ supplier — hide it.
            if (out.id === 'cj-2003462246973943809') {
                out.visible = false;
                out.featured = false;
            }
        }
        if (Array.isArray(out.variants)) {
            out.variants = out.variants.map((v) => ({
                ...v,
                properties: v.properties === 'Option 1' ? 'Standard' : v.properties,
            }));
        }
        if (isVevor && Array.isArray(out.variants)) {
            out.variants = out.variants.map((v) => ({ ...v, properties: v.properties === 'Standard' ? 'White' : v.properties }));
        }
    }

    // Keep featured flags consistent for the appliance line (all seven are featured; espresso too).
    if (out.category === 'Appliance Care') out.featured = true;

    return out;
}

const products = JSON.parse(fs.readFileSync(FILE, 'utf8'));
if (!Array.isArray(products)) throw new Error('Unexpected catalog format in ' + FILE);

const existingKept = products.filter((p) => KEEP_CATEGORIES.has(p.category)).map(cleanExisting);
const dropCount = products.length - existingKept.length;

const now = new Date().toISOString();
const incoming = buildNew(now);
const incomingIds = new Set(incoming.map((p) => p.id));
const keptExisting = existingKept.filter((p) => !incomingIds.has(p.id));

// Deliberate storefront order: existing Appliance Care → new Appliance Care → Home Cleaning → cat range.
const newAppliance = incoming.filter((p) => p.category === 'Appliance Care');
const newHome = incoming.filter((p) => p.category === 'Home Cleaning');
const existingAppliance = keptExisting.filter((p) => p.category === 'Appliance Care');
const existingCat = keptExisting.filter((p) => p.category === 'Cat Litter Boxes & Enclosures');
// Put the duplicate hidden listing last so visible cards stay together.
existingCat.sort((a, b) => Number(a.visible === false) - Number(b.visible === false));

const next = [...existingAppliance, ...newAppliance, ...newHome, ...existingCat];

const seen = new Set();
for (const p of next) {
    if (seen.has(p.id)) throw new Error('Duplicate id: ' + p.id);
    seen.add(p.id);
}
for (const key of ['slug', 'sku', 'cjPid']) {
    const s = new Set();
    for (const p of next) {
        if (s.has(p[key])) throw new Error(`Duplicate ${key}: ${p[key]}`);
        s.add(p[key]);
    }
}

console.log(`catalog: ${products.length} -> ${next.length} (dropped ${dropCount} legacy listings, added ${incoming.length} new SKUs)`);
for (const p of next) {
    console.log(`  ${p.visible === false ? '(hidden) ' : ''}${p.id} | ${p.category} | ${p.name} | $${p.price.toFixed(2)}`);
}

if (DRY) {
    console.log('dry run — nothing written');
} else {
    fs.writeFileSync(FILE, JSON.stringify(next, null, 2) + '\n', 'utf8');
    console.log('written:', FILE);
}
