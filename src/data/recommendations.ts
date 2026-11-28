import { Product } from "@/types";

export interface RecommendationProduct {
  id: string;
  sku: string;
  slug: string;
  name: string;
  cleanName: string;
  category: string;
  categorySlug: string;
  price: number;
  formattedPrice: string;
  duration: string;
  status: "Tersedia" | "Tersewa" | "Perawatan";
  image: string;
  galleryImages?: string[];
  shortDescription?: string;
  description?: string;
  sizes?: string[];
  colors?: string[];
  rating?: number;
  reviewCount?: number;
  deposit?: number;
  includes?: string[];
  publicationStatus?: string;
  inventoryQuantity?: number;
  rentalDurationDays?: number;
}

export const recommendedProducts: RecommendationProduct[] = [
  {
    id: "prod-gaun-0005",
    sku: "GAUN-005",
    slug: "gaun-g5-h4-no5",
    name: "GAUN-005 — Champagne Feather Ballgown",
    cleanName: "Champagne Feather Ballgown",
    category: "Gaun Pesta",
    categorySlug: "gaun-pesta",
    price: 390000,
    formattedPrice: "Rp 390.000",
    duration: "3 hari",
    status: "Tersedia",
    image: "/images/rekomendasi/prod-recom-4.jpg",
    galleryImages: [
      "/images/rekomendasi/prod-recom-4.jpg",
      "/images/products/GAUN-005.jpg"
    ],
    shortDescription: "Gaun pesta siluet A-line bernuansa warm champagne dengan aksen ruffles lembut di pundak dan taburan payet kristal.",
    description: "Gaun malam eksklusif butik Araya dengan siluet A-line megah bernuansa champagne emas lembut.",
    sizes: ["M", "L"],
    colors: ["Warm Champagne", "Rose Gold"],
    publicationStatus: "published",
    inventoryQuantity: 3,
    rentalDurationDays: 3,
  },
  {
    id: "prod-bdo-0001",
    sku: "BDO-0001",
    slug: "bdo-0001",
    name: "BDO-0001 — Kaftan Sutra Organza Lontara",
    cleanName: "Kaftan Sutra Organza Lontara",
    category: "Baju Bodo",
    categorySlug: "baju-bodo",
    price: 85000,
    formattedPrice: "Rp 85.000",
    duration: "3 hari",
    status: "Tersedia",
    image: "/images/rekomendasi/prod-recom-1.jpg",
    galleryImages: [
      "/images/rekomendasi/prod-recom-1.jpg",
      "/images/products/BDO-0001.jpg"
    ],
    shortDescription: "Kaftan Baju Bodo modern berbahan sutra organza premium dengan motif Lontara khas Bugis.",
    description: "Kaftan Baju Bodo modern dengan sentuhan haute couture Nusantara.",
    sizes: ["All Size (S - XL)"],
    colors: ["Dusty Pink / Blush"],
    publicationStatus: "published",
    inventoryQuantity: 6,
    rentalDurationDays: 3,
  },
  {
    id: "prod-gaun-0015",
    sku: "GAUN-015",
    slug: "gaun-015",
    name: "GAUN-015 — Midnight Navy Puff Ballgown",
    cleanName: "Midnight Navy Puff Ballgown",
    category: "Gaun Pesta",
    categorySlug: "gaun-pesta",
    price: 400000,
    formattedPrice: "Rp 400.000",
    duration: "3 hari",
    status: "Tersedia",
    image: "/images/rekomendasi/prod-recom-7.jpg",
    galleryImages: [
      "/images/rekomendasi/prod-recom-7.jpg",
      "/images/products/GAUN-015.jpg"
    ],
    shortDescription: "Ballgown megah royal navy blue dengan lengan puff organza dan bordir kristal berkilau.",
    description: "Mahakarya gaun pesta malam dengan kemewahan warna midnight royal navy.",
    sizes: ["S", "M", "L"],
    colors: ["Midnight Royal Navy"],
    publicationStatus: "published",
    inventoryQuantity: 2,
    rentalDurationDays: 3,
  },
  {
    id: "prod-bdo-0002",
    sku: "BDO-0002",
    slug: "bdo-0002",
    name: "BDO-0002 — Baju Bodo Fuchsia Blossom",
    cleanName: "Baju Bodo Fuchsia Blossom",
    category: "Baju Bodo",
    categorySlug: "baju-bodo",
    price: 120000,
    formattedPrice: "Rp 120.000",
    duration: "3 hari",
    status: "Tersedia",
    image: "/images/rekomendasi/prod-recom-2.jpg",
    galleryImages: [
      "/images/rekomendasi/prod-recom-2.jpg",
      "/images/products/BDO-0002.jpg"
    ],
    shortDescription: "Baju Bodo modern siluet kontemporer dengan lengan puff rimpel dan corak floral sulam eksklusif.",
    description: "Busana pesta Bugis modern dengan warna fuchsia memikat.",
    sizes: ["All Size (S - L)"],
    colors: ["Fuchsia Pink", "Blush Soft"],
    publicationStatus: "published",
    inventoryQuantity: 5,
    rentalDurationDays: 3,
  },
  {
    id: "prod-gaun-0026",
    sku: "GAUN-026",
    slug: "gaun-026",
    name: "GAUN-026 — Pearl White Capelet Mermaid Gown",
    cleanName: "Pearl White Capelet Mermaid Gown",
    category: "Gaun Pesta",
    categorySlug: "gaun-pesta",
    price: 400000,
    formattedPrice: "Rp 400.000",
    duration: "3 hari",
    status: "Tersedia",
    image: "/images/rekomendasi/prod-recom-6.jpg",
    galleryImages: [
      "/images/rekomendasi/prod-recom-6.jpg",
      "/images/products/GAUN-026.jpg"
    ],
    shortDescription: "Gaun pesta dan akad modern siluet duyung bertabur mutiara kristal dengan aksen capelet.",
    description: "Kemewahan warna putih mutiara dalam potongan mermaid yang menawan.",
    sizes: ["S", "M"],
    colors: ["Pearl White / Pure Ivory"],
    publicationStatus: "published",
    inventoryQuantity: 2,
    rentalDurationDays: 3,
  },
  {
    id: "prod-bdo-0003",
    sku: "BDO-0003",
    slug: "bdo-0003",
    name: "BDO-0003 — Baju Bodo Pleated Brocade",
    cleanName: "Baju Bodo Pleated Brocade & Lipa Sabbe",
    category: "Baju Bodo",
    categorySlug: "baju-bodo",
    price: 100000,
    formattedPrice: "Rp 100.000",
    duration: "3 hari",
    status: "Tersedia",
    image: "/images/rekomendasi/prod-recom-3.jpg",
    galleryImages: [
      "/images/rekomendasi/prod-recom-3.jpg",
      "/images/products/BDO-0003.jpg"
    ],
    shortDescription: "Atasan brokat lipit shimmer berpadu dengan sarung tenun tradisional Lipa Sabbe.",
    description: "Kombinasi klasik dan kontemporer yang memesona khas bangsawan Bugis.",
    sizes: ["All Size (M - XXL)"],
    colors: ["Dusty Rose Shimmer & Sarung Sabbe Emas"],
    publicationStatus: "published",
    inventoryQuantity: 4,
    rentalDurationDays: 3,
  },
  {
    id: "prod-gaun-0003",
    sku: "GAUN-003",
    slug: "gaun-003",
    name: "GAUN-003 — Blush Sequin A-Line Gown",
    cleanName: "Blush Sequin A-Line Gown",
    category: "Gaun Pesta",
    categorySlug: "gaun-pesta",
    price: 320000,
    formattedPrice: "Rp 320.000",
    duration: "3 hari",
    status: "Tersedia",
    image: "/images/rekomendasi/prod-recom-5.jpg",
    galleryImages: [
      "/images/rekomendasi/prod-recom-5.jpg",
      "/images/products/GAUN-003.jpg"
    ],
    shortDescription: "Gaun malam A-line berwarna blush pink dengan kilauan sequin kristal lembut.",
    description: "Gaun pesta elegan dengan potongan A-line yang anggun dan feminin.",
    sizes: ["S", "M"],
    colors: ["Blush Pink"],
    publicationStatus: "published",
    inventoryQuantity: 3,
    rentalDurationDays: 3,
  }
];
