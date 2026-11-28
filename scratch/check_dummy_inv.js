const fs = require('fs');
const path = require('path');

const seedFile = fs.readFileSync(path.join(__dirname, '../src/lib/data-layer/seedData.ts'), 'utf8');
const dummyIds = [
  'prod-jas-modern-001',
  'prod-jas-tutup-0001',
  'prod-gaun-pesta-0001',
  'prod-kebaya-0001',
  'prod-kaftan-0001'
];

dummyIds.forEach(id => {
  const count = (seedFile.match(new RegExp(`"productId":\\s*"${id}"`, 'g')) || []).length;
  console.log(`Inventory units for ${id}: ${count}`);
});
