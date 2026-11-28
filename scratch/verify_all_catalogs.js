const fs = require('fs');
const path = require('path');

const prodFile = fs.readFileSync(path.join(__dirname, '../src/data/products.ts'), 'utf8');
const seedFile = fs.readFileSync(path.join(__dirname, '../src/lib/data-layer/seedData.ts'), 'utf8');

// Parse products
const startIdx = prodFile.indexOf('= [') + 2;
const endIdx = prodFile.lastIndexOf('];') + 1;
const products = JSON.parse(prodFile.substring(startIdx, endIdx));

const catCounts = {};
products.forEach(p => {
  catCounts[p.category] = (catCounts[p.category] || 0) + 1;
});

console.log('=== PRODUCT CATALOG SUMMARY ===');
console.log('Total Products in products.ts:', products.length);
Object.entries(catCounts).forEach(([cat, count]) => {
  console.log(`- ${cat.padEnd(16)}: ${count} busana`);
});

const jtCount = (seedFile.match(/"id":\s*"prod-jas-tutup-\d+"/g) || []).length;
const jmCount = (seedFile.match(/"id":\s*"prod-jas-modern-[a-z]+"/g) || []).length;
const gaunCount = (seedFile.match(/"id":\s*"prod-gaun-\d+"/g) || []).length;
const bdoCount = (seedFile.match(/"id":\s*"prod-bdo-\d+"/g) || []).length;

const jtUnits = (seedFile.match(/"inventoryCode":\s*"JT-\d+-\d+"/g) || []).length;
const jmUnits = (seedFile.match(/"inventoryCode":\s*"JM-[A-Z]+-\d+"/g) || []).length;
const gaunUnits = (seedFile.match(/"inventoryCode":\s*"GAUN-\d+-\d+"/g) || []).length;

console.log('\n=== SEED DATA & INVENTORY BREAKDOWN ===');
console.log(`- Baju Bodo Products    : ${bdoCount}`);
console.log(`- Gaun Pesta Products   : ${gaunCount} | Inventory Units: ${gaunUnits}`);
console.log(`- Jas Tutup Products    : ${jtCount} | Inventory Units: ${jtUnits}`);
console.log(`- Jas Modern Products   : ${jmCount} | Inventory Units: ${jmUnits}`);
