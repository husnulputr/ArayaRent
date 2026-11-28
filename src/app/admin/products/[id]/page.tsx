"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Edit,
  Copy,
  Archive,
  Shirt,
  Boxes,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Sparkles,
  ExternalLink,
} from "lucide-react";
import StatusBadge from "@/components/admin/StatusBadge";
import ConfirmDialog from "@/components/admin/ConfirmDialog";
import {
  getProductById,
  getInventoryUnits,
  archiveProduct,
  duplicateProduct,
} from "@/lib/data-layer/store";
import { Product, InventoryUnit } from "@/types";
import { formatRupiah, formatDateIndo } from "@/lib/utils/formatters";

function ProductDetailContent() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const [product, setProduct] = useState<Product | null>(null);
  const [inventoryUnits, setInventoryUnits] = useState<InventoryUnit[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeImage, setActiveImage] = useState<string>("");

  const [isArchiveConfirmOpen, setIsArchiveConfirmOpen] = useState(false);

  useEffect(() => {
    if (id) {
      setIsLoading(true);
      getProductById(id).then((p) => {
        setProduct(p);
        if (p) {
          setActiveImage(p.image);
        }
        setIsLoading(false);
      });
      getInventoryUnits({ productId: id }).then(setInventoryUnits);
    }
  }, [id]);

  if (isLoading) {
    return (
      <div className="p-12 text-center text-xs text-[#766F70]">
        <div className="w-8 h-8 border-3 border-[#5A294F]/20 border-t-[#5A294F] rounded-full animate-spin mx-auto mb-2" />
        <span>Memuat detail produk busana...</span>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="p-12 text-center bg-white rounded-3xl border border-[#DED8D2] max-w-lg mx-auto">
        <h2 className="font-serif text-lg font-bold text-[#292526]">Produk Tidak Ditemukan</h2>
        <p className="text-xs text-[#766F70] mt-1">Busana yang Anda cari mungkin telah dihapus.</p>
        <Link
          href="/admin/products"
          className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#5A294F] text-white text-xs font-semibold"
        >
          &larr; Kembali ke Katalog
        </Link>
      </div>
    );
  }

  const handleArchive = async () => {
    const res = await archiveProduct(product.id);
    setIsArchiveConfirmOpen(false);
    if (res.success) {
      setProduct({ ...product, publicationStatus: "archived" });
    }
  };

  const handleDuplicate = async () => {
    const res = await duplicateProduct(product.id);
    if (res.success && res.product) {
      router.push(`/admin/products/${res.product.id}`);
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-16">
      {/* Top Header & Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#DED8D2]">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/products"
            className="p-2 rounded-xl border border-[#DED8D2] hover:bg-stone-50 transition text-[#292526]"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-bold text-[#5A294F] bg-[#5A294F]/10 px-2 py-0.5 rounded-md border border-[#5A294F]/20">
                {product.sku || "PROD"}
              </span>
              <StatusBadge status={product.publicationStatus || "published"} />
            </div>
            <h1 className="font-serif text-2xl font-bold text-[#292526] mt-1">{product.name}</h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/admin/products/${product.id}/edit`}
            className="px-4 py-2 rounded-xl bg-[#5A294F] hover:bg-[#3E1D36] text-white text-xs font-semibold transition shadow-xs flex items-center gap-2"
          >
            <Edit className="w-4 h-4" />
            <span>Ubah Produk</span>
          </Link>

          <button
            type="button"
            onClick={handleDuplicate}
            className="px-3.5 py-2 rounded-xl border border-[#DED8D2] bg-white hover:bg-stone-50 text-xs font-semibold text-[#292526] transition shadow-xs flex items-center gap-2 cursor-pointer"
          >
            <Copy className="w-4 h-4 text-gold" />
            <span>Duplikasi</span>
          </button>

          {product.publicationStatus !== "archived" && (
            <button
              type="button"
              onClick={() => setIsArchiveConfirmOpen(true)}
              className="px-3.5 py-2 rounded-xl border border-amber-200 bg-amber-50 hover:bg-amber-100 text-xs font-semibold text-amber-800 transition shadow-xs flex items-center gap-2 cursor-pointer"
            >
              <Archive className="w-4 h-4" />
              <span>Arsipkan</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Showcase Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Product Photos */}
        <div className="bg-white rounded-3xl p-6 border border-[#DED8D2] shadow-xs space-y-4">
          <div className="aspect-square rounded-2xl overflow-hidden bg-[#F7F5F0] border border-[#DED8D2]">
            <img
              src={activeImage || product.image}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Gallery Thumbnails */}
          {product.galleryImages && product.galleryImages.length > 1 && (
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {product.galleryImages.map((img, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setActiveImage(img)}
                  className={`w-14 h-14 rounded-xl overflow-hidden border shrink-0 transition ${
                    activeImage === img
                      ? "border-[#5A294F] ring-2 ring-[#5A294F]/40"
                      : "border-[#DED8D2] opacity-70 hover:opacity-100"
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}

          <div className="p-4 rounded-2xl bg-[#F7F5F0] border border-[#DED8D2]/60 text-xs space-y-2">
            <div className="flex justify-between">
              <span className="text-[#766F70]">Kategori:</span>
              <span className="font-bold text-[#292526]">{product.category}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#766F70]">Slug URL:</span>
              <span className="font-mono text-[#5A294F] text-[11px]">{product.slug}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#766F70]">Tanggal Dibuat:</span>
              <span>{product.createdAt ? formatDateIndo(product.createdAt) : "-"}</span>
            </div>
          </div>
        </div>

        {/* Right: Specifications & Pricing */}
        <div className="lg:col-span-2 space-y-6">
          {/* Pricing Card */}
          <div className="bg-white rounded-3xl p-6 border border-[#DED8D2] shadow-xs">
            <h2 className="font-serif text-lg font-bold text-[#292526] mb-4">Tarif & Deposit Sewa</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="p-3.5 rounded-2xl bg-[#F7F5F0] border border-[#DED8D2]/60">
                <span className="text-[10px] font-bold uppercase text-[#766F70]">Harga Sewa</span>
                <div className="text-lg font-sans font-bold text-[#5A294F] mt-0.5">
                  {formatRupiah(product.price)}
                </div>
                <span className="text-[10px] text-[#766F70]">per {product.duration}</span>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#F7F5F0] border border-[#DED8D2]/60">
                <span className="text-[10px] font-bold uppercase text-[#766F70]">Deposit Jaminan</span>
                <div className="text-lg font-sans font-bold text-[#292526] mt-0.5">
                  {formatRupiah(product.deposit || 50000)}
                </div>
                <span className="text-[10px] text-emerald-700">Dikembalikan saat balik</span>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#F7F5F0] border border-[#DED8D2]/60">
                <span className="text-[10px] font-bold uppercase text-[#766F70]">Tambahan Hari</span>
                <div className="text-lg font-sans font-bold text-[#292526] mt-0.5">
                  {formatRupiah(product.additionalDayPrice || 35000)}
                </div>
                <span className="text-[10px] text-[#766F70]">per 24 jam</span>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#F7F5F0] border border-[#DED8D2]/60">
                <span className="text-[10px] font-bold uppercase text-[#766F70]">Denda Telat</span>
                <div className="text-lg font-sans font-bold text-red-700 mt-0.5">
                  {formatRupiah(product.lateFeePerDay || 25000)}
                </div>
                <span className="text-[10px] text-[#766F70]">per hari keterlambatan</span>
              </div>
            </div>
          </div>

          {/* Description & Specs */}
          <div className="bg-white rounded-3xl p-6 border border-[#DED8D2] shadow-xs space-y-4">
            <h2 className="font-serif text-lg font-bold text-[#292526]">Spesifikasi Busana</h2>
            <p className="text-xs text-[#292526] leading-relaxed whitespace-pre-line">
              {product.description}
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-[#DED8D2]/60 text-xs">
              <div>
                <span className="text-[#766F70] block text-[11px]">Bahan Kain</span>
                <span className="font-bold text-[#292526]">{product.material || "-"}</span>
              </div>
              <div>
                <span className="text-[#766F70] block text-[11px]">Warna</span>
                <span className="font-bold text-[#292526]">{(product.colors || []).join(", ") || "-"}</span>
              </div>
              <div>
                <span className="text-[#766F70] block text-[11px]">Lingkar Dada</span>
                <span className="font-bold text-[#292526]">{product.bustMeasurement || "-"}</span>
              </div>
              <div>
                <span className="text-[#766F70] block text-[11px]">Panjang Gaun</span>
                <span className="font-bold text-[#292526]">{product.garmentLength || "-"}</span>
              </div>
            </div>

            {/* Accessories list */}
            {product.includes && product.includes.length > 0 && (
              <div className="pt-3 border-t border-[#DED8D2]/60">
                <span className="text-xs font-bold text-[#292526] block mb-2">
                  Aksesoris & Kelengkapan Adat Termasuk:
                </span>
                <div className="flex flex-wrap gap-2">
                  {product.includes.map((acc, i) => (
                    <span
                      key={i}
                      className="px-2.5 py-1 rounded-lg bg-[#5A294F]/5 border border-[#5A294F]/20 text-[#5A294F] text-xs font-medium"
                    >
                      {acc}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Physical Inventory Units Assigned */}
          <div className="bg-white rounded-3xl p-6 border border-[#DED8D2] shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-serif text-lg font-bold text-[#292526]">Unit Fisik Inventaris</h2>
                <p className="text-xs text-[#766F70]">Unit pakaian bernomor seri di lemari galeri</p>
              </div>
              <Link
                href="/admin/inventory"
                className="text-xs text-[#5A294F] font-bold hover:underline"
              >
                Kelola Semua Unit &rarr;
              </Link>
            </div>

            {inventoryUnits.length === 0 ? (
              <p className="text-xs text-[#766F70] italic">Belum ada unit inventaris fisik tercatat.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F7F5F0] text-[#766F70] uppercase font-bold text-[10px]">
                    <tr>
                      <th className="p-2.5">Kode Inventaris</th>
                      <th className="p-2.5">Ukuran</th>
                      <th className="p-2.5">Kondisi</th>
                      <th className="p-2.5">Status Saat Ini</th>
                      <th className="p-2.5">Lokasi / Catatan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DED8D2]/60">
                    {inventoryUnits.map((u) => (
                      <tr key={u.id} className="hover:bg-stone-50">
                        <td className="p-2.5 font-mono font-bold text-[#5A294F]">
                          {u.inventoryCode}
                        </td>
                        <td className="p-2.5 font-bold">{u.size}</td>
                        <td className="p-2.5">{u.condition}</td>
                        <td className="p-2.5">
                          <StatusBadge status={u.currentStatus} />
                        </td>
                        <td className="p-2.5 text-[#766F70]">{u.notes || "-"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Archive Confirm Dialog */}
      <ConfirmDialog
        isOpen={isArchiveConfirmOpen}
        title={`Arsipkan Produk "${product.name}"?`}
        description="Produk yang diarsipkan akan disembunyikan dari katalog publik. Anda dapat mengembalikannya kapan saja."
        confirmLabel="Arsipkan Produk"
        variant="warning"
        onConfirm={handleArchive}
        onCancel={() => setIsArchiveConfirmOpen(false)}
      />
    </div>
  );
}

export default function ProductDetailPage() {
  return (
    <React.Suspense
      fallback={
        <div className="p-12 text-center text-xs text-[#766F70]">
          <div className="w-8 h-8 border-3 border-[#5A294F]/20 border-t-[#5A294F] rounded-full animate-spin mx-auto mb-2" />
          <span>Memuat detail busana...</span>
        </div>
      }
    >
      <ProductDetailContent />
    </React.Suspense>
  );
}
