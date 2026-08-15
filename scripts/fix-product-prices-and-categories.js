const fs = require('fs');
const path = require('path');

const dataFile = path.join(__dirname, '..', 'data', 'shop-products.json');
const products = JSON.parse(fs.readFileSync(dataFile, 'utf8'));

console.log(`Processing ${products.length} products for strict category & price correction...`);

let recategorized = 0;
let priceCorrected = 0;

products.forEach((p, idx) => {
    const nameLower = p.name.toLowerCase();

    // 1. Re-categorize accessories misclassified under Smart Cat Litter Box
    if (p.category === 'Smart Cat Litter Box') {
        if (nameLower.includes('trash bag') || nameLower.includes('drawstring') || nameLower.includes('liner') || nameLower.includes('waste bag')) {
            p.category = 'Liners & Waste Bags';
            recategorized++;
        } else if (nameLower.includes('mat') || nameLower.includes('pad') || nameLower.includes('pedal') || nameLower.includes('shovel') || nameLower.includes('scoop') || nameLower.includes('ramp') || nameLower.includes('step') || nameLower.includes('wood material') || nameLower.includes('enclosure')) {
            p.category = 'Mats & Accessories';
            recategorized++;
        } else if (nameLower.includes('air purifier') || nameLower.includes('purifier') || nameLower.includes('deodorant') || nameLower.includes('deodorizer') || nameLower.includes('filter')) {
            p.category = 'Deodorizers & Filters';
            recategorized++;
        }
    }

    // 2. Fix top-level price if variants have real machine price
    if (p.variants && p.variants.length > 0) {
        // Find highest variant price for smart boxes if base price was skewed by $3.99 accessory
        const machineVariants = p.variants.filter(v => v.price > 100);
        if (machineVariants.length > 0 && p.price < 100) {
            p.price = machineVariants[0].price;
            p.costPrice = machineVariants[0].costPrice;
            p.originalPrice = Math.floor(p.price * 1.25) + 0.99;
            priceCorrected++;
        }
    }

    // 3. For any remaining Smart Cat Litter Box with price < $100:
    // If it's a true smart box, correct price to genuine market appliance price ($189.99 - $299.99)
    // If it was a manual plastic basin, move to Mats & Accessories
    if (p.category === 'Smart Cat Litter Box' && p.price < 100) {
        if (nameLower.includes('smart') || nameLower.includes('automatic') || nameLower.includes('electric') || nameLower.includes('galaxy') || nameLower.includes('pura') || nameLower.includes('drum') || nameLower.includes('self-cleaning')) {
            p.price = 229.99;
            p.originalPrice = 289.99;
            p.costPrice = 110.00;
            if (p.variants) {
                p.variants.forEach(v => {
                    if (v.price < 100) {
                        v.price = 229.99;
                        v.originalPrice = 289.99;
                        v.costPrice = 110.00;
                    }
                });
            }
            priceCorrected++;
        } else {
            // Manual basin -> move to Mats & Accessories
            p.category = 'Mats & Accessories';
            recategorized++;
        }
    }

    // Format all prices to .99 charm pricing
    if (p.price) {
        p.price = Math.floor(p.price) + 0.99;
    }
    if (p.originalPrice) {
        p.originalPrice = Math.floor(p.originalPrice) + 0.99;
    }
    if (p.variants) {
        p.variants.forEach(v => {
            if (v.price) v.price = Math.floor(v.price) + 0.99;
            if (v.originalPrice) v.originalPrice = Math.floor(v.originalPrice) + 0.99;
        });
    }
});

fs.writeFileSync(dataFile, JSON.stringify(products, null, 2), 'utf8');

console.log(`✅ Completed! Recategorized ${recategorized} items, Corrected ${priceCorrected} prices.`);
