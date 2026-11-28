const fs = require('fs');
const path = require('path');

// 1. Load CSV 1 (Baju Bodo)
const csv1Path = 'C:\\Users\\LENOVO\\.gemini\\antigravity-ide\\brain\\9c7589cd-5b11-4119-a4a3-78c7a6b92061\\.user_uploaded\\media_1791803717166.csv';
const csv1Lines = fs.readFileSync(csv1Path, 'utf8').split('\n').filter(l => l.trim().length > 0);
const csv1Skus = new Set();
csv1Lines.slice(1).forEach(l => {
  const parts = l.split(',');
  if (parts[1]) csv1Skus.add(parts[1].trim());
});

// 2. Load CSV 2 (Gaun)
// From our generate_gaun.js, the SKUs are GAUN-001 to GAUN-030
const csv2Skus = new Set();
for (let i = 1; i <= 30; i++) {
  csv2Skus.add(`GAUN-${String(i).padStart(3, '0')}`);
}

// 3. Load CSV 3 (Jas Tutup & Jas Modern)
const csv3Path = 'C:\\Users\\LENOVO\\.gemini\\antigravity-ide\\brain\\c6cd26d6-87c1-4314-82bb-c87086e5fb70\\.user_uploaded\\media_1793673295634.csv';
const csv3Lines = fs.readFileSync(csv3Path, 'utf8').split('\n').filter(l => l.trim().length > 0);
const csv3Skus = new Set();
csv3Lines.slice(1).forEach(l => {
  const sku = l.split(',')[0].trim();
  if (sku) csv3Skus.add(sku);
});

console.log('CSV 1 SKUs (Bodo):', csv1Skus.size);
console.log('CSV 2 SKUs (Gaun):', csv2Skus.size);
console.log('CSV 3 SKUs (Jas):', csv3Skus.size);

const allCsvSkus = new Set([...csv1Skus, ...csv2Skus, ...csv3Skus]);
console.log('Total valid CSV SKUs:', allCsvSkus.size);

// Check products in products.ts
const prodFile = fs.readFileSync(path.join(__dirname, '../src/data/products.ts'), 'utf8');
const startIdx = prodFile.indexOf('= [') + 2;
const endIdx = prodFile.lastIndexOf('];') + 1;
const products = JSON.parse(prodFile.substring(startIdx, endIdx));

const notInCsv = products.filter(p => !allCsvSkus.has(p.sku));
console.log('\nProducts NOT in any CSV (' + notInCsv.length + ' items):');
notInCsv.forEach((p, i) => {
  console.log(`${i+1}. [${p.sku}] ${p.name} (Category: ${p.category}, ID: ${p.id})`);
});

const inCsv = products.filter(p => allCsvSkus.has(p.sku));
console.log(`\nProducts IN CSV: ${inCsv.length}`);
