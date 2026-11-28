const fs = require('fs');
const path = require('path');

const csvRaw = `No,Halaman_PDF,Kode,Deskripsi,Harga_Rp,Stok_pcs,Ukuran,BB_Min_kg,BB_Maks_kg,Panjang,Catatan
1,2,G1,"Rose gold/peach, off-shoulder, tulle glitter",285000,1,S-L,40,70,,
2,2,G2,"Navy, payet manik, kemben silang",350000,1,S-M,40,60,,
3,3,G3,"Abu-abu muda/krem, lengan puff tulle",230000,1,S-M,40,60,,
4,3,G4,"Dusty pink, glitter, lengan pendek, V-neck",380000,1,S-M,40,60,,
5,4,G5,"Sage green, V-neck, lengan pendek",390000,1,L-XL,40,70,,
6,4,G6,"Biru abu (dusty blue), V-neck, lengan pendek",380000,1,S-L,40,60,,
7,5,G7,"Silver/abu, payet, kemben silang",390000,1,S-M,40,50,,Kode G7 dipakai dua kali di PDF
8,5,G7,"Peach/rose gold, payet motif belah ketupat, off-shoulder",300000,1,S-L,40,60,,Kode G7 dipakai dua kali di PDF
9,6,G8,"Teal/hijau keabuan, lengan ruffle",350000,1,M-XL,50,70,,Kode G8 dipakai dua kali di PDF
10,6,G9,"Putih/ivory, off-shoulder, tulle",230000,1,S-L,40,60,,Kode G9 dipakai dua kali di PDF
11,7,G8,"Hijau keabuan (sage/teal), lengan ruffle, glitter",250000,1,,52,65,,Kode G8 dipakai dua kali di PDF
12,7,G9,"Putih, off-shoulder, tulle",200000,1,,45,58,,Kode G9 dipakai dua kali di PDF
13,7,G10,"Hitam, off-shoulder, payet",300000,1,,45,55,,Harga di PDF tertulis 'Rp 300.00' (diasumsikan 300.000)
14,7,G11,"Rose gold/champagne, payet, V-neck",350000,1,,45,55,,
15,8,G12,"Navy, payet, lengan puff",400000,1,,52,65,,
16,8,G13,"Merah, payet belah ketupat, tulle",270000,1,,45,58,,
17,8,G14,"Champagne/gold, brokat, lengan pendek",270000,1,,45,55,,
18,8,G15,"Hijau emerald, payet, model duyung",300000,1,,45,55,,
19,9,G16,"Pink/mauve, payet, model duyung, V-neck",400000,1,,52,65,,Kode G16 dipakai tiga kali di PDF
20,9,G17,"Hitam, glitter, lengan pendek, ekor panjang",300000,1,,45,58,,Kode G17 dipakai tiga kali di PDF
21,9,G18,"Dusty pink, brokat atas, tulle",270000,1,,45,55,,Kode G18 dipakai tiga kali di PDF
22,9,G19,"Sage/biru abu, off-shoulder, glitter",300000,1,,45,55,,Kode G19 dipakai tiga kali di PDF
23,10,G16,"Hitam, payet rumbai (fringe), model duyung",400000,1,,52,65,,Kode G16 dipakai tiga kali di PDF
24,10,G17,"Peach/rose gold, lengan ruffle, off-shoulder",300000,1,,45,58,,Kode G17 dipakai tiga kali di PDF
25,10,G18,"Sage/hijau keabuan, off-shoulder, tulle",270000,1,,45,55,,Kode G18 dipakai tiga kali di PDF
26,10,G19,"Putih, payet, model duyung, V-neck",300000,1,,45,55,,Kode G19 dipakai tiga kali di PDF; gaun yang sama dengan halaman 11
27,11,G16,"Abu-abu/silver, glitter, lengan 3/4, V-neck",400000,1,,52,65,,Kode G16 dipakai tiga kali di PDF
28,11,G17,"Champagne/peach, brokat, tulle, ekor panjang",300000,1,,45,58,,Kode G17 dipakai tiga kali di PDF
29,11,G18,"Merah marun, payet, model duyung",270000,1,,45,55,,Kode G18 dipakai tiga kali di PDF
30,11,G19,"Putih, payet, model duyung, V-neck",300000,1,,45,55,,Kode G19 dipakai tiga kali di PDF; gaun yang sama dengan halaman 10`;

function parseCSV(text) {
  const lines = text.trim().split('\n');
  const headers = lines[0].split(',');
  const result = [];

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim()) continue;
    
    // Parse considering quoted commas
    const row = [];
    let insideQuote = false;
    let current = '';
    
    for (let c = 0; c < line.length; c++) {
      const char = line[c];
      if (char === '"') {
        insideQuote = !insideQuote;
      } else if (char === ',' && !insideQuote) {
        row.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
    row.push(current.trim());
    result.push(row);
  }
  return result;
}

const rows = parseCSV(csvRaw);

