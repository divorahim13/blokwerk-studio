"use client";

import { evaluateSeoAndQualityBudget } from "@/domain/cmsEngine";
import type { Locale, SbStoryData } from "@/domain/storyblokTypes";
import { STORYBLOK_RSC_REFERENCE_SNIPPET } from "@/lib/storyblokAdapter";
import { CheckCircle2, Gauge, ShieldCheck, AlertTriangle } from "lucide-react";

interface QualityAuditPanelProps {
  draftStory: SbStoryData;
  locale: Locale;
}

export function QualityAuditPanel({ draftStory, locale }: QualityAuditPanelProps) {
  const report = evaluateSeoAndQualityBudget(draftStory, locale);

  return (
    <div className="bw-fade-in space-y-4">
      <section className="bw-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] pb-3.5">
          <div className="flex items-center gap-2.5">
            <Gauge className="w-4 h-4 text-[#00B3B0]" />
            <div>
              <h2 className="text-[15px] font-bold text-[#161616]">
                {locale === "de"
                  ? "Performance-, SEO- & Barrierefreiheits-Audit"
                  : "Live CMS Payload, SEO & Accessibility Quality Audit"}
              </h2>
              <p className="text-xs text-[#6E6B64]">
                {locale === "de"
                  ? "Echtzeit-Prüfung auf Basis des aktiven Story-JSON"
                  : "Evaluated dynamically against active draft Story JSON"}
              </p>
            </div>
          </div>

          <span className="font-mono-tech text-xs font-bold rounded-full border border-[#00B3B0]/35 bg-[#00B3B0]/10 px-3 py-1 text-[#007B79]">
            QUALITY SCORE: {report.lighthouseReadinessScore} / 100
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="rounded-lg border border-[#E5E7EB] bg-[#F6F7F9] p-3.5 space-y-1">
            <div className="font-mono-tech text-[10px] uppercase text-[#6E6B64]">
              JSON Delivery Payload
            </div>
            <div className="font-mono-tech text-xl font-bold text-[#161616]">
              {report.payloadKb} KB
            </div>
            <div className="text-[11px] text-[#007B79]">Budget &lt; 64 KB (Edge Ready)</div>
          </div>

          <div className="rounded-lg border border-[#E5E7EB] bg-[#F6F7F9] p-3.5 space-y-1">
            <div className="font-mono-tech text-[10px] uppercase text-[#6E6B64]">
              Heading Hierarchy (H1)
            </div>
            <div className="flex items-center gap-1.5 font-mono-tech text-xl font-bold text-[#161616]">
              {report.singleH1Valid ? (
                <CheckCircle2 className="w-4 h-4 text-[#00B3B0]" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-[#D97706]" />
              )}
              <span>{report.h1Count}× H1</span>
            </div>
            <div className="text-[11px] text-[#6E6B64]">
              {report.singleH1Valid ? "Single H1 invariant satisfied" : "Expected exactly 1 hero H1"}
            </div>
          </div>

          <div className="rounded-lg border border-[#E5E7EB] bg-[#F6F7F9] p-3.5 space-y-1">
            <div className="font-mono-tech text-[10px] uppercase text-[#6E6B64]">
              CMS Alt-Text Coverage
            </div>
            <div className="font-mono-tech text-xl font-bold text-[#161616]">
              {report.totalAssetsCount - report.missingAltCount} / {report.totalAssetsCount}
            </div>
            <div className="text-[11px] text-[#007B79]">
              WCAG Contrast: {report.contrastRatioEditorial}
            </div>
          </div>

          <div className="rounded-lg border border-[#E5E7EB] bg-[#F6F7F9] p-3.5 space-y-1">
            <div className="font-mono-tech text-[10px] uppercase text-[#6E6B64]">
              SEO Meta Budget ({locale.toUpperCase()})
            </div>
            <div className="font-mono-tech text-xl font-bold text-[#161616]">
              {report.metaTitleLength} / {report.metaDescLength} ch
            </div>
            <div className="text-[11px] text-[#6E6B64]">
              {report.visibleBloksCount} active / {report.hiddenBloksCount} hidden bloks
            </div>
          </div>
        </div>
      </section>

      {/* Drop-In Official @storyblok/react/rsc Bridge Reference */}
      <section className="bw-card p-5 space-y-3">
        <div className="flex items-center justify-between gap-2 border-b border-[#E5E7EB] pb-2.5">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#00B3B0]" />
            <h3 className="text-sm font-bold text-[#161616]">
              @storyblok/react/rsc Production Space Integration
            </h3>
          </div>
          <span className="font-mono-tech text-[10.5px] rounded border border-[#E5E7EB] bg-[#F6F7F9] px-2 py-0.5 text-[#6E6B64]">
            lib/storyblokAdapter.ts
          </span>
        </div>
        <p className="text-xs text-[#6E6B64]">
          {locale === "de"
            ? "Alle Komponenten-Typen und JSON-Strukturen entsprechen Storyblok Delivery API v2. Durch Hinterlegen von STORYBLOK_PREVIEW_TOKEN verbindet sich das Projekt nahtlos mit einem Live-Storyblok-Space."
            : "All blok JSON structures and component registries adhere to Storyblok Content Delivery API v2. Providing STORYBLOK_PREVIEW_TOKEN connects seamlessly to a live Storyblok space."}
        </p>
        <pre className="rounded-lg border border-[#E5E7EB] bg-[#F6F7F9] p-3.5 font-mono-tech text-[11px] text-[#161616] overflow-x-auto">
          {STORYBLOK_RSC_REFERENCE_SNIPPET}
        </pre>
      </section>
    </div>
  );
}
