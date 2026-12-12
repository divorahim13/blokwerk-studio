"use client";

import { useEffect, useState } from "react";
import type { KpiStripBlok, Locale } from "@/domain/storyblokTypes";
import { ScrollReveal } from "@/components/public/ScrollReveal";
import { Cpu, Layers, Pause, Play, Zap } from "lucide-react";

interface KpiStripProps {
  blok: KpiStripBlok;
  locale: Locale;
}

const KEYNOTE_CHAPTERS = [
  {
    id: "silicon",
    tagDe: "M4 NEURAL SILICON",
    tagEn: "M4 NEURAL SILICON",
    titleDe: "Lokale Intelligenz in 3-Nanometer-Architektur.",
    titleEn: "On-device intelligence forged in 3-nanometer silicon.",
    subDe: "16-Core Neural Engine mit 0,4 ms Inferenz-Latenz und Hardware-Raytracing für Studio-Workflows.",
    subEn: "16-core Neural Engine delivering 0.4 ms inference latency and hardware ray tracing.",
    stat: "42 TOPS",
    image: "/assets/modul-chip-m4.jpg",
    darkStage: true,
  },
  {
    id: "titanium",
    tagDe: "GRADE-5 TITAN & SAPHIR",
    tagEn: "GRADE 5 TITANIUM & SAPPHIRE",
    titleDe: "Fünfachsig CNC-gefräst. Auf Mikrometer kalibriert.",
    titleEn: "Five-axis CNC milled. Calibrated to the micron.",
    subDe: "Ultraleichtes 178-g-Gehäuse mit optischem Saphirglas-Kameraring und akustischen Mikrobohrungen.",
    subEn: "Featherweight 178 g enclosure sealed with an optical sapphire lens bezel and precision acoustics.",
    stat: "178 g · IP68",
    image: "/assets/modul-hardware-macro.jpg",
    darkStage: true,
  },
  {
    id: "display",
    tagDe: "CERAMIC-SHIELD LTPO OLED",
    tagEn: "CERAMIC-SHIELD LTPO OLED",
    titleDe: "2.400 Nits Spitzenhelligkeit. 1 bis 120 Hz adaptiv.",
    titleEn: "2,400 nits peak brightness. Adaptive 1 to 120 Hz.",
    subDe: "Entspiegeltes Frontglas mit werkskalibrierter 100 % DCI-P3 Farbtreue unter Delta-E < 0,8.",
    subEn: "Anti-reflective ceramic front glass calibrated at the factory to Delta-E < 0.8 DCI-P3.",
    stat: "ΔE < 0.8",
    image: "/assets/modul-pro-graphite.jpg",
    darkStage: false,
  },
  {
    id: "acoustics",
    tagDe: "MODUL STUDIO H1 AKUSTIK",
    tagEn: "MODUL STUDIO H1 ACOUSTICS",
    titleDe: "Verlustfreier Studioklang in eloxiertem Aluminium.",
    titleEn: "Lossless studio sound wrapped in anodized aluminum.",
    subDe: "40-mm-Planar-Treiber, 48 dB hybrides ANC und direkte 24-Bit/96-kHz USB-C-Koppelung mit S1 Pro.",
    subEn: "40 mm planar drivers, 48 dB adaptive ANC, and native 24-bit/96 kHz USB-C pairing with S1 Pro.",
    stat: "24-Bit / 96 kHz",
    image: "/assets/modul-headphones.jpg",
    darkStage: false,
  },
] as const;

