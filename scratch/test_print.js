const fs = require('fs');
const path = require('path');

const prodFile = fs.readFileSync(path.join(__dirname, '../src/data/products.ts'), 'utf8');
const p = JSON.parse(prodFile.substring(prodFile.indexOf('= [') + 2, prodFile.lastIndexOf('];') + 1));

console.log('Sample updated products:');
['BDO-0001', 'PBD-0001', 'JT-0001', 'JM-BLACK', 'GAUN-001'].forEach(sku => {
  const item = p.find(x => x.sku === sku);
  if (item) console.log(`[${item.category}] SKU: ${item.sku} | Name: "${item.name}"`);
});

const allEqual = p.every(x => x.name === x.sku);
console.log(`\nAre all 106 product names equal to their SKU? ${allEqual}`);
