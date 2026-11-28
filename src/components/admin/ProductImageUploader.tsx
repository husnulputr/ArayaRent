"use client";

import React, { useState } from "react";
import Image from "next/image";
import { UploadCloud, Star, Trash2, Image as ImageIcon, Check } from "lucide-react";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

interface ProductImageUploaderProps {
  mainImageUrl: string;
  galleryImages: string[];
  onChangeMainImage: (url: string) => void;
  onChangeGallery: (images: string[]) => void;
}

// Preset gallery showcase items available locally in public/images
const PRESET_IMAGES = [
  { url: "/images/hero-baju-bodo.jpg", label: "Baju Bodo Plum" },
  { url: "/images/prod-baju-bodo-011.jpg", label: "Baju Bodo Emerald" },
  { url: "/images/prod-baju-bodo-012.jpg", label: "Baju Bodo Ivory" },
  { url: "/images/prod-jas-modern-001.jpg", label: "Jas Modern Hitam" },
  { url: "/images/cat-jas-tutup.jpg", label: "Jas Tutup Tradisional" },
  { url: "/images/promo-wedding-couple.jpg", label: "Set Pengantin Adat" },
  { url: "/images/cat-gaun-pesta.jpg", label: "Gaun Pesta Velvet" },
  { url: "/images/cat-kebaya.jpg", label: "Kebaya Brokat" },
  { url: "/images/prod-kaftan-005.jpg", label: "Kaftan Rose Gold" },
  { url: "/images/cat-aksesoris.jpg", label: "Aksesoris Adat" },
];