export function KpiStrip({ blok, locale }: KpiStripProps) {
  const icons = [Cpu, Layers, Zap] as const;
  const [chapterIdx, setChapterIdx] = useState(0);
  const [autoPlay, setAutoPlay] = useState(false);

  useEffect(() => {
    if (!autoPlay) return;
    const id = window.setInterval(() => {
      setChapterIdx((prev) => (prev + 1) % KEYNOTE_CHAPTERS.length);
    }, 4200);
    return () => window.clearInterval(id);
  }, [autoPlay]);

  const activeChapter = KEYNOTE_CHAPTERS[chapterIdx] ?? KEYNOTE_CHAPTERS[0];

  return (
    <section
      id="highlights"
      className="px-5 sm:px-10 py-14 sm:py-20 bg-[#FFFFFF] text-[#1D1D1F]"
    >
      <div className="max-w-[1120px] mx-auto space-y-10 sm:space-y-12">
        <ScrollReveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <div className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#0071E3]">
                {locale === "de" ? "DIE HIGHLIGHTS" : "THE HIGHLIGHTS"}
              </div>
              <h2 className="font-editorial text-[32px] sm:text-[46px] font-semibold leading-[1.06] tracking-[-0.032em] text-[#1D1D1F]">
                {blok.sectionTitle[locale]}
              </h2>
            </div>

            {/* Interactive Keynote Chapter Controls */}
            <div className="inline-flex items-center gap-2 self-start md:self-auto">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#F5F5F7] border border-black/[0.06] px-3 py-2">
                {KEYNOTE_CHAPTERS.map((chap, idx) => {
                  const isActive = idx === chapterIdx;
                  return (
                    <button
                      key={chap.id}
                      type="button"
                      data-testid={`highlight-dot-${chap.id}`}
                      aria-label={locale === "de" ? chap.tagDe : chap.tagEn}
                      onClick={(e) => {
                        e.stopPropagation();
                        setChapterIdx(idx);
                      }}
                      className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                        isActive
                          ? "w-7 bg-[#1D1D1F]"
                          : "w-2 bg-[#1D1D1F]/25 hover:bg-[#1D1D1F]/55"
                      }`}
                    />
                  );
                })}
              </div>

              <button
                type="button"
                aria-label={autoPlay ? "Diashow pausieren" : "Diashow abspielen"}
                onClick={(e) => {
                  e.stopPropagation();
                  setAutoPlay((v) => !v);
                }}
                className="w-9 h-9 rounded-full bg-[#F5F5F7] hover:bg-[#E8E8ED] border border-black/[0.06] flex items-center justify-center text-[#1D1D1F] cursor-pointer"
              >
                {autoPlay ? (
                  <Pause className="w-3.5 h-3.5" />
                ) : (
                  <Play className="w-3.5 h-3.5 ml-0.5" />
                )}
              </button>
            </div>
          </div>
        </ScrollReveal>

        {/* Apple Keynote Full-Stage Chapter Showcase */}
        <ScrollReveal>
          <div
            data-testid="keynote-highlight-stage"
            className={`rounded-[32px] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-center transition-colors duration-500 shadow-[0_24px_64px_-28px_rgba(0,0,0,0.35)] ${
              activeChapter.darkStage
                ? "bg-[#09090B] text-[#F5F5F7]"
                : "bg-[#F5F5F7] text-[#1D1D1F] border border-black/[0.06]"
            }`}
          >
            <div className="lg:col-span-5 p-7 sm:p-10 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`font-mono-tech text-[10.5px] font-semibold uppercase tracking-[0.1em] ${
                    activeChapter.darkStage ? "text-[#2997FF]" : "text-[#0071E3]"
                  }`}
                >
                  {locale === "de" ? activeChapter.tagDe : activeChapter.tagEn}
                </span>
                <span
                  className={`font-mono-tech text-[11px] font-semibold rounded-full px-2.5 py-0.5 ${
                    activeChapter.darkStage
                      ? "bg-white/10 text-white"
                      : "bg-black/[0.06] text-[#1D1D1F]"
                  }`}
                >
                  {activeChapter.stat}
                </span>
              </div>

              <h3 className="font-editorial text-[26px] sm:text-[34px] font-semibold leading-[1.1] tracking-[-0.028em]">
                {locale === "de" ? activeChapter.titleDe : activeChapter.titleEn}
              </h3>

              <p
                className={`text-[14.5px] sm:text-[15.5px] leading-relaxed ${
                  activeChapter.darkStage ? "text-[#A1A1A6]" : "text-[#6E6E73]"
                }`}
              >
                {locale === "de" ? activeChapter.subDe : activeChapter.subEn}
              </p>

              {/* Quick Chapter Switch Pills */}
              <div className="pt-2 flex flex-wrap gap-1.5">
                {KEYNOTE_CHAPTERS.map((chap, idx) => {
                  const active = idx === chapterIdx;
                  return (
                    <button
                      key={chap.id}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setChapterIdx(idx);
                      }}
                      className={`rounded-full px-3 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                        active
                          ? activeChapter.darkStage
                            ? "bg-white text-[#1D1D1F]"
                            : "bg-[#1D1D1F] text-white"
                          : activeChapter.darkStage
                            ? "bg-white/8 text-[#A1A1A6] hover:text-white"
                            : "bg-black/[0.05] text-[#6E6E73] hover:text-[#1D1D1F]"
                      }`}
                    >
                      0{idx + 1} · {chap.id === "silicon" ? "M4 Chip" : chap.id === "titanium" ? "Titan" : chap.id === "display" ? "OLED" : "Audio"}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-7 relative overflow-hidden aspect-[16/10] sm:aspect-[16/9]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                key={activeChapter.image}
                src={activeChapter.image}
                alt={locale === "de" ? activeChapter.titleDe : activeChapter.titleEn}
                className="w-full h-full object-cover object-center bw-fade-in block"
              />
            </div>
          </div>
        </ScrollReveal>

        {/* Asymmetric CMS-Driven Pro Bento Spec Matrix */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-5">
          {blok.metrics.map((metric, index) => {
            const isHeroTile = index === 0;
            const IconComp = icons[index % icons.length]!;
            return (
              <ScrollReveal
                key={metric._uid}
                delayMs={index * 70}
                className={isHeroTile ? "md:col-span-6" : "md:col-span-3"}
              >
                <div
                  className={`h-full rounded-[28px] p-7 sm:p-8 flex flex-col justify-between min-h-[210px] transition-transform duration-300 hover:-translate-y-0.5 ${
                    isHeroTile
                      ? "bg-[#101012] text-[#F5F5F7] shadow-[0_24px_60px_-24px_rgba(0,0,0,0.45)]"
                      : "bg-[#F5F5F7] text-[#1D1D1F] border border-black/[0.04]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span
                      className={`w-9 h-9 rounded-full flex items-center justify-center ${
                        isHeroTile
                          ? "bg-white/10 text-[#2997FF]"
                          : "bg-white text-[#1D1D1F] shadow-2xs"
                      }`}
                    >
                      <IconComp className="w-4 h-4" />
                    </span>
                    <span
                      className={`font-mono-tech text-[10.5px] uppercase tracking-wider ${
                        isHeroTile ? "text-white/50" : "text-[#6E6E73]"
                      }`}
                    >
                      0{index + 1} · CMS SPEC
                    </span>
                  </div>

                  <div className="space-y-1.5 pt-6">
                    <div
                      className={`font-editorial text-[38px] sm:text-[44px] font-semibold leading-none tracking-[-0.035em] ${
                        isHeroTile
                          ? "bg-gradient-to-r from-white via-[#E5E5EA] to-[#98989D] bg-clip-text text-transparent"
                          : "text-[#1D1D1F]"
                      }`}
                    >
                      {metric.value}
                    </div>
                    <div
                      className={`text-[15px] font-semibold leading-snug ${
                        isHeroTile ? "text-[#F5F5F7]" : "text-[#1D1D1F]"
                      }`}
                    >
                      {metric.label[locale]}
                    </div>
                    <div
                      className={`text-[12.5px] ${
                        isHeroTile ? "text-[#A1A1A6]" : "text-[#6E6E73]"
                      }`}
                    >
                      {metric.footnote[locale]}
                    </div>
                  </div>
                </div>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
