"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { productSchema, ProductFormValues } from "@/lib/validations/product";
import ProductImageUploader from "./ProductImageUploader";
import { Category, Product } from "@/types";
import { getCategories, createProduct, updateProduct } from "@/lib/data-layer/store";
import { ArrowLeft, Save, Eye, CheckCircle2, AlertCircle, Sparkles } from "lucide-react";
import Link from "next/link";

interface ProductFormProps {
  initialProduct?: Product | null;
  mode: "create" | "edit";
}

const COMMON_ACCESSORIES = [
  "Atasan Baju Bodo Sutra",
  "Kain Sarung Lipa Sabbe Tenun",
  "Set Bando Adat Kande-Kande Emas",
  "Kalung Geno Ma'bule",
  "Gelang Ponto Naga",
  "Songkok Recca Bugis",
  "Rantai Saku Adat (Rante Ponto)",
  "Dasi Kupu-Kupu / Slim Tie",
  "Manset Dalaman Senada",
  "Garment Bag Anti Debu",
];

const AVAILABLE_SIZES = ["S", "M", "L", "XL", "XXL", "All Size"];

export default function ProductForm({ initialProduct, mode }: ProductFormProps) {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isDirty },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema) as any,
    defaultValues: {
      sku: initialProduct?.sku || "",
      name: initialProduct?.name || "",
      slug: initialProduct?.slug || "",
      categoryId: initialProduct?.categoryId || "",
      shortDescription: initialProduct?.shortDescription || "",
      description: initialProduct?.description || "",
      rentalPrice: initialProduct?.price || 150000,
      rentalDurationDays: initialProduct?.rentalDurationDays || 3,
      additionalDayPrice: initialProduct?.additionalDayPrice || 35000,
      deposit: initialProduct?.deposit || 50000,
      lateFeePerDay: initialProduct?.lateFeePerDay || 25000,
      damagePolicy:
        initialProduct?.damagePolicy ||
        "Kerusakan ringan dikenakan biaya dry clean Rp25.000. Kerusakan robek permanen dikenakan biaya ganti rugi 50-100% harga kain.",
      clothingType: initialProduct?.clothingType || "Baju Adat Tradisional",
      color: initialProduct?.colors?.[0] || "",
      material: initialProduct?.material || "",
      style: initialProduct?.style || "",
      includedAccessories: initialProduct?.includes || [],
      sizes: initialProduct?.sizes || ["M", "L"],
      bustMeasurement: initialProduct?.bustMeasurement || "",
      waistMeasurement: initialProduct?.waistMeasurement || "",
      garmentLength: initialProduct?.garmentLength || "",
      recommendedHeight: initialProduct?.recommendedHeight || "",
      condition: initialProduct?.condition || "Sangat Baik",
      adminNotes: initialProduct?.adminNotes || "",
      tags: initialProduct?.tags || [],
      mainImageUrl: initialProduct?.image || "/images/hero-baju-bodo.jpg",
      galleryImages: initialProduct?.galleryImages || [initialProduct?.image || "/images/hero-baju-bodo.jpg"],
      publicationStatus: initialProduct?.publicationStatus || "published",
      isFeatured: !!initialProduct?.isFeatured,
      isPopular: !!initialProduct?.isPopular,
      initialInventoryUnits: initialProduct?.inventoryQuantity || 2,
    },
  });

  useEffect(() => {
    getCategories().then((cats) => {
      setCategories(cats);
      if (!initialProduct && cats.length > 0) {
        setValue("categoryId", cats[0].id);
      }
    });
  }, [initialProduct, setValue]);

  // Auto generate slug from name if creating new
  const productName = watch("name");
  const currentSlug = watch("slug");
  useEffect(() => {
    if (mode === "create" && productName && !currentSlug) {
      const generatedSlug = productName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)+/g, "");
      setValue("slug", generatedSlug);
    }
  }, [productName, currentSlug, mode, setValue]);

  const selectedSizes = watch("sizes") || [];
  const selectedAccessories = watch("includedAccessories") || [];
  const mainImageUrl = watch("mainImageUrl");
  const galleryImages = watch("galleryImages");
  const publicationStatus = watch("publicationStatus");

  const toggleSize = (size: string) => {
    if (selectedSizes.includes(size)) {
      if (selectedSizes.length > 1) {
        setValue(
          "sizes",
          selectedSizes.filter((s) => s !== size)
        );
      }
    } else {
      setValue("sizes", [...selectedSizes, size]);
    }
  };

  const toggleAccessory = (acc: string) => {
    if (selectedAccessories.includes(acc)) {
      setValue(
        "includedAccessories",
        selectedAccessories.filter((a) => a !== acc)
      );
    } else {
      setValue("includedAccessories", [...selectedAccessories, acc]);
    }
  };

  const onSubmit = async (values: ProductFormValues, targetStatus?: "draft" | "published") => {
    setIsSubmitting(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    const submitData = {
      ...values,
      publicationStatus: targetStatus || values.publicationStatus,
    };

    try {
      if (mode === "create") {
        const res = await createProduct(submitData);
        if (res.success && res.product) {
          setSuccessMessage(`Produk "${res.product.name}" berhasil ditambahkan!`);
          setTimeout(() => {
            router.push("/admin/products");
          }, 1200);
        } else {
          setErrorMessage(res.error || "Gagal menambahkan produk.");
        }
      } else if (mode === "edit" && initialProduct) {
        const res = await updateProduct(initialProduct.id, {
          sku: submitData.sku,
          name: submitData.name,
          slug: submitData.slug,
          price: submitData.rentalPrice,
          rentalDurationDays: submitData.rentalDurationDays,
          additionalDayPrice: submitData.additionalDayPrice,
          deposit: submitData.deposit,
          lateFeePerDay: submitData.lateFeePerDay,
          damagePolicy: submitData.damagePolicy,
          shortDescription: submitData.shortDescription,
          description: submitData.description,
          image: submitData.mainImageUrl,
          galleryImages: submitData.galleryImages,
          clothingType: submitData.clothingType,
          material: submitData.material,
          style: submitData.style,
          colors: submitData.color ? [submitData.color] : [],
          includes: submitData.includedAccessories,
          sizes: submitData.sizes,
          bustMeasurement: submitData.bustMeasurement,
          waistMeasurement: submitData.waistMeasurement,
          garmentLength: submitData.garmentLength,
          recommendedHeight: submitData.recommendedHeight,
          condition: submitData.condition,
          adminNotes: submitData.adminNotes,
          tags: submitData.tags,
          publicationStatus: submitData.publicationStatus,
          isFeatured: submitData.isFeatured,
          isPopular: submitData.isPopular,
        });

        if (res.success) {
          setSuccessMessage(`Perubahan produk berhasil disimpan!`);
          setTimeout(() => {
            router.push("/admin/products");
          }, 1000);
        } else {
          setErrorMessage(res.error || "Gagal memperbarui produk.");
        }
      }
    } catch (err: any) {
      setErrorMessage(err.message || "Terjadi kesalahan saat memproses data.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit((data: any) => onSubmit(data))}
      className="space-y-8 max-w-5xl mx-auto pb-16"
    >
      {/* Top action header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#DED8D2]">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/products"
            className="p-2 rounded-xl border border-[#DED8D2] hover:bg-stone-50 transition text-[#292526]"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="font-serif text-2xl font-bold text-[#292526]">
              {mode === "create" ? "Tambah Produk Busana Baru" : `Ubah Produk: ${initialProduct?.name}`}
            </h1>
            <p className="text-xs text-[#766F70]">
              Kelola katalog busana adat Bugis-Makassar dan gaun pesta Araya Official
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/admin/products"
            className="px-4 py-2 rounded-xl border border-[#DED8D2] text-xs font-medium text-[#292526] hover:bg-stone-50 transition"
          >
            Batal
          </Link>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleSubmit((data: any) => onSubmit(data, "draft"))}
            className="px-4 py-2 rounded-xl border border-[#DED8D2] bg-white hover:bg-stone-50 text-xs font-semibold text-[#5A294F] transition shadow-xs cursor-pointer"
          >
            Simpan Draft
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-5 py-2 rounded-xl bg-[#5A294F] hover:bg-[#3E1D36] text-xs font-semibold text-white transition shadow-xs flex items-center gap-2 cursor-pointer"
          >
            {isSubmitting ? (
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            <span>{mode === "create" ? "Publikasikan Produk" : "Simpan Perubahan"}</span>
          </button>
        </div>
      </div>

      {/* Notifications */}
      {errorMessage && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-sm text-red-800 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Gagal Menyimpan Produk</p>
            <p className="text-xs mt-1 text-red-700">{errorMessage}</p>
          </div>
        </div>
      )}

      {successMessage && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-800 flex items-start gap-3">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Berhasil</p>
            <p className="text-xs mt-1 text-emerald-700">{successMessage}</p>
          </div>
        </div>
      )}

      {/* SECTION A: INFORMASI DASAR */}
      <section className="bg-white rounded-2xl p-6 border border-[#DED8D2] shadow-xs space-y-5">
        <div className="border-b border-[#DED8D2]/60 pb-3">
          <h2 className="font-serif text-lg font-bold text-[#292526] flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#5A294F]" />
            A. Informasi Dasar Katalog
          </h2>
          <p className="text-xs text-[#766F70]">SKU unik, nama pakaian, kategori, dan deskripsi</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#292526] mb-1">
              Kode SKU / Produk <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              {...register("sku")}
              placeholder="Contoh: BDO-010"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED8D2] focus:border-[#5A294F] focus:outline-hidden text-sm uppercase"
            />
            {errors.sku && <p className="text-[11px] text-red-600 mt-1">{errors.sku.message}</p>}
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-[#292526] mb-1">
              Nama Produk Busana <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              {...register("name")}
              placeholder="Contoh: Baju Bodo Sutra Plum Bangsawan"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED8D2] focus:border-[#5A294F] focus:outline-hidden text-sm"
            />
            {errors.name && <p className="text-[11px] text-red-600 mt-1">{errors.name.message}</p>}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#292526] mb-1">
              URL Slug <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              {...register("slug")}
              placeholder="baju-bodo-sutra-plum"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED8D2] focus:border-[#5A294F] focus:outline-hidden text-sm lowercase"
            />
            {errors.slug && <p className="text-[11px] text-red-600 mt-1">{errors.slug.message}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#292526] mb-1">
              Kategori Busana <span className="text-red-500">*</span>
            </label>
            <select
              {...register("categoryId")}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED8D2] focus:border-[#5A294F] focus:outline-hidden text-sm bg-white"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            {errors.categoryId && (
              <p className="text-[11px] text-red-600 mt-1">{errors.categoryId.message}</p>
            )}
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#292526] mb-1">
            Deskripsi Singkat (Ringkasan Cuplikan)
          </label>
          <input
            type="text"
            {...register("shortDescription")}
            placeholder="Ringkasan 1-2 kalimat untuk kartu katalog..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED8D2] focus:border-[#5A294F] focus:outline-hidden text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#292526] mb-1">
            Deskripsi Lengkap Produk <span className="text-red-500">*</span>
          </label>
          <textarea
            rows={4}
            {...register("description")}
            placeholder="Ceritakan sejarah busana, detail tenunan kain sutra, aksen bordir, kelengkapan, dan momen yang tepat..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED8D2] focus:border-[#5A294F] focus:outline-hidden text-sm"
          />
          {errors.description && (
            <p className="text-[11px] text-red-600 mt-1">{errors.description.message}</p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-6 pt-2">
          <label className="flex items-center gap-2 text-xs font-semibold text-[#292526] cursor-pointer">
            <input
              type="checkbox"
              {...register("isFeatured")}
              className="w-4 h-4 rounded text-[#5A294F] focus:ring-[#5A294F]"
            />
            <span>Tampilkan di Bagian Unggulan (Featured)</span>
          </label>

          <label className="flex items-center gap-2 text-xs font-semibold text-[#292526] cursor-pointer">
            <input
              type="checkbox"
              {...register("isPopular")}
              className="w-4 h-4 rounded text-[#5A294F] focus:ring-[#5A294F]"
            />
            <span>Tandai Sebagai Paling Populer (Trending)</span>
          </label>
        </div>
      </section>

      {/* SECTION B: PRICING */}
      <section className="bg-white rounded-2xl p-6 border border-[#DED8D2] shadow-xs space-y-5">
        <div className="border-b border-[#DED8D2]/60 pb-3">
          <h2 className="font-serif text-lg font-bold text-[#292526] flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-gold" />
            B. Harga Sewa & Kebijakan Deposit
          </h2>
          <p className="text-xs text-[#766F70]">Tarif sewa dalam Rupiah, durasi standar, dan jaminan</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#292526] mb-1">
              Harga Sewa Standar (Rp) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              step="5000"
              {...register("rentalPrice")}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED8D2] focus:border-[#5A294F] focus:outline-hidden text-sm"
            />
            {errors.rentalPrice && (
              <p className="text-[11px] text-red-600 mt-1">{errors.rentalPrice.message}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#292526] mb-1">Durasi Sewa Standar (Hari)</label>
            <input
              type="number"
              {...register("rentalDurationDays")}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED8D2] focus:border-[#5A294F] focus:outline-hidden text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#292526] mb-1">Biaya Tambahan Hari (Rp/Hari)</label>
            <input
              type="number"
              step="5000"
              {...register("additionalDayPrice")}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED8D2] focus:border-[#5A294F] focus:outline-hidden text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#292526] mb-1">Deposit Jaminan (Rp)</label>
            <input
              type="number"
              step="10000"
              {...register("deposit")}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED8D2] focus:border-[#5A294F] focus:outline-hidden text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#292526] mb-1">Denda Keterlambatan (Rp/Hari)</label>
            <input
              type="number"
              step="5000"
              {...register("lateFeePerDay")}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED8D2] focus:border-[#5A294F] focus:outline-hidden text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#292526] mb-1">Kebijakan Kerusakan</label>
            <input
              type="text"
              {...register("damagePolicy")}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED8D2] focus:border-[#5A294F] focus:outline-hidden text-sm"
            />
          </div>
        </div>
      </section>

      {/* SECTION C: FOTO PRODUK */}
      <section className="bg-white rounded-2xl p-6 border border-[#DED8D2] shadow-xs space-y-4">
        <div className="border-b border-[#DED8D2]/60 pb-3">
          <h2 className="font-serif text-lg font-bold text-[#292526] flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#5A294F]" />
            C. Foto Produk & Galeri
          </h2>
          <p className="text-xs text-[#766F70]">
            Foto utama resolusi tinggi untuk katalog dan galeri detail busana
          </p>
        </div>

        <ProductImageUploader
          mainImageUrl={mainImageUrl}
          galleryImages={galleryImages}
          onChangeMainImage={(url) => setValue("mainImageUrl", url)}
          onChangeGallery={(imgs) => setValue("galleryImages", imgs)}
        />
        {errors.mainImageUrl && (
          <p className="text-[11px] text-red-600 mt-1">{errors.mainImageUrl.message}</p>
        )}
      </section>

      {/* SECTION D: SPESIFIKASI & UKURAN BUSANA */}
      <section className="bg-white rounded-2xl p-6 border border-[#DED8D2] shadow-xs space-y-5">
        <div className="border-b border-[#DED8D2]/60 pb-3">
          <h2 className="font-serif text-lg font-bold text-[#292526] flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-gold" />
            D. Spesifikasi Busana, Ukuran & Aksesoris
          </h2>
          <p className="text-xs text-[#766F70]">
            Detail bahan kain, warna, kelengkapan adat, dan panduan ukuran tubuh
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#292526] mb-1">Tipe Busana</label>
            <input
              type="text"
              {...register("clothingType")}
              placeholder="Baju Bodo / Jas Tutup / dll"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED8D2] focus:border-[#5A294F] focus:outline-hidden text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#292526] mb-1">Warna Utama</label>
            <input
              type="text"
              {...register("color")}
              placeholder="Deep Plum / Emerald / Ivory"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED8D2] focus:border-[#5A294F] focus:outline-hidden text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#292526] mb-1">Bahan Kain</label>
            <input
              type="text"
              {...register("material")}
              placeholder="Sutra Sengkang / Brokat / Semi Wool"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED8D2] focus:border-[#5A294F] focus:outline-hidden text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#292526] mb-1">Kondisi Fisik</label>
            <select
              {...register("condition")}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED8D2] focus:border-[#5A294F] focus:outline-hidden text-sm bg-white"
            >
              <option value="Baru">Baru</option>
              <option value="Sangat Baik">Sangat Baik</option>
              <option value="Baik">Baik</option>
              <option value="Perlu Perbaikan">Perlu Perbaikan</option>
            </select>
          </div>
        </div>

        {/* Sizes Multi-Select */}
        <div>
          <label className="block text-xs font-semibold text-[#292526] mb-2">
            Pilihan Ukuran Tersedia <span className="text-red-500">*</span>
          </label>
          <div className="flex flex-wrap gap-2">
            {AVAILABLE_SIZES.map((sz) => {
              const active = selectedSizes.includes(sz);
              return (
                <button
                  type="button"
                  key={sz}
                  onClick={() => toggleSize(sz)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition border cursor-pointer ${
                    active
                      ? "bg-[#5A294F] text-white border-[#5A294F] shadow-xs"
                      : "bg-[#F7F5F0] text-[#766F70] border-[#DED8D2] hover:border-[#5A294F]"
                  }`}
                >
                  Ukuran {sz}
                </button>
              );
            })}
          </div>
          {errors.sizes && <p className="text-[11px] text-red-600 mt-1">{errors.sizes.message}</p>}
        </div>

        {/* Detailed measurements */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#292526] mb-1">Lingkar Dada (Bust)</label>
            <input
              type="text"
              {...register("bustMeasurement")}
              placeholder="Contoh: 92 - 104 cm"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED8D2] focus:border-[#5A294F] focus:outline-hidden text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#292526] mb-1">Lingkar Pinggang (Waist)</label>
            <input
              type="text"
              {...register("waistMeasurement")}
              placeholder="Free size / 78 - 92 cm"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED8D2] focus:border-[#5A294F] focus:outline-hidden text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#292526] mb-1">Panjang Busana</label>
            <input
              type="text"
              {...register("garmentLength")}
              placeholder="Contoh: 125 cm"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED8D2] focus:border-[#5A294F] focus:outline-hidden text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#292526] mb-1">Rekomendasi Tinggi Badan</label>
            <input
              type="text"
              {...register("recommendedHeight")}
              placeholder="Contoh: 155 - 170 cm"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED8D2] focus:border-[#5A294F] focus:outline-hidden text-sm"
            />
          </div>
        </div>

        {/* Included Accessories */}
        <div>
          <label className="block text-xs font-semibold text-[#292526] mb-2">
            Kelengkapan & Aksesoris Termasuk dalam Paket Sewa:
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {COMMON_ACCESSORIES.map((acc) => {
              const isChecked = selectedAccessories.includes(acc);
              return (
                <label
                  key={acc}
                  onClick={() => toggleAccessory(acc)}
                  className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-xs cursor-pointer transition ${
                    isChecked
                      ? "bg-[#5A294F]/5 border-[#5A294F] text-[#5A294F] font-semibold"
                      : "bg-[#F7F5F0]/60 border-[#DED8D2] text-[#292526]"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    readOnly
                    className="w-4 h-4 rounded text-[#5A294F]"
                  />
                  <span>{acc}</span>
                </label>
              );
            })}
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#292526] mb-1">Catatan Internal Admin (Privat)</label>
          <textarea
            rows={2}
            {...register("adminNotes")}
            placeholder="Catatan perawatan khusus galeri, lokasi penyimpanan rak, atau instruksi staf..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED8D2] focus:border-[#5A294F] focus:outline-hidden text-sm"
          />
        </div>
      </section>

      {/* SECTION E & F: INVENTORY & STATUS PUBLIKASI */}
      <section className="bg-white rounded-2xl p-6 border border-[#DED8D2] shadow-xs space-y-5">
        <div className="border-b border-[#DED8D2]/60 pb-3">
          <h2 className="font-serif text-lg font-bold text-[#292526] flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#5A294F]" />
            E. Inventaris & Status Publikasi
          </h2>
          <p className="text-xs text-[#766F70]">Jumlah unit fisik dan visibilitas di website publik</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {mode === "create" && (
            <div>
              <label className="block text-xs font-semibold text-[#292526] mb-1">
                Jumlah Unit Fisik Awal Dibuat
              </label>
              <input
                type="number"
                min="1"
                {...register("initialInventoryUnits")}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED8D2] focus:border-[#5A294F] focus:outline-hidden text-sm"
              />
              <p className="text-[11px] text-[#766F70] mt-1">
                Sistem akan membuat kode inventaris unik (misal: BDO-010-M-01) secara otomatis.
              </p>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#292526] mb-1">
              Status Publikasi Katalog <span className="text-red-500">*</span>
            </label>
            <select
              {...register("publicationStatus")}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED8D2] focus:border-[#5A294F] focus:outline-hidden text-sm bg-white"
            >
              <option value="published">Published (Ditampilkan di Website Publik)</option>
              <option value="draft">Draft (Hanya Terlihat di Admin Panel)</option>
              <option value="archived">Archived (Diarsipkan / Disembunyikan)</option>
            </select>
          </div>
        </div>

        {/* Bottom actions */}
        <div className="pt-4 border-t border-[#DED8D2]/60 flex items-center justify-end gap-3">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleSubmit((data: any) => onSubmit(data, "draft"))}
            className="px-5 py-2.5 rounded-xl border border-[#DED8D2] bg-white hover:bg-stone-50 text-xs font-semibold text-[#5A294F] transition shadow-xs cursor-pointer"
          >
            Simpan Sebagai Draft
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-6 py-2.5 rounded-xl bg-[#5A294F] hover:bg-[#3E1D36] text-xs font-semibold text-white transition shadow-xs flex items-center gap-2 cursor-pointer"
          >
            {isSubmitting ? (
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            <span>{mode === "create" ? "Publikasikan Busana Sekarang" : "Simpan Perubahan Katalog"}</span>
          </button>
        </div>
      </section>
    </form>
  );
}
