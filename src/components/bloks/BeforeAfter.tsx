"use client";

import { useState } from "react";
import type { BeforeAfterShowcaseBlok, Locale } from "@/domain/storyblokTypes";
import { ScrollReveal } from "@/components/public/ScrollReveal";
import { useStoreBagOptional } from "@/components/public/StoreBagContext";
import { CmsImage } from "@/components/shared/CmsImage";
import {
  Check,
  MoveHorizontal,
  Repeat2,
  ShieldCheck,
  ShoppingBag,
  Truck,
  ZoomIn,
  ZoomOut,
} from "lucide-react";

interface BeforeAfterProps {
  blok: BeforeAfterShowcaseBlok;
  locale: Locale;
}

const STORAGE_TIERS = [
  { id: "256", label: "256 GB", priceEur: 1199 },
  { id: "512", label: "512 GB", priceEur: 1329 },
  { id: "1024", label: "1 TB", priceEur: 1549 },
] as const;

const TRADE_IN_CREDIT_EUR = 280;
const CARE_PLUS_EUR = 199;

export function BeforeAfter({ blok, locale }: BeforeAfterProps) {
  const bag = useStoreBagOptional();
  const [splitPct, setSplitPct] = useState<number>(58);
  const [selectedFinish, setSelectedFinish] = useState<"titanium" | "obsidian">("titanium");
  const [storageId, setStorageId] = useState<(typeof STORAGE_TIERS)[number]["id"]>("512");
  const [tradeInActive, setTradeInActive] = useState<boolean>(false);
  const [carePlusActive, setCarePlusActive] = useState<boolean>(false);
  const [zoomInspect, setZoomInspect] = useState<boolean>(false);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const activeTier =
    STORAGE_TIERS.find((t) => t.id === storageId) ?? STORAGE_TIERS[1];

  const finalPriceEur =
    activeTier.priceEur -
    (tradeInActive ? TRADE_IN_CREDIT_EUR : 0) +
    (carePlusActive ? CARE_PLUS_EUR : 0);

  const monthlyFormatted = (finalPriceEur / 24).toFixed(2).replace(".", ",");

  const handleFinishPick = (finish: "titanium" | "obsidian") => {
    setSelectedFinish(finish);
    setSplitPct(finish === "titanium" ? 88 : 12);
  };

  const handleAddToBag = (e: React.MouseEvent) => {
    e.stopPropagation();
    const finishName =
      selectedFinish === "titanium"
        ? blok.beforeLabel[locale]
        : blok.afterLabel[locale];
    const image =
      selectedFinish === "titanium" ? blok.beforeImage : blok.afterImage;

    const extras: string[] = [activeTier.label];
    if (tradeInActive) extras.push("Trade-In (-280 €)");
    if (carePlusActive) extras.push("Care+ 3J");

    bag?.addItem({
      sku: `modul-s1-pro-${selectedFinish}-${activeTier.id}-${tradeInActive ? "ti" : "no"}-${carePlusActive ? "cp" : "no"}`,
      name: "MODUL S1 Pro",
      variantLabel: `${finishName} · ${extras.join(" · ")}`,
      unitPriceEur: finalPriceEur,
      image,
    });
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1800);
  };

  return (
    <section
      id="before-after"
      className="px-4 @lg:px-8 @4xl:px-10 py-10 @lg:py-14 @4xl:py-20 bg-[#F5F5F7] text-[#1D1D1F]"
    >
      <div className="max-w-[1120px] mx-auto space-y-8 @lg:space-y-10">
        <ScrollReveal>
          <div className="text-center max-w-3xl mx-auto space-y-2.5">
            <div className="text-[11px] @lg:text-[12px] font-semibold uppercase tracking-[0.08em] text-[#0071E3]">
              {blok.eyebrow[locale]}
            </div>
            <h2 className="font-editorial text-[28px] @lg:text-[38px] @4xl:text-[48px] font-semibold leading-[1.08] tracking-[-0.03em] text-[#1D1D1F]">
              {blok.heading[locale]}
            </h2>
            <p className="text-[14.5px] @lg:text-[16px] @4xl:text-[18px] text-[#6E6E73] leading-relaxed">
              {blok.description[locale]}
            </p>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 @4xl:grid-cols-12 gap-6 items-stretch">
          {/* Interactive Finish Scrubber Studio with Detail Zoom */}
          <ScrollReveal className="@4xl:col-span-7 flex flex-col justify-between space-y-4">
            <div className="relative overflow-hidden rounded-[28px] bg-[#000000] select-none aspect-[4/3] shadow-[0_24px_56px_-24px_rgba(0,0,0,0.35)]">
              {/* Obsidian / Front Image */}
              <CmsImage
                src={blok.afterImage}
                alt={blok.afterLabel[locale]}
                className={`absolute inset-0 w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  zoomInspect ? "scale-[1.42]" : "scale-100"
                }`}
              />

              {/* Natural Titanium Clipped Layer */}
              <div
                className="absolute inset-0 overflow-hidden"
                style={{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }}
              >
                <CmsImage
                  src={blok.beforeImage}
                  alt={blok.beforeLabel[locale]}
                  className={`w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    zoomInspect ? "scale-[1.42]" : "scale-100"
                  }`}
                />
              </div>

              {/* Glassmorphic Edge Tags */}
              <span className="pointer-events-none absolute left-4 top-4 rounded-full bg-black/65 backdrop-blur-md text-white px-3 py-1 text-[11px] font-medium tracking-wide">
                {blok.beforeLabel[locale]}
              </span>
              <span className="pointer-events-none absolute right-4 top-4 rounded-full bg-white/85 backdrop-blur-md text-[#1D1D1F] px-3 py-1 text-[11px] font-semibold tracking-wide">
                {blok.afterLabel[locale]}
              </span>

              {/* Handle */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 w-[1.5px] bg-white/85 shadow-[0_0_12px_rgba(0,0,0,0.5)]"
                style={{ left: `${splitPct}%` }}
              >
                <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white text-[#1D1D1F] shadow-lg flex items-center justify-center">
                  <MoveHorizontal className="w-4 h-4" />
                </div>
              </div>

              <input
                type="range"
                min={5}
                max={95}
                value={splitPct}
                aria-label={
                  locale === "de"
                    ? "Hardware-Finish-Vergleichsregler"
                    : "Hardware finish comparison slider"
                }
                onChange={(e) => setSplitPct(Number(e.target.value))}
                className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-10"
              />

              {/* Detail Zoom Toggle Floating Button */}
              <button
                type="button"
                data-testid="config-zoom-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  setZoomInspect((z) => !z);
                }}
                className="absolute bottom-4 right-4 z-20 inline-flex items-center gap-1.5 rounded-full bg-black/75 hover:bg-black/90 backdrop-blur-md text-white border border-white/15 px-3 py-1.5 text-[11px] font-medium cursor-pointer"
              >
                {zoomInspect ? (
                  <>
                    <ZoomOut className="w-3.5 h-3.5" />
                    <span>1× Ansicht</span>
                  </>
                ) : (
                  <>
                    <ZoomIn className="w-3.5 h-3.5" />
                    <span>1,4× Detail-Zoom</span>
                  </>
                )}
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 px-1">
              <span className="font-mono-tech text-[11.5px] text-[#6E6E73]">
                {blok.locationMeta}
              </span>
              <div className="inline-flex rounded-full bg-[#E8E8ED] p-1">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleFinishPick("titanium");
                  }}
                  className={`rounded-full px-3.5 py-1 text-[12px] font-medium transition-all cursor-pointer ${
                    splitPct >= 50
                      ? "bg-white text-[#1D1D1F] shadow-2xs"
                      : "text-[#6E6E73] hover:text-[#1D1D1F]"
                  }`}
                >
                  {locale === "de" ? "Titan Natur" : "Natural Titanium"}
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleFinishPick("obsidian");
                  }}
                  className={`rounded-full px-3.5 py-1 text-[12px] font-medium transition-all cursor-pointer ${
                    splitPct < 50
                      ? "bg-[#1D1D1F] text-white shadow-2xs"
                      : "text-[#6E6E73] hover:text-[#1D1D1F]"
                  }`}
                >
                  {locale === "de" ? "Obsidian Graphit" : "Obsidian Graphite"}
                </button>
              </div>
            </div>
          </ScrollReveal>

          {/* Apple Store Full Configurator Card */}
          <ScrollReveal
            delayMs={80}
            className="@4xl:col-span-5 rounded-[28px] bg-[#FFFFFF] p-6 @lg:p-8 flex flex-col justify-between shadow-[0_14px_40px_-20px_rgba(0,0,0,0.08)] border border-black/[0.04]"
          >
            <div className="space-y-5">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#F56300]">
                  {locale === "de" ? "Sofort lieferbar" : "In Stock · Ships 24h"}
                </span>
                <h3 className="font-editorial text-[26px] font-semibold text-[#1D1D1F] mt-0.5">
                  MODUL S1 Pro {locale === "de" ? "konfigurieren" : "Configurator"}
                </h3>
              </div>

              {/* Finish Swatches */}
              <div className="space-y-2">
                <div className="text-[12.5px] font-semibold text-[#1D1D1F]">
                  Finish —{" "}
                  <span className="font-normal text-[#6E6E73]">
                    {selectedFinish === "titanium"
                      ? locale === "de"
                        ? "Titan Natur (Grade 5)"
                        : "Natural Titanium"
                      : locale === "de"
                        ? "Obsidian Graphit"
                        : "Obsidian Graphite"}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    aria-label="Titan Natur"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleFinishPick("titanium");
                    }}
                    className={`w-8 h-8 rounded-full bg-[#C2BBB0] border border-black/15 cursor-pointer transition-all ${
                      selectedFinish === "titanium"
                        ? "ring-2 ring-[#0071E3] ring-offset-2"
                        : "opacity-80 hover:opacity-100"
                    }`}
                  />
                  <button
                    type="button"
                    aria-label="Obsidian Graphit"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleFinishPick("obsidian");
                    }}
                    className={`w-8 h-8 rounded-full bg-[#1D1D1F] border border-black/20 cursor-pointer transition-all ${
                      selectedFinish === "obsidian"
                        ? "ring-2 ring-[#0071E3] ring-offset-2"
                        : "opacity-80 hover:opacity-100"
                    }`}
                  />
                </div>
              </div>

              {/* Storage Tiers */}
              <div className="space-y-2">
                <div className="text-[12.5px] font-semibold text-[#1D1D1F]">
                  {locale === "de" ? "Speicherkapazität" : "Storage Capacity"}
                </div>
                <div className="grid grid-cols-1 @sm:grid-cols-3 gap-2">
                  {STORAGE_TIERS.map((tier) => {
                    const active = tier.id === storageId;
                    return (
                      <button
                        key={tier.id}
                        type="button"
                        data-testid={`config-tier-${tier.id}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          setStorageId(tier.id);
                        }}
                        className={`rounded-2xl border px-3 py-2.5 text-left transition-all cursor-pointer ${
                          active
                            ? "border-[#0071E3] bg-[#0071E3]/[0.05] ring-1 ring-[#0071E3]"
                            : "border-[#D2D2D7] bg-white hover:border-[#86868B]"
                        }`}
                      >
                        <div className="text-[13.5px] font-semibold text-[#1D1D1F]">
                          {tier.label}
                        </div>
                        <div className="text-[11.5px] text-[#6E6E73] mt-0.5 tabular-nums">
                          {tier.priceEur.toLocaleString("de-DE")} €
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Interactive MODUL Trade-In & Care+ Options */}
              <div className="space-y-2 pt-1">
                <button
                  type="button"
                  data-testid="config-tradein-toggle"
                  onClick={(e) => {
                    e.stopPropagation();
                    setTradeInActive((v) => !v);
                  }}
                  className={`w-full rounded-2xl border px-3.5 py-2.5 flex items-center justify-between gap-2 text-left transition-all cursor-pointer ${
                    tradeInActive
                      ? "border-[#0071E3] bg-[#0071E3]/[0.05]"
                      : "border-[#D2D2D7] hover:border-[#86868B]"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Repeat2 className="w-4 h-4 text-[#0071E3] shrink-0" />
                    <div className="min-w-0">
                      <div className="text-[12.5px] font-semibold text-[#1D1D1F]">
                        MODUL Trade-In
                      </div>
                      <div className="text-[11px] text-[#6E6E73] truncate">
                        {locale === "de"
                          ? "Altgerät anrechnen (-280 € Gutschrift)"
                          : "Apply existing device credit (-€280)"}
                      </div>
                    </div>
                  </div>
                  <span
                    className={`font-mono-tech text-[11px] font-semibold shrink-0 ${
                      tradeInActive ? "text-[#0071E3]" : "text-[#6E6E73]"
                    }`}
                  >
                    {tradeInActive ? "Aktiv" : "-280 €"}
                  </span>
                </button>

                <button
                  type="button"
                  data-testid="config-careplus-toggle"
                  onClick={(e) => {
                    e.stopPropagation();
                    setCarePlusActive((v) => !v);
                  }}
                  className={`w-full rounded-2xl border px-3.5 py-2.5 flex items-center justify-between gap-2 text-left transition-all cursor-pointer ${
                    carePlusActive
                      ? "border-[#0071E3] bg-[#0071E3]/[0.05]"
                      : "border-[#D2D2D7] hover:border-[#86868B]"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <ShieldCheck className="w-4 h-4 text-[#0071E3] shrink-0" />
                    <div className="min-w-0">
                      <div className="text-[12.5px] font-semibold text-[#1D1D1F]">
                        MODUL Care+ (3 Jahre)
                      </div>
                      <div className="text-[11px] text-[#6E6E73] truncate">
                        {locale === "de"
                          ? "Unfall- & Express-Austauschservice"
                          : "Accidental coverage & express swap"}
                      </div>
                    </div>
                  </div>
                  <span
                    className={`font-mono-tech text-[11px] font-semibold shrink-0 ${
                      carePlusActive ? "text-[#0071E3]" : "text-[#6E6E73]"
                    }`}
                  >
                    {carePlusActive ? "Aktiv" : "+199 €"}
                  </span>
                </button>
              </div>
            </div>

            <div className="pt-5 mt-5 border-t border-black/[0.08] space-y-3.5">
              <div className="flex items-baseline justify-between gap-2">
                <span
                  data-testid="configurator-total-price"
                  className="text-[28px] font-semibold tracking-tight text-[#1D1D1F] tabular-nums"
                >
                  {finalPriceEur.toLocaleString("de-DE")} €
                </span>
                <span className="text-[11.5px] text-[#6E6E73]">
                  {locale === "de"
                    ? `oder ${monthlyFormatted} €/Mt. (0 % eff. Zins)`
                    : `or €${monthlyFormatted}/mo (0% APR)`}
                </span>
              </div>

              <button
                type="button"
                data-testid="configurator-add-bag-btn"
                onClick={handleAddToBag}
                className="bw-btn w-full rounded-full bg-[#0071E3] hover:bg-[#0077ED] text-white py-3.5 px-5 text-[15px] font-medium inline-flex items-center justify-center gap-2 cursor-pointer shadow-[0_10px_24px_-10px_rgba(0,113,227,0.65)]"
              >
                {addedFeedback ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>
                      {locale === "de" ? "Im Warenkorb hinzugefügt" : "Added to Bag"}
                    </span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" />
                    <span>
                      {locale === "de" ? "In den Warenkorb" : "Add to Bag"}
                    </span>
                  </>
                )}
              </button>

              <div className="flex items-center justify-center gap-1.5 text-[11.5px] text-[#6E6E73]">
                <Truck className="w-3.5 h-3.5 text-[#1D1D1F]" />
                <span>
                  {locale === "de"
                    ? "Kostenlose Express-Lieferung morgen ab Lager Berlin"
                    : "Free next-day express shipping from Berlin"}
                </span>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
