const fs = require('fs');
const path = './data/shop-products.json';
const products = JSON.parse(fs.readFileSync(path, 'utf8'));

function toCharmPrice(val) {
    if (!val || val <= 0) return 0;
    if (val < 10) {
        return Math.floor(val) + 0.99;
    }
    const rounded = Math.ceil(val);
    return rounded - 0.01;
}

let modifiedCount = 0;
products.forEach(p => {
    const oldPrice = p.price;
    p.price = toCharmPrice(p.price);

    // Ensure originalPrice gives an attractive 18% - 25% anchor discount
    if (!p.originalPrice || p.originalPrice <= p.price) {
        const rawAnchor = p.price * 1.25;
        p.originalPrice = Math.ceil(rawAnchor) - 0.01;
    } else {
        p.originalPrice = toCharmPrice(p.originalPrice);
    }

    // Update variants if any
    if (p.variants && p.variants.length > 0) {
        p.variants.forEach(v => {
            if (v.price) v.price = toCharmPrice(v.price);
        });
    }

    if (p.price !== oldPrice) modifiedCount++;
});

fs.writeFileSync(path, JSON.stringify(products, null, 2), 'utf8');

console.log('Successfully optimized ' + modifiedCount + ' products to .99 Charm Pricing!');
console.log('\n--- SAMPLE 8 OPTIMIZED PRODUCTS ---');
products.slice(0, 8).forEach(p => {
    const save = (p.originalPrice - p.price).toFixed(2);
    const savePct = Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100);
    console.log('• ' + p.name.slice(0, 38).padEnd(38) + ' | Now: $' + p.price.toFixed(2).padStart(7) + ' | Was: $' + p.originalPrice.toFixed(2).padStart(7) + ' | Save $' + save.padStart(6) + ' (' + savePct + '%)');
});
