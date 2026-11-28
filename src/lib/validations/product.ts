import { z } from "zod";

export const productSchema = z.object({
  sku: z
    .string()
    .min(2, "Kode SKU minimal 2 karakter")
    .max(50, "Kode SKU maksimal 50 karakter")
    .regex(/^[A-Z0-9_-]+$/i, "SKU hanya boleh berisi huruf, angka, tanda strip, atau garis bawah"),
  name: z.string().min(3, "Nama produk minimal 3 karakter").max(150, "Nama produk maksimal 150 karakter"),
  slug: z
    .string()
    .min(3, "URL Slug minimal 3 karakter")
    .regex(/^[a-z0-9-]+$/, "Slug hanya boleh berisi huruf kecil, angka, dan tanda hubung"),
  categoryId: z.string().min(1, "Pilih salah satu kategori"),
  category: z.string().optional(),
  shortDescription: z.string().max(250, "Deskripsi singkat maksimal 250 karakter").optional(),
  description: z.string().min(10, "Deskripsi lengkap minimal 10 karakter"),
  
  // Pricing
  rentalPrice: z.coerce.number().positive("Harga sewa harus lebih besar dari 0"),
  rentalDurationDays: z.coerce.number().int().min(1, "Durasi sewa minimal 1 hari").default(3),
  additionalDayPrice: z.coerce.number().min(0, "Harga tambahan hari tidak boleh negatif").default(0),
  deposit: z.coerce.number().min(0, "Deposit jaminan tidak boleh negatif").default(50000),
  lateFeePerDay: z.coerce.number().min(0, "Denda per hari tidak boleh negatif").default(25000),
  damagePolicy: z.string().optional(),

  // Images
  mainImageUrl: z.string().min(1, "Foto utama produk wajib diunggah"),
  galleryImages: z.array(z.string()).default([]),

  // Clothing details
  clothingType: z.string().optional(),
  color: z.string().optional(),
  material: z.string().optional(),
  style: z.string().optional(),
  includedAccessories: z.array(z.string()).default([]),
  sizes: z.array(z.string()).min(1, "Pilih minimal 1 ukuran tersedia"),
  bustMeasurement: z.string().optional(),
  waistMeasurement: z.string().optional(),
  garmentLength: z.string().optional(),
  recommendedHeight: z.string().optional(),
  condition: z.string().default("Sangat Baik"),
  adminNotes: z.string().optional(),
  tags: z.array(z.string()).default([]),

  // Publication & Status
  publicationStatus: z.enum(["draft", "published", "archived"]).default("published"),
  isFeatured: z.boolean().default(false),
  isPopular: z.boolean().default(false),

  // Initial Inventory units count for creation
  initialInventoryUnits: z.coerce.number().int().min(0).default(1),
});

export type ProductFormValues = z.infer<typeof productSchema>;
