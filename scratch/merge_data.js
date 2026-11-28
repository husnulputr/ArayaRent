const fs = require('fs');
const path = require('path');

const newProducts = JSON.parse(fs.readFileSync(path.join(__dirname, 'new_gaun_products.json'), 'utf8'));
const newInventory = JSON.parse(fs.readFileSync(path.join(__dirname, 'new_gaun_inventory.json'), 'utf8'));

console.log(`Loaded ${newProducts.length} new products and ${newInventory.length} new inventory units.`);

// Helper to format array items for TS insertion (indented with 2 spaces)
function formatItems(items, indent = '  ') {
  return items.map(item => {
    const jsonStr = JSON.stringify(item, null, 2);
    // Indent each line
    return jsonStr.split('\n').map(line => indent + line).join('\n');
  }).join(',\n');
}

const formattedProducts = formatItems(newProducts);
const formattedInventory = formatItems(newInventory);

// 1. Update src/data/products.ts
const productsFilePath = path.join(__dirname, '../src/data/products.ts');
let productsContent = fs.readFileSync(productsFilePath, 'utf8');

const lastBracketIdx = productsContent.lastIndexOf('];');
if (lastBracketIdx === -1) {
  throw new Error('Could not find closing bracket in src/data/products.ts');
}

// Find previous non-whitespace char before ];
const beforeBracket = productsContent.substring(0, lastBracketIdx).trimEnd();
const newProductsContent = beforeBracket + ',\n' + formattedProducts + '\n];\n';
fs.writeFileSync(productsFilePath, newProductsContent, 'utf8');
console.log('Successfully updated src/data/products.ts');

// 2. Update src/lib/data-layer/seedData.ts
const seedFilePath = path.join(__dirname, '../src/lib/data-layer/seedData.ts');
let seedContent = fs.readFileSync(seedFilePath, 'utf8');

// Update Gaun Pesta category count from 28 to 30
seedContent = seedContent.replace(
  /("id":\s*"cat-5",[\s\S]*?"count":\s*)\d+/,
  '$130'
);

// We need to insert into initialProducts before initialInventoryUnits
const invMarker = 'export const initialInventoryUnits: InventoryUnit[] = [';
const invMarkerIdx = seedContent.indexOf(invMarker);
if (invMarkerIdx === -1) {
  throw new Error('Could not find initialInventoryUnits marker in seedData.ts');
}

// Find the ]; before invMarkerIdx
const prodClosingIdx = seedContent.lastIndexOf('];', invMarkerIdx);
if (prodClosingIdx === -1) {
  throw new Error('Could not find initialProducts closing bracket in seedData.ts');
}

const seedPart1 = seedContent.substring(0, prodClosingIdx).trimEnd();
const seedPart2 = seedContent.substring(prodClosingIdx); // starts with ]; \n\n export const initialInventoryUnits...

// Now insert products before prodClosingIdx
const updatedSeedWithProducts = seedPart1 + ',\n' + formattedProducts + '\n' + seedPart2;

// Now insert into initialInventoryUnits before initialBookings
const bookingsMarker = 'export const initialBookings: Booking[] = [';
const bookingsMarkerIdx = updatedSeedWithProducts.indexOf(bookingsMarker);
if (bookingsMarkerIdx === -1) {
  throw new Error('Could not find initialBookings marker in seedData.ts');
}

const invClosingIdx = updatedSeedWithProducts.lastIndexOf('];', bookingsMarkerIdx);
if (invClosingIdx === -1) {
  throw new Error('Could not find initialInventoryUnits closing bracket in seedData.ts');
}

const seedPartA = updatedSeedWithProducts.substring(0, invClosingIdx).trimEnd();
const seedPartB = updatedSeedWithProducts.substring(invClosingIdx);

const finalSeedContent = seedPartA + ',\n' + formattedInventory + '\n' + seedPartB;
fs.writeFileSync(seedFilePath, finalSeedContent, 'utf8');
console.log('Successfully updated src/lib/data-layer/seedData.ts');

// 3. Update src/data/categories.ts
const catFilePath = path.join(__dirname, '../src/data/categories.ts');
if (fs.existsSync(catFilePath)) {
  let catContent = fs.readFileSync(catFilePath, 'utf8');
  catContent = catContent.replace(
    /("id":\s*"cat-5",[\s\S]*?"count":\s*)\d+/,
    '$130'
  );
  fs.writeFileSync(catFilePath, catContent, 'utf8');
  console.log('Successfully updated src/data/categories.ts');
}

console.log('All file updates completed!');
