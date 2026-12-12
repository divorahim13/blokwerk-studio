"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { EditorialGridBlok, Locale } from "@/domain/storyblokTypes";
import { ScrollReveal } from "@/components/public/ScrollReveal";
import { useStoreBagOptional } from "@/components/public/StoreBagContext";
import { CmsImage } from "@/components/shared/CmsImage";
import { ArrowLeftRight, ChevronRight, ShoppingBag, X } from "lucide-react";

interface EditorialGridProps {
  blok: EditorialGridBlok;
  locale: Locale;
}

const COMPARE_MODELS = [
  {
    sku: "compare-s1-pro",
    name: "MODUL S1 Pro",
    subtitleDe: "Ultimative Titanium Performance",
    subtitleEn: "Ultimate Titanium Performance",
    priceEur: 1199,
    image: "/assets/modul-pro-titanium.jpg",
    specs: {
      chip: "M4 Neural (3 nm · 42 TOPS)",
      chassis: "Grade-5 Titan & Saphirglas",
      display: "6,3″ LTPO OLED · 1–120 Hz · 2.400 Nits",
      battery: "Bis zu 38 Std. · 65W USB4",
      weight: "178 g · IP68",
    },
  },
  {
    sku: "compare-s1-obsidian",
    name: "MODUL S1 Obsidian",
    subtitleDe: "Enterprise Security & MDM Edition",
    subtitleEn: "Enterprise Security & MDM Edition",
    priceEur: 999,
    image: "/assets/modul-pro-graphite.jpg",
    specs: {
      chip: "M4 Core + Hardware Enclave",
      chassis: "Obsidian Graphit Aluminium & Ceramic",
      display: "6,3″ LTPO OLED · 1–120 Hz · ΔE < 0,8",
      battery: "Bis zu 34 Std. · 65W USB-C",
      weight: "172 g · IP68",
    },
  },
  {
    sku: "compare-studio-h1",
    name: "MODUL Studio H1",
    subtitleDe: "Referenz-Akustik Over-Ear",
    subtitleEn: "Reference Studio Over-Ear",
    priceEur: 549,
    image: "/assets/modul-headphones.jpg",
    specs: {
      chip: "H1 Dual-DSP Audio Engine",
      chassis: "Eloxiertes Aluminium & Merino",
      display: "40 mm Planar-Treiber · 48 dB ANC",
      battery: "Bis zu 44 Std. · 24-Bit USB-C DAC",
      weight: "312 g · Modulare Polster",
    },
  },
] as const;

function parseEur(raw?: string): number {
  if (!raw) return 1199;
  const digits = raw.replace(/[^\d]/g, "");
  const num = Number(digits);
  return Number.isFinite(num) && num > 0 ? num : 1199;
}

