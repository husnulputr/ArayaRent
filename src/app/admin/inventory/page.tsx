"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Boxes,
  Search,
  Filter,
  Edit,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Sparkles,
  Shirt,
  X,
  Save,
  Plus,
  Trash2,
  Loader2,
} from "lucide-react";
import StatusBadge from "@/components/admin/StatusBadge";
import EmptyState from "@/components/admin/EmptyState";
import ConfirmDialog from "@/components/admin/ConfirmDialog";
import {
  getInventoryUnits,
  updateInventoryUnit,
  createInventoryUnit,
  deleteInventoryUnit,
  getProducts,
} from "@/lib/data-layer/store";
import { useRealtimeSync } from "@/lib/data-layer/useRealtimeSync";
import { InventoryUnit, Product } from "@/types";

export default function AdminInventoryPage() {
  const [units, setUnits] = useState<InventoryUnit[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [productFilter, setProductFilter] = useState("all");

  // Edit Unit Modal
  const [editingUnit, setEditingUnit] = useState<InventoryUnit | null>(null);
  const [editStatus, setEditStatus] = useState<InventoryUnit["currentStatus"]>("Available");
  const [editCondition, setEditCondition] = useState<InventoryUnit["condition"]>("Sangat Baik");
  const [editAccessories, setEditAccessories] = useState(true);
  const [editNotes, setEditNotes] = useState("");

  // Create Unit Modal
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newProductId, setNewProductId] = useState("");
  const [newSize, setNewSize] = useState("M");
  const [newCondition, setNewCondition] = useState<InventoryUnit["condition"]>("Sangat Baik");
  const [newInventoryCode, setNewInventoryCode] = useState("");
  const [newAccessories, setNewAccessories] = useState(true);
  const [newNotes, setNewNotes] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  // Delete Confirm Dialog
  const [deletingUnit, setDeletingUnit] = useState<InventoryUnit | null>(null);

  const [feedback, setFeedback] = useState<string | null>(null);

  const loadData = async () => {
    setIsLoading(true);
    const [uList, pData] = await Promise.all([
      getInventoryUnits(),
      getProducts({ pageSize: 500 }),
    ]);
    setUnits(uList);
    setProducts(pData.products);
    setIsLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  // Universal Real-time inventory sync
  useRealtimeSync(() => {
    loadData();
  });

  const openCreate = () => {
    if (products.length > 0) {
      setNewProductId(products[0].id);
      setNewSize(products[0].sizes?.[0] || "M");
    }
    setNewCondition("Sangat Baik");
    setNewInventoryCode("");
    setNewAccessories(true);
    setNewNotes("");
    setIsCreateOpen(true);
  };

  const handleCreateUnit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProductId) return;
    setIsCreating(true);

    const res = await createInventoryUnit({
      productId: newProductId,
      size: newSize,
      condition: newCondition,
      inventoryCode: newInventoryCode.trim() || undefined,
      notes: newNotes,
      accessoriesComplete: newAccessories,
    });

    setIsCreating(false);
    if (res.success && res.unit) {
      setFeedback(`Unit baru ${res.unit.inventoryCode} berhasil ditambahkan.`);
      setIsCreateOpen(false);
      loadData();
      setTimeout(() => setFeedback(null), 3000);
    } else {
      setFeedback(res.error || "Gagal menambahkan unit fisik.");
    }
  };

  const handleDeleteUnit = async () => {
    if (!deletingUnit) return;
    const res = await deleteInventoryUnit(deletingUnit.id);
    const code = deletingUnit.inventoryCode;
    setDeletingUnit(null);
    if (res.success) {
      setFeedback(`Unit ${code} berhasil dihapus dari inventaris.`);
      loadData();
      setTimeout(() => setFeedback(null), 3000);
    } else {
      setFeedback(res.error || "Gagal menghapus unit.");
    }
  };

  const openEdit = (unit: InventoryUnit) => {
    setEditingUnit(unit);
    setEditStatus(unit.currentStatus);
    setEditCondition(unit.condition);
    setEditAccessories(unit.accessoriesComplete);
    setEditNotes(unit.notes || "");
  };

  const handleSaveUnit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUnit) return;

    const res = await updateInventoryUnit(editingUnit.id, {
      currentStatus: editStatus,
      condition: editCondition,
      accessoriesComplete: editAccessories,
      notes: editNotes,
    });

    if (res.success) {
      setFeedback(`Status unit ${editingUnit.inventoryCode} berhasil diperbarui.`);
      setEditingUnit(null);
      loadData();
      setTimeout(() => setFeedback(null), 3000);
    }
  };

  // Metric counts
  const totalUnits = units.length;
  const availableUnits = units.filter((u) => u.currentStatus === "Available").length;
  const reservedUnits = units.filter((u) => u.currentStatus === "Reserved").length;
  const rentedUnits = units.filter((u) => u.currentStatus === "Rented").length;
  const maintenanceUnits = units.filter((u) => u.currentStatus === "Maintenance").length;

  const filtered = units.filter((u) => {
    const matchSearch =
      u.inventoryCode.toLowerCase().includes(search.toLowerCase()) ||
      (u.productName && u.productName.toLowerCase().includes(search.toLowerCase())) ||
      (u.notes && u.notes.toLowerCase().includes(search.toLowerCase()));

    const matchStatus = statusFilter === "all" || u.currentStatus === statusFilter;
    const matchProduct = productFilter === "all" || u.productId === productFilter;

    return matchSearch && matchStatus && matchProduct;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#292526]">
            Inventaris Fisik Busana
          </h1>
          <p className="text-xs sm:text-sm text-[#766F70] mt-1">
            Pelacakan nomor unit pakaian, rak penyimpanan, kondisi kain, dan kesiapan sewa
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="px-4 py-2.5 rounded-xl bg-[#5A294F] hover:bg-[#3E1D36] text-white text-xs font-semibold transition shadow-xs flex items-center gap-2 cursor-pointer w-fit"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Unit Fisik</span>
        </button>
      </div>

      {feedback && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Inventory Status KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="p-4 rounded-2xl bg-white border border-[#DED8D2] shadow-xs">
          <span className="text-[10px] font-bold uppercase text-[#766F70]">Total Unit</span>
          <div className="text-2xl font-sans font-bold text-[#292526] mt-1">{totalUnits}</div>
        </div>

        <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200 shadow-xs">
          <span className="text-[10px] font-bold uppercase text-emerald-800">Tersedia (Ready)</span>
          <div className="text-2xl font-sans font-bold text-emerald-950 mt-1">{availableUnits}</div>
        </div>

        <div className="p-4 rounded-2xl bg-amber-50/60 border border-amber-200 shadow-xs">
          <span className="text-[10px] font-bold uppercase text-amber-800">Direservasi</span>
          <div className="text-2xl font-sans font-bold text-amber-950 mt-1">{reservedUnits}</div>
        </div>

        <div className="p-4 rounded-2xl bg-purple-50/60 border border-purple-200 shadow-xs">
          <span className="text-[10px] font-bold uppercase text-[#5A294F]">Sedang Disewa</span>
          <div className="text-2xl font-sans font-bold text-[#5A294F] mt-1">{rentedUnits}</div>
        </div>

        <div className="p-4 rounded-2xl bg-orange-50/60 border border-orange-200 shadow-xs col-span-2 sm:col-span-1">
          <span className="text-[10px] font-bold uppercase text-orange-800">Perawatan</span>
          <div className="text-2xl font-sans font-bold text-orange-950 mt-1">{maintenanceUnits}</div>
        </div>
      </div>

      {/* Toolbar Filters */}
      <div className="bg-white p-4 rounded-2xl border border-[#DED8D2] shadow-xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari kode unit atau nama pakaian..."
              className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-[#DED8D2] focus:border-[#5A294F] focus:outline-hidden text-xs bg-[#F7F5F0]/40"
            />
          </div>

          <div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-[#DED8D2] focus:border-[#5A294F] focus:outline-hidden text-xs bg-white"
            >
              <option value="all">Semua Status Ketersediaan</option>
              <option value="Available">Available (Tersedia)</option>
              <option value="Reserved">Reserved (Direservasi)</option>
              <option value="Rented">Rented (Sedang Disewa)</option>
              <option value="Maintenance">Maintenance (Perawatan)</option>
              <option value="Inactive">Inactive (Non-Aktif)</option>
            </select>
          </div>

          <div>
            <select
              value={productFilter}
              onChange={(e) => setProductFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-[#DED8D2] focus:border-[#5A294F] focus:outline-hidden text-xs bg-white"
            >
              <option value="all">Semua Model Busana</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-[#766F70] pt-2 border-t border-[#DED8D2]/50">
          <span>
            Menampilkan <strong className="text-[#292526]">{filtered.length}</strong> unit fisik
          </span>
          {(search || statusFilter !== "all" || productFilter !== "all") && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setStatusFilter("all");
                setProductFilter("all");
              }}
              className="text-[#5A294F] font-semibold hover:underline cursor-pointer"
            >
              Reset Filter
            </button>
          )}
        </div>
      </div>

      {/* Inventory Table */}
      <div className="bg-white rounded-3xl border border-[#DED8D2] shadow-xs overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center text-xs text-[#766F70]">
            <div className="w-7 h-7 border-3 border-[#5A294F]/20 border-t-[#5A294F] rounded-full animate-spin mx-auto mb-2" />
            <span>Memuat data unit inventaris...</span>
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            title="Tidak Ada Unit Ditemukan"
            description="Tidak ada nomor seri pakaian yang sesuai dengan kriteria filter."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F7F5F0] text-[#766F70] uppercase font-bold text-[10px] border-b border-[#DED8D2]">
                <tr>
                  <th className="p-3.5 pl-6">Kode Fisik</th>
                  <th className="p-3.5">Model Busana</th>
                  <th className="p-3.5">Ukuran</th>
                  <th className="p-3.5">Kondisi Kain</th>
                  <th className="p-3.5">Status Sewa</th>
                  <th className="p-3.5">Kelengkapan</th>
                  <th className="p-3.5">Lokasi Rak / Catatan</th>
                  <th className="p-3.5 pr-6 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DED8D2]/60">
                {filtered.map((u) => (
                  <tr key={u.id} className="hover:bg-stone-50 transition">
                    <td className="p-3.5 pl-6 font-mono font-bold text-[#5A294F]">
                      {u.inventoryCode}
                    </td>
                    <td className="p-3.5 font-bold text-[#292526]">
                      {u.productName || "Busana Adat"}
                    </td>
                    <td className="p-3.5 font-bold">
                      <span className="px-2 py-0.5 rounded bg-[#F7F5F0] border border-[#DED8D2]">
                        {u.size}
                      </span>
                    </td>
                    <td className="p-3.5">{u.condition}</td>
                    <td className="p-3.5">
                      <StatusBadge status={u.currentStatus} />
                    </td>
                    <td className="p-3.5">
                      {u.accessoriesComplete ? (
                        <span className="text-emerald-700 font-medium">Lengkap</span>
                      ) : (
                        <span className="text-red-600 font-bold">Aksesoris Kurang</span>
                      )}
                    </td>
                    <td className="p-3.5 text-[#766F70] max-w-xs truncate">
                      {u.notes || "-"}
                    </td>
                    <td className="p-3.5 pr-6 text-right">
                      <div className="flex items-center justify-end gap-1.5 ml-auto">
                        {u.currentStatus === "Rented" && (
                          <Link
                            href="/admin/returns"
                            className="p-1.5 rounded-lg border border-purple-200 bg-purple-50 hover:bg-purple-100 text-[#5A294F] transition"
                            title="Buka Pengembalian"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                          </Link>
                        )}
                        <button
                          type="button"
                          onClick={() => openEdit(u)}
                          className="px-3 py-1.5 rounded-lg border border-[#DED8D2] hover:bg-[#F7F5F0] text-xs font-semibold text-[#5A294F] transition flex items-center gap-1.5 cursor-pointer"
                        >
                          <Edit className="w-3.5 h-3.5" />
                          <span>Update</span>
                        </button>
                        {u.currentStatus !== "Rented" && u.currentStatus !== "Reserved" && (
                          <button
                            type="button"
                            onClick={() => setDeletingUnit(u)}
                            className="p-1.5 rounded-lg border border-red-200 hover:bg-red-50 text-red-600 transition cursor-pointer"
                            title="Hapus Unit"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Edit Inventory Status Modal */}
      {editingUnit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-md bg-white rounded-3xl border border-[#DED8D2] shadow-2xl p-6 relative">
            <button
              onClick={() => setEditingUnit(null)}
              className="absolute top-4 right-4 p-1 rounded-lg text-stone-400 hover:text-stone-700"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="font-serif text-lg font-bold text-[#292526] mb-1">
              Perbarui Unit {editingUnit.inventoryCode}
            </h2>
            <p className="text-xs text-[#766F70] mb-5">{editingUnit.productName} (Ukuran {editingUnit.size})</p>

            <form onSubmit={handleSaveUnit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#292526] mb-1">
                  Status Ketersediaan Fisik
                </label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as any)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED8D2] focus:border-[#5A294F] focus:outline-hidden text-xs bg-white"
                >
                  <option value="Available">Available (Tersedia di Galeri)</option>
                  <option value="Reserved">Reserved (Direservasi Pelanggan)</option>
                  <option value="Rented">Rented (Sedang Dipinjam)</option>
                  <option value="Maintenance">Maintenance (Sedang Diperbaiki/Dry Clean)</option>
                  <option value="Inactive">Inactive (Tidak Disewakan)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#292526] mb-1">
                  Kondisi Pakaian
                </label>
                <select
                  value={editCondition}
                  onChange={(e) => setEditCondition(e.target.value as any)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED8D2] focus:border-[#5A294F] focus:outline-hidden text-xs bg-white"
                >
                  <option value="Baru">Baru</option>
                  <option value="Sangat Baik">Sangat Baik</option>
                  <option value="Baik">Baik</option>
                  <option value="Perlu Perbaikan">Perlu Perbaikan</option>
                </select>
              </div>

              <div>
                <label className="flex items-center gap-2 text-xs font-semibold text-[#292526] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editAccessories}
                    onChange={(e) => setEditAccessories(e.target.checked)}
                    className="w-4 h-4 rounded text-[#5A294F]"
                  />
                  <span>Kelengkapan Aksesoris Adat Utuh</span>
                </label>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#292526] mb-1">
                  Lokasi Rak / Catatan Internal
                </label>
                <textarea
                  rows={3}
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  placeholder="Rak Adat Wanita A1, ganti kancing lengan..."
                  className="w-full px-3.5 py-2 rounded-xl border border-[#DED8D2] focus:border-[#5A294F] focus:outline-hidden text-xs"
                />
              </div>

              <div className="pt-4 border-t border-[#DED8D2]/60 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingUnit(null)}
                  className="px-4 py-2 rounded-xl border border-[#DED8D2] text-xs font-semibold text-stone-600 hover:bg-stone-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#5A294F] hover:bg-[#3E1D36] text-white text-xs font-semibold transition flex items-center gap-1.5"
                >
                  <Save className="w-4 h-4" />
                  <span>Simpan Perubahan</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Inventory Unit Modal */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-md bg-white rounded-3xl border border-[#DED8D2] shadow-2xl p-6 relative">
            <button
              onClick={() => setIsCreateOpen(false)}
              className="absolute top-4 right-4 p-1 rounded-lg text-stone-400 hover:text-stone-700"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="font-serif text-lg font-bold text-[#292526] mb-1">
              Tambah Unit Fisik Pakaian Baru
            </h2>
            <p className="text-xs text-[#766F70] mb-5">
              Daftarkan nomor seri fisik pakaian yang baru ditambahkan ke galeri Araya Official
            </p>

            <form onSubmit={handleCreateUnit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#292526] mb-1">
                  Model Busana <span className="text-red-500">*</span>
                </label>
                <select
                  required
                  value={newProductId}
                  onChange={(e) => {
                    const pid = e.target.value;
                    setNewProductId(pid);
                    const prod = products.find((p) => p.id === pid);
                    if (prod && prod.sizes?.length) {
                      setNewSize(prod.sizes[0]);
                    }
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DED8D2] focus:border-[#5A294F] focus:outline-hidden text-xs bg-white"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.sku || "Tanpa SKU"})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#292526] mb-1">
                    Ukuran Pakaian <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={newSize}
                    onChange={(e) => setNewSize(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#DED8D2] text-xs bg-white"
                  >
                    {["S", "M", "L", "XL", "XXL", "All Size"].map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#292526] mb-1">
                    Kondisi Kain
                  </label>
                  <select
                    value={newCondition}
                    onChange={(e) => setNewCondition(e.target.value as any)}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#DED8D2] text-xs bg-white"
                  >
                    <option value="Baru">Baru</option>
                    <option value="Sangat Baik">Sangat Baik</option>
                    <option value="Baik">Baik</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#292526] mb-1">
                  Kode Unit Fisik (Opsional)
                </label>
                <input
                  type="text"
                  value={newInventoryCode}
                  onChange={(e) => setNewInventoryCode(e.target.value)}
                  placeholder="Otomatis: [SKU]-[SIZE]-[NOMOR]"
                  className="w-full px-3.5 py-2 rounded-xl border border-[#DED8D2] text-xs font-mono"
                />
                <span className="text-[10px] text-[#766F70] mt-0.5 block">
                  Kosongkan jika ingin sistem membuat kode unit otomatis.
                </span>
              </div>

              <div>
                <label className="flex items-center gap-2 text-xs font-semibold text-[#292526] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newAccessories}
                    onChange={(e) => setNewAccessories(e.target.checked)}
                    className="w-4 h-4 rounded text-[#5A294F]"
                  />
                  <span>Kelengkapan Aksesoris Adat Sudah Lengkap</span>
                </label>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#292526] mb-1">
                  Lokasi Rak / Catatan Lemari
                </label>
                <textarea
                  rows={2}
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  placeholder="Contoh: Lemari Kaca B, Gantungan 12..."
                  className="w-full px-3.5 py-2 rounded-xl border border-[#DED8D2] text-xs"
                />
              </div>

              <div className="pt-4 border-t border-[#DED8D2]/60 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="px-4 py-2 rounded-xl border border-[#DED8D2] text-xs font-semibold text-stone-600 hover:bg-stone-50 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isCreating}
                  className="px-5 py-2 rounded-xl bg-[#5A294F] hover:bg-[#3E1D36] text-white text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer disabled:opacity-70"
                >
                  {isCreating ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Plus className="w-4 h-4" />
                  )}
                  <span>Tambahkan Unit</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Unit Confirm Dialog */}
      {deletingUnit && (
        <ConfirmDialog
          isOpen={!!deletingUnit}
          title={`Hapus Unit Fisik ${deletingUnit.inventoryCode}?`}
          description={`Unit pakaian ukuran ${deletingUnit.size} untuk model "${deletingUnit.productName}" akan dihapus dari catatan inventaris galeri.`}
          confirmLabel="Hapus Unit"
          variant="danger"
          onConfirm={handleDeleteUnit}
          onCancel={() => setDeletingUnit(null)}
        />
      )}
    </div>
  );
}