function formatRupiah(num) {
  return "Rp" + num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

function parseSizes(sizeStr) {
  if (!sizeStr || sizeStr.trim() === '') return ["All Size"];
  const s = sizeStr.trim().toUpperCase();
  if (s === "S-L") return ["S", "M", "L"];
  if (s === "S-M") return ["S", "M"];
  if (s === "L-XL") return ["L", "XL"];
  if (s === "M-XL") return ["M", "L", "XL"];
  return [s];
}

const newProducts = rows.map((r, idx) => {
  const num = parseInt(r[0]);
  const hal = r[1];
  const kode = r[2];
  const deskripsi = r[3];
  const harga = parseInt(r[4]);
  const stok = parseInt(r[5]) || 1;
  const ukuran = r[6];
  const bbMin = r[7];
  const bbMaks = r[8];
  const catatan = r[10] || '';

  const sku = `GAUN-${String(num).padStart(3, '0')}`;
  const id = `prod-gaun-${String(num).padStart(4, '0')}`;
  const slug = `gaun-${kode.toLowerCase()}-h${hal}-no${num}`;
  
  // Clean title
  let name = `Gaun ${kode} (Halaman ${hal}) — ${deskripsi.split(',')[0].trim()}`;
  if (deskripsi.split(',').length > 1) {
    name += ` ${deskripsi.split(',')[1].trim()}`;
  }

  const sizes = parseSizes(ukuran);
  const deposit = 50000;

  return {
    id,
    sku,
    slug,
    name,
    category: "Gaun Pesta",
    categorySlug: "gaun-pesta",
    categoryId: "cat-5",
    price: harga,
    formattedPrice: formatRupiah(harga),
    duration: "3 hari",
    status: "Tersedia",
    image: "/images/cat-gaun-pesta.jpg",
    galleryImages: ["/images/cat-gaun-pesta.jpg"],
    shortDescription: `Gaun Pesta ${kode} (Katalog Hal. ${hal}) warna ${deskripsi}. Desain anggun eksklusif ArayaRent Makassar.`,
    description: `Gaun Pesta elegan dengan kode ${kode} dari katalog resmi ArayaRent Makassar (Halaman ${hal}). Detail busana: ${deskripsi}. Rekomendasi berat badan: ${bbMin}-${bbMaks} kg. Sangat cocok untuk resepsi pernikahan, gala dinner, wisuda, bridesmaid, dan pesta formal. ${catatan ? `Catatan katalog: ${catatan}.` : ''}`,
    sizes,
    colors: [deskripsi.split(',')[0].trim()],
    rating: 4.8,
    reviewCount: 12 + (num % 15),
    deposit,
    includes: [
      "1x Gaun Pesta Eksklusif",
      "Cover Bag Pelindung Busana ArayaRent",
      "Hanger Khusus Gaun",
      "Laundry Higienis & Dry Clean Siap Pakai"
    ],
    isPopular: num <= 6,
    isFeatured: num % 5 === 1,
    publicationStatus: "published",
    inventoryQuantity: stok,
    rentalDurationDays: 3,
    additionalDayPrice: Math.round(harga * 0.25),
    lateFeePerDay: 25000,
    damagePolicy: "Dikenakan biaya perbaikan proporsional untuk kerusakan payet atau robek.",
    clothingType: "Gaun Pesta & Malam",
    material: "Satin Silk, Tulle Glitter & Payet Eksklusif",
    style: "Modern Couture / Pesta",
    waistMeasurement: `Rekomendasi Berat Badan: ${bbMin} - ${bbMaks} kg`,
    garmentLength: "135 - 145 cm (Gaun Panjang / Maxi)",
    recommendedHeight: "152 - 172 cm",
    condition: "Sangat Baik",
    adminNotes: `Input dari PDF Katalog Hal. ${hal}, Kode: ${kode}. BB: ${bbMin}-${bbMaks} kg. ${catatan}`,
    tags: ["gaun pesta", "gaun malam", "dress", "bridesmaid", "wisuda", kode.toLowerCase()],
    createdAt: "2026-11-03T08:00:00Z",
    updatedAt: "2026-11-03T08:00:00Z"
  };
});

// Also generate Inventory Units
const newInventoryUnits = newProducts.map((p, idx) => {
  return {
    id: `inv-gaun-${String(idx + 1).padStart(4, '0')}`,
    productId: p.id,
    productName: p.name,
    inventoryCode: `${p.sku}-01`,
    size: p.sizes[0] || "All Size",
    condition: "Sangat Baik",
    currentStatus: "Available",
    accessoriesComplete: true,
    notes: `Unit fisik ${p.name}. Ukuran: ${p.sizes.join('/')}. Siap sewa.`,
    createdAt: "2026-11-03T08:00:00Z",
    updatedAt: "2026-11-03T08:00:00Z"
  };
});

fs.writeFileSync(
  path.join(__dirname, 'new_gaun_products.json'),
  JSON.stringify(newProducts, null, 2)
);

fs.writeFileSync(
  path.join(__dirname, 'new_gaun_inventory.json'),
  JSON.stringify(newInventoryUnits, null, 2)
);

console.log(`Successfully generated ${newProducts.length} products and ${newInventoryUnits.length} inventory units!`);