export default function ProductImageUploader({
  mainImageUrl,
  galleryImages,
  onChangeMainImage,
  onChangeGallery,
}: ProductImageUploaderProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [showPresets, setShowPresets] = useState(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);
    setUploadError(null);

    try {
      const file = files[0];

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setUploadError("Ukuran file maksimal 5MB.");
        setIsUploading(false);
        return;
      }

      // Validate type
      if (!file.type.startsWith("image/")) {
        setUploadError("File harus berformat gambar (JPG, PNG, WebP).");
        setIsUploading(false);
        return;
      }

      if (isSupabaseConfigured()) {
        const supabase = getSupabaseBrowserClient();
        if (supabase) {
          const fileExt = file.name.split(".").pop();
          const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
          const filePath = `products/${fileName}`;

          const { error: uploadErr } = await supabase.storage
            .from("catalog")
            .upload(filePath, file);

          if (uploadErr) {
            setUploadError(`Gagal upload ke Supabase Storage: ${uploadErr.message}`);
          } else {
            const { data } = supabase.storage.from("catalog").getPublicUrl(filePath);
            const publicUrl = data.publicUrl;

            if (!mainImageUrl) {
              onChangeMainImage(publicUrl);
            }
            if (!galleryImages.includes(publicUrl)) {
              onChangeGallery([...galleryImages, publicUrl]);
            }
          }
        }
      } else {
        // Upload to server endpoint to save real file in public/images/products
        const formData = new FormData();
        formData.append("file", file);

        const res = await fetch("/api/admin/photos/upload", {
          method: "POST",
          body: formData,
        });

        if (res.ok) {
          const data = await res.json();
          if (data.success && data.results && data.results.length > 0) {
            const uploadedUrl = data.results[0].publicUrl;
            if (!mainImageUrl) {
              onChangeMainImage(uploadedUrl);
            }
            if (!galleryImages.includes(uploadedUrl)) {
              onChangeGallery([...galleryImages, uploadedUrl]);
            }
          }
        } else {
          // Fallback to FileReader if API fails
          const reader = new FileReader();
          reader.onload = (event) => {
            const base64Url = event.target?.result as string;
            if (!mainImageUrl) {
              onChangeMainImage(base64Url);
            }
            if (!galleryImages.includes(base64Url)) {
              onChangeGallery([...galleryImages, base64Url]);
            }
          };
          reader.readAsDataURL(file);
        }
      }
    } catch (err: any) {
      setUploadError(err.message || "Gagal memproses unggahan gambar.");
    } finally {
      setIsUploading(false);
      e.target.value = "";
    }
  };

  const handleSelectPreset = (url: string) => {
    if (!mainImageUrl) {
      onChangeMainImage(url);
    }
    if (!galleryImages.includes(url)) {
      onChangeGallery([...galleryImages, url]);
    }
  };

  const handleSetAsMain = (url: string) => {
    onChangeMainImage(url);
  };

  const handleRemoveImage = (url: string) => {
    const updated = galleryImages.filter((img) => img !== url);
    onChangeGallery(updated);
    if (mainImageUrl === url) {
      onChangeMainImage(updated[0] || "");
    }
  };

  return (
    <div className="space-y-4">
      {/* Upload Box & Preset Trigger */}
      <div className="flex flex-col sm:flex-row gap-3">
        <label className="flex-1 flex flex-col items-center justify-center border-2 border-dashed border-[#DED8D2] hover:border-[#5A294F] rounded-2xl p-6 bg-[#F7F5F0]/50 hover:bg-[#F7F5F0] transition cursor-pointer group">
          <UploadCloud className="w-8 h-8 text-[#766F70] group-hover:text-[#5A294F] transition mb-2" />
          <span className="text-xs font-semibold text-[#292526]">
            {isUploading ? "Mengunggah..." : "Pilih File Foto atau Drag & Drop"}
          </span>
          <span className="text-[11px] text-[#766F70] mt-1">PNG, JPG, WebP (Maksimal 5MB)</span>
          <input
            type="file"
            accept="image/*"
            onChange={handleFileUpload}
            disabled={isUploading}
            className="hidden"
          />
        </label>

        <button
          type="button"
          onClick={() => setShowPresets(!showPresets)}
          className="sm:w-48 flex sm:flex-col items-center justify-center p-4 rounded-2xl border border-[#DED8D2] bg-white hover:bg-stone-50 transition text-xs font-medium text-[#5A294F] gap-2 cursor-pointer shadow-xs"
        >
          <ImageIcon className="w-5 h-5 text-gold" />
          <span>{showPresets ? "Tutup Pilihan Galeri" : "Pilih Dari Koleksi Galeri"}</span>
        </button>
      </div>

      {uploadError && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
          {uploadError}
        </div>
      )}

      {/* Preset Library Showcase Picker */}
      {showPresets && (
        <div className="p-4 rounded-2xl bg-white border border-[#DED8D2] space-y-2 animate-in fade-in duration-150">
          <p className="text-xs font-semibold text-[#292526]">Pilih Foto Busana dari Perpustakaan Galeri Araya:</p>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 max-h-56 overflow-y-auto p-1">
            {PRESET_IMAGES.map((preset) => {
              const isSelected = galleryImages.includes(preset.url);
              return (
                <div
                  key={preset.url}
                  onClick={() => handleSelectPreset(preset.url)}
                  className={`relative rounded-xl overflow-hidden border aspect-square cursor-pointer transition group ${
                    isSelected ? "border-[#5A294F] ring-2 ring-[#5A294F]/30" : "border-[#DED8D2] hover:border-gold"
                  }`}
                >
                  <img
                    src={preset.url}
                    alt={preset.label}
                    className="w-full h-full object-cover group-hover:scale-105 transition"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-black/60 p-1 text-[10px] text-white truncate text-center">
                    {preset.label}
                  </div>
                  {isSelected && (
                    <div className="absolute top-1 right-1 bg-[#5A294F] text-white p-0.5 rounded-full">
                      <Check className="w-3 h-3" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Uploaded Gallery Grid */}
      {galleryImages.length > 0 && (
        <div className="space-y-2">
          <label className="text-xs font-semibold text-[#292526]">
            Foto Terpilih ({galleryImages.length} foto):
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3">
            {galleryImages.map((imgUrl, idx) => {
              const isMain = imgUrl === mainImageUrl;
              return (
                <div
                  key={`${imgUrl}-${idx}`}
                  className={`relative rounded-xl overflow-hidden border aspect-square bg-[#F7F5F0] group ${
                    isMain ? "border-[#5A294F] ring-2 ring-[#5A294F]/40 shadow-xs" : "border-[#DED8D2]"
                  }`}
                >
                  <img
                    src={imgUrl}
                    alt={`Preview foto ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />

                  {/* Badges and Actions */}
                  {isMain && (
                    <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-[#5A294F] text-white text-[10px] font-bold shadow-xs">
                      Foto Utama
                    </span>
                  )}

                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-2 p-2">
                    {!isMain && (
                      <button
                        type="button"
                        onClick={() => handleSetAsMain(imgUrl)}
                        title="Jadikan Foto Utama"
                        className="p-1.5 rounded-lg bg-white/90 hover:bg-white text-[#5A294F] transition"
                      >
                        <Star className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(imgUrl)}
                      title="Hapus Foto"
                      className="p-1.5 rounded-lg bg-red-600/90 hover:bg-red-600 text-white transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
