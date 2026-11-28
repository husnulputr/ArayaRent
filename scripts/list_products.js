const fs = require('fs');
const content = fs.readFileSync('src/data/products.ts', 'utf8');

const regex = /"id":\s*"(prod-gaun-[^"]+)",[\s\S]*?"name":\s*"([^"]+)",[\s\S]*?"price":\s*([0-9]+),[\s\S]*?"shortDescription":\s*"([^"]+)"/g;
let m;
while ((m = regex.exec(content)) !== null) {
  console.log(m[1], '|', m[2], '|', m[3], '|', m[4].slice(0, 80));
}
