"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  UploadCloud,
  FolderSync,
  Search,
  CheckCircle2,
  AlertCircle,
  Image as ImageIcon,
  Check,
  RefreshCw,
  ArrowLeft,
  Filter,
  Sparkles,
  ExternalLink,
  Layers,
  LayoutGrid,
  List,
  FolderOpen,
  Info,
  X,
  Clock,
  Eye,
  Download,
} from "lucide-react";
import { formatRupiah } from "@/lib/utils/formatters";
import { broadcastCatalogUpdate } from "@/lib/data-layer/store";
import { useRealtimeSync } from "@/lib/data-layer/useRealtimeSync";

interface ProductPhotoItem {
  id: string;
  sku: string;
  name: string;
  category: string;
  categorySlug: string;
  image: string;
  galleryImages: string[];
  isCustomPhoto: boolean;
  price: number;
}

interface PhotoStats {
  total: number;
  customPhotos: number;
  defaultPhotos: number;
  localFilesCount: number;
}

export default function BulkPhotosPage() {
  const [products, setProducts] = useState<ProductPhotoItem[]>([]);
  const [stats, setStats] = useState<PhotoStats>({
    total: 0,
    customPhotos: 0,
    defaultPhotos: 0,
    localFilesCount: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [alertFeedback, setAlertFeedback] = useState<{
    type: "success" | "error" | "info";
    message: string;
  } | null>(null);

  // Filters
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [filterStatus, setFilterStatus] = useState<"all" | "custom" | "default">("all");
  const [viewMode, setViewMode] = useState<"grid" | "table">("grid");

  // Per-product editing state
  const [editingUrlId, setEditingUrlId] = useState<string | null>(null);
  const [editingUrlValue, setEditingUrlValue] = useState("");
  const [previewModalImg, setPreviewModalImg] = useState<{ url: string; title: string } | null>(null);

  // Upload results summary modal
  const [uploadSummary, setUploadSummary] = useState<{
    totalUploaded: number;
    matchedCount: number;
    unmatchedCount: number;
    results: any[];
  } | null>(null);

  const [serverFiles, setServerFiles] = useState<string[]>([]);
  const [galleryPickerProduct, setGalleryPickerProduct] = useState<ProductPhotoItem | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const perProductFileInputRef = useRef<{ [key: string]: HTMLInputElement | null }>({});

  const loadData = async () => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/admin/photos?_t=${Date.now()}`, { cache: "no-store" });
      const data = await res.json();
      if (data.success) {
        setProducts(data.products || []);
        setStats(data.stats || { total: 0, customPhotos: 0, defaultPhotos: 0, localFilesCount: 0 });
        setServerFiles(data.localFiles || []);
        // Real-time synchronization: sync localStorage and broadcast to homepage
        try {
          localStorage.setItem("arayarent_cms_products", JSON.stringify(data.products || []));
          localStorage.setItem("arayarent_catalog_last_update", Date.now().toString());
        } catch {}
        broadcastCatalogUpdate({ count: data.products?.length });
      } else {
        setAlertFeedback({ type: "error", message: data.error || "Gagal mengambil data foto" });
      }
    } catch (err: any) {
      setAlertFeedback({ type: "error", message: err.message || "Gagal terhubung ke server" });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Universal Real-time photo & catalog sync
  useRealtimeSync(() => {
    if (!isUploading && !isSyncing) {
      loadData();
    }
  });

  // Category counts
  const categoriesList = React.useMemo(() => {
    const map = new Map<string, number>();
    products.forEach((p) => {
      map.set(p.category, (map.get(p.category) || 0) + 1);
    });
    return Array.from(map.entries()).map(([name, count]) => ({ name, count }));
  }, [products]);

  // Filtered products
  const filteredProducts = products.filter((p) => {
    if (search.trim()) {
      const q = search.toLowerCase();
      const matchSku = p.sku.toLowerCase().includes(q);
      const matchName = p.name.toLowerCase().includes(q);
      if (!matchSku && !matchName) return false;
    }
    if (selectedCategory !== "all" && p.category !== selectedCategory) {
      return false;
    }
    if (filterStatus === "custom" && !p.isCustomPhoto) return false;
    if (filterStatus === "default" && p.isCustomPhoto) return false;
    return true;
  });

  // Handle Bulk Upload via Dropzone
  const handleBulkUpload = async (files: FileList | File[]) => {
    if (!files || files.length === 0) return;

    setIsUploading(true);
    setAlertFeedback(null);

    try {
      const formData = new FormData();
      Array.from(files).forEach((file) => {
        formData.append("files", file);
      });

      const res = await fetch("/api/admin/photos/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (data.success) {
        setUploadSummary({
          totalUploaded: data.totalUploaded,
          matchedCount: data.matchedCount,
          unmatchedCount: data.unmatchedCount,
          results: data.results || [],
        });
        setAlertFeedback({
          type: "success",
          message: data.message || `Berhasil mengunggah ${data.totalUploaded} foto!`,
        });
        await loadData();
      } else {
        setAlertFeedback({ type: "error", message: data.error || "Gagal mengunggah foto massal" });
      }
    } catch (err: any) {
      setAlertFeedback({ type: "error", message: err.message || "Terjadi kesalahan upload" });
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  // Handle Single Product Photo Upload
  const handleSingleProductUpload = async (product: ProductPhotoItem, file: File) => {
    if (!file) return;

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("sku", product.sku);
      formData.append("productId", product.id);

      const res = await fetch("/api/admin/photos/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (data.success) {
        setAlertFeedback({
          type: "success",
          message: `Foto untuk busana "${product.name}" (${product.sku}) berhasil diperbarui!`,
        });
        await loadData();
      } else {
        setAlertFeedback({ type: "error", message: data.error || "Gagal memperbarui foto produk" });
      }
    } catch (err: any) {
      setAlertFeedback({ type: "error", message: err.message || "Gagal mengunggah foto" });
    } finally {
      setIsUploading(false);
    }
  };

  // Handle Manual URL / Path Input
  const handleSaveUrl = async (productId: string) => {
    if (!editingUrlValue.trim()) return;

    try {
      const res = await fetch("/api/admin/photos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          imageUrl: editingUrlValue.trim(),
        }),
      });

      const data = await res.json();
      if (data.success) {
        setAlertFeedback({ type: "success", message: "Foto produk berhasil diperbarui!" });
        setEditingUrlId(null);
        setEditingUrlValue("");
        await loadData();
      } else {
        setAlertFeedback({ type: "error", message: data.error || "Gagal menyimpan URL foto" });
      }
    } catch (err: any) {
      setAlertFeedback({ type: "error", message: err.message || "Gagal terhubung ke server" });
    }
  };

  // Handle Folder Sync
  const handleFolderSync = async () => {
    setIsSyncing(true);
    setAlertFeedback(null);
    try {
      const res = await fetch("/api/admin/photos/sync-folder", {
        method: "POST",
      });
      const data = await res.json();
      if (data.success) {
        setAlertFeedback({
          type: "success",
          message: data.message || "Sinkronisasi folder berhasil!",
        });
        await loadData();
      } else {
        setAlertFeedback({ type: "error", message: data.error || "Gagal menyinkronkan folder" });
      }
    } catch (err: any) {
      setAlertFeedback({ type: "error", message: err.message || "Gagal memindai folder lokal" });
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      {/* Top Breadcrumb & Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-[#766F70] mb-1">
            <Link href="/admin/products" className="hover:text-[#5A294F] flex items-center gap-1 font-medium">
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Kembali ke Katalog Produk</span>
            </Link>
            <span>/</span>
            <span className="text-[#292526] font-semibold">Kelola Foto Massal</span>
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#292526] flex items-center gap-2.5">
            <ImageIcon className="w-7 h-7 text-[#5A294F]" />
            <span>Kelola Foto Katalog (Skala Besar)</span>
          </h1>
          <p className="text-xs sm:text-sm text-[#766F70] mt-1">
            Upload puluhan foto busana sekaligus dengan pencocokan SKU otomatis, atau ganti foto per produk dalam 1 klik.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleFolderSync}
            disabled={isSyncing}
            className="px-3.5 py-2 rounded-xl border border-gold bg-[#F7F5F0] hover:bg-gold/15 text-xs font-semibold text-[#5A294F] transition shadow-xs flex items-center gap-2 cursor-pointer disabled:opacity-50"
            title="Pindai folder public/images/products dan cocokkan foto otomatis"
          >
            <FolderSync className={`w-4 h-4 text-gold ${isSyncing ? "animate-spin" : ""}`} />
            <span>{isSyncing ? "Menyinkronkan..." : "Sinkronkan Folder Lokal"}</span>
          </button>

          <button
            type="button"
            onClick={loadData}
            className="p-2 rounded-xl border border-[#DED8D2] bg-white hover:bg-stone-50 text-stone-600 transition shadow-xs cursor-pointer"
            title="Segarkan Data"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {/* Alert Feedbacks */}
      {alertFeedback && (
        <div
          className={`p-4 rounded-2xl text-xs flex items-start justify-between gap-3 border shadow-xs ${
            alertFeedback.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : alertFeedback.type === "error"
              ? "bg-red-50 border-red-200 text-red-800"
              : "bg-blue-50 border-blue-200 text-blue-800"
          }`}
        >
          <div className="flex items-center gap-2.5">
            {alertFeedback.type === "success" ? (
              <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600" />
            ) : alertFeedback.type === "error" ? (
              <AlertCircle className="w-5 h-5 shrink-0 text-red-600" />
            ) : (
              <Info className="w-5 h-5 shrink-0 text-blue-600" />
            )}
            <span className="font-medium">{alertFeedback.message}</span>
          </div>
          <button
            onClick={() => setAlertFeedback(null)}
            className="text-stone-400 hover:text-stone-700 font-bold text-base cursor-pointer"
          >
            &times;
          </button>
        </div>
      )}

      {/* Stats Summary Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white p-4 rounded-2xl border border-[#DED8D2] shadow-xs">
          <div className="text-[11px] font-bold text-[#766F70] uppercase">Total Busana</div>
          <div className="text-2xl font-bold text-[#292526] mt-1">{stats.total}</div>
          <div className="text-[10px] text-[#766F70] mt-0.5">Produk terdaftar di katalog</div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-[#DED8D2] shadow-xs">
          <div className="text-[11px] font-bold text-emerald-700 uppercase">Foto Khusus (Siap)</div>
          <div className="text-2xl font-bold text-emerald-700 mt-1">{stats.customPhotos}</div>
          <div className="text-[10px] text-emerald-600 mt-0.5">Sudah memiliki foto produk unik</div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-[#DED8D2] shadow-xs">
          <div className="text-[11px] font-bold text-amber-700 uppercase">Foto Placeholder (Dummy)</div>
          <div className="text-2xl font-bold text-amber-700 mt-1">{stats.defaultPhotos}</div>
          <div className="text-[10px] text-amber-600 mt-0.5">Masih memakai foto umum/kategori</div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-[#DED8D2] shadow-xs">
          <div className="text-[11px] font-bold text-[#5A294F] uppercase">File di Server Lokal</div>
          <div className="text-2xl font-bold text-[#5A294F] mt-1">{stats.localFilesCount}</div>
          <div className="text-[10px] text-[#766F70] mt-0.5">Dalam folder /images/products/</div>
        </div>
      </div>

      {/* MAIN BULK DROPZONE */}
      <div className="bg-linear-to-br from-stone-50 to-[#F7F5F0] p-6 rounded-3xl border-2 border-dashed border-gold/50 shadow-sm relative overflow-hidden">
        <div
          onDragOver={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
          onDrop={(e) => {
            e.preventDefault();
            e.stopPropagation();
            if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
              handleBulkUpload(e.dataTransfer.files);
            }
          }}
          className="flex flex-col items-center justify-center text-center py-6 px-4 cursor-pointer"
          onClick={() => fileInputRef.current?.click()}
        >
          <input
            type="file"
            ref={fileInputRef}
            multiple
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              if (e.target.files && e.target.files.length > 0) {
                handleBulkUpload(e.target.files);
              }
            }}
          />

          <div className="w-16 h-16 rounded-2xl bg-[#5A294F]/10 border border-[#5A294F]/20 flex items-center justify-center mb-3 text-[#5A294F] shadow-xs">
            <UploadCloud className="w-8 h-8" />
          </div>

          <h3 className="font-bold text-base sm:text-lg text-[#292526]">
            Upload Massal: Tarik & Lepas Banyak Foto ke Sini (50+ Foto Sekaligus)
          </h3>
          <p className="text-xs text-[#766F70] max-w-xl mt-1.5 leading-relaxed">
            Pilih atau seret banyak file gambar dari komputer Anda. Beri nama file foto sesuai dengan kode SKU (contoh:{" "}
            <span className="font-mono font-bold text-[#5A294F]">BDO-0001.jpg</span>,{" "}
            <span className="font-mono font-bold text-[#5A294F]">JT-0001.jpg</span>,{" "}
            <span className="font-mono font-bold text-[#5A294F]">GAUN-001.png</span>). Sistem akan mencocokkannya secara otomatis!
          </p>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <span className="px-4 py-2 rounded-xl bg-[#5A294F] text-white font-semibold text-xs shadow-xs hover:bg-[#3E1D36] transition flex items-center gap-1.5">
              <UploadCloud className="w-4 h-4" />
              <span>{isUploading ? "Mengunggah..." : "Pilih File dari Komputer"}</span>
            </span>
          </div>
        </div>

        {/* Local Folder Tip */}
        <div className="mt-3 pt-3 border-t border-[#DED8D2]/60 flex flex-col sm:flex-row items-center justify-between text-xs text-[#766F70] gap-2 px-2">
          <div className="flex items-center gap-2">
            <FolderOpen className="w-4 h-4 text-gold" />
            <span>
              <strong>Metode Super Cepat:</strong> Anda juga bisa langsung copy-paste semua foto ke folder:{" "}
              <code className="bg-white px-2 py-0.5 rounded border border-[#DED8D2] font-mono text-[11px] text-[#292526]">
                public\images\products\
              </code>
            </span>
          </div>
          <button
            type="button"
            onClick={handleFolderSync}
            disabled={isSyncing}
            className="text-[#5A294F] hover:underline font-bold text-xs flex items-center gap-1 cursor-pointer shrink-0"
          >
            <span>Klik di sini untuk Sinkronkan Sekarang</span>
            <FolderSync className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* FILTER & SEARCH TOOLBAR */}
      <div className="bg-white p-4 rounded-2xl border border-[#DED8D2] shadow-xs space-y-3">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          {/* Search Bar */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari SKU (misal: BDO-0001) atau nama busana..."
              className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-[#DED8D2] focus:border-[#5A294F] focus:outline-hidden text-xs bg-[#F7F5F0]/30"
            />
          </div>

          {/* Filter Status */}
          <div className="flex items-center gap-2">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as any)}
              className="px-3 py-2 rounded-xl border border-[#DED8D2] text-xs bg-white focus:border-[#5A294F] focus:outline-hidden font-medium"
            >
              <option value="all">Semua Status Foto</option>
              <option value="default">⚠️ Perlu Foto (Masih Dummy)</option>
              <option value="custom">✓ Sudah Berfoto Khusus</option>
            </select>

            {/* View Mode Toggle */}
            <div className="flex items-center bg-[#F7F5F0] p-1 rounded-xl border border-[#DED8D2]">
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                className={`p-1.5 rounded-lg text-xs transition cursor-pointer ${
                  viewMode === "grid" ? "bg-white shadow-xs text-[#5A294F] font-bold" : "text-[#766F70]"
                }`}
                title="Tampilan Grid Kartu"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode("table")}
                className={`p-1.5 rounded-lg text-xs transition cursor-pointer ${
                  viewMode === "table" ? "bg-white shadow-xs text-[#5A294F] font-bold" : "text-[#766F70]"
                }`}
                title="Tampilan Tabel Cepat"
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 pt-1 scrollbar-none text-xs">
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className={`px-3 py-1.5 rounded-xl font-semibold transition shrink-0 cursor-pointer ${
              selectedCategory === "all"
                ? "bg-[#5A294F] text-white shadow-xs"
                : "bg-stone-100 text-[#766F70] hover:bg-stone-200"
            }`}
          >
            Semua ({products.length})
          </button>
          {categoriesList.map((cat) => (
            <button
              key={cat.name}
              type="button"
              onClick={() => setSelectedCategory(cat.name)}
              className={`px-3 py-1.5 rounded-xl font-medium transition shrink-0 cursor-pointer ${
                selectedCategory === cat.name
                  ? "bg-[#5A294F] text-white shadow-xs"
                  : "bg-stone-100 text-[#766F70] hover:bg-stone-200"
              }`}
            >
              {cat.name} ({cat.count})
            </button>
          ))}
        </div>
      </div>

      {/* PRODUCT LIST (GRID OR TABLE) */}
      {isLoading ? (
        <div className="bg-white rounded-3xl border border-[#DED8D2] p-12 text-center text-xs text-[#766F70]">
          <div className="w-7 h-7 border-3 border-[#5A294F]/20 border-t-[#5A294F] rounded-full animate-spin mx-auto mb-2" />
          <span>Memuat data foto busana...</span>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#DED8D2] p-12 text-center">
          <p className="text-sm font-semibold text-[#292526]">Tidak ada busana yang sesuai filter</p>
          <p className="text-xs text-[#766F70] mt-1">Coba sesuaikan kata kunci pencarian atau kategori Anda.</p>
        </div>
      ) : viewMode === "grid" ? (
        /* GRID VIEW */
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5">
          {filteredProducts.map((p) => {
            return (
              <div
                key={p.id}
                onDragOver={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                    handleSingleProductUpload(p, e.dataTransfer.files[0]);
                  }
                }}
                className={`bg-white rounded-2xl border transition p-3 flex flex-col justify-between group relative shadow-2xs hover:shadow-md ${
                  p.isCustomPhoto ? "border-emerald-200" : "border-[#DED8D2] hover:border-[#5A294F]"
                }`}
              >
                {/* Status Indicator Badge */}
                <div className="absolute top-4 left-4 z-10">
                  {p.isCustomPhoto ? (
                    <span className="bg-emerald-600/90 backdrop-blur-xs text-white text-[10px] font-bold px-2 py-0.5 rounded-md shadow-xs flex items-center gap-1">
                      <Check className="w-3 h-3" />
                      <span>Foto Unik</span>
                    </span>
                  ) : (
                    <span className="bg-amber-600/90 backdrop-blur-xs text-white text-[10px] font-bold px-2 py-0.5 rounded-md shadow-xs">
                      Foto Dummy
                    </span>
                  )}
                </div>

                {/* SKU Badge */}
                <div className="absolute top-4 right-4 z-10">
                  <span className="font-mono text-[11px] font-bold text-[#5A294F] bg-white/95 backdrop-blur-xs px-2 py-0.5 rounded-md border border-[#DED8D2] shadow-xs">
                    {p.sku}
                  </span>
                </div>

                {/* Image Container with Hover zoom */}
                <div
                  className="aspect-square rounded-xl overflow-hidden bg-[#F7F5F0] border border-[#DED8D2]/70 relative cursor-pointer"
                  onClick={() => setPreviewModalImg({ url: p.image, title: `${p.sku} — ${p.name}` })}
                >
                  <img
                    src={p.image}
                    alt={p.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                  />
                  <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-white text-xs font-semibold gap-1">
                    <Eye className="w-4 h-4" />
                    <span>Perbesar</span>
                  </div>
                </div>

                {/* Title & Info */}
                <div className="mt-2.5">
                  <div className="font-bold text-xs text-[#292526] line-clamp-1" title={p.name}>
                    {p.name}
                  </div>
                  <div className="text-[11px] text-[#766F70] flex items-center justify-between mt-0.5">
                    <span>{p.category}</span>
                    <span className="font-semibold text-[#5A294F]">{formatRupiah(p.price)}</span>
                  </div>
                </div>

                {/* Per-Card Action Buttons */}
                <div className="mt-3 pt-2.5 border-t border-[#DED8D2]/60 space-y-1.5">
                  <input
                    type="file"
                    accept="image/*"
                    ref={(el) => {
                      perProductFileInputRef.current[p.id] = el;
                    }}
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files && e.target.files.length > 0) {
                        handleSingleProductUpload(p, e.target.files[0]);
                      }
                    }}
                  />

                  {editingUrlId === p.id ? (
                    <div className="flex items-center gap-1">
                      <input
                        type="text"
                        value={editingUrlValue}
                        onChange={(e) => setEditingUrlValue(e.target.value)}
                        placeholder="Ketik/paste URL..."
                        className="w-full px-2 py-1 text-[11px] border border-[#5A294F] rounded-lg focus:outline-hidden bg-white"
                        autoFocus
                      />
                      <button
                        type="button"
                        onClick={() => handleSaveUrl(p.id)}
                        className="p-1.5 bg-[#5A294F] text-white rounded-lg hover:bg-[#3E1D36] cursor-pointer"
                        title="Simpan URL"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingUrlId(null)}
                        className="p-1.5 bg-stone-200 text-stone-600 rounded-lg hover:bg-stone-300 cursor-pointer"
                        title="Batal"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() => perProductFileInputRef.current[p.id]?.click()}
                        className="w-full py-1.5 px-2 rounded-lg bg-[#5A294F] hover:bg-[#3E1D36] text-white text-[11px] font-semibold transition flex items-center justify-center gap-1 cursor-pointer shadow-2xs"
                        title="Pilih file gambar untuk busana ini"
                      >
                        <UploadCloud className="w-3 h-3" />
                        <span>Ganti Foto</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setEditingUrlId(p.id);
                          setEditingUrlValue(p.image);
                        }}
                        className="w-full py-1.5 px-2 rounded-lg border border-[#DED8D2] hover:bg-stone-50 text-[#766F70] text-[11px] font-medium transition flex items-center justify-center gap-1 cursor-pointer"
                        title="Ketik atau paste path/URL foto langsung"
                      >
                        <span>Paste URL</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* TABLE VIEW (Spreadsheet-Style) */
        <div className="bg-white rounded-3xl border border-[#DED8D2] shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F7F5F0] text-[#766F70] uppercase font-bold text-[10px] border-b border-[#DED8D2]">
                <tr>
                  <th className="p-3.5 pl-6">Foto & SKU</th>
                  <th className="p-3.5">Nama Busana</th>
                  <th className="p-3.5">Kategori</th>
                  <th className="p-3.5">Status Foto</th>
                  <th className="p-3.5">Path / URL Foto</th>
                  <th className="p-3.5 pr-6 text-right">Aksi Cepat</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DED8D2]/60">
                {filteredProducts.map((p) => (
                  <tr key={p.id} className="hover:bg-stone-50/70 transition group">
                    {/* Thumbnail & SKU */}
                    <td className="p-3 pl-6">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-12 h-12 rounded-xl overflow-hidden bg-[#F7F5F0] border border-[#DED8D2] shrink-0 cursor-pointer relative"
                          onClick={() => setPreviewModalImg({ url: p.image, title: `${p.sku} — ${p.name}` })}
                        >
                          <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
                        </div>
                        <span className="font-mono text-xs font-bold text-[#5A294F] bg-[#5A294F]/10 px-2.5 py-0.5 rounded-md border border-[#5A294F]/20">
                          {p.sku}
                        </span>
                      </div>
                    </td>

                    {/* Name */}
                    <td className="p-3 font-semibold text-[#292526]">{p.name}</td>

                    {/* Category */}
                    <td className="p-3 text-[#766F70]">{p.category}</td>

                    {/* Status Foto */}
                    <td className="p-3">
                      {p.isCustomPhoto ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <Check className="w-3 h-3" />
                          <span>Foto Unik</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                          <span>Foto Dummy</span>
                        </span>
                      )}
                    </td>

                    {/* Path / URL */}
                    <td className="p-3">
                      {editingUrlId === p.id ? (
                        <div className="flex items-center gap-1">
                          <input
                            type="text"
                            value={editingUrlValue}
                            onChange={(e) => setEditingUrlValue(e.target.value)}
                            className="w-64 px-2 py-1 text-xs border border-[#5A294F] rounded-lg focus:outline-hidden bg-white"
                            autoFocus
                          />
                          <button
                            type="button"
                            onClick={() => handleSaveUrl(p.id)}
                            className="p-1.5 bg-[#5A294F] text-white rounded-lg hover:bg-[#3E1D36] cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingUrlId(null)}
                            className="p-1.5 bg-stone-200 text-stone-600 rounded-lg hover:bg-stone-300 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <div
                          className="font-mono text-[11px] text-[#766F70] truncate max-w-xs cursor-pointer hover:text-[#5A294F]"
                          onClick={() => {
                            setEditingUrlId(p.id);
                            setEditingUrlValue(p.image);
                          }}
                          title="Klik untuk mengubah URL secara langsung"
                        >
                          {p.image}
                        </div>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="p-3 pr-6 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <input
                          type="file"
                          accept="image/*"
                          ref={(el) => {
                            perProductFileInputRef.current[p.id] = el;
                          }}
                          className="hidden"
                          onChange={(e) => {
                            if (e.target.files && e.target.files.length > 0) {
                              handleSingleProductUpload(p, e.target.files[0]);
                            }
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => perProductFileInputRef.current[p.id]?.click()}
                          className="px-3 py-1.5 rounded-lg bg-[#5A294F] hover:bg-[#3E1D36] text-white font-semibold text-xs transition flex items-center gap-1.5 cursor-pointer shadow-2xs"
                        >
                          <UploadCloud className="w-3.5 h-3.5" />
                          <span>Pilih Foto</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* UPLOAD SUMMARY MODAL */}
      {uploadSummary && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl space-y-4 max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-[#DED8D2] pb-3">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                <h3 className="font-bold text-base text-[#292526]">Hasil Upload & Pencocokan Foto</h3>
              </div>
              <button
                onClick={() => setUploadSummary(null)}
                className="text-stone-400 hover:text-stone-700 text-xl font-bold cursor-pointer"
              >
                &times;
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="bg-[#F7F5F0] p-3 rounded-xl text-center">
                <div className="text-[11px] text-[#766F70]">Total Diunggah</div>
                <div className="text-xl font-bold text-[#292526]">{uploadSummary.totalUploaded}</div>
              </div>
              <div className="bg-emerald-50 p-3 rounded-xl text-center">
                <div className="text-[11px] text-emerald-700">Cocok Otomatis</div>
                <div className="text-xl font-bold text-emerald-700">{uploadSummary.matchedCount}</div>
              </div>
              <div className="bg-amber-50 p-3 rounded-xl text-center">
                <div className="text-[11px] text-amber-700">Belum Cocok</div>
                <div className="text-xl font-bold text-amber-700">{uploadSummary.unmatchedCount}</div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto space-y-2 pr-1 text-xs">
              {uploadSummary.results.map((r: any, idx: number) => (
                <div
                  key={idx}
                  className={`p-3 rounded-xl border flex items-center justify-between gap-3 ${
                    r.status === "matched"
                      ? "bg-emerald-50/50 border-emerald-200"
                      : "bg-amber-50/50 border-amber-200"
                  }`}
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-[#292526] truncate">{r.originalName}</div>
                    <div className="text-[11px] text-[#766F70]">
                      {r.status === "matched" ? (
                        <span className="text-emerald-700 font-medium">
                          ✓ Terhubung ke <strong>{r.matchedSku}</strong> ({r.matchedProductName})
                        </span>
                      ) : (
                        <span className="text-amber-700">⚠️ {r.message}</span>
                      )}
                    </div>
                  </div>
                  {r.publicUrl && (
                    <img
                      src={r.publicUrl}
                      alt={r.originalName}
                      className="w-10 h-10 object-cover rounded-lg border border-[#DED8D2] shrink-0"
                    />
                  )}
                </div>
              ))}
            </div>

            <div className="pt-2 border-t border-[#DED8D2] flex justify-end">
              <button
                type="button"
                onClick={() => setUploadSummary(null)}
                className="px-5 py-2 rounded-xl bg-[#5A294F] hover:bg-[#3E1D36] text-white text-xs font-semibold cursor-pointer"
              >
                Selesai
              </button>
            </div>
          </div>
        </div>
      )}

      {/* IMAGE PREVIEW LIGHTBOX MODAL */}
      {previewModalImg && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setPreviewModalImg(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 border-b border-[#DED8D2] flex items-center justify-between">
              <span className="font-bold text-xs text-[#292526] truncate">{previewModalImg.title}</span>
              <button
                onClick={() => setPreviewModalImg(null)}
                className="text-stone-400 hover:text-stone-700 text-lg font-bold cursor-pointer"
              >
                &times;
              </button>
            </div>
            <div className="bg-[#F7F5F0] p-4 flex items-center justify-center">
              <img
                src={previewModalImg.url}
                alt={previewModalImg.title}
                className="max-h-[65vh] object-contain rounded-2xl shadow-sm"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

