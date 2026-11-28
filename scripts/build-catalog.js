// scripts/build-catalog.js
const fs = require("fs");
const path = require("path");

const rawCsv = `foto,sku,nama_busana,kategori,tarif_sewa_rp,durasi_sewa,unit_fisik,ukuran,status,pembaruan
,BDO-0001,Baju Bodo 0001,Bodo,80000,3 hari,6,All Size,Published,2026-10-12
,BDO-0002,Baju Bodo 0002,Bodo,75000,3 hari,1,All Size,Published,2026-10-12
,BDO-0003,Baju Bodo 0003,Bodo,100000,3 hari,1,All Size,Published,2026-10-12
,BDO-0004,Baju Bodo 0004,Bodo,85000,3 hari,1,All Size,Published,2026-10-12
,BDO-0005,Baju Bodo 0005,Bodo,75000,3 hari,11,S: 3; L: 4; XL: 4,Published,2026-10-12
,BDO-0006,Baju Bodo 0006,Bodo,80000,3 hari,3,S: 1; M: 2,Published,2026-10-12
,BDO-0007,Baju Bodo 0007,Bodo,90000,3 hari,6,S: 2; M: 2; L: 2,Published,2026-10-12
,BDO-0008,Baju Bodo 0008,Bodo,100000,3 hari,2,All Size,Published,2026-10-12
,BDO-0009,Baju Bodo 0009,Bodo,100000,3 hari,4,All Size,Published,2026-10-12
,BDO-0010,Baju Bodo 0010,Bodo,85000,3 hari,2,All Size,Published,2026-10-12
,BDO-0011,Baju Bodo 0011,Bodo,75000,3 hari,3,All Size,Published,2026-10-12
,BDO-0012,Baju Bodo 0012,Bodo,75000,3 hari,11,All Size,Published,2026-10-12
,BDO-0013,Baju Bodo 0013,Bodo,75000,3 hari,1,All Size,Published,2026-10-12
,BDO-0014,Baju Bodo 0014,Bodo,100000,3 hari,2,S: 1; M: 1,Published,2026-10-12
,BDO-0015,Baju Bodo 0015,Bodo,75000,3 hari,2,All Size,Published,2026-10-12
,BDO-0016,Baju Bodo 0016,Bodo,60000,3 hari,1,All Size,Published,2026-10-12
,BDO-0017,Baju Bodo 0017,Bodo,95000,3 hari,2,All Size,Published,2026-10-12
,BDO-0018,Baju Bodo 0018,Bodo,85000,3 hari,2,All Size,Published,2026-10-12
,BDO-0019,Baju Bodo 0019,Bodo,120000,3 hari,1,All Size,Published,2026-10-12
,BDO-0020,Baju Bodo 0020,Bodo,120000,3 hari,2,All Size,Published,2026-10-12
,BDO-0021,Baju Bodo 0021,Bodo,90000,3 hari,2,All Size,Published,2026-10-12
,BDO-0022,Baju Bodo 0022,Bodo,85000,3 hari,2,All Size,Published,2026-10-12
,BDO-0023,Baju Bodo 0023,Bodo,120000,3 hari,1,All Size,Published,2026-10-12
,BDO-0024,Baju Bodo 0024,Bodo,120000,3 hari,1,All Size,Published,2026-10-12
,BDO-0025,Baju Bodo 0025,Bodo,100000,3 hari,8,S: 2; M: 3; L: 1; XL: 2,Published,2026-10-12
,BDO-0026,Baju Bodo 0026,Bodo,75000,3 hari,4,All Size,Published,2026-10-12
,BDO-0027,Baju Bodo 0027,Bodo,90000,3 hari,6,All Size,Published,2026-10-12
,BDO-0028,Baju Bodo 0028,Bodo,80000,3 hari,2,All Size,Published,2026-10-12
,BDO-0029,Baju Bodo 0029,Bodo,85000,3 hari,1,All Size,Published,2026-10-12
,BDO-0030,Baju Bodo 0030,Bodo,75000,3 hari,1,All Size,Published,2026-10-12
,BDO-0031,Baju Bodo 0031,Bodo,80000,3 hari,12,M: 9; L: 3,Published,2026-10-12
,BDO-0032,Baju Bodo 0032,Bodo,120000,3 hari,1,All Size,Published,2026-10-12
,BDO-0033,Baju Bodo 0033,Bodo,90000,3 hari,1,All Size,Published,2026-10-12
,BDO-0034,Baju Bodo 0034,Bodo,90000,3 hari,2,All Size,Published,2026-10-12
,BDO-0035,Baju Bodo 0035,Bodo,85000,3 hari,1,All Size,Published,2026-10-12
,BDO-0036,Baju Bodo 0036,Bodo,60000,3 hari,1,All Size,Published,2026-10-12
,BDO-0037,Baju Bodo 0037,Bodo,80000,3 hari,8,All Size,Published,2026-10-12
,BDO-0038,Baju Bodo 0038,Bodo,150000,3 hari,1,All Size,Published,2026-10-12
,BDO-0039,Baju Bodo 0039,Bodo,80000,3 hari,5,S: 1; M: 2; L: 2,Published,2026-10-12
,BDO-0040,Baju Bodo 0040,Bodo,60000,3 hari,2,All Size,Published,2026-10-12
,BDO-0041,Baju Bodo 0041,Bodo,100000,3 hari,1,All Size,Published,2026-10-12
,BDO-0042,Baju Bodo 0042,Bodo,85000,3 hari,1,All Size,Published,2026-10-12
,BDO-0043,Baju Bodo 0043,Bodo,130000,3 hari,1,All Size,Published,2026-10-12
,BDO-0044,Baju Bodo 0044,Bodo,130000,3 hari,1,All Size,Published,2026-10-12
,BDO-0045,Baju Bodo 0045,Bodo,100000,3 hari,1,All Size,Published,2026-10-12
,BDO-0046,Baju Bodo 0046,Bodo,100000,3 hari,1,All Size,Published,2026-10-12
,BDO-0047,Baju Bodo 0047,Bodo,100000,3 hari,1,All Size,Published,2026-10-12
,BDO-0048,Baju Bodo 0048,Bodo,85000,3 hari,1,All Size,Published,2026-10-12
,BDO-0049,Baju Bodo 0049,Bodo,90000,3 hari,1,All Size,Published,2026-10-12
,BDO-0050,Baju Bodo 0050,Bodo,85000,3 hari,1,All Size,Published,2026-10-12
,BDO-0051,Baju Bodo 0051,Bodo,85000,3 hari,6,All Size,Published,2026-10-12
,PBD-0001,Premium Bodo 0001,Premium Bodo,500000,3 hari,1,All Size,Published,2026-10-12
,PBD-0002,Premium Bodo 0002,Premium Bodo,1000000,3 hari,1,All Size,Published,2026-10-12`;

