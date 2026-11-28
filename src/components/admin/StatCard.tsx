import React from "react";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  subtitle?: string;
  badge?: {
    text: string;
    variant: "success" | "warning" | "neutral" | "plum";
  };
}

export default function StatCard({ title, value, icon, subtitle, badge }: StatCardProps) {
  const badgeClasses = {
    success: "bg-emerald-50 text-emerald-800 border-emerald-200",
    warning: "bg-amber-50 text-amber-800 border-amber-200",
    neutral: "bg-stone-100 text-stone-700 border-stone-200",
    plum: "bg-[#5A294F]/10 text-[#5A294F] border-[#5A294F]/20 font-semibold",
  }[badge?.variant || "neutral"];

  return (
    <div className="group bg-white rounded-2xl p-5 border border-[#E8E2DA] shadow-xs hover:shadow-md hover:border-gold/60 transition-all duration-200 flex flex-col justify-between relative overflow-hidden">
      {/* Decorative top subtle accent line on hover */}
      <div className="absolute top-0 left-0 right-0 h-0.5 bg-linear-to-r from-transparent via-gold to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

      <div className="flex items-start justify-between gap-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-[#766F70]">
          {title}
        </span>
        <div className="w-10 h-10 rounded-xl bg-[#F7F5F0] border border-[#DED8D2]/70 flex items-center justify-center text-[#5A294F] group-hover:text-[#3E1D36] group-hover:bg-gold/15 transition-all shadow-2xs shrink-0">
          {icon}
        </div>
      </div>

      <div className="mt-3">
        <div className="font-serif text-2xl sm:text-3xl font-bold text-[#292526] tracking-tight group-hover:text-[#3E1D36] transition-colors">
          {value}
        </div>
        <div className="mt-2.5 flex flex-wrap items-center gap-2">
          {badge && (
            <span
              className={`inline-flex items-center text-[11px] font-medium px-2.5 py-0.5 rounded-full border shadow-2xs ${badgeClasses}`}
            >
              {badge.text}
            </span>
          )}
          {subtitle && <span className="text-xs text-[#766F70]">{subtitle}</span>}
        </div>
      </div>
    </div>
  );
}
