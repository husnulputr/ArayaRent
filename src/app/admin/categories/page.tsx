"use client";

import React, { useState, useEffect } from "react";
import {
  Tag,
  Plus,
  Search,
  Edit,
  Trash2,
  CheckCircle2,
  AlertCircle,
  X,
  Save,
  ArrowUpDown,
} from "lucide-react";
import ConfirmDialog from "@/components/admin/ConfirmDialog";
import EmptyState from "@/components/admin/EmptyState";
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from "@/lib/data-layer/store";
import { useRealtimeSync } from "@/lib/data-layer/useRealtimeSync";
import { Category } from "@/types";

const PRESET_CAT_IMAGES = [
  "/images/hero-baju-bodo.jpg",
  "/images/cat-jas-modern.jpg",
  "/images/cat-jas-tutup.jpg",
  "/images/promo-wedding-couple.jpg",
  "/images/cat-gaun-pesta.jpg",
  "/images/cat-kebaya.jpg",
  "/images/cat-kaftan.jpg",
  "/images/cat-aksesoris.jpg",
];

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  // Modal create/edit state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  // Form fields
  const [formName, setFormName] = useState("");
  const [formSlug, setFormSlug] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [formImage, setFormImage] = useState("/images/hero-baju-bodo.jpg");
  const [formOrder, setFormOrder] = useState(1);
  const [formPublished, setFormPublished] = useState(true);

  // Alerts & Dialogs
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const fetchCats = async () => {
    setIsLoading(true);
    const data = await getCategories();
    setCategories(data);
    setIsLoading(false);
  };

  useEffect(() => {
    fetchCats();
  }, []);

  // Universal Real-time categories sync
  useRealtimeSync(() => {
    fetchCats();
  });

  const openCreateModal = () => {
    setEditingCategory(null);
    setFormName("");
    setFormSlug("");
    setFormDescription("");
    setFormImage("/images/hero-baju-bodo.jpg");
    setFormOrder(categories.length + 1);
    setFormPublished(true);
    setIsModalOpen(true);
  };

  const openEditModal = (cat: Category) => {
    setEditingCategory(cat);
    setFormName(cat.name);
    setFormSlug(cat.slug);
    setFormDescription(cat.description || "");
    setFormImage(cat.image);
    setFormOrder(cat.displayOrder || 1);
    setFormPublished(cat.isPublished !== undefined ? cat.isPublished : true);
    setIsModalOpen(true);
  };

  const handleNameChange = (val: string) => {
    setFormName(val);
    if (!editingCategory) {
      setFormSlug(
        val
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)+/g, "")
      );
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName || !formSlug) {
      setFeedback({ type: "error", text: "Nama kategori dan slug wajib diisi." });
      return;
    }

    if (editingCategory) {
      const res = await updateCategory(editingCategory.id, {
        name: formName,
        slug: formSlug,
        description: formDescription,
        image: formImage,
        displayOrder: Number(formOrder),
        isPublished: formPublished,
      });

      if (res.success) {
        setFeedback({ type: "success", text: `Kategori "${formName}" berhasil diperbarui.` });
        setIsModalOpen(false);
        fetchCats();
      } else {
        setFeedback({ type: "error", text: res.error || "Gagal memperbarui kategori." });
      }
    } else {
      const res = await createCategory({
        name: formName,
        slug: formSlug,
        description: formDescription,
        image: formImage,
        displayOrder: Number(formOrder),
        isPublished: formPublished,
      });

      if (res.success) {
        setFeedback({ type: "success", text: `Kategori baru "${formName}" berhasil ditambahkan.` });
        setIsModalOpen(false);
        fetchCats();
      } else {
        setFeedback({ type: "error", text: res.error || "Gagal membuat kategori." });
      }
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const res = await deleteCategory(deleteTarget.id);
    setDeleteTarget(null);
    if (res.success) {
      setFeedback({ type: "success", text: "Kategori berhasil dihapus." });
      fetchCats();
    } else {
      setFeedback({ type: "error", text: res.error || "Gagal menghapus kategori." });
    }
  };

  const filtered = categories.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.slug.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#292526]">
            Kategori Busana
          </h1>
          <p className="text-xs sm:text-sm text-[#766F70] mt-1">
            Pengelompokan pakaian adat, jas, kebaya, gaun pesta, dan aksesoris Araya Official
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="px-4 py-2 rounded-xl bg-[#5A294F] hover:bg-[#3E1D36] text-white text-xs font-semibold transition shadow-xs flex items-center gap-2 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Kategori Baru</span>
        </button>
      </div>

      {/* Feedback banner */}
      {feedback && (
        <div
          className={`p-4 rounded-2xl text-xs flex items-center justify-between border ${
            feedback.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-red-50 border-red-200 text-red-800"
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            )}
            <span className="font-medium">{feedback.text}</span>
          </div>
          <button
            onClick={() => setFeedback(null)}
            className="text-stone-400 hover:text-stone-700 font-bold"
          >
            &times;
          </button>
        </div>
      )}

      {/* Search Toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-[#DED8D2] shadow-xs flex items-center justify-between">
        <div className="relative w-full max-w-md">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama kategori..."
            className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-[#DED8D2] focus:border-[#5A294F] focus:outline-hidden text-xs bg-[#F7F5F0]/40"
          />
        </div>
        <span className="text-xs text-[#766F70]">
          Total: <strong className="text-[#292526]">{filtered.length}</strong> Kategori
        </span>
      </div>

      {/* Category Grid Cards */}
      {isLoading ? (
        <div className="p-12 text-center text-xs text-[#766F70]">
          <div className="w-7 h-7 border-3 border-[#5A294F]/20 border-t-[#5A294F] rounded-full animate-spin mx-auto mb-2" />
          <span>Memuat kategori...</span>
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          title="Kategori Tidak Ditemukan"
          description="Tidak ada kategori yang cocok dengan pencarian Anda."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {filtered.map((cat) => (
            <div
              key={cat.id}
              className="bg-white rounded-2xl border border-[#DED8D2] p-4 shadow-xs hover:border-gold/70 transition duration-200 flex flex-col justify-between"
            >
              <div>
                <div className="aspect-video w-full rounded-xl overflow-hidden bg-[#F7F5F0] border border-[#DED8D2] mb-3 relative">
                  <img src={cat.image} alt={cat.name} className="w-full h-full object-cover" />
                  <span className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-white/90 text-[#5A294F] text-[10px] font-bold shadow-xs">
                    {cat.count} Produk
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <h3 className="font-serif font-bold text-base text-[#292526]">{cat.name}</h3>
                  <span className="text-[10px] font-mono text-[#766F70] bg-[#F7F5F0] px-1.5 py-0.5 rounded border border-[#DED8D2]/60">
                    Urutan #{cat.displayOrder || 1}
                  </span>
                </div>
                <p className="text-[11px] text-[#5A294F] font-mono mt-0.5">/{cat.slug}</p>
                <p className="text-xs text-[#766F70] mt-2 line-clamp-2 leading-relaxed">
                  {cat.description || "Tidak ada deskripsi."}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-[#DED8D2]/60 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => openEditModal(cat)}
                  className="px-3 py-1.5 rounded-lg border border-[#DED8D2] hover:bg-[#F7F5F0] text-xs font-semibold text-[#5A294F] transition flex items-center gap-1 cursor-pointer"
                >
                  <Edit className="w-3.5 h-3.5" />
                  <span>Ubah</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(cat)}
                  className="p-1.5 rounded-lg border border-red-200 hover:bg-red-50 text-red-600 transition cursor-pointer"
                  title="Hapus Kategori"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Modal Dialog */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-lg bg-white rounded-3xl border border-[#DED8D2] shadow-2xl p-6 relative">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-stone-400 hover:text-stone-700"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="font-serif text-xl font-bold text-[#292526] mb-1">
              {editingCategory ? `Ubah Kategori: ${editingCategory.name}` : "Tambah Kategori Baru"}
            </h2>
            <p className="text-xs text-[#766F70] mb-5">
              Atur nama, slug URL, dan foto representatif kategori busana
            </p>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#292526] mb-1">
                  Nama Kategori <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formName}
                  onChange={(e) => handleNameChange(e.target.value)}
                  placeholder="Contoh: Baju Bodo"
                  className="w-full px-3.5 py-2 rounded-xl border border-[#DED8D2] focus:border-[#5A294F] focus:outline-hidden text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#292526] mb-1">
                  Slug URL <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formSlug}
                  onChange={(e) => setFormSlug(e.target.value.toLowerCase())}
                  placeholder="baju-bodo"
                  className="w-full px-3.5 py-2 rounded-xl border border-[#DED8D2] focus:border-[#5A294F] focus:outline-hidden text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#292526] mb-1">
                  Deskripsi Singkat Kategori
                </label>
                <textarea
                  rows={2}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Busana tradisional Bugis-Makassar..."
                  className="w-full px-3.5 py-2 rounded-xl border border-[#DED8D2] focus:border-[#5A294F] focus:outline-hidden text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#292526] mb-1">
                  Pilih Gambar Sampul Kategori
                </label>
                <div className="grid grid-cols-4 gap-2 max-h-28 overflow-y-auto p-1 border border-[#DED8D2] rounded-xl">
                  {PRESET_CAT_IMAGES.map((img) => (
                    <div
                      key={img}
                      onClick={() => setFormImage(img)}
                      className={`relative aspect-video rounded-lg overflow-hidden border cursor-pointer ${
                        formImage === img ? "border-[#5A294F] ring-2 ring-[#5A294F]/40" : "border-[#DED8D2]"
                      }`}
                    >
                      <img src={img} alt="" className="w-full h-full object-cover" />
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#292526] mb-1">
                    Urutan Tampilan
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={formOrder}
                    onChange={(e) => setFormOrder(Number(e.target.value))}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#DED8D2] focus:border-[#5A294F] focus:outline-hidden text-xs"
                  />
                </div>

                <div className="flex items-center pt-5">
                  <label className="flex items-center gap-2 text-xs font-semibold text-[#292526] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formPublished}
                      onChange={(e) => setFormPublished(e.target.checked)}
                      className="w-4 h-4 rounded text-[#5A294F]"
                    />
                    <span>Terbitkan di Website</span>
                  </label>
                </div>
              </div>

              <div className="pt-4 border-t border-[#DED8D2]/60 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-[#DED8D2] text-xs font-semibold text-stone-600 hover:bg-stone-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#5A294F] hover:bg-[#3E1D36] text-white text-xs font-semibold transition shadow-xs flex items-center gap-1.5"
                >
                  <Save className="w-4 h-4" />
                  <span>Simpan Kategori</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        title={`Hapus Kategori "${deleteTarget?.name}"?`}
        description="Sistem akan memeriksa apakah kategori ini masih memiliki produk terhubung. Jika masih digunakan oleh produk katalog, penghapusan akan dicegah demi integritas data."
        confirmLabel="Hapus Kategori"
        variant="danger"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