export function EditorialGrid({ blok, locale }: EditorialGridProps) {
  const bag = useStoreBagOptional();
  const [selectedCat, setSelectedCat] = useState<string>("ALL");
  const [compareOpen, setCompareOpen] = useState(false);

  const categories = useMemo(() => {
    const uniq = Array.from(new Set(blok.cards.map((c) => c.category)));
    return ["ALL", ...uniq];
  }, [blok.cards]);

  const visibleCards = useMemo(() => {
    if (selectedCat === "ALL") return blok.cards;
    return blok.cards.filter((c) => c.category === selectedCat);
  }, [blok.cards, selectedCat]);

  return (
    <section
      id="grid"
      className="px-4 @lg:px-8 @4xl:px-10 py-12 @lg:py-16 @4xl:py-20 bg-[#FFFFFF] text-[#1D1D1F]"
    >
      <div className="max-w-[1120px] mx-auto space-y-8 @lg:space-y-10">
        <ScrollReveal>
          <div className="flex flex-col @3xl:flex-row @3xl:items-end justify-between gap-4">
            <div className="space-y-2">
              <h2 className="font-editorial text-[28px] @lg:text-[38px] @4xl:text-[48px] font-semibold leading-[1.08] tracking-[-0.03em] text-[#1D1D1F]">
                {blok.heading[locale]}
              </h2>
              <button
                type="button"
                data-testid="open-compare-modal-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  setCompareOpen(true);
                }}
                className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#0071E3] hover:underline cursor-pointer"
              >
                <ArrowLeftRight className="w-3.5 h-3.5" />
                <span>
                  {locale === "de"
                    ? "Alle Modelle direkt vergleichen"
                    : "Compare all models side-by-side"}
                </span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {blok.enableFilter && (
              <div className="inline-flex flex-wrap items-center gap-1 rounded-full bg-[#F5F5F7] p-1 border border-black/[0.05]">
                {categories.map((cat) => {
                  const active = selectedCat === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedCat(cat);
                      }}
                      className={`bw-btn rounded-full px-4 py-1.5 text-[12.5px] font-medium cursor-pointer ${
                        active
                          ? "bg-[#1D1D1F] text-white shadow-2xs"
                          : "text-[#6E6E73] hover:text-[#1D1D1F]"
                      }`}
                    >
                      {cat === "ALL" ? (locale === "de" ? "Alle" : "All") : cat}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </ScrollReveal>

        <div
          className={`grid grid-cols-1 gap-5 @lg:gap-6 ${
            blok.columns === "3" ? "@3xl:grid-cols-3" : "@2xl:grid-cols-2"
          }`}
        >
          {visibleCards.map((card, index) => {
            const isDarkCard = index === 0 || card.category === "Optik";
            const swatches = card.swatches?.length
              ? card.swatches
              : ["#B8B0A4", "#1D1D1F"];
            const priceLabel = card.priceEur ?? card.year;

            return (
              <ScrollReveal key={card._uid} delayMs={index * 60}>
                <article
                  className={`h-full group rounded-[28px] overflow-hidden flex flex-col justify-between transition-transform duration-300 hover:-translate-y-0.5 ${
                    isDarkCard
                      ? "bg-[#0D0D10] text-[#F5F5F7]"
                      : "bg-[#F5F5F7] text-[#1D1D1F] border border-black/[0.04]"
                  }`}
                >
                  <div className="p-7 sm:p-8 pb-0 space-y-3 text-center">
                    <div
                      className={`text-[11px] font-semibold uppercase tracking-[0.08em] ${
                        isDarkCard ? "text-[#2997FF]" : "text-[#0071E3]"
                      }`}
                    >
                      {card.category}
                    </div>
                    <h3 className="font-editorial text-[26px] sm:text-[30px] font-semibold leading-tight tracking-[-0.025em]">
                      {card.title[locale]}
                    </h3>
                    <p
                      className={`text-[14.5px] leading-relaxed max-w-md mx-auto ${
                        isDarkCard ? "text-[#A1A1A6]" : "text-[#6E6E73]"
                      }`}
                    >
                      {card.excerpt[locale]}
                    </p>

                    {/* Color Swatches */}
                    <div className="flex items-center justify-center gap-2 pt-1">
                      {swatches.map((hex) => (
                        <span
                          key={hex}
                          className="w-3.5 h-3.5 rounded-full border border-black/15"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>

                    {/* Price & Actions */}
                    <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                      <span
                        className={`text-[14px] font-medium tabular-nums ${
                          isDarkCard ? "text-[#F5F5F7]" : "text-[#1D1D1F]"
                        }`}
                      >
                        {card.year}
                      </span>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          bag?.addItem({
                            sku: `card-${card._uid}`,
                            name: card.title[locale],
                            variantLabel: card.category,
                            unitPriceEur: parseEur(priceLabel),
                            image: card.image,
                          });
                        }}
                        className="bw-btn inline-flex items-center gap-1.5 rounded-full bg-[#0071E3] hover:bg-[#0077ED] text-white px-4 py-1.5 text-[12.5px] font-medium cursor-pointer"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>{locale === "de" ? "In den Warenkorb" : "Buy"}</span>
                      </button>

                      <Link
                        href="/tech-specs"
                        onClick={(e) => e.stopPropagation()}
                        className={`inline-flex items-center gap-0.5 text-[12.5px] font-medium hover:underline ${
                          isDarkCard ? "text-[#2997FF]" : "text-[#0071E3]"
                        }`}
                      >
                        <span>Specs</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>

                  {/* Seamless Product Frame */}
                  <div className="mt-6 overflow-hidden">
                    <CmsImage
                      src={card.image}
                      alt={card.imageAlt[locale]}
                      className="w-full aspect-[4/3] object-cover transition-transform duration-500 group-hover:scale-[1.03] block"
                    />
                  </div>
                </article>
              </ScrollReveal>
            );
          })}
        </div>
      </div>

      {/* Apple-Style Side-by-Side Model Comparison Sheet */}
      {compareOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setCompareOpen(false)}
        >
          <div
            data-testid="compare-modal"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-[28px] bg-[#FFFFFF] text-[#1D1D1F] shadow-2xl border border-black/10 p-6 sm:p-8 space-y-6"
          >
            <div className="flex items-start justify-between gap-4 border-b border-black/[0.08] pb-4">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#0071E3]">
                  MODUL® HARDWARE MATRIX
                </div>
                <h3 className="font-editorial text-[26px] sm:text-[32px] font-semibold mt-1">
                  {locale === "de" ? "Modelle im Direktvergleich" : "Compare MODUL Models"}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Vergleich schließen"
                onClick={() => setCompareOpen(false)}
                className="w-9 h-9 rounded-full bg-[#F5F5F7] hover:bg-[#E8E8ED] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {COMPARE_MODELS.map((model) => (
                <div
                  key={model.sku}
                  className="rounded-3xl bg-[#F5F5F7] p-5 flex flex-col justify-between space-y-5 border border-black/[0.04]"
                >
                  <div className="space-y-4">
                    <div className="rounded-2xl overflow-hidden bg-black aspect-[4/3]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={model.image}
                        alt={model.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div>
                      <h4 className="font-editorial text-[20px] font-semibold text-[#1D1D1F]">
                        {model.name}
                      </h4>
                      <p className="text-[12.5px] text-[#6E6E73]">
                        {locale === "de" ? model.subtitleDe : model.subtitleEn}
                      </p>
                      <div className="text-[18px] font-semibold mt-2 tabular-nums">
                        {locale === "de" ? "Ab " : "From "}
                        {model.priceEur.toLocaleString("de-DE")} €
                      </div>
                    </div>

                    <dl className="divide-y divide-black/[0.07] text-[12px]">
                      <div className="py-2">
                        <dt className="text-[#6E6E73]">Chip / Engine</dt>
                        <dd className="font-medium text-[#1D1D1F] mt-0.5">{model.specs.chip}</dd>
                      </div>
                      <div className="py-2">
                        <dt className="text-[#6E6E73]">Material</dt>
                        <dd className="font-medium text-[#1D1D1F] mt-0.5">{model.specs.chassis}</dd>
                      </div>
                      <div className="py-2">
                        <dt className="text-[#6E6E73]">Display / Akustik</dt>
                        <dd className="font-medium text-[#1D1D1F] mt-0.5">{model.specs.display}</dd>
                      </div>
                      <div className="py-2">
                        <dt className="text-[#6E6E73]">Ausdauer</dt>
                        <dd className="font-medium text-[#1D1D1F] mt-0.5">{model.specs.battery}</dd>
                      </div>
                      <div className="py-2">
                        <dt className="text-[#6E6E73]">Gewicht</dt>
                        <dd className="font-medium text-[#1D1D1F] mt-0.5">{model.specs.weight}</dd>
                      </div>
                    </dl>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      bag?.addItem({
                        sku: model.sku,
                        name: model.name,
                        variantLabel: locale === "de" ? model.subtitleDe : model.subtitleEn,
                        unitPriceEur: model.priceEur,
                        image: model.image,
                      });
                      setCompareOpen(false);
                    }}
                    className="bw-btn w-full rounded-full bg-[#0071E3] hover:bg-[#0077ED] text-white py-2.5 text-[13px] font-medium cursor-pointer"
                  >
                    {locale === "de" ? "In den Warenkorb" : "Add to Bag"}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
