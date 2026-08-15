const fs = require('fs');
const path = require('path');
const dataFile = path.join(__dirname, '..', 'data', 'shop-products.json');
const products = JSON.parse(fs.readFileSync(dataFile, 'utf8'));

const cats = {};
products.forEach(p => {
    cats[p.category] = (cats[p.category] || 0) + 1;
});
console.log('Category Distribution across all 300 products:');
for (const [c, count] of Object.entries(cats)) {
    const list = products.filter(p => p.category === c);
    const min = Math.min(...list.map(p => p.price));
    const max = Math.max(...list.map(p => p.price));
    console.log(`- ${c}: ${count} products | Price Range: $${min.toFixed(2)} - $${max.toFixed(2)}`);
}
