const fs = require('fs');
const path = require('path');

const prodFile = fs.readFileSync(path.join(__dirname, '../src/data/products.ts'), 'utf8');
const startIdx = prodFile.indexOf('= [') + 2;
const endIdx = prodFile.lastIndexOf('];') + 1;
const p = JSON.parse(prodFile.substring(startIdx, endIdx));

const jt = p.filter(x => x.category === 'Jas Tutup');
const jm = p.filter(x => x.category === 'Jas Modern');

console.log('Existing Jas Tutup:', jt.map(x => ({ id: x.id, sku: x.sku, name: x.name })));
console.log('Existing Jas Modern:', jm.map(x => ({ id: x.id, sku: x.sku, name: x.name })));
