const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

async function generateAllFavicons() {
  const logoPath = "C:/Users/LENOVO/.gemini/antigravity/brain/351505c6-59e7-4491-a900-dc1a0c135c42/.user_uploaded/media_1795674571313_ab707863.png";
  
  // First, let's load and trim whitespace
  const trimmedBuffer = await sharp(logoPath)
    .trim()
    .toBuffer();

  const trimmedMeta = await sharp(trimmedBuffer).metadata();
  console.log("Trimmed logo:", trimmedMeta);

  // We want to create two versions:
  // 1. Full logo (monogram + "Collection" underneath)
  // 2. Monogram only (the iconic 'a' with sparkle), which is SUPER legible at small favicon sizes (16x16, 32x32, 48x48)!
  
  // Let's check where the "Collection" text starts:
  // The height is 179. Monogram is roughly the top 145px, "Collection" is the bottom ~25px.
  // Let's extract just the top 'a' monogram for small icons:
  const monogramBuffer = await sharp(trimmedBuffer)
    .extract({
      left: 0,
      top: 0,
      width: trimmedMeta.width,
      height: Math.round(trimmedMeta.height * 0.82)
    })
    .trim()
    .toBuffer();

  const monogramMeta = await sharp(monogramBuffer).metadata();
  console.log("Monogram only:", monogramMeta);

  // For crisp favicons:
  // We can create a square canvas with either transparent background or soft luxury circle/square.
  // Wait, let's test creating the crisp transparent monogram centered with optimal padding:
  async function makeCrispIcon(size, isMonogramOnly) {
    const sourceBuf = isMonogramOnly ? monogramBuffer : trimmedBuffer;
    // Fit inside size with generous padding so it doesn't touch the edges (e.g. 80% of size)
    const innerSize = Math.round(size * 0.85);
    
    const resized = await sharp(sourceBuf)
      .resize(innerSize, innerSize, {
        fit: 'inside',
        kernel: sharp.kernel.lanczos3
      })
      .toBuffer();

    const resizedMeta = await sharp(resized).metadata();

    // Composite onto a square transparent background
    const finalIcon = await sharp({
      create: {
        width: size,
        height: size,
        channels: 4,
        background: { r: 0, g: 0, b: 0, alpha: 0 }
      }
    })
    .composite([{
      input: resized,
      top: Math.round((size - resizedMeta.height) / 2),
      left: Math.round((size - resizedMeta.width) / 2)
    }])
    .png()
    .toBuffer();

    return finalIcon;
  }

  // Also create a version with a subtle circular ivory badge if needed, or pure transparent.
  // Pure transparent PNG favicon is standard modern web!
  const icon512 = await makeCrispIcon(512, false);
  const icon192 = await makeCrispIcon(192, false);
  const icon180 = await makeCrispIcon(180, false); // Apple touch icon
  const icon64 = await makeCrispIcon(64, true);    // Monogram for ultra clarity
  const icon48 = await makeCrispIcon(48, true);
  const icon32 = await makeCrispIcon(32, true);
  const icon16 = await makeCrispIcon(16, true);

  // Save to public/
  fs.writeFileSync('public/favicon-16x16.png', icon16);
  fs.writeFileSync('public/favicon-32x32.png', icon32);
  fs.writeFileSync('public/favicon-48x48.png', icon48);
  fs.writeFileSync('public/apple-touch-icon.png', icon180);
  fs.writeFileSync('public/icon.png', icon512);

  // Save to src/app/
  fs.writeFileSync('src/app/icon.png', icon512);
  fs.writeFileSync('src/app/apple-icon.png', icon180);

  // For favicon.ico: ICO format can wrap PNG data (PNG in ICO is supported by all modern browsers since IE11/Chrome 1!)
  // Or write a clean multi-size ICO or 32x32 PNG as favicon.ico
  // Let's create a valid ICO file containing 16x16, 32x32, 48x48 PNG frames:
  function createIcoFromPngs(pngBuffers) {
    const numImages = pngBuffers.length;
    const header = Buffer.alloc(6);
    header.writeUInt16LE(0, 0); // reserved
    header.writeUInt16LE(1, 2); // 1 = ICO type
    header.writeUInt16LE(numImages, 4);

    const dirEntries = [];
    let offset = 6 + numImages * 16;

    for (const buf of pngBuffers) {
      const entry = Buffer.alloc(16);
      // We can inspect or know the size
      const meta = sharp(buf).metadata(); // sync or assume
      // We know our order: 16, 32, 48
      entry.writeUInt32LE(buf.length, 8); // image size
      entry.writeUInt32LE(offset, 12);    // offset
      dirEntries.push(entry);
      offset += buf.length;
    }

    // Set dimensions
    dirEntries[0].writeUInt8(16, 0); dirEntries[0].writeUInt8(16, 1);
    dirEntries[1].writeUInt8(32, 0); dirEntries[1].writeUInt8(32, 1);
    dirEntries[2].writeUInt8(48, 0); dirEntries[2].writeUInt8(48, 1);

    return Buffer.concat([header, ...dirEntries, ...pngBuffers]);
  }

  const icoBuffer = createIcoFromPngs([icon16, icon32, icon48]);
  fs.writeFileSync('public/favicon.ico', icoBuffer);
  fs.writeFileSync('src/app/favicon.ico', icoBuffer);

  // Also save the full logo to public/images/araya-logo.png for navbar/footer/brand usage
  fs.writeFileSync('public/images/araya-logo.png', await sharp(logoPath).trim().png().toBuffer());

  console.log("SUCCESS: All favicons and icons generated cleanly with zero blurriness!");
}

generateAllFavicons().catch(console.error);
