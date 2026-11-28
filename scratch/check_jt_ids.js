const fs = require('fs');
const path = require('path');

const prodFile = fs.readFileSync(path.join(__dirname, '../src/data/products.ts'), 'utf8');
const pStart = prodFile.indexOf('= [') + 2;
const pEnd = prodFile.lastIndexOf('];') + 1;
const products = JSON.parse(prodFile.substring(pStart, pEnd));

const jt = products.filter(p => p.category === 'Jas Tutup');
console.log('Jas Tutup count:', jt.length);
jt.forEach((p, i) => {
  console.log(`${i+1}. id: ${p.id}, sku: ${p.sku}, name: ${p.name}`);
});
