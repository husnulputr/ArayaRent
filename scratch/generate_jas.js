const fs = require('fs');
const path = require('path');

const csvPath = 'C:\\Users\\LENOVO\\.gemini\\antigravity-ide\\brain\\c6cd26d6-87c1-4314-82bb-c87086e5fb70\\.user_uploaded\\media_1793673295634.csv';
const content = fs.readFileSync(csvPath, 'utf8');

function parseCSVLine(text) {
  const result = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '"') {
      if (inQuotes && text[i+1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (c === ',' && !inQuotes) {
      result.push(cur.trim());
      cur = '';
    } else {
      cur += c;
    }
  }
  result.push(cur.trim());
  return result;
}

const lines = content.split('\n').filter(l => l.trim().length > 0);
const headers = parseCSVLine(lines[0]);

const rows = [];
for (let i = 1; i < lines.length; i++) {
  const parsed = parseCSVLine(lines[i]);
  const obj = {};
  headers.forEach((h, idx) => {
    obj[h] = parsed[idx] || '';
  });
  rows.push(obj);
}

const products = [];
const inventoryUnits = [];

rows.forEach((row, idx) => {
  const sku = row['Kode SKU / Produk'];
  const name = row['Nama Produk Busana'];
  const slug = row['URL Slug'];
  const category = row['Kategori Busana'];
  const price = Number(row['Harga Sewa Standar (Rp)']) || 100000;
  const adminNotes = row['Catatan Internal Admin (Privat)'];
  const rawSizes = row['Pilihan Ukuran Tersedia'];
  const sizes = rawSizes ? rawSizes.split(',').map(s => s.trim()).filter(Boolean) : ["S", "M", "L", "XL"];
  const totalUnits = Number(row['Jumlah Unit Fisik Awal Dibuat']) || 3;

  const isJasTutup = category === 'Jas Tutup';
  const categorySlug = isJasTutup ? 'jas-tutup' : 'jas-modern';
  const categoryId = isJasTutup ? 'cat-3' : 'cat-2';
  const image = isJasTutup ? '/images/cat-jas-tutup.jpg' : '/images/cat-jas-modern.jpg';
  const id = `prod-${slug}`;

  // Description
  const shortDesc = isJasTutup
    ? `${name} khas Bugis-Makassar berbahan tenun sutra berhias benang emas, siap sewa lengkap dengan Lipa Sabbe & Songkok Recca.`
    : `${name} slim-fit formal koleksi ArayaRent Makassar dengan potongan elegan, bahan semi wool sejuk & nyaman.`;

  const longDesc = isJasTutup
    ? `${name} adalah busana adat pria tradisional khas Bugis-Makassar dengan kerah tegak elegan dan ornamen sulam benang emas mewah. Dibuat dari kain sutra tenun halus yang nyaman dipakai, lengkap dengan sarung tenun Lipa Sabbe, songkok adat, dan kancing aksesoris rantai saku emas.`
    : `${name} menghadirkan siluet formal modern berpotongan slim-fit sempurna untuk wisuda, pesta pernikahan, dan acara kenegaraan. Menggunakan material kain semi wool berpori sejuk dengan jahitan tailor rapi, lengkap dengan set celana formal dan dasi pilihan.`;

  const includes = isJasTutup
    ? [
        "1x Atasan Jas Tutup Adat Bugis",
        "1x Sarung Tenun Lipa Sabbe",
        "1x Songkok Recca / Passapu Adat",
        "1x Set Kancing Rantai Saku Emas",
        "Cover Bag & Hanger ArayaRent",
        "Laundry Higienis & Siap Pakai"
      ]
    : [
        "1x Blazer Jas Modern Slim-Fit",
        "1x Celana Bahan Formal Senada",
        "1x Dasi Formal / Bowtie Eksklusif",
        "1x Pocket Square Pilihan",
        "Cover Bag & Hanger ArayaRent",
        "Dry Clean Higienis Siap Pakai"
      ];

  const product = {
    id,
    sku,
    slug,
    name,
    category,
    categorySlug,
    categoryId,
    price,
    formattedPrice: `Rp${price.toLocaleString('id-ID')}`,
    duration: "3 hari",
    status: "Tersedia",
    image,
    galleryImages: [image],
    shortDescription: shortDesc,
    description: longDesc,
    sizes,
    colors: isJasTutup ? ["Hitam Emas", "Marun Emas", "Navy Emas"] : [row['Warna Utama'] || "Hitam Formal"],
    rating: Number((4.7 + ((idx * 3) % 4) * 0.1).toFixed(1)),
    reviewCount: 12 + (idx % 18),
    deposit: isJasTutup ? 50000 : 75000,
    includes,
    isPopular: idx === 0 || idx === 8 || idx === 20 || idx === 22,
    isFeatured: idx === 0 || idx === 8 || idx === 20,
    publicationStatus: "published",
    inventoryQuantity: totalUnits,
    rentalDurationDays: 3,
    additionalDayPrice: Math.round(price * 0.25),
    lateFeePerDay: 20000,
    damagePolicy: "Dikenakan biaya perbaikan proporsional untuk kerusakan kancing/robekan.",
    clothingType: isJasTutup ? "Jas Tutup Adat Bugis" : "Jas Modern Formal",
    material: isJasTutup ? "Sutra Bugis & Sulam Benang Emas" : "Semi Wool Premium & Satin Lining",
    style: isJasTutup ? "Adat Tradisional Bugis-Makassar" : "Contemporary Tailored Slim-Fit",
    waistMeasurement: isJasTutup ? "All Size / Adjustable Sarung" : "Pinggang Reguler Formal",
    garmentLength: isJasTutup ? "70 - 78 cm (Standar Pria Dewasa)" : "72 - 80 cm",
    recommendedHeight: "160 - 182 cm",
    condition: "Sangat Baik",
    adminNotes: adminNotes || "",
    tags: isJasTutup
      ? ["jas tutup", "baju adat pria", "bugis", "makassar", "songkok recca", "lipa sabbe", sku.toLowerCase()]
      : ["jas modern", "blazer", "tuxedo", "wisuda", "pria formal", sku.toLowerCase()],
    createdAt: "2026-11-03T09:00:00Z",
    updatedAt: "2026-11-03T09:00:00Z"
  };

  products.push(product);

  // Generate inventory units based on "Stok per ukuran: S:2; M:1; L:2" if present
  let unitIndex = 1;
  const matchStock = adminNotes.match(/Stok per ukuran:\s*([^|]+)/);
  if (matchStock && matchStock[1]) {
    const parts = matchStock[1].split(';').map(p => p.trim());
    parts.forEach(part => {
      const [sz, countStr] = part.split(':').map(x => x.trim());
      const count = parseInt(countStr, 10) || 1;
      for (let c = 0; c < count; c++) {
        const invCode = `${sku}-${String(unitIndex).padStart(2, '0')}`;
        inventoryUnits.push({
          id: `inv-${slug}-${String(unitIndex).padStart(2, '0')}`,
          productId: id,
          productName: name,
          inventoryCode: invCode,
          size: sz || sizes[0] || "M",
          condition: "Sangat Baik",
          currentStatus: "Available",
          accessoriesComplete: true,
          notes: `Unit fisik ${name} ukuran ${sz || 'M'} (${invCode}). Siap sewa.`,
          createdAt: "2026-11-03T09:00:00Z",
          updatedAt: "2026-11-03T09:00:00Z"
        });
        unitIndex++;
      }
    });
  } else {
    // Default fallback
    const count = totalUnits || 3;
    for (let c = 0; c < count; c++) {
      const invCode = `${sku}-${String(unitIndex).padStart(2, '0')}`;
      const sz = sizes[c % sizes.length] || "M";
      inventoryUnits.push({
        id: `inv-${slug}-${String(unitIndex).padStart(2, '0')}`,
        productId: id,
        productName: name,
        inventoryCode: invCode,
        size: sz,
        condition: "Sangat Baik",
        currentStatus: "Available",
        accessoriesComplete: true,
        notes: `Unit fisik ${name} ukuran ${sz} (${invCode}). Siap sewa.`,
        createdAt: "2026-11-03T09:00:00Z",
        updatedAt: "2026-11-03T09:00:00Z"
      });
      unitIndex++;
    }
  }
});

fs.writeFileSync(path.join(__dirname, 'new_jas_products.json'), JSON.stringify(products, null, 2), 'utf8');
fs.writeFileSync(path.join(__dirname, 'new_jas_inventory.json'), JSON.stringify(inventoryUnits, null, 2), 'utf8');

console.log(`Generated ${products.length} products and ${inventoryUnits.length} inventory units successfully!`);
