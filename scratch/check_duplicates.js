const fs = require('fs');
const path = require('path');

const prodFile = fs.readFileSync(path.join(__dirname, '../src/data/products.ts'), 'utf8');
const pStart = prodFile.indexOf('= [') + 2;
const pEnd = prodFile.lastIndexOf('];') + 1;
const products = JSON.parse(prodFile.substring(pStart, pEnd));

console.log('Total products in products.ts:', products.length);

const idMap = new Map();
const duplicates = [];

products.forEach((p, idx) => {
  if (idMap.has(p.id)) {
    duplicates.push({ id: p.id, firstSku: idMap.get(p.id).sku, secondSku: p.sku, firstIdx: idMap.get(p.id).idx, secondIdx: idx });
  } else {
    idMap.set(p.id, { sku: p.sku, idx });
  }
});

console.log('Duplicates in products.ts:', duplicates);

const seedFile = fs.readFileSync(path.join(__dirname, '../src/lib/data-layer/seedData.ts'), 'utf8');
const sStart = seedFile.indexOf('export const initialProducts: Product[] = [') + 'export const initialProducts: Product[] = '.length;
const invStart = seedFile.indexOf('export const initialInventoryUnits: InventoryUnit[] = [');
const sEnd = seedFile.lastIndexOf('];', invStart) + 1;

const seedProducts = JSON.parse(seedFile.substring(sStart, sEnd));
console.log('Total products in seedData.ts:', seedProducts.length);

const sIdMap = new Map();
const sDuplicates = [];

seedProducts.forEach((p, idx) => {
  if (sIdMap.has(p.id)) {
    sDuplicates.push({ id: p.id, firstSku: sIdMap.get(p.id).sku, secondSku: p.sku });
  } else {
    sIdMap.set(p.id, { sku: p.sku, idx });
  }
});

console.log('Duplicates in seedData.ts:', sDuplicates);
