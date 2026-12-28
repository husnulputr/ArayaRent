"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Plus,
  Search,
  Filter,
  FileSpreadsheet,
  Download,
  Eye,
  Edit,
  Copy,
  Archive,
  Trash2,
  RotateCcw,
  Shirt,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  AlertCircle,
  Image as ImageIcon,
  X,
} from "lucide-react";
import StatusBadge from "@/components/admin/StatusBadge";
import ConfirmDialog from "@/components/admin/ConfirmDialog";
import EmptyState from "@/components/admin/EmptyState";
import ImportWizard from "@/components/admin/ImportWizard";
import {
  getProducts,
  getCategories,
  archiveProduct,
  archiveProductsBulk,
  deleteProduct,
  deleteProductsBulk,
  duplicateProduct,
} from "@/lib/data-layer/store";
import { useRealtimeSync } from "@/lib/data-layer/useRealtimeSync";
import { Product, Category } from "@/types";
import { formatRupiah, formatDateIndo } from "@/lib/utils/formatters";

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);

  // Filter and pagination states
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState<"all" | "published" | "draft" | "archived">("all");
  const [sortOption, setSortOption] = useState<"date_desc" | "price_asc" | "price_desc" | "name_asc" | "stock_desc">("date_desc");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Bulk selection states
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [lastSelectedIndex, setLastSelectedIndex] = useState<number | null>(null);
  const [isBulkProcessing, setIsBulkProcessing] = useState(false);
  const [isSelectingAllFiltered, setIsSelectingAllFiltered] = useState(false);
  const selectAllCheckboxRef = React.useRef<HTMLInputElement | null>(null);

  // Modals
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    type: "archive" | "delete" | "duplicate" | "bulk-delete" | "bulk-archive";
    product: Product | null;
  }>({ isOpen: false, type: "archive", product: null });

  // Notifications
  const [alertFeedback, setAlertFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const fetchProducts = async () => {
    setIsLoading(true);
    try {
      const res = await getProducts({
        search,
        categorySlug: selectedCategory,
        publicationStatus: selectedStatus,
        sort: sortOption,
        page,
        pageSize,
      });
      setProducts(res.products);
      setTotalCount(res.totalCount);
      setTotalPages(res.totalPages);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    getCategories().then(setCategories);
  }, []);

  // Universal Real-time catalog & category sync
  useRealtimeSync(() => {
    fetchProducts();
    getCategories().then(setCategories);
  });

  useEffect(() => {
    fetchProducts();
  }, [search, selectedCategory, selectedStatus, sortOption, page, pageSize]);

  // Clear selection when search/filter criteria change
  useEffect(() => {
    setSelectedIds(new Set());
    setLastSelectedIndex(null);
  }, [search, selectedCategory, selectedStatus]);

  const visibleIds = products.map((p) => p.id);
  const selectedVisibleCount = visibleIds.filter((id) => selectedIds.has(id)).length;
  const allVisibleSelected = products.length > 0 && selectedVisibleCount === products.length;
  const someVisibleSelected = selectedVisibleCount > 0 && !allVisibleSelected;

  useEffect(() => {
    if (selectAllCheckboxRef.current) {
      selectAllCheckboxRef.current.indeterminate = someVisibleSelected;
    }
  }, [someVisibleSelected]);

  const handleResetFilters = () => {
    setSearch("");
    setSelectedCategory("all");
    setSelectedStatus("all");
    setSortOption("date_desc");
    setPage(1);
    setSelectedIds(new Set());
    setLastSelectedIndex(null);
  };

  const toggleSelectAllVisible = () => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (allVisibleSelected) {
        visibleIds.forEach((id) => next.delete(id));
      } else {
        visibleIds.forEach((id) => next.add(id));
      }
      return next;
    });
    setLastSelectedIndex(null);
  };

  const toggleSelectRow = (id: string, rowIndex: number, shiftKey: boolean) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (shiftKey && lastSelectedIndex !== null && lastSelectedIndex !== rowIndex) {
        const start = Math.min(lastSelectedIndex, rowIndex);
        const end = Math.max(lastSelectedIndex, rowIndex);
        const shouldSelect = !prev.has(id);
        for (let i = start; i <= end; i++) {
          const targetId = products[i]?.id;
          if (!targetId) continue;
          if (shouldSelect) next.add(targetId);
          else next.delete(targetId);
        }
      } else {
        if (next.has(id)) next.delete(id);
        else next.add(id);
      }
      return next;
    });
    setLastSelectedIndex(rowIndex);
  };

  const handleSelectAllFiltered = async () => {
    setIsSelectingAllFiltered(true);
    try {
      const res = await getProducts({
        search,
        categorySlug: selectedCategory,
        publicationStatus: selectedStatus,
        sort: sortOption,
        page: 1,
        pageSize: Math.max(totalCount, 5000),
      });
      setSelectedIds(new Set(res.products.map((p) => p.id)));
    } catch (err) {
      console.error("Failed to select all filtered products:", err);
    } finally {
      setIsSelectingAllFiltered(false);
    }
  };

  // CSV Export with UTF-8 BOM
  const handleExportCSV = () => {
    if (products.length === 0) {
      alert("Tidak ada data produk untuk diekspor.");
      return;
    }

    const headers = [
      "SKU",
      "Nama Busana",
      "Kategori",
      "Harga Sewa (IDR)",
      "Durasi Sewa",
      "Unit Inventaris",
      "Ukuran",
      "Kondisi",
      "Status Publikasi",
      "Diperbarui",
    ];

    const rows = products.map((p) => [
      `"${p.sku || ""}"`,
      `"${p.name.replace(/"/g, '""')}"`,
      `"${p.category}"`,
      p.price,
      `"${p.duration}"`,
      p.inventoryQuantity || 0,
      `"${(p.sizes || []).join(";")}"`,
      `"${p.condition || ""}"`,
      `"${p.publicationStatus || "published"}"`,
      `"${p.updatedAt ? new Date(p.updatedAt).toLocaleDateString("id-ID") : "-"}"`,
    ]);

    const csvContent = "\uFEFF" + [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `katalog_arayarent_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Actions
  const handleArchive = async () => {
    if (!confirmDialog.product) return;
    const res = await archiveProduct(confirmDialog.product.id);
    setConfirmDialog({ isOpen: false, type: "archive", product: null });
    if (res.success) {
      setAlertFeedback({ type: "success", message: `Produk "${confirmDialog.product.name}" berhasil diarsipkan.` });
      fetchProducts();
    } else {
      setAlertFeedback({ type: "error", message: res.error || "Gagal mengarsipkan produk." });
    }
  };

  const handleDelete = async () => {
    if (!confirmDialog.product) return;
    const deletedId = confirmDialog.product.id;
    const res = await deleteProduct(deletedId);
    setConfirmDialog({ isOpen: false, type: "delete", product: null });
    if (res.success) {
      setSelectedIds((prev) => {
        const next = new Set(prev);
        next.delete(deletedId);
        return next;
      });
      setAlertFeedback({ type: "success", message: "Produk berhasil dihapus dari katalog." });
      fetchProducts();
    } else {
      setAlertFeedback({ type: "error", message: res.error || "Gagal menghapus produk." });
    }
  };

  const handleBulkDelete = async () => {
    const ids = Array.from(selectedIds);
    if (ids.length === 0) return;

    setIsBulkProcessing(true);
    try {
      const res = await deleteProductsBulk(ids);
      setConfirmDialog({ isOpen: false, type: "bulk-delete", product: null });

      if (res.success) {
        const remaining = new Set(selectedIds);
        res.deletedIds.forEach((id) => remaining.delete(id));
        setSelectedIds(remaining);

        const blockedNote =
          res.blockedNames.length > 0
            ? ` (${res.blockedNames.length} produk dilewati karena memiliki riwayat booking.)`
            : "";

        setAlertFeedback({
          type: "success",
          message: `${res.deletedIds.length} produk berhasil dihapus permanen dari katalog.${blockedNote}`,
        });
        await fetchProducts();
      } else {
        setAlertFeedback({
          type: "error",
          message: res.error || "Gagal menghapus produk terpilih.",
        });
      }
    } finally {
      setIsBulkProcessing(false);
    }
  };

  const handleBulkArchive = async () => {
    const ids = Array.from(selectedIds);
    if (ids.length === 0) return;

    setIsBulkProcessing(true);
    try {
      const res = await archiveProductsBulk(ids);
      setConfirmDialog({ isOpen: false, type: "bulk-archive", product: null });
      if (res.success) {
        setSelectedIds(new Set());
        setAlertFeedback({
          type: "success",
          message: `${res.archivedCount} produk berhasil diarsipkan.`,
        });
        await fetchProducts();
      } else {
        setAlertFeedback({
          type: "error",
          message: res.error || "Gagal mengarsipkan produk terpilih.",
        });
      }
    } finally {
      setIsBulkProcessing(false);
    }
  };

  const handleDuplicate = async () => {
    if (!confirmDialog.product) return;
    const res = await duplicateProduct(confirmDialog.product.id);
    setConfirmDialog({ isOpen: false, type: "duplicate", product: null });
    if (res.success && res.product) {
      setAlertFeedback({ type: "success", message: `Salinan produk "${res.product.name}" berhasil dibuat (Draf).` });
      fetchProducts();
    } else {
      setAlertFeedback({ type: "error", message: res.error || "Gagal menduplikasi produk." });
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#292526]">
            Katalog Produk Busana
          </h1>
          <p className="text-xs sm:text-sm text-[#766F70] mt-1">
            Kelola data pakaian adat Bugis-Makassar, jas resmi, gaun pesta, dan aksesoris
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/admin/products/photos"
            className="px-3.5 py-2 rounded-xl border border-gold bg-[#F7F5F0] hover:bg-gold/15 text-xs font-semibold text-[#5A294F] transition shadow-xs flex items-center gap-2 cursor-pointer"
            title="Kelola foto katalog skala besar (massal)"
          >
            <ImageIcon className="w-4 h-4 text-gold" />
            <span>Kelola Foto Massal</span>
          </Link>

          <button
            type="button"
            onClick={handleExportCSV}
            className="px-3.5 py-2 rounded-xl border border-[#DED8D2] bg-white hover:bg-stone-50 text-xs font-semibold text-[#292526] transition shadow-xs flex items-center gap-2 cursor-pointer"
            title="Ekspor daftar ke format CSV"
          >
            <Download className="w-4 h-4 text-[#5A294F]" />
            <span>Ekspor CSV</span>
          </button>

          <button
            type="button"
            onClick={() => setIsImportOpen(true)}
            className="px-3.5 py-2 rounded-xl border border-[#DED8D2] bg-white hover:bg-stone-50 text-xs font-semibold text-[#292526] transition shadow-xs flex items-center gap-2 cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4 text-[#5A294F]" />
            <span>Impor CSV</span>
          </button>

          <Link
            href="/admin/products/new"
            className="px-4 py-2 rounded-xl bg-[#5A294F] hover:bg-[#3E1D36] text-white text-xs font-semibold transition shadow-xs flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Busana Baru</span>
          </Link>
        </div>
      </div>

      {/* Alerts */}
      {alertFeedback && (
        <div
          className={`p-4 rounded-2xl text-xs flex items-start justify-between gap-3 border ${
            alertFeedback.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-red-50 border-red-200 text-red-800"
          }`}
        >
          <div className="flex items-center gap-2">
            {alertFeedback.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
            )}
            <span className="font-medium">{alertFeedback.message}</span>
          </div>
          <button
            onClick={() => setAlertFeedback(null)}
            className="text-stone-400 hover:text-stone-700 font-bold"
          >
            &times;
          </button>
        </div>
      )}

      {/* Search and Filters Toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-[#DED8D2] shadow-xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {/* Search box */}
          <div className="lg:col-span-2 relative">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Cari nama busana atau kode SKU..."
              className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-[#DED8D2] focus:border-[#5A294F] focus:outline-hidden text-xs bg-[#F7F5F0]/40"
            />
          </div>

          {/* Category Filter */}
          <div>
            <select
              value={selectedCategory}
              onChange={(e) => {
                setSelectedCategory(e.target.value);
                setPage(1);
              }}
              className="w-full px-3 py-2 rounded-xl border border-[#DED8D2] focus:border-[#5A294F] focus:outline-hidden text-xs bg-white"
            >
              <option value="all">Semua Kategori</option>
              {categories.map((c) => (
                <option key={c.id} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <select
              value={selectedStatus}
              onChange={(e) => {
                setSelectedStatus(e.target.value as any);
                setPage(1);
              }}
              className="w-full px-3 py-2 rounded-xl border border-[#DED8D2] focus:border-[#5A294F] focus:outline-hidden text-xs bg-white"
            >
              <option value="all">Semua Status Publikasi</option>
              <option value="published">Published (Terbit)</option>
              <option value="draft">Draft (Draf)</option>
              <option value="archived">Archived (Diarsipkan)</option>
            </select>
          </div>

          {/* Sort Option */}
          <div>
            <select
              value={sortOption}
              onChange={(e) => {
                setSortOption(e.target.value as any);
                setPage(1);
              }}
              className="w-full px-3 py-2 rounded-xl border border-[#DED8D2] focus:border-[#5A294F] focus:outline-hidden text-xs bg-white"
            >
              <option value="date_desc">Terbaru Diperbarui</option>
              <option value="name_asc">Nama (A - Z)</option>
              <option value="price_asc">Harga Terendah</option>
              <option value="price_desc">Harga Tertinggi</option>
              <option value="stock_desc">Stok Terbanyak</option>
            </select>
          </div>
        </div>

        {/* Filter reset & count indicator */}
        <div className="flex items-center justify-between text-xs text-[#766F70] pt-2 border-t border-[#DED8D2]/50">
          <span>
            Menampilkan <strong className="text-[#292526]">{products.length}</strong> dari{" "}
            <strong className="text-[#292526]">{totalCount}</strong> produk katalog
          </span>

          {(search || selectedCategory !== "all" || selectedStatus !== "all") && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="text-xs text-[#5A294F] hover:underline font-semibold flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Semua Filter</span>
            </button>
          )}
        </div>
      </div>

      {/* Bulk Action Bar (appears when rows are selected) */}
      {selectedIds.size > 0 && (
        <div className="bg-[#3E1D36] text-[#FFFCF7] px-4 py-3 rounded-2xl shadow-md border border-[#5A294F] flex flex-col sm:flex-row sm:items-center justify-between gap-3 sticky top-20 z-10">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center justify-center px-2.5 py-1 rounded-full bg-gold text-[#292526] font-bold">
              {selectedIds.size} dipilih
            </span>
            <span className="text-white/85">
              Anda dapat menghapus atau mengarsipkan produk terpilih sekaligus.
            </span>
            {allVisibleSelected && totalCount > selectedIds.size && (
              <button
                type="button"
                onClick={handleSelectAllFiltered}
                disabled={isSelectingAllFiltered}
                className="text-gold hover:underline font-bold cursor-pointer disabled:opacity-60"
              >
                {isSelectingAllFiltered
                  ? "Memilih semua..."
                  : `Pilih semua ${totalCount} produk hasil filter`}
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSelectedIds(new Set())}
              className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition flex items-center gap-1 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>Batal</span>
            </button>

            <button
              type="button"
              onClick={() =>
                setConfirmDialog({ isOpen: true, type: "bulk-archive", product: null })
              }
              className="px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-300/40 text-amber-100 text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer"
            >
              <Archive className="w-3.5 h-3.5" />
              <span>Arsipkan ({selectedIds.size})</span>
            </button>

            <button
              type="button"
              onClick={() =>
                setConfirmDialog({ isOpen: true, type: "bulk-delete", product: null })
              }
              className="px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition shadow-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Hapus Terpilih ({selectedIds.size})</span>
            </button>
          </div>
        </div>
      )}

      {/* Product Table */}
      <div className="bg-white rounded-3xl border border-[#DED8D2] shadow-xs overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center text-xs text-[#766F70]">
            <div className="w-7 h-7 border-3 border-[#5A294F]/20 border-t-[#5A294F] rounded-full animate-spin mx-auto mb-2" />
            <span>Memuat katalog produk...</span>
          </div>
        ) : products.length === 0 ? (
          <EmptyState
            title="Tidak Ada Produk Ditemukan"
            description="Tidak ada koleksi busana yang sesuai dengan filter pencarian Anda saat ini."
            actionText="Tambah Busana Baru"
            onAction={() => (window.location.href = "/admin/products/new")}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F7F5F0] text-[#766F70] uppercase font-bold text-[10px] border-b border-[#DED8D2]">
                <tr>
                  <th className="p-3.5 pl-5 w-11">
                    <input
                      ref={selectAllCheckboxRef}
                      type="checkbox"
                      checked={allVisibleSelected}
                      onChange={toggleSelectAllVisible}
                      aria-label="Pilih semua busana di halaman ini"
                      title="Pilih semua busana di halaman ini"
                      className="w-4 h-4 rounded border-[#DED8D2] accent-[#5A294F] cursor-pointer align-middle"
                    />
                  </th>
                  <th className="p-3.5">Foto & SKU</th>
                  <th className="p-3.5">Nama Busana</th>
                  <th className="p-3.5">Kategori</th>
                  <th className="p-3.5">Tarif Sewa</th>
                  <th className="p-3.5 text-center">Unit Fisik</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5">Pembaruan</th>
                  <th className="p-3.5 pr-6 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DED8D2]/60">
                {products.map((p, index) => {
                  const isSelected = selectedIds.has(p.id);
                  return (
                  <tr
                    key={p.id}
                    className={`transition group ${
                      isSelected ? "bg-[#5A294F]/[0.05]" : "hover:bg-stone-50/70"
                    }`}
                  >
                    {/* Bulk Selection Checkbox */}
                    <td className="p-3.5 pl-5 w-11">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => {}}
                        onClick={(e) => toggleSelectRow(p.id, index, e.shiftKey)}
                        aria-label={`Pilih ${p.name}`}
                        className="w-4 h-4 rounded border-[#DED8D2] accent-[#5A294F] cursor-pointer align-middle"
                      />
                    </td>

                    {/* Thumbnail & SKU */}
                    <td className="p-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl overflow-hidden bg-[#F7F5F0] border border-[#DED8D2] shrink-0">
                          <img
                            src={p.image}
                            alt={p.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition"
                          />
                        </div>
                        <div>
                          <span className="font-mono text-xs font-bold text-[#5A294F] bg-[#5A294F]/10 px-2 py-0.5 rounded-md border border-[#5A294F]/20">
                            {p.sku || "-"}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Name */}
                    <td className="p-3.5">
                      <Link
                        href={`/admin/products/${p.id}`}
                        className="font-bold text-[#292526] hover:text-[#5A294F] transition line-clamp-1"
                      >
                        {p.name}
                      </Link>
                      <div className="text-[11px] text-[#766F70] line-clamp-1">
                        Ukuran: {(p.sizes || []).join(", ")}
                      </div>
                    </td>

                    {/* Category */}
                    <td className="p-3.5 font-medium text-[#766F70]">{p.category}</td>

                    {/* Price & Duration */}
                    <td className="p-3.5">
                      <div className="font-bold text-[#292526]">{formatRupiah(p.price)}</div>
                      <div className="text-[10px] text-[#766F70]">per {p.duration}</div>
                    </td>

                    {/* Stock Units */}
                    <td className="p-3.5 text-center">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#F7F5F0] border border-[#DED8D2] text-[#292526]">
                        {p.inventoryQuantity || 0} unit
                      </span>
                    </td>

                    {/* Status Badge */}
                    <td className="p-3.5">
                      <StatusBadge status={p.publicationStatus || "published"} />
                    </td>

                    {/* Updated At */}
                    <td className="p-3.5 text-[#766F70] text-[11px]">
                      {p.updatedAt ? formatDateIndo(p.updatedAt) : "-"}
                    </td>

                    {/* Actions */}
                    <td className="p-3.5 pr-6 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <Link
                          href={`/admin/products/${p.id}`}
                          title="Lihat Detail Busana"
                          className="p-1.5 rounded-lg border border-[#DED8D2] hover:bg-[#F7F5F0] text-[#292526] transition"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </Link>

                        <Link
                          href={`/admin/products/${p.id}/edit`}
                          title="Ubah Produk"
                          className="p-1.5 rounded-lg border border-[#DED8D2] hover:bg-[#F7F5F0] text-[#5A294F] transition"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </Link>

                        <button
                          type="button"
                          onClick={() =>
                            setConfirmDialog({ isOpen: true, type: "duplicate", product: p })
                          }
                          title="Duplikasi Produk"
                          className="p-1.5 rounded-lg border border-[#DED8D2] hover:bg-[#F7F5F0] text-gold transition cursor-pointer"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>

                        {p.publicationStatus !== "archived" && (
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmDialog({ isOpen: true, type: "archive", product: p })
                            }
                            title="Arsipkan Produk"
                            className="p-1.5 rounded-lg border border-[#DED8D2] hover:bg-amber-50 text-amber-700 transition cursor-pointer"
                          >
                            <Archive className="w-3.5 h-3.5" />
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() =>
                            setConfirmDialog({ isOpen: true, type: "delete", product: p })
                          }
                          title="Hapus Produk (Jika Aman)"
                          className="p-1.5 rounded-lg border border-red-200 hover:bg-red-50 text-red-600 transition cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination & Page Size Toolbar */}
        <div className="p-4 border-t border-[#DED8D2] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#766F70]">
          <div className="flex items-center gap-2">
            <span>Tampilkan per halaman:</span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
              className="px-2 py-1 rounded-lg border border-[#DED8D2] bg-white text-xs font-semibold"
            >
              <option value="10">10</option>
              <option value="20">20</option>
              <option value="50">50</option>
              <option value="100">100</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span>
              Halaman <strong>{page}</strong> dari <strong>{totalPages}</strong>
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
                className="p-1.5 rounded-lg border border-[#DED8D2] hover:bg-stone-50 disabled:opacity-40 transition cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages}
                className="p-1.5 rounded-lg border border-[#DED8D2] hover:bg-stone-50 disabled:opacity-40 transition cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation Dialogs */}
      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        isLoading={isBulkProcessing}
        title={
          confirmDialog.type === "bulk-delete"
            ? `Hapus ${selectedIds.size} Busana Terpilih?`
            : confirmDialog.type === "bulk-archive"
            ? `Arsipkan ${selectedIds.size} Busana Terpilih?`
            : confirmDialog.type === "delete"
            ? `Hapus Produk "${confirmDialog.product?.name}"?`
            : confirmDialog.type === "archive"
            ? `Arsipkan Produk "${confirmDialog.product?.name}"?`
            : `Duplikasi Produk "${confirmDialog.product?.name}"?`
        }
        description={
          confirmDialog.type === "bulk-delete"
            ? `Anda akan menghapus permanen ${selectedIds.size} produk terpilih dari katalog. Produk yang tercatat dalam riwayat booking/transaksi akan dilewati secara otomatis demi keamanan data keuangan.`
            : confirmDialog.type === "bulk-archive"
            ? `${selectedIds.size} produk terpilih akan diarsipkan dan disembunyikan dari katalog publik tanpa menghapus riwayat sewa.`
            : confirmDialog.type === "delete"
            ? "Apakah Anda yakin ingin menghapus produk ini? Jika produk memiliki riwayat booking sewa, penghapusan akan dicegah dan produk harus diarsipkan."
            : confirmDialog.type === "archive"
            ? "Produk yang diarsipkan akan disembunyikan dari katalog publik dan pencarian pengunjung, namun riwayat sewa akan tetap utuh."
            : "Sistem akan membuat salinan produk dengan kode SKU dan slug baru berstatus Draf."
        }
        confirmLabel={
          confirmDialog.type === "bulk-delete"
            ? `Hapus ${selectedIds.size} Produk`
            : confirmDialog.type === "bulk-archive"
            ? `Arsipkan ${selectedIds.size} Produk`
            : confirmDialog.type === "delete"
            ? "Hapus Produk"
            : confirmDialog.type === "archive"
            ? "Arsipkan"
            : "Buat Salinan"
        }
        variant={
          confirmDialog.type === "delete" || confirmDialog.type === "bulk-delete"
            ? "danger"
            : confirmDialog.type === "archive" || confirmDialog.type === "bulk-archive"
            ? "warning"
            : "primary"
        }
        onConfirm={
          confirmDialog.type === "bulk-delete"
            ? handleBulkDelete
            : confirmDialog.type === "bulk-archive"
            ? handleBulkArchive
            : confirmDialog.type === "delete"
            ? handleDelete
            : confirmDialog.type === "archive"
            ? handleArchive
            : handleDuplicate
        }
        onCancel={() => {
          if (!isBulkProcessing) {
            setConfirmDialog({ isOpen: false, type: "archive", product: null });
          }
        }}
      />

      {/* CSV Import Wizard */}
      <ImportWizard
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        onSuccess={() => {
          setPage(1);
          setSelectedCategory("all");
          setSelectedStatus("all");
          fetchProducts();
          setAlertFeedback({ type: "success", message: "Import katalog CSV berhasil diproses dan disinkronkan." });
        }}
      />
    </div>
  );
}
