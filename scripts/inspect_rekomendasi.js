const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const dir = path.join(__dirname, '../public/images/rekomendasi_raw');
const files = fs.readdirSync(dir);

async function run() {
  for (let i = 0; i < files.length; i++) {
    const f = files[i];
    const p = path.join(dir, f);
    const m = await sharp(p).metadata();
    const s = await sharp(p).stats();
    console.log(i, f, `${m.width}x${m.height}`, 'RGB:', Math.round(s.channels[0].mean), Math.round(s.channels[1].mean), Math.round(s.channels[2].mean));
  }
}
run();
