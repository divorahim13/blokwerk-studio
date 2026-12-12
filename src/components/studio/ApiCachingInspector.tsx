"use client";

import { useState } from "react";
import { calculateStoryDiff } from "@/domain/cmsEngine";
import type {
  Locale,
  RevalidateLogEntry,
  SbDeliveryResponse,
  SbStoryData,
} from "@/domain/storyblokTypes";
import { RefreshCw, Server, Webhook } from "lucide-react";

interface ApiCachingInspectorProps {
  slug: string;
  locale: Locale;
  draftStory: SbStoryData;
  publishedStory: SbStoryData;
  cv: number;
  logs: ReadonlyArray<RevalidateLogEntry>;
  onWebhookRevalidated: (nextCv: number, logs: RevalidateLogEntry[]) => void;
}

export function ApiCachingInspector({
  slug,
  locale,
  draftStory,
  publishedStory,
  cv,
  logs,
  onWebhookRevalidated,
}: ApiCachingInspectorProps) {
  const [liveDraftResp, setLiveDraftResp] = useState<SbDeliveryResponse | null>(null);
  const [livePubResp, setLivePubResp] = useState<SbDeliveryResponse | null>(null);
  const [fetching, setFetching] = useState(false);
  const [triggeringWebhook, setTriggeringWebhook] = useState(false);
  const [lastLatencyMs, setLastLatencyMs] = useState<number | null>(null);

  const diffs = calculateStoryDiff(draftStory, publishedStory);

  const handleLiveFetch = async () => {
    setFetching(true);
    const t0 = performance.now();
    try {
      const [rDraft, rPub] = await Promise.all([
        fetch(`/api/cdn/stories/${slug}?version=draft&language=${locale}`),
        fetch(`/api/cdn/stories/${slug}?version=published&language=${locale}`),
      ]);
      if (rDraft.ok) {
        setLiveDraftResp((await rDraft.json()) as SbDeliveryResponse);
      }
      if (rPub.ok) {
        setLivePubResp((await rPub.json()) as SbDeliveryResponse);
      }
      setLastLatencyMs(Math.max(1, Math.round(performance.now() - t0)));
    } finally {
      setFetching(false);
    }
  };

  const handleWebhookTrigger = async () => {
    setTriggeringWebhook(true);
    try {
      const res = await fetch("/api/revalidate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_slug: slug,
          story_id: draftStory.id,
          action: "manual",
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          ok: boolean;
          cv: number;
          logs: RevalidateLogEntry[];
        };
        if (data.ok) {
          onWebhookRevalidated(data.cv, data.logs);
        }
      }
    } finally {
      setTriggeringWebhook(false);
    }
  };

  const draftJson = JSON.stringify(liveDraftResp?.story ?? draftStory, null, 2);
  const pubJson = JSON.stringify(livePubResp?.story ?? publishedStory, null, 2);

  return (
    <div className="bw-fade-in space-y-4">
      {/* Top API & Cache Control Strip */}
      <section className="bw-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] pb-3.5">
          <div className="flex items-center gap-2.5">
            <Server className="w-4 h-4 text-[#00B3B0]" />
            <div>
              <h2 className="text-[15px] font-bold text-[#161616]">
                {locale === "de"
                  ? "Storyblok Content Delivery API v2 & On-Demand ISR"
                  : "Content Delivery API v2 & On-Demand Cache Revalidation"}
              </h2>
              <p className="text-xs text-[#6E6B64]">
                GET /api/cdn/stories/{slug}?version=draft|published · Cache Version{" "}
                <span className="font-mono-tech font-semibold text-[#161616]">cv={cv}</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-testid="fetch-cdn-apis-btn"
              disabled={fetching}
              onClick={() => void handleLiveFetch()}
              className="bw-btn inline-flex items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-[#F6F7F9] hover:bg-white px-3 py-1.5 text-xs font-semibold text-[#161616] cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${fetching ? "animate-spin" : ""}`} />
              <span>
                {fetching
                  ? "Fetching..."
                  : locale === "de"
                    ? "Live APIs abfragen"
                    : "Query Live APIs"}
              </span>
            </button>

            <button
              type="button"
              data-testid="trigger-webhook-btn"
              disabled={triggeringWebhook}
              onClick={() => void handleWebhookTrigger()}
              className="bw-btn inline-flex items-center gap-1.5 rounded-lg bg-[#161616] hover:bg-[#2c2c2c] text-white px-3 py-1.5 text-xs font-semibold cursor-pointer"
            >
              <Webhook className="w-3.5 h-3.5 text-[#00B3B0]" />
              <span>POST /api/revalidate</span>
            </button>
          </div>
        </div>

        {/* Live Diff Detector */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-mono-tech text-[11px] font-bold uppercase text-[#161616]">
              Draft vs Published Diff ({diffs.length})
            </span>
            {lastLatencyMs !== null && (
              <span className="font-mono-tech text-[10.5px] text-[#007B79] font-semibold">
                API Roundtrip: {lastLatencyMs}ms
              </span>
            )}
          </div>

          {diffs.length === 0 ? (
            <div className="rounded-lg border border-[#00B3B0]/30 bg-[#00B3B0]/8 px-3.5 py-2.5 text-xs font-medium text-[#007B79]">
              {locale === "de"
                ? "Synchron: Draft API und Published CDN liefern identischen Inhalt (cv=" + cv + ")."
                : "In Sync: Draft API and Published CDN return identical story JSON (cv=" + cv + ")."}
            </div>
          ) : (
            <div className="space-y-1.5">
              {diffs.map((d, i) => (
                <div
                  key={`${d.uid}-${d.fieldPath}-${i}`}
                  className="rounded-lg border border-[#D97706]/35 bg-[#D97706]/8 px-3 py-2 grid grid-cols-1 md:grid-cols-12 gap-2 items-center font-mono-tech text-[11px]"
                >
                  <div className="md:col-span-4 font-semibold text-[#161616]">
                    <span className="uppercase text-[9.5px] rounded bg-[#D97706] text-white px-1.5 py-0.5 mr-2">
                      {d.changeType}
                    </span>
                    {d.fieldPath}
                  </div>
                  <div className="md:col-span-4 text-[#B45309] truncate">
                    Draft: {d.draftSummary}
                  </div>
                  <div className="md:col-span-4 text-[#6E6B64] truncate">
                    Published: {d.publishedSummary}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Side-by-Side JSON Delivery Comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <section className="bw-card p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-mono-tech text-xs font-bold text-[#B45309]">
              GET ?version=draft (DRAFT_BYPASS)
            </span>
            <span className="font-mono-tech text-[10px] rounded border border-[#D97706]/35 bg-[#D97706]/10 px-2 py-0.5 text-[#B45309]">
              no-store
            </span>
          </div>
          <pre
            data-testid="api-draft-json"
            className="rounded-lg border border-[#E5E7EB] bg-[#F6F7F9] p-3 font-mono-tech text-[10.5px] text-[#161616] overflow-auto max-h-[340px]"
          >
            {draftJson}
          </pre>
        </section>

        <section className="bw-card p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-mono-tech text-xs font-bold text-[#007B79]">
              GET ?version=published (CDN_HIT · cv={cv})
            </span>
            <span className="font-mono-tech text-[10px] rounded border border-[#00B3B0]/35 bg-[#00B3B0]/10 px-2 py-0.5 text-[#007B79]">
              s-maxage=60
            </span>
          </div>
          <pre
            data-testid="api-published-json"
            className="rounded-lg border border-[#E5E7EB] bg-[#F6F7F9] p-3 font-mono-tech text-[10.5px] text-[#161616] overflow-auto max-h-[340px]"
          >
            {pubJson}
          </pre>
        </section>
      </div>

      {/* Webhook & Revalidation Trace Log */}
      <section className="bw-card p-4 space-y-2.5">
        <div className="font-mono-tech text-xs font-bold uppercase text-[#161616]">
          On-Demand ISR / Webhook Event Log
        </div>
        <div className="space-y-1.5">
          {logs.map((entry) => (
            <div
              key={entry.id}
              className="rounded border border-[#E5E7EB] bg-[#F6F7F9] px-3 py-1.5 flex flex-wrap items-center justify-between gap-2 font-mono-tech text-[11px]"
            >
              <span className="font-semibold text-[#161616]">
                {entry.action.toUpperCase()} · /{entry.fullSlug}
              </span>
              <span className="text-[#007B79]">
                cv: {entry.previousCv} → {entry.nextCv} ({entry.latencyMs}ms)
              </span>
              <span className="text-[#6E6B64]">{entry.timestamp}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
