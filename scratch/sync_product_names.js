const fs = require('fs');
const path = require('path');

// 1. Update src/data/products.ts
const prodFilePath = path.join(__dirname, '../src/data/products.ts');
const prodContent = fs.readFileSync(prodFilePath, 'utf8');
const pStart = prodContent.indexOf('= [') + 2;
const pEnd = prodContent.lastIndexOf('];') + 1;
const products = JSON.parse(prodContent.substring(pStart, pEnd));

products.forEach(p => {
  if (p.sku) {
    p.name = p.sku;
  }
});

const newProductsTs = `import { Product } from "@/types";\n\nexport const products: Product[] = ${JSON.stringify(products, null, 2)};\n`;
fs.writeFileSync(prodFilePath, newProductsTs, 'utf8');
console.log(`Updated ${products.length} products in products.ts (name = sku)`);

// 2. Update src/lib/data-layer/seedData.ts
const seedFilePath = path.join(__dirname, '../src/lib/data-layer/seedData.ts');
let seedContent = fs.readFileSync(seedFilePath, 'utf8');

const prodStartMarker = 'export const initialProducts: Product[] = ';
const prodStartIdx = seedContent.indexOf(prodStartMarker) + prodStartMarker.length;
const invMarker = 'export const initialInventoryUnits: InventoryUnit[] = ';
const invMarkerIdx = seedContent.indexOf(invMarker);
const prodEndIdx = seedContent.lastIndexOf('];', invMarkerIdx) + 1;

const seedProducts = JSON.parse(seedContent.substring(prodStartIdx, prodEndIdx));
const skuMap = new Map();
seedProducts.forEach(p => {
  if (p.sku) {
    p.name = p.sku;
    skuMap.set(p.id, p.sku);
  }
});

const bMark = 'export const initialBookings: Booking[] = ';
const bIdx = seedContent.indexOf(bMark);
const invStartIdx = invMarkerIdx + invMarker.length;
const invEndIdx = seedContent.lastIndexOf('];', bIdx) + 1;

const seedInventory = JSON.parse(seedContent.substring(invStartIdx, invEndIdx));
seedInventory.forEach(u => {
  if (skuMap.has(u.productId)) {
    u.productName = skuMap.get(u.productId);
  }
});

const updatedSeedContent = seedContent.substring(0, seedContent.indexOf(prodStartMarker)) +
  `export const initialProducts: Product[] = ${JSON.stringify(seedProducts, null, 2)};\n\n` +
  `export const initialInventoryUnits: InventoryUnit[] = ${JSON.stringify(seedInventory, null, 2)};\n\n` +
  seedContent.substring(bIdx);

fs.writeFileSync(seedFilePath, updatedSeedContent, 'utf8');
console.log(`Updated seedData.ts: ${seedProducts.length} products and ${seedInventory.length} inventory units`);

console.log('Product names synchronized with product codes successfully!');
