const fs = require('fs');
const path = require('path');

const prodFile = fs.readFileSync(path.join(__dirname, '../src/data/products.ts'), 'utf8');
const regex = /"category":\s*"([^"]+)"/g;
let match;
const counts = {};
let total = 0;
while ((match = regex.exec(prodFile)) !== null) {
  counts[match[1]] = (counts[match[1]] || 0) + 1;
  total++;
}
console.log('Total products in products.ts:', total);
console.log('Product counts by category:', counts);