function formatRupiah(num) {
  return "Rp" + num.toLocaleString("id-ID");
}

function parseSizeString(raw) {
  if (!raw || raw.toLowerCase() === "all size") {
    return ["All Size"];
  }
  // format: "S: 3; L: 4; XL: 4"
  const parts = raw.split(";").map((p) => p.trim());
  const sizes = [];
  parts.forEach((p) => {
    const colon = p.split(":");
    if (colon[0]) {
      const s = colon[0].trim();
      if (s && !sizes.includes(s)) sizes.push(s);
    }
  });
  return sizes.length > 0 ? sizes : ["All Size"];
}

function parseSizeInventoryBreakdown(raw, totalUnits) {
  if (!raw || raw.toLowerCase() === "all size") {
    return [{ size: "All Size", count: totalUnits }];
  }
  // format: "S: 3; L: 4; XL: 4"
  const parts = raw.split(";").map((p) => p.trim());
  const breakdown = [];
  parts.forEach((p) => {
    const [sizePart, countPart] = p.split(":").map((s) => s.trim());
    if (sizePart && countPart) {
      const count = parseInt(countPart, 10) || 1;
      breakdown.push({ size: sizePart, count });
    }
  });
  return breakdown.length > 0 ? breakdown : [{ size: "All Size", count: totalUnits }];
}

