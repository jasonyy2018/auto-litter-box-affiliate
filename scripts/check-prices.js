const fs = require('fs');
const path = require('path');

const dataFile = path.join(__dirname, '..', 'data', 'shop-products.json');
const products = JSON.parse(fs.readFileSync(dataFile, 'utf8'));

console.log('=== Checking Smart Cat Litter Box prices under $100 ===');
const cheapBoxes = products.filter(p => p.category === 'Smart Cat Litter Box' && p.price < 100);
console.log('Found ' + cheapBoxes.length + ' Smart Cat Litter Box products under $100:');
cheapBoxes.forEach((p, i) => {
  console.log(`[${i+1}] ${p.name} | Price: $${p.price} | Variants: ${p.variants?.length}`);
  p.variants?.slice(0, 3).forEach(v => console.log(`    Variant: ${v.name} -> $${v.price}`));
});
