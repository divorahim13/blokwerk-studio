"use client";

import Link from "next/link";
import type { Locale, SbBlokData } from "@/domain/storyblokTypes";
import { getStoryblokBridgeAttributes } from "@/lib/storyblokAdapter";
import { BeforeAfter } from "@/components/bloks/BeforeAfter";
import { CtaBanner } from "@/components/bloks/CtaBanner";
import { EditorialGrid } from "@/components/bloks/EditorialGrid";
import { FaqAccordion } from "@/components/bloks/FaqAccordion";
import { HeroEditorial } from "@/components/bloks/HeroEditorial";
import { KpiStrip } from "@/components/bloks/KpiStrip";

interface BlokRendererProps {
  bloks: ReadonlyArray<SbBlokData>;
  locale: Locale;
  overlayEnabled: boolean;
  xrayMode?: boolean;
  selectedBlokUid: string | null;
  onSelectBlok: (uid: string) => void;
}

export function BlokRenderer({
  bloks,
  locale,
  overlayEnabled,
  xrayMode = false,
  selectedBlokUid,
  onSelectBlok,
}: BlokRendererProps) {
  const renderSection = (blok: SbBlokData) => {
    switch (blok.component) {
      case "hero_editorial":
        return <HeroEditorial blok={blok} locale={locale} />;
      case "kpi_strip":
        return <KpiStrip blok={blok} locale={locale} />;
      case "before_after_showcase":
        return <BeforeAfter blok={blok} locale={locale} />;
      case "editorial_grid":
        return <EditorialGrid blok={blok} locale={locale} />;
      case "faq_accordion":
        return <FaqAccordion blok={blok} locale={locale} />;
      case "cta_banner":
        return <CtaBanner blok={blok} locale={locale} />;
    }
  };

  return (
    <div data-testid="dynamic-section-renderer" className="@container w-full">
      {bloks
        .filter((b) => !b.hidden)
        .map((blok, idx) => {
          const isSelected = overlayEnabled && selectedBlokUid === blok._uid;
          const bridgeAttrs = getStoryblokBridgeAttributes(
            blok,
            overlayEnabled || xrayMode,
          );
          return (
            <div
              key={blok._uid}
              {...bridgeAttrs}
              data-testid={`rendered-blok-${blok._uid}`}
              onClick={() => {
                if (overlayEnabled) onSelectBlok(blok._uid);
              }}
              className={`relative group/blok ${overlayEnabled ? "cursor-pointer" : ""}`}
            >
              {renderSection(blok)}

              {/* Visual Editor Click-to-Edit Overlay (/admin) */}
              {overlayEnabled && (
                <div
                  className={`pointer-events-none absolute inset-0 border-2 transition-opacity ${
                    isSelected
                      ? "border-[#00B3B0] opacity-100"
                      : "border-[#00B3B0]/65 opacity-0 group-hover/blok:opacity-100"
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5 bg-[#00B3B0] text-white font-mono-tech text-[10px] font-semibold px-2 py-0.5 shadow-xs">
                    <span>{blok.component}</span>
                    <span className="opacity-75">· {blok._uid}</span>
                  </span>
                </div>
              )}

              {/* Public Technical Interviewer CMS X-Ray Overlay (OFF by default) */}
              {!overlayEnabled && xrayMode && (
                <div
                  data-testid={`xray-overlay-${blok._uid}`}
                  className="pointer-events-none absolute inset-0 border border-dashed border-[#2997FF]/75 z-20"
                >
                  <div className="pointer-events-auto absolute top-3 left-3 inline-flex items-center gap-2 rounded-full bg-[#0D0D10]/90 backdrop-blur-md text-white border border-[#2997FF]/50 px-3 py-1 font-mono-tech text-[10px] shadow-lg">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#4DE8E4]" />
                    <span className="text-[#2997FF] font-semibold">
                      #{idx + 1} {blok.component}
                    </span>
                    <span className="text-white/60">_uid:{blok._uid}</span>
                    <Link
                      href="/admin"
                      className="ml-1 rounded-full bg-[#0071E3] hover:bg-[#0077ED] text-white px-2 py-0.5 text-[9.5px] font-sans font-medium"
                    >
                      Edit →
                    </Link>
                  </div>
                </div>
              )}
            </div>
          );
        })}
    </div>
  );
}