const bodoImages = [
  "/images/hero-baju-bodo.jpg",
  "/images/prod-baju-bodo-011.jpg",
  "/images/prod-baju-bodo-012.jpg",
  "/images/cat-baju-bodo.jpg",
];

const lines = rawCsv.split("\n").filter((l) => l.trim().length > 0);
const headers = lines[0].split(",");

const newProducts = [];
const newInventoryUnits = [];

for (let i = 1; i < lines.length; i++) {
  const cols = lines[i].split(",").map((c) => c.trim());
  const sku = cols[1];
  const name = cols[2];
  const categoryRaw = cols[3];
  const price = parseInt(cols[4], 10);
  const duration = cols[5] || "3 hari";
  const units = parseInt(cols[6], 10) || 1;
  const sizeRaw = cols[7];
  const status = cols[8] || "Published";
  const dateUpdated = cols[9] || "2026-10-12";

  const isPremium = categoryRaw.toLowerCase().includes("premium");
  const category = isPremium ? "Premium Bodo" : "Baju Bodo";
  const categorySlug = isPremium ? "premium-bodo" : "baju-bodo";
  const categoryId = isPremium ? "cat-premium-bodo" : "cat-1";
  const slug = sku.toLowerCase();
  const id = `prod-${slug}`;

  const image = isPremium
    ? (sku === "PBD-0001" ? "/images/promo-wedding-couple.jpg" : "/images/hero-baju-bodo.jpg")
    : bodoImages[(i - 1) % bodoImages.length];

  const sizes = parseSizeString(sizeRaw);
  const deposit = isPremium ? (price >= 1000000 ? 200000 : 100000) : 50000;
  const additionalDayPrice = Math.round(price * 0.25);
  const lateFee = Math.round(price * 0.2);

  const colors = isPremium
    ? ["Royal Gold", "Burgundy Plum", "Emerald Sutra"]
    : ["Ungu Plum", "Merah Cabe", "Hijau Lumut", "Kuning Kunyit", "Broken White"];

  const product = {
    id,
    sku,
    slug,
    name,
    category,
    categorySlug,
    categoryId,
    price,
    formattedPrice: formatRupiah(price),
    duration,
    status: units > 0 ? "Tersedia" : "Disewa",
    image,
    galleryImages: [image],
    shortDescription: `${name} asli khas Bugis-Makassar berbahan sutra terawat, siap pakai dengan set perlengkapan adat.`,
    description: isPremium
      ? `${name} adalah mahakarya busana adat Bugis-Makassar kelas bangsawan (Arung) dari tenun sutra pilihan berhiaskan sulaman benang emas murni. Dilengkapi aksesoris Bando Kande-kande, Ponto Naga, dan sarung sutra Lipa Sabbe motif cura labba.`
      : `${name} adalah busana adat tradisional khas Bugis-Makassar dengan potongan autentik dan warna memukau. Dibuat dari bahan sutra halus yang adem dan nyaman, lengkap dengan sarung tenun Lipa Sabbe serta aksesoris adat standar.`,
    sizes,
    colors,
    rating: Number((4.7 + ((i * 7) % 3) * 0.1).toFixed(1)),
    reviewCount: 15 + ((i * 13) % 45),
    deposit,
    includes: isPremium
      ? [
          "Atasan Baju Bodo Sutra Halus Grade A",
          "Sarung Tenun Sutra Lipa Sabbe Benang Emas",
          "Set Perhiasan Adat Lengkap (Bando, Kalung, Gelang, Bros)",
          "Manset dalaman adem senada",
          "Dry cleaning higienis premium",
        ]
      : [
          "Atasan Baju Bodo Sutra",
          "Sarung Lipa Sabbe Tenun Tradisional",
          "Aksesoris Adat Standar (Bando & Kalung)",
          "Manset dalaman senada",
          "Dry cleaning higienis siap pakai",
        ],
    isPopular: isPremium || i <= 8 || units >= 8,
    isFeatured: isPremium || i === 1 || i === 12 || i === 25,
    publicationStatus: "published",
    inventoryQuantity: units,
    rentalDurationDays: 3,
    additionalDayPrice,
    lateFeePerDay: lateFee,
    damagePolicy: "Dikenakan biaya perbaikan proporsional untuk robek atau noda permanen.",
    clothingType: isPremium ? "Baju Bodo Bangsawan Premium" : "Baju Bodo Tradisional",
    material: isPremium ? "Sutra Sengkang Tenun Tangan Asli" : "Sutra Halus Makassar",
    style: "Bugis-Makassar Autentik",
    bustMeasurement: "90 - 110 cm",
    waistMeasurement: "Free size (sarung lilit)",
    garmentLength: "125 - 130 cm",
    recommendedHeight: "150 - 175 cm",
    condition: "Sangat Baik",
    adminNotes: `Stok inventaris terdaftar pada pembaruan ${dateUpdated}. Total unit fisik: ${units}.`,
    tags: ["baju bodo", isPremium ? "premium bodo" : "adat makassar", "sutra", sku.toLowerCase()],
    createdAt: `${dateUpdated}T08:00:00Z`,
    updatedAt: `${dateUpdated}T10:00:00Z`,
  };

  newProducts.push(product);

  // Generate inventory units
  const breakdown = parseSizeInventoryBreakdown(sizeRaw, units);
  let unitIndex = 1;
  breakdown.forEach((b) => {
    for (let u = 0; u < b.count; u++) {
      const unitCode = String(unitIndex).padStart(2, "0");
      newInventoryUnits.push({
        id: `inv-${sku.toLowerCase()}-${unitCode}`,
        productId: id,
        productName: name,
        inventoryCode: `${sku}-${unitCode}`,
        size: b.size,
        condition: "Baik",
        currentStatus: "Available",
        accessoriesComplete: true,
        notes: `Unit fisik ${name} ukuran ${b.size}.`,
        createdAt: `${dateUpdated}T08:00:00Z`,
        updatedAt: `${dateUpdated}T08:00:00Z`,
      });
      unitIndex++;
    }
  });
}

