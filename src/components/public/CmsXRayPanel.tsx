"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { evaluateSeoAndQualityBudget } from "@/domain/cmsEngine";
import type { Locale, SbDeliveryResponse, SbStoryData } from "@/domain/storyblokTypes";
import {
  ArrowUpRight,
  Check,
  Code2,
  Copy,
  Layers,
  Sparkles,
  X,
} from "lucide-react";

interface CmsXRayPanelProps {
  story: SbStoryData;
  cv: number;
  locale: Locale;
  xrayEnabled: boolean;
  onToggleXray: () => void;
}

export function CmsXRayPanel({
  story,
  cv,
  locale,
  xrayEnabled,
  onToggleXray,
}: CmsXRayPanelProps) {
  const [livePayload, setLivePayload] = useState<SbDeliveryResponse | null>(null);
  const [latencyMs, setLatencyMs] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);

  const audit = evaluateSeoAndQualityBudget(story, locale);

  useEffect(() => {
    if (!xrayEnabled) return;
    let active = true;
    const fetchLiveApi = async () => {
      const t0 = performance.now();
      try {
        const res = await fetch(
          `/api/cdn/stories/${story.full_slug}?version=published&language=${locale}`,
        );
        if (!active || !res.ok) return;
        const data = (await res.json()) as SbDeliveryResponse;
        setLivePayload(data);
        setLatencyMs(Math.max(1, Math.round(performance.now() - t0)));
      } catch {
        // Keep seeded story snapshot
      }
    };
    void fetchLiveApi();
    return () => {
      active = false;
    };
  }, [xrayEnabled, story.full_slug, locale]);

  const jsonPreview = JSON.stringify(
    livePayload ?? {
      story: {
        full_slug: story.full_slug,
        content: {
          component: story.content.component,
          bloks_count: story.content.body.length,
          body: story.content.body.map((b) => ({
            _uid: b._uid,
            component: b.component,
          })),
        },
      },
      cv,
      version: "published",
      cacheStatus: "CDN_HIT",
    },
    null,
    2,
  );

  const handleCopy = () => {
    void navigator.clipboard?.writeText(jsonPreview).catch(() => undefined);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <>
      {/* Subtle Non-Intrusive Floating Trigger Pill (OFF by default -> Pure Storefront) */}
      <div className="fixed bottom-4 right-4 z-40">
        <button
          type="button"
          data-testid="toggle-cms-xray"
          onClick={onToggleXray}
          className={`bw-btn inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-[11.5px] font-medium shadow-[0_12px_32px_-8px_rgba(0,0,0,0.35)] border backdrop-blur-xl cursor-pointer ${
            xrayEnabled
              ? "bg-[#0071E3] text-white border-[#2997FF]/60"
              : "bg-[#1D1D1F]/90 hover:bg-black text-[#F5F5F7] border-white/15"
          }`}
        >
          <Code2 className="w-3.5 h-3.5 text-[#2997FF] shrink-0" />
          <span>{xrayEnabled ? "CMS X-Ray: ON" : "CMS X-Ray"}</span>
          <span className="hidden sm:inline font-mono-tech text-[10px] opacity-70">
            Storyblok v2
          </span>
        </button>
      </div>

      {/* Live Headless Architecture Inspector Panel when X-Ray is ON */}
      {xrayEnabled && (
        <aside
          data-testid="cms-xray-drawer"
          className="fixed bottom-16 right-4 z-40 w-[calc(100vw-2rem)] max-w-[440px] rounded-[22px] bg-[#0D0D10]/95 backdrop-blur-2xl text-[#F5F5F7] border border-white/12 shadow-[0_24px_64px_-16px_rgba(0,0,0,0.65)] overflow-hidden"
        >
          <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Sparkles className="w-4 h-4 text-[#2997FF] shrink-0" />
              <div className="min-w-0">
                <div className="text-[12px] font-semibold leading-tight truncate">
                  BlokWerk Headless X-Ray · /{story.full_slug}
                </div>
                <div className="font-mono-tech text-[10px] text-[#A1A1A6] truncate">
                  GET /api/cdn/stories/{story.full_slug}?version=published&amp;cv={cv}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onToggleXray}
              aria-label="Close CMS X-Ray"
              className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="p-4 space-y-3.5">
            {/* Live Engineering Telemetry */}
            <div className="grid grid-cols-3 gap-2 font-mono-tech">
              <div className="rounded-xl bg-white/[0.06] border border-white/8 p-2.5">
                <div className="text-[9.5px] uppercase text-[#86868B]">Bloks</div>
                <div className="text-[14px] font-semibold text-white mt-0.5 flex items-center gap-1">
                  <Layers className="w-3 h-3 text-[#2997FF]" />
                  <span>{audit.visibleBloksCount}</span>
                </div>
              </div>
              <div className="rounded-xl bg-white/[0.06] border border-white/8 p-2.5">
                <div className="text-[9.5px] uppercase text-[#86868B]">Payload</div>
                <div className="text-[14px] font-semibold text-white mt-0.5">
                  {audit.payloadKb} KB
                </div>
              </div>
              <div className="rounded-xl bg-white/[0.06] border border-white/8 p-2.5">
                <div className="text-[9.5px] uppercase text-[#86868B]">
                  {latencyMs !== null ? "API RTT" : "SEO Score"}
                </div>
                <div className="text-[14px] font-semibold text-[#4DE8E4] mt-0.5">
                  {latencyMs !== null ? `${latencyMs} ms` : `${audit.lighthouseReadinessScore}/100`}
                </div>
              </div>
            </div>

            {/* Live Storyblok v2 JSON Payload Preview */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-mono-tech text-[10px] uppercase tracking-wider text-[#A1A1A6]">
                  Live Delivery JSON ({livePayload?.cacheStatus ?? "CDN_HIT"})
                </span>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1 font-mono-tech text-[10px] text-[#2997FF] hover:underline cursor-pointer"
                >
                  {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  <span>{copied ? "Kopiert" : "Copy JSON"}</span>
                </button>
              </div>
              <pre className="max-h-44 overflow-auto rounded-xl bg-black/70 border border-white/10 p-3 font-mono-tech text-[10.5px] leading-relaxed text-[#D1D1D6]">
                {jsonPreview}
              </pre>
            </div>

            {/* Direct CTA to Studio Visual Editor */}
            <div className="flex items-center justify-between gap-2 pt-1">
              <span className="text-[11px] text-[#A1A1A6]">
                {locale === "de"
                  ? "Alle Sektionen oben sind live editierbare Storyblok-Bloks."
                  : "Every highlighted section maps to a typed Storyblok Blok."}
              </span>
              <Link
                href="/admin"
                className="bw-btn shrink-0 inline-flex items-center gap-1 rounded-full bg-[#0071E3] hover:bg-[#0077ED] text-white px-3.5 py-1.5 text-[11.5px] font-medium"
              >
                <span>/admin</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </aside>
      )}
    </>
  );
}
