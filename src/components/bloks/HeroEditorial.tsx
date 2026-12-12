"use client";

import type { HeroEditorialBlok, Locale } from "@/domain/storyblokTypes";
import { CmsImage } from "@/components/shared/CmsImage";
import { ChevronRight } from "lucide-react";

interface HeroEditorialProps {
  blok: HeroEditorialBlok;
  locale: Locale;
}

const KEYNOTE_CHIPS = [
  { de: "6,3″ LTPO 120 Hz", en: "6.3″ LTPO 120 Hz" },
  { de: "M4 Neural · 3 nm", en: "M4 Neural · 3 nm" },
  { de: "Grade-5 Titan", en: "Grade 5 Titanium" },
  { de: "USB4 · 40 Gbit/s", en: "USB4 · 40 Gbps" },
] as const;

export function HeroEditorial({ blok, locale }: HeroEditorialProps) {
  const isObsidian = blok.surfaceTheme === "obsidian";

  const scrollToTarget = (e: React.MouseEvent, href: string) => {
    if (href.startsWith("#")) {
      e.preventDefault();
      e.stopPropagation();
      const target = document.getElementById(href.slice(1));
      target?.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section
      id="overview"
      className={`relative overflow-hidden pt-8 @lg:pt-12 @4xl:pt-16 pb-8 @lg:pb-12 @4xl:pb-16 px-4 @lg:px-8 @4xl:px-10 transition-colors ${
        isObsidian ? "bg-[#000000] text-[#F5F5F7]" : "bg-[#F5F5F7] text-[#1D1D1F]"
      }`}
    >
      {/* Subtle Apple Keynote Ambient Specular Spotlight */}
      {isObsidian && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[780px] h-[360px] rounded-full opacity-25 blur-[110px]"
          style={{
            background:
              "radial-gradient(circle, rgba(196,188,176,0.45) 0%, rgba(41,151,255,0.22) 45%, rgba(0,0,0,0) 75%)",
          }}
        />
      )}

      <div className="max-w-[980px] mx-auto text-center space-y-2.5 @lg:space-y-4 relative z-10">
        <div
          className={`text-[11px] @lg:text-[12px] font-semibold tracking-[0.08em] uppercase ${
            isObsidian ? "text-[#F56300]" : "text-[#B64400]"
          }`}
        >
          {blok.eyebrow[locale]}
        </div>

        <h1
          className={`font-editorial text-[34px] @lg:text-[48px] @4xl:text-[74px] font-semibold leading-[1.04] tracking-[-0.035em] ${
            isObsidian
              ? "bg-gradient-to-b from-white via-[#F5F5F7] to-[#98989D] bg-clip-text text-transparent"
              : "text-[#1D1D1F]"
          }`}
        >
          {blok.headline[locale]}
        </h1>

        <p
          className={`max-w-2xl mx-auto text-[15px] @lg:text-[18px] @4xl:text-[22px] leading-[1.35] font-normal tracking-[-0.012em] ${
            isObsidian ? "text-[#A1A1A6]" : "text-[#424245]"
          }`}
        >
          {blok.subcopy[locale]}
        </p>

        <div className="pt-2.5 flex flex-wrap items-center justify-center gap-3">
          <a
            href={blok.ctaHref}
            onClick={(e) => scrollToTarget(e, blok.ctaHref)}
            className="bw-btn inline-flex items-center justify-center rounded-full bg-[#0071E3] hover:bg-[#0077ED] text-white px-5 @lg:px-6 py-2 @lg:py-2.5 text-[13.5px] @lg:text-[15px] font-medium tracking-[-0.01em] shadow-[0_8px_24px_-8px_rgba(0,113,227,0.65)]"
          >
            {blok.ctaLabel[locale]}
          </a>

          <a
            href="#before-after"
            onClick={(e) => scrollToTarget(e, "#before-after")}
            className={`bw-btn inline-flex items-center gap-1 rounded-full border px-4 @lg:px-5 py-2 @lg:py-2.5 text-[13.5px] @lg:text-[15px] font-medium tracking-[-0.01em] ${
              isObsidian
                ? "border-[#2997FF]/55 text-[#2997FF] hover:bg-[#2997FF]/12"
                : "border-[#0071E3] text-[#0071E3] hover:bg-[#0071E3]/8"
            }`}
          >
            <span>{locale === "de" ? "Konfigurieren" : "Configure"}</span>
            <ChevronRight className="w-4 h-4" />
          </a>
        </div>

        {/* Micro-Spec Engineering Ribbon */}
        <div className="pt-2 flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
          {KEYNOTE_CHIPS.map((chip) => (
            <span
              key={chip.en}
              className={`font-mono-tech text-[10px] @lg:text-[10.5px] tracking-wide ${
                isObsidian ? "text-[#86868B]" : "text-[#6E6E73]"
              }`}
            >
              {chip[locale]}
            </span>
          ))}
        </div>
      </div>

      {/* Seamless Floating Product Stage */}
      <div className="max-w-[840px] mx-auto mt-6 @lg:mt-9 relative group">
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute -inset-x-10 bottom-0 h-36 blur-3xl opacity-50 ${
            isObsidian
              ? "bg-radial from-white/14 via-transparent to-transparent"
              : "bg-radial from-black/8 via-transparent to-transparent"
          }`}
        />
        <div className="relative mx-auto overflow-hidden rounded-[28px]">
          <CmsImage
            src={blok.coverImage}
            alt={blok.coverAlt[locale]}
            className="w-full max-h-[510px] object-cover object-center block mx-auto transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.018]"
          />
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t ${
              isObsidian
                ? "from-[#000000] via-[#000000]/50"
                : "from-[#F5F5F7] via-[#F5F5F7]/45"
            } to-transparent`}
          />
        </div>
      </div>
    </section>
  );
}