// Other flagship categories to complement catalog
const otherProducts = [
  {
    id: "prod-jas-modern-001",
    sku: "JAS-0001",
    slug: "jas-modern-0001",
    name: "Jas Modern Slim-Fit 0001",
    category: "Jas Modern",
    categorySlug: "jas-modern",
    categoryId: "cat-2",
    price: 120000,
    formattedPrice: "Rp120.000",
    duration: "3 hari",
    status: "Tersedia",
    image: "/images/cat-jas-modern.jpg",
    galleryImages: ["/images/cat-jas-modern.jpg"],
    shortDescription: "Setelan jas formal pria potongan slim-fit warna midnight black semi-wool berstruktur rapi.",
    description: "Setelan jas formal pria potongan slim-fit warna midnight black dengan bahan semi-wool berstruktur rapi, tidak mudah kusut, dan breathable untuk cuaca tropis Makassar.",
    sizes: ["S", "M", "L", "XL"],
    colors: ["Midnight Black", "Navy Blue"],
    rating: 4.8,
    reviewCount: 32,
    deposit: 50000,
    includes: ["Jas Blazer Formal", "Celana Panjang Senada", "Dasi Kupu-Kupu / Slim Tie", "Cover Bag Jas"],
    isPopular: true,
    isFeatured: false,
    publicationStatus: "published",
    inventoryQuantity: 6,
    rentalDurationDays: 3,
    additionalDayPrice: 35000,
    lateFeePerDay: 20000,
    damagePolicy: "Dikenakan biaya perbaikan proporsional.",
    clothingType: "Jas Formal",
    material: "Semi Wool Premium",
    style: "Modern Slim-Fit",
    condition: "Sangat Baik",
    tags: ["jas", "jas modern", "formal", "wisuda"],
    createdAt: "2026-10-12T08:00:00Z",
    updatedAt: "2026-10-12T08:00:00Z",
  },
  {
    id: "prod-jas-tutup-0001",
    sku: "JTP-0001",
    slug: "jas-tutup-0001",
    name: "Jas Tutup Bugis 0001",
    category: "Jas Tutup",
    categorySlug: "jas-tutup",
    categoryId: "cat-3",
    price: 150000,
    formattedPrice: "Rp150.000",
    duration: "3 hari",
    status: "Tersedia",
    image: "/images/cat-jas-tutup.jpg",
    galleryImages: ["/images/cat-jas-tutup.jpg"],
    shortDescription: "Jas Tutup adat pria Bugis-Makassar berkerah Shanghai dengan sulaman benang emas.",
    description: "Jas Tutup adat pria Bugis-Makassar berkerah Shanghai dengan sulaman benang emas mewah, sarung sabbe, dan songkok recca pamiring pulaweng.",
    sizes: ["M", "L", "XL"],
    colors: ["Hitam Emas", "Merah Marun Emas"],
    rating: 4.9,
    reviewCount: 26,
    deposit: 50000,
    includes: ["Jas Tutup Bordir Emas", "Celana Panjang Senada", "Sarung Lipa Sabbe", "Songkok Recca Emas"],
    isPopular: true,
    isFeatured: true,
    publicationStatus: "published",
    inventoryQuantity: 5,
    rentalDurationDays: 3,
    additionalDayPrice: 40000,
    lateFeePerDay: 25000,
    damagePolicy: "Dikenakan biaya perbaikan proporsional.",
    clothingType: "Jas Adat Pria",
    material: "Sutra & Benang Emas",
    style: "Adat Bugis Bangsawan",
    condition: "Sangat Baik",
    tags: ["jas tutup", "adat bugis", "makassar", "pengantin pria"],
    createdAt: "2026-10-12T08:00:00Z",
    updatedAt: "2026-10-12T08:00:00Z",
  },
  {
    id: "prod-gaun-pesta-0001",
    sku: "GPN-0001",
    slug: "gaun-pesta-0001",
    name: "Gaun Pesta Emerald Glamour 0001",
    category: "Gaun Pesta",
    categorySlug: "gaun-pesta",
    categoryId: "cat-5",
    price: 180000,
    formattedPrice: "Rp180.000",
    duration: "3 hari",
    status: "Tersedia",
    image: "/images/cat-gaun-pesta.jpg",
    galleryImages: ["/images/cat-gaun-pesta.jpg"],
    shortDescription: "Gaun malam siluet A-line anggun warna emerald berbahan satin silk dan brokat mewah.",
    description: "Gaun malam siluet A-line anggun warna emerald berbahan satin silk dan brokat mewah dengan taburan mutiara air tawar dan belt aksen pita emas.",
    sizes: ["S", "M", "L"],
    colors: ["Emerald Green", "Burgundy"],
    rating: 4.9,
    reviewCount: 41,
    deposit: 60000,
    includes: ["Gaun Malam Satin Brokat", "Belt Mutiara Pinggang", "Garment Bag Eksklusif"],
    isPopular: true,
    isFeatured: false,
    publicationStatus: "published",
    inventoryQuantity: 4,
    rentalDurationDays: 3,
    additionalDayPrice: 45000,
    lateFeePerDay: 30000,
    damagePolicy: "Dikenakan biaya perbaikan proporsional.",
    clothingType: "Gaun Pesta",
    material: "Satin Silk & Brokat",
    style: "Modern Glamour",
    condition: "Sangat Baik",
    tags: ["gaun pesta", "evening gown", "prom", "kondangan"],
    createdAt: "2026-10-12T08:00:00Z",
    updatedAt: "2026-10-12T08:00:00Z",
  },
  {
    id: "prod-kebaya-0001",
    sku: "KBY-0001",
    slug: "kebaya-modern-0001",
    name: "Kebaya Brokat Modern 0001",
    category: "Kebaya",
    categorySlug: "kebaya",
    categoryId: "cat-6",
    price: 175000,
    formattedPrice: "Rp175.000",
    duration: "3 hari",
    status: "Tersedia",
    image: "/images/cat-kebaya.jpg",
    galleryImages: ["/images/cat-kebaya.jpg"],
    shortDescription: "Kebaya modern brokat Prancis warna dusty rose dipadukan kain batik sutra sogan.",
    description: "Kebaya modern brokat Prancis warna dusty rose dipadukan kain batik sutra sogan bertabur payet kristal dan mutiara.",
    sizes: ["S", "M", "L"],
    colors: ["Dusty Rose", "Champagne"],
    rating: 4.8,
    reviewCount: 34,
    deposit: 50000,
    includes: ["Kebaya Brokat Payet Mewah", "Kain Batik Sutra Wiru", "Kemben Senada", "Bros Kebaya"],
    isPopular: true,
    isFeatured: false,
    publicationStatus: "published",
    inventoryQuantity: 4,
    rentalDurationDays: 3,
    additionalDayPrice: 40000,
    lateFeePerDay: 25000,
    damagePolicy: "Dikenakan biaya perbaikan proporsional.",
    clothingType: "Kebaya Modern",
    material: "Brokat Prancis & Sutra",
    style: "Modern Tradisional",
    condition: "Sangat Baik",
    tags: ["kebaya", "lamaran", "wisuda", "kebaya modern"],
    createdAt: "2026-10-12T08:00:00Z",
    updatedAt: "2026-10-12T08:00:00Z",
  },
  {
    id: "prod-kaftan-0001",
    sku: "KFT-0001",
    slug: "kaftan-sutra-0001",
    name: "Kaftan Sutra Ceruty 0001",
    category: "Kaftan",
    categorySlug: "kaftan",
    categoryId: "cat-7",
    price: 150000,
    formattedPrice: "Rp150.000",
    duration: "3 hari",
    status: "Tersedia",
    image: "/images/prod-kaftan-005.jpg",
    galleryImages: ["/images/prod-kaftan-005.jpg"],
    shortDescription: "Kaftan sutra ceruty babydoll melayang dengan aksen bordir kerah emas dan payet swarovski.",
    description: "Kaftan sutra ceruty babydoll melayang dengan aksen bordir kerah emas dan payet swarovski halus untuk acara siraman dan pengajian.",
    sizes: ["All Size"],
    colors: ["Plum Violet", "Soft Ivory"],
    rating: 4.9,
    reviewCount: 22,
    deposit: 40000,
    includes: ["Kaftan Sutra Ceruty", "Inner Gamis Spandek", "Tali Ikat Pinggang"],
    isPopular: false,
    isFeatured: false,
    publicationStatus: "published",
    inventoryQuantity: 3,
    rentalDurationDays: 3,
    additionalDayPrice: 35000,
    lateFeePerDay: 20000,
    damagePolicy: "Dikenakan biaya perbaikan proporsional.",
    clothingType: "Kaftan Sutra",
    material: "Ceruty Babydoll & Sutra",
    style: "Elegan Melayang",
    condition: "Sangat Baik",
    tags: ["kaftan", "pengajian", "siraman", "elegan"],
    createdAt: "2026-10-12T08:00:00Z",
    updatedAt: "2026-10-12T08:00:00Z",
  },
];

