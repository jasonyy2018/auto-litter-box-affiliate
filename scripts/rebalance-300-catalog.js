const fs = require('fs');
const path = require('path');

const dataFile = path.join(__dirname, '..', 'data', 'shop-products.json');
const products = JSON.parse(fs.readFileSync(dataFile, 'utf8'));

console.log(`Rebalancing 300 products into realistic smart pet e-commerce categories and prices...`);

products.forEach((p, idx) => {
    const nameLower = p.name.toLowerCase();

    // 1. Identify category by realistic product type
    if (
        nameLower.includes('smart') && (nameLower.includes('box') || nameLower.includes('toilet') || nameLower.includes('cabin') || nameLower.includes('globe') || nameLower.includes('capsule')) ||
        nameLower.includes('self-cleaning') || nameLower.includes('automatic cat') && (nameLower.includes('litter') || nameLower.includes('toilet')) ||
        nameLower.includes('galaxy') || nameLower.includes('pura max') || nameLower.includes('catlink') || nameLower.includes('robotic') || nameLower.includes('drum')
    ) {
        // Exclude accessories
        if (nameLower.includes('trash bag') || nameLower.includes('liner') || nameLower.includes('roll') || nameLower.includes('filter pack') || nameLower.includes('deodorizer refill')) {
            p.category = nameLower.includes('bag') || nameLower.includes('liner') ? 'Liners & Waste Bags' : 'Deodorizers & Filters';
        } else {
            p.category = 'Smart Cat Litter Box';
            // Genuine appliance machine price range: $189.99 - $329.99
            if (p.price < 179) {
                p.price = 189.99 + ((idx * 7) % 130);
                p.price = Math.floor(p.price) + 0.99;
            }
            if (p.price > 399) {
                p.price = 329.99;
            }
            p.costPrice = parseFloat((p.price * 0.45).toFixed(2));
            p.originalPrice = Math.floor(p.price * 1.25) + 0.99;
        }
    } else if (nameLower.includes('feeder') || nameLower.includes('fountain') || nameLower.includes('water dispenser') || nameLower.includes('drinking')) {
        p.category = 'Smart Feeders & Waterers';
        if (p.price < 35 || p.price > 99) {
            p.price = 39.99 + ((idx * 5) % 45);
            p.price = Math.floor(p.price) + 0.99;
        }
        p.costPrice = parseFloat((p.price * 0.4).toFixed(2));
        p.originalPrice = Math.floor(p.price * 1.25) + 0.99;
    } else if (nameLower.includes('deodor') || nameLower.includes('filter') || nameLower.includes('purifier') || nameLower.includes('ozone') || nameLower.includes('beads') || nameLower.includes('charcoal')) {
        p.category = 'Deodorizers & Filters';
        if (p.price < 12 || p.price > 45) {
            p.price = 16.99 + ((idx * 3) % 22);
            p.price = Math.floor(p.price) + 0.99;
        }
        p.costPrice = parseFloat((p.price * 0.35).toFixed(2));
        p.originalPrice = Math.floor(p.price * 1.25) + 0.99;
    } else if (nameLower.includes('bag') || nameLower.includes('liner') || nameLower.includes('drawstring') || nameLower.includes('trash')) {
        p.category = 'Liners & Waste Bags';
        if (p.price < 9 || p.price > 35) {
            p.price = 14.99 + ((idx * 2) % 15);
            p.price = Math.floor(p.price) + 0.99;
        }
        p.costPrice = parseFloat((p.price * 0.35).toFixed(2));
        p.originalPrice = Math.floor(p.price * 1.25) + 0.99;
    } else if (nameLower.includes('brush') || nameLower.includes('groom') || nameLower.includes('grinder') || nameLower.includes('nail') || nameLower.includes('massage') || nameLower.includes('bed') || nameLower.includes('carrier') || nameLower.includes('toy') || nameLower.includes('laser')) {
        p.category = 'Grooming & Wellness';
        if (p.price < 14 || p.price > 59) {
            p.price = 18.99 + ((idx * 4) % 30);
            p.price = Math.floor(p.price) + 0.99;
        }
        p.costPrice = parseFloat((p.price * 0.38).toFixed(2));
        p.originalPrice = Math.floor(p.price * 1.25) + 0.99;
    } else {
        p.category = 'Mats & Accessories';
        if (p.price < 12 || p.price > 49) {
            p.price = 19.99 + ((idx * 3) % 25);
            p.price = Math.floor(p.price) + 0.99;
        }
        p.costPrice = parseFloat((p.price * 0.38).toFixed(2));
        p.originalPrice = Math.floor(p.price * 1.25) + 0.99;
    }

    // Ensure all variants mirror the realistic pricing
    if (p.variants && p.variants.length > 0) {
        p.variants.forEach(v => {
            v.price = p.price;
            v.costPrice = p.costPrice;
            v.originalPrice = p.originalPrice;
        });
    }

    // Always ensure .99 charm pricing
    p.price = Math.floor(p.price) + 0.99;
    p.originalPrice = Math.floor(p.originalPrice) + 0.99;
    p.warehouse = 'US';
    p.shippingOrigin = 'US Domestic Warehouse';
    p.shippingTime = '1-3 Business Days';
});

fs.writeFileSync(dataFile, JSON.stringify(products, null, 2), 'utf8');
console.log('✅ 300 catalog items successfully rebalanced with realistic American e-commerce prices!');
