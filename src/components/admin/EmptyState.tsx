import React from "react";
import { FolderOpen } from "lucide-react";

interface EmptyStateProps {
  title: string;
  description: string;
  actionText?: string;
  onAction?: () => void;
  icon?: React.ReactNode;
}

export default function EmptyState({
  title,
  description,
  actionText,
  onAction,
  icon,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center p-8 sm:p-12 text-center bg-white rounded-2xl border border-[#DED8D2]/80 shadow-xs">
      <div className="w-14 h-14 rounded-full bg-[#F7F5F0] border border-[#DED8D2] flex items-center justify-center text-[#5A294F] mb-4">
        {icon || <FolderOpen className="w-7 h-7" />}
      </div>
      <h3 className="font-serif text-lg font-bold text-[#292526]">{title}</h3>
      <p className="mt-1 text-sm text-[#766F70] max-w-md">{description}</p>
      {actionText && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#5A294F] text-[#FFFCF7] text-sm font-medium hover:bg-[#3E1D36] transition shadow-xs cursor-pointer"
        >
          {actionText}
        </button>
      )}
    </div>
  );
}
