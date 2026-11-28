const fs = require('fs');
const path = require('path');

const prodFile = fs.readFileSync(path.join(__dirname, '../src/data/products.ts'), 'utf8');
const seedFile = fs.readFileSync(path.join(__dirname, '../src/lib/data-layer/seedData.ts'), 'utf8');

// Match all GAUN-xxx products in products.ts
const regex = /"id":\s*"(prod-gaun-\d+)",\s*"sku":\s*"(GAUN-\d+)",[\s\S]*?"name":\s*"([^"]+)",[\s\S]*?"price":\s*(\d+)/g;
let match;
const products = [];
while ((match = regex.exec(prodFile)) !== null) {
  products.push({
    id: match[1],
    sku: match[2],
    name: match[3],
    price: Number(match[4]),
  });
}

console.log(`Total Gaun products in products.ts: ${products.length}`);
products.forEach((p, i) => {
  console.log(`${(i + 1).toString().padStart(2, ' ')}. [${p.sku}] ${p.name} — Rp${p.price.toLocaleString('id-ID')}`);
});

// Count in seedData.ts
const seedProdCount = (seedFile.match(/"id":\s*"prod-gaun-\d+"/g) || []).length;
const seedInvCount = (seedFile.match(/"id":\s*"inv-gaun-\d+"/g) || []).length;
console.log(`\nSeed Data Verification:`);
console.log(`- Gaun Products in initialProducts: ${seedProdCount}`);
console.log(`- Gaun Inventory Units in initialInventoryUnits: ${seedInvCount}`);
