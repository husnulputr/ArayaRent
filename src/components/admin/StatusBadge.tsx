import React from "react";

interface StatusBadgeProps {
  status: string;
  size?: "sm" | "md";
}

export default function StatusBadge({ status, size = "sm" }: StatusBadgeProps) {
  const norm = status?.toLowerCase() || "";

  let bg = "bg-stone-100 text-stone-700 border-stone-200";
  let label = status;

  // Publication Status
  if (norm === "published" || norm === "tersedia") {
    bg = "bg-emerald-50 text-emerald-800 border-emerald-200";
    label = norm === "published" ? "Published" : "Tersedia";
  } else if (norm === "draft") {
    bg = "bg-amber-50 text-amber-800 border-amber-200";
    label = "Draft";
  } else if (norm === "archived") {
    bg = "bg-stone-100 text-stone-500 border-stone-200";
    label = "Diarsipkan";
  }
  // Booking Status
  else if (norm === "pending") {
    bg = "bg-amber-50 text-amber-800 border-amber-200";
    label = "Pending";
  } else if (norm === "confirmed") {
    bg = "bg-blue-50 text-blue-800 border-blue-200";
    label = "Dikonfirmasi";
  } else if (norm === "ongoing" || norm === "disewa") {
    bg = "bg-purple-50 text-[#5A294F] border-purple-200";
    label = norm === "ongoing" ? "Sedang Disewa" : "Disewa";
  } else if (norm === "completed") {
    bg = "bg-emerald-50 text-emerald-800 border-emerald-200";
    label = "Selesai";
  } else if (norm === "cancelled") {
    bg = "bg-rose-50 text-rose-800 border-rose-200";
    label = "Dibatalkan";
  }
  // Payment Status
  else if (norm === "paid") {
    bg = "bg-emerald-50 text-emerald-800 border-emerald-200";
    label = "Lunas (Paid)";
  } else if (norm === "failed") {
    bg = "bg-rose-50 text-rose-800 border-rose-200";
    label = "Gagal";
  } else if (norm === "expired") {
    bg = "bg-stone-100 text-stone-600 border-stone-200";
    label = "Kedaluwarsa";
  } else if (norm === "refunded") {
    bg = "bg-cyan-50 text-cyan-800 border-cyan-200";
    label = "Dikembalikan";
  }
  // Inventory Status
  else if (norm === "available") {
    bg = "bg-emerald-50 text-emerald-800 border-emerald-200";
    label = "Tersedia (Available)";
  } else if (norm === "reserved" || norm === "booked") {
    bg = "bg-amber-50 text-amber-800 border-amber-200";
    label = "Direservasi";
  } else if (norm === "rented") {
    bg = "bg-purple-50 text-[#5A294F] border-purple-200";
    label = "Sedang Disewa";
  } else if (norm === "maintenance") {
    bg = "bg-orange-50 text-orange-800 border-orange-200";
    label = "Perawatan (Maintenance)";
  } else if (norm === "inactive") {
    bg = "bg-stone-100 text-stone-500 border-stone-200";
    label = "Non-aktif";
  }

  const sizeClasses = size === "sm" ? "px-2 py-0.5 text-xs" : "px-3 py-1 text-sm";

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-medium rounded-full border ${sizeClasses} ${bg}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-70" />
      <span>{label}</span>
    </span>
  );
}
