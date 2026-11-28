"use client";

import React from "react";

interface EditorialIllustrationProps {
  className?: string;
  variant?: "hero" | "portrait";
}

export default function EditorialFashionIllustration({
  className = "",
  variant = "hero",
}: EditorialIllustrationProps) {
  return (
    <div className={`relative flex items-center justify-center select-none ${className}`}>
      {/* Ambient background glow behind the illustration */}
      <div
        className="absolute inset-0 -m-6 rounded-full bg-linear-to-tr from-[#D9A6AE]/30 via-[#F5E8E1]/40 to-gold/20 blur-2xl pointer-events-none"
        aria-hidden="true"
      />

      <svg
        viewBox="0 0 640 820"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-auto max-h-[720px] drop-shadow-[0_25px_50px_rgba(66,23,47,0.18)]"
        aria-label="Ilustrasi Fashion Editorial Busana Baju Bodo Modern Araya"
        role="img"
      >
        <defs>
          {/* Palet Warna Luxury Araya */}
          <linearGradient id="warmIvory" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFDF9" />
            <stop offset="60%" stopColor="#F5E8E1" />
            <stop offset="100%" stopColor="#EADCCE" />
          </linearGradient>

          <linearGradient id="dustyRose" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#EED2D7" />
            <stop offset="50%" stopColor="#D9A6AE" />
            <stop offset="100%" stopColor="#B36B78" />
          </linearGradient>

          <linearGradient id="deepPlum" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#5E2344" />
            <stop offset="60%" stopColor="#42172F" />
            <stop offset="100%" stopColor="#2A0B1D" />
          </linearGradient>

          <linearGradient id="champagneGold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F9F1E2" />
            <stop offset="35%" stopColor="#E2CA96" />
            <stop offset="70%" stopColor="#B99A5B" />
            <stop offset="100%" stopColor="#8C6F34" />
          </linearGradient>

          <linearGradient id="sheerSilk" x1="0%" y1="0%" x2="100%" y2="80%">
            <stop offset="0%" stopColor="#FDF5F2" stopOpacity="0.88" />
            <stop offset="40%" stopColor="#EED2D7" stopOpacity="0.75" />
            <stop offset="100%" stopColor="#D9A6AE" stopOpacity="0.6" />
          </linearGradient>

          <linearGradient id="archBackdrop" x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stopColor="#FBF4EE" />
            <stop offset="60%" stopColor="#F5E8E1" />
            <stop offset="100%" stopColor="#EADCCE" />
          </linearGradient>

          {/* Motif Kain Tenun Sabbe Bugis (Geometric Diamond & Chevron Weave) */}
          <pattern id="tenunBugis" width="24" height="24" patternUnits="userSpaceOnUse">
            <path
              d="M12 0 L24 12 L12 24 L0 12 Z"
              fill="none"
              stroke="#B99A5B"
              strokeWidth="0.75"
              strokeOpacity="0.4"
            />
            <path
              d="M12 4 L20 12 L12 20 L4 12 Z"
              fill="none"
              stroke="#42172F"
              strokeWidth="0.5"
              strokeOpacity="0.25"
            />
            <circle cx="12" cy="12" r="1.5" fill="#B99A5B" fillOpacity="0.6" />
          </pattern>

          {/* Fine Shimmer Filter */}
          <filter id="goldGlow" x="-10%" y="-10%" width="120%" height="120%">
            <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#B99A5B" floodOpacity="0.35" />
          </filter>
        </defs>

        {/* ============================================================ */}
        {/* 1. ARCHITECTURAL NICHE / ALCOVE BACKGROUND                    */}
        {/* ============================================================ */}
        
        {/* Outer Grand Arched Frame */}
        <path
          d="M70 820 V 270 C 70 110, 180 30, 320 30 C 460 30, 570 110, 570 270 V 820 Z"
          fill="url(#archBackdrop)"
          stroke="#B99A5B"
          strokeWidth="1.5"
          strokeOpacity="0.45"
        />

        {/* Nested Inner Filigree Arch */}
        <path
          d="M86 820 V 275 C 86 125, 190 48, 320 48 C 450 48, 554 125, 554 275 V 820 Z"
          fill="none"
          stroke="#42172F"
          strokeWidth="0.8"
          strokeDasharray="4 3"
          strokeOpacity="0.3"
        />

        {/* Sulapa Eppa Cultural Apex Finial (Crown at top of arch) */}
        <g transform="translate(320, 28)">
          <path
            d="M0 -14 L6 -4 L16 -4 L8 2 L11 12 L0 6 L-11 12 L-8 2 L-16 -4 L-6 -4 Z"
            fill="url(#champagneGold)"
            filter="url(#goldGlow)"
          />
          <circle cx="0" cy="0" r="2.5" fill="#42172F" />
        </g>

        {/* Decorative Tone Lines inside Arch (Nusantara Ray / Sunburst Lines) */}
        <g stroke="#B99A5B" strokeOpacity="0.18" strokeWidth="0.8">
          <line x1="320" y1="48" x2="320" y2="240" />
          <line x1="320" y1="48" x2="220" y2="230" />
          <line x1="320" y1="48" x2="420" y2="230" />
          <line x1="320" y1="48" x2="140" y2="250" />
          <line x1="320" y1="48" x2="500" y2="250" />
        </g>

        {/* Botanical Floral Vines on Arch Left & Right */}
        <g fill="none" stroke="#B99A5B" strokeWidth="1" strokeOpacity="0.55">
          {/* Left Floral Sprig */}
          <path d="M78 400 C 60 360, 68 310, 85 260 C 95 230, 115 190, 150 150" />
          <path d="M72 370 C 60 366, 55 350, 65 344 C 75 338, 76 358, 72 370 Z" fill="#D9A6AE" fillOpacity="0.3" />
          <path d="M80 320 C 68 315, 66 298, 78 296 C 88 294, 86 312, 80 320 Z" fill="#D9A6AE" fillOpacity="0.3" />
          <path d="M96 265 C 88 252, 95 238, 106 244 C 114 250, 105 266, 96 265 Z" fill="#D9A6AE" fillOpacity="0.3" />
          <circle cx="150" cy="150" r="3.5" fill="url(#champagneGold)" />

          {/* Right Floral Sprig */}
          <path d="M562 400 C 580 360, 572 310, 555 260 C 545 230, 525 190, 490 150" />
          <path d="M568 370 C 580 366, 585 350, 575 344 C 565 338, 564 358, 568 370 Z" fill="#D9A6AE" fillOpacity="0.3" />
          <path d="M560 320 C 572 315, 574 298, 562 296 C 552 294, 554 312, 560 320 Z" fill="#D9A6AE" fillOpacity="0.3" />
          <path d="M544 265 C 552 252, 545 238, 534 244 C 526 250, 535 266, 544 265 Z" fill="#D9A6AE" fillOpacity="0.3" />
          <circle cx="490" cy="150" r="3.5" fill="url(#champagneGold)" />
        </g>

        {/* ============================================================ */}
        {/* 2. EDITORIAL FASHION FIGURE: MODERN BAJU BODO HAUTE COUTURE   */}
        {/* ============================================================ */}

        {/* A. FLOWING BACKGROUND SELENDANG (Floating Silk Organza) */}
        <path
          d="M270 290 C 210 320, 140 430, 130 570 C 122 670, 145 740, 160 820 L 210 820 C 190 730, 175 660, 185 560 C 195 470, 240 380, 290 330 Z"
          fill="url(#sheerSilk)"
          stroke="#D9A6AE"
          strokeWidth="0.8"
          strokeOpacity="0.6"
        />

        {/* B. SARUNG SUTRA SABBE BUGIS (High-Waisted Structured Skirt) */}
        <g id="sarungSabbe">
          {/* Main Sarung Silhouette */}
          <path
            d="M260 490 C 255 580, 248 680, 235 820 L 405 820 C 392 680, 385 580, 380 490 Z"
            fill="url(#deepPlum)"
          />
          {/* Tenun Weave Pattern Overlay */}
          <path
            d="M260 490 C 255 580, 248 680, 235 820 L 405 820 C 392 680, 385 580, 380 490 Z"
            fill="url(#tenunBugis)"
            fillOpacity="0.5"
          />

          {/* Central Gold Pleat Drape (Lipa Sabbe Center Fold) */}
          <path
            d="M312 492 L 305 820 H 335 L 328 492 Z"
            fill="url(#dustyRose)"
            fillOpacity="0.4"
          />
          <line x1="320" y1="492" x2="320" y2="820" stroke="#B99A5B" strokeWidth="1.2" strokeOpacity="0.75" />

          {/* Gold Filigree Hemline Border at bottom of Sarung */}
          <path
            d="M235 795 Q 320 805 405 795 L 405 820 H 235 Z"
            fill="url(#champagneGold)"
            fillOpacity="0.85"
          />
          <path
            d="M235 795 Q 320 805 405 795"
            stroke="#42172F"
            strokeWidth="1"
            strokeDasharray="3 3"
          />
        </g>

        {/* C. WAIST CORSET SASH (Ponto Patah / Simpai Kencana) */}
        <g id="waistSash">
          <path
            d="M258 458 Q 320 472 382 458 L 380 494 Q 320 508 260 494 Z"
            fill="url(#champagneGold)"
            filter="url(#goldGlow)"
          />
          {/* Intricate Filigree Engraving on Belt */}
          <path
            d="M270 476 Q 320 488 370 476"
            stroke="#42172F"
            strokeWidth="1.2"
            fill="none"
          />
          <circle cx="320" cy="482" r="4.5" fill="#42172F" />
          <circle cx="320" cy="482" r="2.5" fill="url(#champagneGold)" />
          <circle cx="295" cy="480" r="2" fill="#42172F" />
          <circle cx="345" cy="480" r="2" fill="#42172F" />
        </g>

        {/* D. BAJU BODO TOKKO SILHOUETTE (Voluminous Sheer Silk Organza) */}
        <g id="bajuBodoBody">
          {/* Left Voluminous Bell Sleeve */}
          <path
            d="M255 315 C 205 315, 140 375, 160 445 C 172 490, 215 480, 260 460 C 255 410, 255 360, 255 315 Z"
            fill="url(#sheerSilk)"
            stroke="#B99A5B"
            strokeWidth="0.8"
            strokeOpacity="0.6"
          />
          {/* Left Sleeve Drape Fold Lines */}
          <path
            d="M185 365 C 190 410, 215 440, 245 455"
            stroke="#D9A6AE"
            strokeWidth="0.8"
            strokeOpacity="0.65"
            fill="none"
          />

          {/* Right Voluminous Bell Sleeve */}
          <path
            d="M385 315 C 435 315, 500 375, 480 445 C 468 490, 425 480, 380 460 C 385 410, 385 360, 385 315 Z"
            fill="url(#sheerSilk)"
            stroke="#B99A5B"
            strokeWidth="0.8"
            strokeOpacity="0.6"
          />
          {/* Right Sleeve Drape Fold Lines */}
          <path
            d="M455 365 C 450 410, 425 440, 395 455"
            stroke="#D9A6AE"
            strokeWidth="0.8"
            strokeOpacity="0.65"
            fill="none"
          />

          {/* Main Bodice Boxy Cut (Karakteristik Baju Bodo Segi Empat) */}
          <path
            d="M245 315 C 245 305, 395 305, 395 315 L 398 462 C 370 472, 270 472, 242 462 Z"
            fill="url(#sheerSilk)"
            stroke="#42172F"
            strokeWidth="0.8"
            strokeOpacity="0.5"
          />

          {/* Inner Shimmer Cami / Kemben Siluet */}
          <path
            d="M272 360 C 295 375, 345 375, 368 360 L 372 462 C 345 470, 295 470, 268 462 Z"
            fill="url(#dustyRose)"
            fillOpacity="0.45"
          />
        </g>

        {/* E. ARMS, HANDS & TRADITIONAL BRACELETS (Ponto Naga / Ponto Patah) */}
        <g id="armsAndJewels">
          {/* Graceful Arms Silhouette */}
          <path
            d="M210 435 C 205 470, 218 510, 235 540 C 238 545, 245 542, 244 535 C 235 505, 225 470, 230 435 Z"
            fill="#F5E8E1"
            stroke="#42172F"
            strokeWidth="0.5"
            strokeOpacity="0.35"
          />
          <path
            d="M430 435 C 435 470, 422 510, 405 540 C 402 545, 395 542, 396 535 C 405 505, 415 470, 410 435 Z"
            fill="#F5E8E1"
            stroke="#42172F"
            strokeWidth="0.5"
            strokeOpacity="0.35"
          />

          {/* Left Wrist Golden Bangles (Susun Ponto) */}
          <g transform="translate(230, 510) rotate(-15)">
            <rect width="14" height="3" rx="1.5" fill="url(#champagneGold)" />
            <rect y="4" width="14" height="2" rx="1" fill="url(#champagneGold)" />
            <rect y="7" width="14" height="3" rx="1.5" fill="url(#champagneGold)" />
          </g>

          {/* Right Wrist Golden Bangles */}
          <g transform="translate(396, 510) rotate(15)">
            <rect width="14" height="3" rx="1.5" fill="url(#champagneGold)" />
            <rect y="4" width="14" height="2" rx="1" fill="url(#champagneGold)" />
            <rect y="7" width="14" height="3" rx="1.5" fill="url(#champagneGold)" />
          </g>
        </g>

        {/* F. CHEST & NECK (Haute Couture Slender Proportions) */}
        <g id="neckAndDecollete">
          {/* Slender Graceful Neck */}
          <path
            d="M305 235 C 305 270, 303 290, 298 315 H 342 C 337 290, 335 270, 335 235 Z"
            fill="#FAF2EB"
            stroke="#42172F"
            strokeWidth="0.5"
            strokeOpacity="0.25"
          />

          {/* Delicate Collarbone Line */}
          <path
            d="M285 315 Q 320 326 355 315"
            stroke="#D9A6AE"
            strokeWidth="1"
            strokeOpacity="0.6"
            fill="none"
          />

          {/* GRAND BUGIS ROYAL NECKLACE (Genno / Rante Karro-karro) */}
          <g id="royalNecklace" filter="url(#goldGlow)">
            {/* Choker Collar Tier */}
            <path
              d="M302 278 Q 320 286 338 278"
              stroke="#B99A5B"
              strokeWidth="2.5"
              fill="none"
            />
            {/* Tier 2: Cascading Beads */}
            <path
              d="M294 298 Q 320 314 346 298"
              stroke="#B99A5B"
              strokeWidth="1.8"
              strokeDasharray="3 2"
              fill="none"
            />
            {/* Tier 3: Grand Filigree Pendant Medallion */}
            <path
              d="M284 322 Q 320 348 356 322"
              stroke="#B99A5B"
              strokeWidth="1.2"
              fill="none"
            />
            {/* Center Hanging Medallion Pendant */}
            <g transform="translate(320, 345)">
              <polygon points="0,-8 7,0 0,8 -7,0" fill="url(#champagneGold)" />
              <circle cx="0" cy="13" r="3" fill="url(#champagneGold)" />
              <line x1="0" y1="8" x2="0" y2="10" stroke="#B99A5B" strokeWidth="1" />
            </g>
          </g>
        </g>

        {/* G. HEAD, FACE PROFILE & CHIGNON (Editorial Fashion Sketch Style) */}
        <g id="headAndFace">
          {/* Elegant 3/4 Turn Fashion Jawline & Head */}
          <path
            d="M308 190 C 304 212, 312 232, 320 236 C 328 232, 336 212, 332 190 C 330 168, 310 168, 308 190 Z"
            fill="#FAF2EB"
            stroke="#42172F"
            strokeWidth="0.8"
            strokeOpacity="0.6"
          />

          {/* Delicate Fashion Editorial Features (Minimalist, haute couture) */}
          {/* Eyebrows */}
          <path d="M312 192 Q 317 190 321 192" stroke="#42172F" strokeWidth="1" strokeLinecap="round" />
          <path d="M325 192 Q 329 190 334 192" stroke="#42172F" strokeWidth="1" strokeLinecap="round" />
          {/* Eyelashes / Eyes Closed Serenely */}
          <path d="M313 197 Q 317 200 321 197" stroke="#42172F" strokeWidth="1.2" strokeLinecap="round" fill="none" />
          <path d="M325 197 Q 329 200 333 197" stroke="#42172F" strokeWidth="1.2" strokeLinecap="round" fill="none" />
          {/* Fine Nose Bridge */}
          <path d="M321 198 L 320 208 L 323 210" stroke="#D9A6AE" strokeWidth="0.8" strokeLinecap="round" fill="none" />
          {/* Sculpted Editorial Lips in Plum Rose */}
          <path
            d="M317 217 Q 320 215 323 217 Q 326 215 329 217 Q 323 223 317 217 Z"
            fill="#B36B78"
          />

          {/* Sleek Polished Hair Updo (Sanggul Simpolong Tattong) */}
          <path
            d="M306 195 C 302 165, 315 150, 320 150 C 325 150, 338 165, 334 195 C 330 178, 310 178, 306 195 Z"
            fill="#2A0B1D"
          />
          {/* High Royal Chignon Bun */}
          <ellipse cx="320" cy="142" rx="30" ry="24" fill="#2A0B1D" />

          {/* Pearl Drop Earrings (Bangkarak) */}
          <g id="earrings">
            <circle cx="304" cy="214" r="2.5" fill="url(#champagneGold)" />
            <circle cx="304" cy="222" r="3" fill="#FFFDF9" stroke="#B99A5B" strokeWidth="0.5" />
            <circle cx="336" cy="214" r="2.5" fill="url(#champagneGold)" />
            <circle cx="336" cy="222" r="3" fill="#FFFDF9" stroke="#B99A5B" strokeWidth="0.5" />
          </g>
        </g>

        {/* H. TRADITIONAL BUGIS GOLD HEADPIECE (Saloko / Kembang Goyang) */}
        <g id="kembangGoyang" filter="url(#goldGlow)">
          {/* Curved Golden Crown Diadem Base */}
          <path
            d="M298 158 Q 320 148 342 158"
            stroke="url(#champagneGold)"
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
          />

          {/* Radiating Pinang Goyang / Filigree Blossom Pins */}
          {/* Center Tall Pin */}
          <line x1="320" y1="148" x2="320" y2="92" stroke="#B99A5B" strokeWidth="1.5" />
          <circle cx="320" cy="90" r="5" fill="url(#champagneGold)" />
          <circle cx="320" cy="90" r="2.5" fill="#42172F" />

          {/* Inner Left & Right Pins */}
          <line x1="312" y1="150" x2="304" y2="102" stroke="#B99A5B" strokeWidth="1.2" />
          <circle cx="303" cy="100" r="4" fill="url(#champagneGold)" />
          
          <line x1="328" y1="150" x2="336" y2="102" stroke="#B99A5B" strokeWidth="1.2" />
          <circle cx="337" cy="100" r="4" fill="url(#champagneGold)" />

          {/* Outer Left & Right Pins */}
          <line x1="304" y1="154" x2="288" y2="114" stroke="#B99A5B" strokeWidth="1" />
          <circle cx="286" cy="113" r="3.5" fill="url(#champagneGold)" />

          <line x1="336" y1="154" x2="352" y2="114" stroke="#B99A5B" strokeWidth="1" />
          <circle cx="354" cy="113" r="3.5" fill="url(#champagneGold)" />

          {/* Fanning Filigree Wings */}
          <line x1="298" y1="160" x2="274" y2="132" stroke="#B99A5B" strokeWidth="1" />
          <circle cx="272" cy="130" r="3" fill="url(#champagneGold)" />

          <line x1="342" y1="160" x2="366" y2="132" stroke="#B99A5B" strokeWidth="1" />
          <circle cx="368" cy="130" r="3" fill="url(#champagneGold)" />
        </g>

        {/* ============================================================ */}
        {/* 3. LUXURY EDITORIAL WATERMARKS & GRAPHIC ACCENTS             */}
        {/* ============================================================ */}

        {/* Vertical Editorial Label on Left Side */}
        <text
          x="105"
          y="680"
          transform="rotate(-90 105 680)"
          fill="#42172F"
          fillOpacity="0.4"
          fontFamily="serif"
          fontStyle="italic"
          fontSize="11"
          letterSpacing="0.28em"
        >
          ARAYA HAUTE COUTURE • EDISI NUSANTARA
        </text>

        {/* Subtle Decorative Starbursts / Sparkles */}
        <g fill="#B99A5B" opacity="0.65">
          {/* Top Left Sparkle */}
          <path d="M190 180 Q 190 190 180 190 Q 190 190 190 200 Q 190 190 200 190 Q 190 190 190 180 Z" />
          {/* Top Right Sparkle */}
          <path d="M470 200 Q 470 210 460 210 Q 470 210 470 220 Q 470 210 480 210 Q 470 210 470 200 Z" />
          {/* Bottom Right Floating Star */}
          <path d="M500 580 Q 500 592 488 592 Q 500 592 500 604 Q 500 592 512 592 Q 500 592 500 580 Z" />
        </g>

        {/* Seal of Authenticity (Sulapa Eppa Motif Stamp) */}
        <g transform="translate(490, 720)" opacity="0.55">
          <circle cx="0" cy="0" r="28" stroke="#B99A5B" strokeWidth="0.8" fill="none" />
          <circle cx="0" cy="0" r="24" stroke="#42172F" strokeWidth="0.5" strokeDasharray="2 2" fill="none" />
          <text
            x="0"
            y="-14"
            textAnchor="middle"
            fill="#42172F"
            fontFamily="sans-serif"
            fontSize="5"
            letterSpacing="0.18em"
            fontWeight="bold"
          >
            ARAYA OFFICIAL
          </text>
          <path
            d="M0 -6 L4 -2 L8 -2 L4 2 L6 7 L0 4 L-6 7 L-4 2 L-8 -2 L-4 -2 Z"
            fill="#B99A5B"
          />
          <text
            x="0"
            y="17"
            textAnchor="middle"
            fill="#42172F"
            fontFamily="sans-serif"
            fontSize="4.5"
            letterSpacing="0.14em"
          >
            MAKASSAR
          </text>
        </g>
      </svg>
    </div>
  );
}
