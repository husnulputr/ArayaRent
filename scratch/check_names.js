const fs = require('fs');
const path = require('path');

const prodFile = fs.readFileSync(path.join(__dirname, '../src/data/products.ts'), 'utf8');
const pStart = prodFile.indexOf('= [') + 2;
const pEnd = prodFile.lastIndexOf('];') + 1;
const products = JSON.parse(prodFile.substring(pStart, pEnd));

console.log('Total products:', products.length);

const missingSku = products.filter(p => !p.sku);
console.log('Missing SKU count:', missingSku.length);

products.slice(0, 10).forEach(p => {
  console.log(`Current name: "${p.name}" | SKU: "${p.sku}"`);
});

const gaunSample = products.filter(p => p.category === 'Gaun Pesta').slice(0, 5);
gaunSample.forEach(p => {
  console.log(`Gaun Current name: "${p.name}" | SKU: "${p.sku}"`);
});

const jasSample = products.filter(p => p.category === 'Jas Tutup' || p.category === 'Jas Modern').slice(0, 5);
jasSample.forEach(p => {
  console.log(`Jas Current name: "${p.name}" | SKU: "${p.sku}"`);
});
