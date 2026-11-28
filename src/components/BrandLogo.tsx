"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";

interface BrandLogoProps {
  variant?: "horizontal" | "stacked" | "compact" | "icon" | "admin";
  theme?: "light" | "dark";
  className?: string;
  showSubtitle?: boolean;
  brandName?: string;
  showDomainSuffix?: boolean;
  size?: number;
  href?: string | null;
}

/**
 * BrandEmblem: Official Araya Collection Logo Emblem
 * Uses the user's authentic Araya monogram with star insignia in Plum / Champagne Gold.
 */
export function BrandEmblem({
  size = 36,
  theme = "light",
  className = "",
}: {
  size?: number;
  theme?: "light" | "dark";
  className?: string;
}) {
  const isDark = theme === "dark";
  const logoSrc = isDark ? "/images/araya-logo-light.png" : "/images/araya-logo-trimmed.png";

  // Natural aspect ratio is 146 x 179 (~1.226)
  const width = size;
  const height = Math.round(size * (179 / 146));

  return (
    <div
      style={{ width, height }}
      className={`relative inline-flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-105 ${className}`}
    >
      <Image
        src={logoSrc}
        alt="Araya Official Logo"
        width={width}
        height={height}
        className="object-contain w-full h-full drop-shadow-xs"
        priority
      />
    </div>
  );
}

/**
 * BrandLogo: Bespoke luxury fashion logo for ArayaRent.id / Araya Official Makassar.
 */
export default function BrandLogo({
  variant = "horizontal",
  theme = "light",
  className = "",
  showSubtitle = true,
  brandName,
  showDomainSuffix = true,
  size,
  href = "/",
}: BrandLogoProps) {
  const isDark = theme === "dark";

  // Palette colors based on theme
  const plumColor = isDark ? "#FFFCF7" : "#5A294F";
  const goldColor = "#B99A5B";
  const mutedColor = isDark ? "rgba(247, 245, 240, 0.75)" : "#766F70";

  // Emblem shortcut
  const renderEmblem = (emblemSize = 36) => (
    <BrandEmblem size={size || emblemSize} theme={theme} />
  );

  // Variant: Icon only
  if (variant === "icon") {
    if (!href) {
      return <div className={`inline-flex shrink-0 ${className}`}>{renderEmblem(size || 34)}</div>;
    }
    return (
      <Link href={href} className={`group inline-flex shrink-0 ${className}`}>
        {renderEmblem(size || 34)}
      </Link>
    );
  }

  // Variant: Admin branding (clean "ArayaRent" + Admin tag)
  if (variant === "admin") {
    const adminContent = (
      <div className={`group inline-flex items-center gap-2.5 min-w-0 ${className}`}>
        <div className="relative shrink-0">
          {renderEmblem(size || 32)}
          <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-400 ring-2 ring-[#3E1D36]" />
        </div>
        <div className="flex flex-col min-w-0">
          <div className="flex items-center gap-1.5">
            <span
              className="font-serif text-[17px] tracking-wide font-medium leading-none truncate transition-colors group-hover:text-gold"
              style={{ color: plumColor }}
            >
              Araya<span style={{ color: goldColor }}>Rent</span>
            </span>
            <span className="shrink-0 text-[8.5px] uppercase tracking-wider font-semibold px-1.5 py-0.5 rounded bg-gold/20 text-gold border border-gold/30 leading-none">
              Admin
            </span>
          </div>
          {showSubtitle && (
            <span
              className="text-[9px] uppercase tracking-[0.2em] font-sans font-medium mt-1 leading-none truncate"
              style={{ color: mutedColor }}
            >
              Makassar Atelier
            </span>
          )}
        </div>
      </div>
    );

    if (!href) return adminContent;
    return <Link href={href}>{adminContent}</Link>;
  }

  // Variant: Stacked (Used on Admin Login)
  if (variant === "stacked") {
    const content = (
      <div className={`group flex flex-col items-center text-center ${className}`}>
        <div className="mb-2">
          {renderEmblem(size || 58)}
        </div>
        <div>
          <span
            className="font-serif text-2xl sm:text-3xl tracking-wide font-medium block leading-tight transition-colors"
            style={{ color: plumColor }}
          >
            {brandName ? (
              brandName
            ) : (
              <>
                Araya<span style={{ color: goldColor }}>Rent</span>
                {showDomainSuffix && <span className="text-sm font-sans font-light text-gold">.id</span>}
              </>
            )}
          </span>
          {showSubtitle && (
            <span
              className="text-[10px] uppercase tracking-[0.26em] font-sans font-medium block mt-1.5 opacity-80"
              style={{ color: mutedColor }}
            >
              Araya Official Makassar
            </span>
          )}
        </div>
      </div>
    );
    if (!href) return content;
    return <Link href={href}>{content}</Link>;
  }

  // Variant: Compact
  if (variant === "compact") {
    const content = (
      <div className={`group inline-flex items-center gap-2.5 min-w-0 ${className}`}>
        {renderEmblem(size || 28)}
        <span
          className="font-serif text-lg tracking-wide font-medium leading-none truncate transition-colors"
          style={{ color: plumColor }}
        >
          {brandName ? (
            brandName
          ) : (
            <>
              Araya<span style={{ color: goldColor }}>Rent</span>
            </>
          )}
        </span>
      </div>
    );
    if (!href) return content;
    return <Link href={href}>{content}</Link>;
  }

  // Default: Horizontal
  const defaultContent = (
    <div className={`group inline-flex items-center gap-3 min-w-0 ${className}`}>
      {renderEmblem(size || 34)}
      <div className="flex flex-col min-w-0">
        <span
          className="font-serif text-xl sm:text-2xl tracking-wide font-medium leading-none transition-colors truncate"
          style={{ color: plumColor }}
        >
          {brandName ? (
            brandName
          ) : (
            <>
              Araya<span style={{ color: goldColor }}>Rent</span>
              {showDomainSuffix && <span className="text-sm font-sans font-light text-gold">.id</span>}
            </>
          )}
        </span>
        {showSubtitle && (
          <span
            className="text-[9px] uppercase tracking-[0.22em] font-sans font-medium mt-1 leading-none truncate opacity-80"
            style={{ color: mutedColor }}
          >
            Araya Official Makassar
          </span>
        )}
      </div>
    </div>
  );

  if (!href) return defaultContent;
  return <Link href={href}>{defaultContent}</Link>;
}
