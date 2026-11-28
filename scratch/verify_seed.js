const fs = require('fs');
const path = require('path');

const seedFile = fs.readFileSync(path.join(__dirname, '../src/lib/data-layer/seedData.ts'), 'utf8');

const prodStart = seedFile.indexOf('export const initialProducts: Product[] = [') + 'export const initialProducts: Product[] = '.length;
const invStart = seedFile.indexOf('export const initialInventoryUnits: InventoryUnit[] = [');
const prodEnd = seedFile.lastIndexOf('];', invStart) + 1;

const initialProducts = JSON.parse(seedFile.substring(prodStart, prodEnd));

console.log('Total initialProducts in seedData.ts:', initialProducts.length);

const invMarker = 'export const initialInventoryUnits: InventoryUnit[] = ';
const invIdx = seedFile.indexOf(invMarker) + invMarker.length;
const bMark = 'export const initialBookings: Booking[] = ';
const bIdx = seedFile.indexOf(bMark);
const invEnd = seedFile.lastIndexOf('];', bIdx) + 1;

const initialInventoryUnits = JSON.parse(seedFile.substring(invIdx, invEnd));
console.log('Total initialInventoryUnits in seedData.ts:', initialInventoryUnits.length);

const categories = {};
initialProducts.forEach(p => {
  categories[p.category] = (categories[p.category] || 0) + 1;
});
console.log('Breakdown by category in seedData.ts:', categories);
