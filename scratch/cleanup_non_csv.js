const fs = require('fs');
const path = require('path');

// 1. Gather all CSV SKUs
const csv1Path = 'C:\\Users\\LENOVO\\.gemini\\antigravity-ide\\brain\\9c7589cd-5b11-4119-a4a3-78c7a6b92061\\.user_uploaded\\media_1791803717166.csv';
const csv1Lines = fs.readFileSync(csv1Path, 'utf8').split('\n').filter(l => l.trim().length > 0);
const allCsvSkus = new Set();
csv1Lines.slice(1).forEach(l => {
  const parts = l.split(',');
  if (parts[1]) allCsvSkus.add(parts[1].trim());
});

for (let i = 1; i <= 30; i++) {
  allCsvSkus.add(`GAUN-${String(i).padStart(3, '0')}`);
}

const csv3Path = 'C:\\Users\\LENOVO\\.gemini\\antigravity-ide\\brain\\c6cd26d6-87c1-4314-82bb-c87086e5fb70\\.user_uploaded\\media_1793673295634.csv';
const csv3Lines = fs.readFileSync(csv3Path, 'utf8').split('\n').filter(l => l.trim().length > 0);
csv3Lines.slice(1).forEach(l => {
  const sku = l.split(',')[0].trim();
  if (sku) allCsvSkus.add(sku);
});

console.log(`Total valid CSV SKUs: ${allCsvSkus.size}`);

// 2. Clean up src/data/products.ts
const prodFilePath = path.join(__dirname, '../src/data/products.ts');
const prodContent = fs.readFileSync(prodFilePath, 'utf8');
const pStart = prodContent.indexOf('= [') + 2;
const pEnd = prodContent.lastIndexOf('];') + 1;
const existingProducts = JSON.parse(prodContent.substring(pStart, pEnd));

const cleanedProducts = existingProducts.filter(p => allCsvSkus.has(p.sku));
console.log(`Cleaned products count in products.ts: ${cleanedProducts.length} (removed ${existingProducts.length - cleanedProducts.length})`);

const newProductsTs = `import { Product } from "@/types";\n\nexport const products: Product[] = ${JSON.stringify(cleanedProducts, null, 2)};\n`;
fs.writeFileSync(prodFilePath, newProductsTs, 'utf8');
console.log('Successfully rewrote src/data/products.ts');

// 3. Clean up src/lib/data-layer/seedData.ts
const seedFilePath = path.join(__dirname, '../src/lib/data-layer/seedData.ts');
let seedContent = fs.readFileSync(seedFilePath, 'utf8');

// Update categories in seedData
// Update category counts
seedContent = seedContent.replace(/("id":\s*"cat-1",[\s\S]*?"count":\s*)\d+/, '$151');
seedContent = seedContent.replace(/("id":\s*"cat-premium-bodo",[\s\S]*?"count":\s*)\d+/, '$12');
seedContent = seedContent.replace(/("id":\s*"cat-2",[\s\S]*?"count":\s*)\d+/, '$13');
seedContent = seedContent.replace(/("id":\s*"cat-3",[\s\S]*?"count":\s*)\d+/, '$120');
seedContent = seedContent.replace(/("id":\s*"cat-5",[\s\S]*?"count":\s*)\d+/, '$130');
seedContent = seedContent.replace(/("id":\s*"cat-6",[\s\S]*?"count":\s*)\d+/, '$10');
seedContent = seedContent.replace(/("id":\s*"cat-7",[\s\S]*?"count":\s*)\d+/, '$10');

// Replace initialProducts section
const prodStartMarker = 'export const initialProducts: Product[] = [';
const prodStartIdx = seedContent.indexOf(prodStartMarker);
const invMarker = 'export const initialInventoryUnits: InventoryUnit[] = [';
const invMarkerIdx = seedContent.indexOf(invMarker);

const prodEndIdx = seedContent.lastIndexOf('];', invMarkerIdx);

const formattedCleanedProducts = JSON.stringify(cleanedProducts, null, 2);

seedContent = seedContent.substring(0, prodStartIdx) +
  `export const initialProducts: Product[] = ${formattedCleanedProducts};\n\n` +
  seedContent.substring(invMarkerIdx);

// Clean up initialInventoryUnits (remove units with prod-jas-tutup-0001 or other dummy IDs)
const dummyProductIds = new Set(['prod-jas-modern-001', 'prod-jas-tutup-0001', 'prod-gaun-pesta-0001', 'prod-kebaya-0001', 'prod-kaftan-0001']);

const invStartMarker = 'export const initialInventoryUnits: InventoryUnit[] = [';
const invStartIdx = seedContent.indexOf(invStartMarker);
const bookingsMarker = 'export const initialBookings: Booking[] = [';
const bookingsMarkerIdx = seedContent.indexOf(bookingsMarker);
const invEndIdx = seedContent.lastIndexOf('];', bookingsMarkerIdx);

const invJsonStr = seedContent.substring(invStartIdx + invStartMarker.length - 1, invEndIdx + 1);
const existingInventory = JSON.parse(invJsonStr);

const cleanedInventory = existingInventory.filter(unit => !dummyProductIds.has(unit.productId));
console.log(`Cleaned inventory units: ${cleanedInventory.length} (removed ${existingInventory.length - cleanedInventory.length})`);

const formattedCleanedInventory = JSON.stringify(cleanedInventory, null, 2);

seedContent = seedContent.substring(0, invStartIdx) +
  `export const initialInventoryUnits: InventoryUnit[] = ${formattedCleanedInventory};\n\n` +
  seedContent.substring(bookingsMarkerIdx);

fs.writeFileSync(seedFilePath, seedContent, 'utf8');
console.log('Successfully rewrote src/lib/data-layer/seedData.ts');

// 4. Update src/data/categories.ts
const catFilePath = path.join(__dirname, '../src/data/categories.ts');
if (fs.existsSync(catFilePath)) {
  let catContent = fs.readFileSync(catFilePath, 'utf8');
  catContent = catContent.replace(/("id":\s*"cat-1",[\s\S]*?"count":\s*)\d+/, '$151');
  catContent = catContent.replace(/("id":\s*"cat-premium-bodo",[\s\S]*?"count":\s*)\d+/, '$12');
  catContent = catContent.replace(/("id":\s*"cat-2",[\s\S]*?"count":\s*)\d+/, '$13');
  catContent = catContent.replace(/("id":\s*"cat-3",[\s\S]*?"count":\s*)\d+/, '$120');
  catContent = catContent.replace(/("id":\s*"cat-5",[\s\S]*?"count":\s*)\d+/, '$130');
  catContent = catContent.replace(/("id":\s*"cat-6",[\s\S]*?"count":\s*)\d+/, '$10');
  catContent = catContent.replace(/("id":\s*"cat-7",[\s\S]*?"count":\s*)\d+/, '$10');
  fs.writeFileSync(catFilePath, catContent, 'utf8');
  console.log('Successfully updated src/data/categories.ts');
}

console.log('All files updated successfully!');