const allProducts = [...newProducts, ...otherProducts];

console.log(`Generated ${allProducts.length} products (${newProducts.length} from CSV, ${otherProducts.length} flagships).`);
console.log(`Generated ${newInventoryUnits.length} physical inventory units from CSV.`);

// Generate products.ts content
const productsFileContent = `import { Product } from "@/types";

export const products: Product[] = ${JSON.stringify(allProducts, null, 2)};
`;

fs.writeFileSync(path.join(__dirname, "../src/data/products.ts"), productsFileContent, "utf8");

// Generate categories
const categories = [
  {
    id: "cat-1",
    name: "Baju Bodo",
    slug: "baju-bodo",
    image: "/images/hero-baju-bodo.jpg",
    count: 51,
    description: "Busana tradisional tertua khas suku Bugis-Makassar berbahan kain sutra beraneka warna",
    displayOrder: 1,
    isPublished: true,
  },
  {
    id: "cat-premium-bodo",
    name: "Premium Bodo",
    slug: "premium-bodo",
    image: "/images/promo-wedding-couple.jpg",
    count: 2,
    description: "Koleksi Baju Bodo Sutra Kelas Bangsawan (Arung) dengan tenun tangan emas dan perhiasan lengkap",
    displayOrder: 2,
    isPublished: true,
  },
  {
    id: "cat-2",
    name: "Jas Modern",
    slug: "jas-modern",
    image: "/images/cat-jas-modern.jpg",
    count: 18,
    description: "Setelan jas formal slim-fit dan kontemporer untuk wisuda, pesta, dan acara resmi",
    displayOrder: 3,
    isPublished: true,
  },
  {
    id: "cat-3",
    name: "Jas Tutup",
    slug: "jas-tutup",
    image: "/images/cat-jas-tutup.jpg",
    count: 15,
    description: "Jas adat pria khas Makassar berkerah tegak, lengkap ornamen sulam benang emas & songkok",
    displayOrder: 4,
    isPublished: true,
  },
  {
    id: "cat-4",
    name: "Baju Adat",
    slug: "baju-adat",
    image: "/images/promo-wedding-couple.jpg",
    count: 20,
    description: "Koleksi lengkap busana adat pengantin Bugis-Makassar dan pakaian adat Nusantara",
    displayOrder: 5,
    isPublished: true,
  },
  {
    id: "cat-5",
    name: "Gaun Pesta",
    slug: "gaun-pesta",
    image: "/images/cat-gaun-pesta.jpg",
    count: 28,
    description: "Gaun malam premium dengan siluet anggun, bahan satin silk dan brokat mewah",
    displayOrder: 6,
    isPublished: true,
  },
  {
    id: "cat-6",
    name: "Kebaya",
    slug: "kebaya",
    image: "/images/cat-kebaya.jpg",
    count: 22,
    description: "Kebaya modern brokat Prancis bertabur payet elegan dengan padanan sarung batik sutra",
    displayOrder: 7,
    isPublished: true,
  },
  {
    id: "cat-7",
    name: "Kaftan",
    slug: "kaftan",
    image: "/images/cat-kaftan.jpg",
    count: 14,
    description: "Kaftan sutra melayang dengan aplikasi bordir tangan halus untuk tampilan anggun bersahaja",
    displayOrder: 8,
    isPublished: true,
  },
  {
    id: "cat-8",
    name: "Aksesoris",
    slug: "aksesoris",
    image: "/images/cat-aksesoris.jpg",
    count: 35,
    description: "Pelengkap busana adat seperti Bando Kande-kande, Ponto Naga, Kalung Geno Ma'bule, dan Bros",
    displayOrder: 9,
    isPublished: true,
  },
];

const categoriesFileContent = `import { Category } from "@/types";

export const categories: Category[] = ${JSON.stringify(categories, null, 2)};
`;

fs.writeFileSync(path.join(__dirname, "../src/data/categories.ts"), categoriesFileContent, "utf8");

// Now update seedData.ts initialProducts, initialCategories, initialInventoryUnits
const seedDataPath = path.join(__dirname, "../src/lib/data-layer/seedData.ts");
let seedContent = fs.readFileSync(seedDataPath, "utf8");

// We'll replace initialCategories, initialProducts, initialInventoryUnits
const exportCategoriesStr = `export const initialCategories: Category[] = ${JSON.stringify(categories, null, 2)};`;
const exportProductsStr = `export const initialProducts: Product[] = ${JSON.stringify(allProducts, null, 2)};`;
const exportInventoryStr = `export const initialInventoryUnits: InventoryUnit[] = ${JSON.stringify(newInventoryUnits, null, 2)};`;

// Replace initialCategories
seedContent = seedContent.replace(
  /export const initialCategories: Category\[\] = \[[\s\S]*?\];\n/,
  exportCategoriesStr + "\n"
);

// Replace initialProducts
seedContent = seedContent.replace(
  /export const initialProducts: Product\[\] = \[[\s\S]*?\];\n/,
  exportProductsStr + "\n"
);

// Replace initialInventoryUnits
seedContent = seedContent.replace(
  /export const initialInventoryUnits: InventoryUnit\[\] = \[[\s\S]*?\];\n/,
  exportInventoryStr + "\n"
);

fs.writeFileSync(seedDataPath, seedContent, "utf8");
console.log("Successfully updated products.ts, categories.ts, and seedData.ts!");
