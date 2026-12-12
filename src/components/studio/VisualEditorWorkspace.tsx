"use client";

import { useEffect, useRef, useState } from "react";
import {
  createTemplateBlok,
  duplicateBlok,
  moveBlok,
  removeBlok,
  toggleBlokHidden,
} from "@/domain/cmsEngine";
import { STUDIO_ASSETS } from "@/domain/seedData";
import type {
  DeliveryVersion,
  Locale,
  SbBlokData,
  SbComponentKey,
  SbComponentSchema,
  SbStoryData,
  ViewportMode,
} from "@/domain/storyblokTypes";
import {
  compressImageFile,
  readLocalMediaLibrary,
  saveLocalMediaItem,
  type LocalMediaItem,
} from "@/lib/clientAssetStore";
import { BlokRenderer } from "@/components/bloks/BlokRenderer";
import { CmsImage } from "@/components/shared/CmsImage";
import {
  IconActionCapsule,
  IconBentoMatrix,
  IconFinishDial,
  IconHeroStage,
  IconLineupGrid,
  IconSpecsAccordion,
} from "@/components/icons/StudioGlyphs";
import {
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  Eye,
  EyeOff,
  FileCode2,
  GripVertical,
  Image as ImageIcon,
  Laptop,
  Layers,
  Maximize2,
  Minimize2,
  Plus,
  Smartphone,
  Tablet,
  Trash2,
  Upload,
} from "lucide-react";

interface VisualEditorWorkspaceProps {
  draftStory: SbStoryData;
  publishedStory: SbStoryData;
  schemas: ReadonlyArray<SbComponentSchema>;
  locale: Locale;
  selectedBlokUid: string | null;
  onSelectBlok: (uid: string) => void;
  onUpdateDraft: (nextStory: SbStoryData) => void;
  liveWebsiteMode: boolean;
  onToggleLiveWebsiteMode: () => void;
}

type InspectorTab = "content" | "media" | "seo";

const BLOK_META: Record<
  SbComponentKey,
  { labelDe: string; labelEn: string; icon: typeof IconHeroStage }
> = {
  hero_editorial: {
    labelDe: "Flagship Hero Stage",
    labelEn: "Flagship Hero Stage",
    icon: IconHeroStage,
  },
  kpi_strip: {
    labelDe: "Keynote & Bento Matrix",
    labelEn: "Keynote & Bento Matrix",
    icon: IconBentoMatrix,
  },
  before_after_showcase: {
    labelDe: "Finish-Konfigurator",
    labelEn: "Finish Configurator",
    icon: IconFinishDial,
  },
  editorial_grid: {
    labelDe: "Produkt-Lineup Grid",
    labelEn: "Product Lineup Grid",
    icon: IconLineupGrid,
  },
  faq_accordion: {
    labelDe: "Technische FAQ",
    labelEn: "Technical FAQ",
    icon: IconSpecsAccordion,
  },
  cta_banner: {
    labelDe: "Pre-Order Stage",
    labelEn: "Pre-Order Banner",
    icon: IconActionCapsule,
  },
};

export function VisualEditorWorkspace({
  draftStory,
  publishedStory,
  schemas,
  locale,
  selectedBlokUid,
  onSelectBlok,
  onUpdateDraft,
  liveWebsiteMode,
  onToggleLiveWebsiteMode,
}: VisualEditorWorkspaceProps) {
  const [viewport, setViewport] = useState<ViewportMode>("desktop");
  const [overlayEnabled, setOverlayEnabled] = useState<boolean>(true);
  const [canvasVersion, setCanvasVersion] = useState<DeliveryVersion>("draft");
  const [showAddBlokMenu, setShowAddBlokMenu] = useState<boolean>(false);
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>("content");
  const [draggedUid, setDraggedUid] = useState<string | null>(null);
  const [dragOverUid, setDragOverUid] = useState<string | null>(null);

  const [uploadedMedia, setUploadedMedia] = useState<LocalMediaItem[]>([]);
  const [uploadingAsset, setUploadingAsset] = useState(false);
  const [uploadStatusMsg, setUploadStatusMsg] = useState<string | null>(null);
  const [customUrlDraft, setCustomUrlDraft] = useState("");
  const [mobilePane, setMobilePane] = useState<"layers" | "canvas" | "inspector">("canvas");
  const heroUploadInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setUploadedMedia(readLocalMediaLibrary());
  }, []);

  const activeCanvasStory = canvasVersion === "draft" ? draftStory : publishedStory;
  const body = draftStory.content.body;
  const activeBlok =
    body.find((b) => b._uid === selectedBlokUid) ?? body[0] ?? null;

  const setBody = (nextBody: SbBlokData[]) => {
    if (canvasVersion !== "draft") {
      setCanvasVersion("draft");
    }
    onUpdateDraft({
      ...draftStory,
      updated_at: new Date().toISOString(),
      content: {
        ...draftStory.content,
        body: nextBody,
      },
    });
  };

  const replaceBlok = (updatedBlok: SbBlokData) => {
    setBody(body.map((b) => (b._uid === updatedBlok._uid ? updatedBlok : b)));
  };

  const handleDropReorder = (targetUid: string) => {
    if (!draggedUid || draggedUid === targetUid) {
      setDraggedUid(null);
      setDragOverUid(null);
      return;
    }
    const fromIdx = body.findIndex((b) => b._uid === draggedUid);
    const toIdx = body.findIndex((b) => b._uid === targetUid);
    if (fromIdx === -1 || toIdx === -1) return;
    const next = [...body];
    const [moved] = next.splice(fromIdx, 1);
    if (moved) {
      next.splice(toIdx, 0, moved);
      setBody(next);
    }
    setDraggedUid(null);
    setDragOverUid(null);
  };

  const handleAddBlok = (component: SbComponentKey) => {
    const uid = `blk-${component.slice(0, 4)}-${Date.now().toString(36).slice(-4)}`;
    const nextBlok = createTemplateBlok(component, uid);
    setBody([...body, nextBlok]);
    onSelectBlok(uid);
    setShowAddBlokMenu(false);
  };

  const handleFileUpload = async (
    file: File,
    onApplyUrl: (url: string) => void,
  ) => {
    setUploadingAsset(true);
    setUploadStatusMsg(null);
    try {
      const compressedDataUrl = await compressImageFile(file);
      const res = await fetch("/api/assets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          filename: file.name || "studio-upload.webp",
          dataUrl: compressedDataUrl,
        }),
      });
      const data = (await res.json()) as {
        ok: boolean;
        id?: string;
        url?: string;
        error?: string;
      };
      if (res.ok && data.ok && data.url) {
        const saved = saveLocalMediaItem({
          id: data.id ?? `local-${Date.now()}`,
          url: data.url,
          title: file.name,
          dataUrl: compressedDataUrl,
          createdAt: new Date().toISOString(),
        });
        setUploadedMedia(saved);
        onApplyUrl(data.url);
        setUploadStatusMsg(
          locale === "de"
            ? `Foto "${file.name}" aktiv übernommen`
            : `Applied photo "${file.name}"`,
        );
      } else {
        setUploadStatusMsg(data.error ?? "Upload fehlgeschlagen");
      }
    } catch {
      setUploadStatusMsg("Bild konnte nicht verarbeitet werden");
    } finally {
      setUploadingAsset(false);
    }
  };

  const applyPrimaryAssetToActiveBlok = (url: string) => {
    if (!activeBlok) return;
    switch (activeBlok.component) {
      case "hero_editorial":
        replaceBlok({ ...activeBlok, coverImage: url });
        break;
      case "before_after_showcase":
        replaceBlok({ ...activeBlok, beforeImage: url });
        break;
      case "editorial_grid": {
        const firstCard = activeBlok.cards[0];
        if (!firstCard) break;
        replaceBlok({
          ...activeBlok,
          cards: activeBlok.cards.map((c, idx) =>
            idx === 0 ? { ...c, image: url } : c,
          ),
        });
        break;
      }
      default:
        break;
    }
  };

  const activePrimaryAssetUrl: string | null = activeBlok
    ? activeBlok.component === "hero_editorial"
      ? activeBlok.coverImage
      : activeBlok.component === "before_after_showcase"
        ? activeBlok.beforeImage
        : activeBlok.component === "editorial_grid"
          ? activeBlok.cards[0]?.image ?? null
          : null
    : null;

  const viewportWidthClass =
    viewport === "mobile"
      ? "max-w-[390px] mx-auto shadow-[0_24px_60px_-20px_rgba(0,0,0,0.35)]"
      : viewport === "tablet"
        ? "max-w-[768px] mx-auto shadow-[0_24px_60px_-20px_rgba(0,0,0,0.28)]"
        : "w-full";

  const renderAssetPicker = (
    currentSrc: string,
    onPick: (filename: string) => void,
    testIdPrefix: string,
    label?: string,
  ) => (
    <div className="rounded-2xl border border-black/[0.08] bg-[#F8F9FB] p-3 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold text-[#1D1D1F] flex items-center gap-1.5">
          <ImageIcon className="w-3.5 h-3.5 text-[#0071E3]" />
          <span>{label ?? (locale === "de" ? "Foto / Asset" : "Media Asset")}</span>
        </span>
        <label
          className="bw-btn inline-flex items-center gap-1 rounded-full bg-[#0071E3] hover:bg-[#0077ED] text-white px-2.5 py-1 text-[10.5px] font-medium cursor-pointer"
          title="Foto vom Gerät hochladen"
        >
          <Upload className="w-3 h-3" />
          <span>{uploadingAsset ? "..." : "Upload"}</span>
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            data-testid={`${testIdPrefix}-upload-input`}
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void handleFileUpload(f, onPick);
              e.target.value = "";
            }}
            className="sr-only"
          />
        </label>
      </div>

      {/* Prominent Current Photo Stage */}
      <div className="relative overflow-hidden rounded-xl border border-black/10 bg-[#101012] aspect-[16/9]">
        <CmsImage
          src={currentSrc}
          alt={label ?? "Selected media"}
          className="w-full h-full object-cover"
        />
        <span className="absolute bottom-1.5 left-1.5 rounded-full bg-black/70 backdrop-blur-md text-white font-mono-tech text-[9.5px] px-2 py-0.5 max-w-[90%] truncate">
          {currentSrc.startsWith("data:") ? "Uploaded Data Image" : currentSrc}
        </span>
      </div>

      {/* Quick Presets (Built-in + Uploaded) */}
      <div className="grid grid-cols-3 gap-1.5">
        {uploadedMedia.slice(0, 3).map((item) => {
          const active = currentSrc === item.url;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onPick(item.url)}
              className={`group relative overflow-hidden rounded-lg border p-0.5 cursor-pointer ${
                active
                  ? "border-[#0071E3] ring-2 ring-[#0071E3]/30"
                  : "border-black/10 hover:border-black/30"
              }`}
              title={item.title}
            >
              <CmsImage
                src={item.url}
                alt={item.title}
                className="w-full h-11 object-cover rounded-[6px]"
              />
            </button>
          );
        })}

        {STUDIO_ASSETS.map((asset) => {
          const active = currentSrc === asset.filename;
          return (
            <button
              key={asset.id}
              type="button"
              data-testid={`${testIdPrefix}-${asset.id}`}
              onClick={() => onPick(asset.filename)}
              className={`group relative overflow-hidden rounded-lg border p-0.5 cursor-pointer ${
                active
                  ? "border-[#0071E3] ring-2 ring-[#0071E3]/30"
                  : "border-black/10 hover:border-black/30"
              }`}
              title={locale === "de" ? asset.titleDe : asset.titleEn}
            >
              <CmsImage
                src={asset.filename}
                alt={asset.altEn}
                className="w-full h-11 object-cover rounded-[6px]"
              />
              {active && (
                <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-[#0071E3] text-white flex items-center justify-center shadow">
                  <Check className="w-2.5 h-2.5" />
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Direct Custom Image URL Field */}
      <div className="flex items-center gap-1.5">
        <input
          type="text"
          value={currentSrc}
          onChange={(e) => onPick(e.target.value)}
          placeholder="https://... oder /assets/..."
          aria-label="Bild-URL"
          className="w-full rounded-lg border border-[#D2D2D7] bg-white px-2.5 py-1.5 font-mono-tech text-[10.5px] text-[#1D1D1F] focus:border-[#0071E3] focus:outline-none"
        />
      </div>
    </div>
  );

  const renderBlokFields = (blok: SbBlokData) => {
    switch (blok.component) {
      case "hero_editorial":
        return (
          <div className="space-y-3.5">
            {renderAssetPicker(
              blok.coverImage,
              (filename) => replaceBlok({ ...blok, coverImage: filename }),
              "hero-asset",
              locale === "de" ? "Hero Produktfoto" : "Hero Product Image",
            )}

            <div className="space-y-2.5">
              <div className="space-y-1">
                <span className="text-[11px] font-semibold text-[#1D1D1F]">
                  Stage Surface Theme
                </span>
                <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-[#F2F3F5] p-1">
                  {(
                    [
                      { id: "obsidian", label: "Obsidian (#000)", dot: "bg-black" },
                      { id: "alabaster", label: "Pearl (#F5F5F7)", dot: "bg-[#F5F5F7] border border-black/20" },
                    ] as const
                  ).map((th) => {
                    const active = blok.surfaceTheme === th.id;
                    return (
                      <button
                        key={th.id}
                        type="button"
                        data-testid={`field-hero-theme-${th.id}`}
                        onClick={() => replaceBlok({ ...blok, surfaceTheme: th.id })}
                        className={`rounded-lg py-1.5 px-2 text-[11px] font-medium flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                          active
                            ? "bg-white text-[#1D1D1F] shadow-2xs"
                            : "text-[#6E6E73] hover:text-[#1D1D1F]"
                        }`}
                      >
                        <span className={`w-2.5 h-2.5 rounded-full ${th.dot}`} />
                        <span>{th.id === "obsidian" ? "Obsidian" : "Pearl"}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <label className="block space-y-1">
                <span className="text-[11px] font-semibold text-[#1D1D1F]">
                  Eyebrow ({locale.toUpperCase()})
                </span>
                <input
                  type="text"
                  data-testid="field-hero-eyebrow"
                  value={blok.eyebrow[locale]}
                  onChange={(e) =>
                    replaceBlok({
                      ...blok,
                      eyebrow: { ...blok.eyebrow, [locale]: e.target.value },
                    })
                  }
                  className="w-full rounded-xl border border-[#D2D2D7] bg-white px-3 py-2 text-xs focus:outline-none focus:border-[#0071E3]"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-[11px] font-semibold text-[#1D1D1F]">
                  Headline H1 ({locale.toUpperCase()})
                </span>
                <input
                  type="text"
                  data-testid="field-hero-headline"
                  value={blok.headline[locale]}
                  onChange={(e) =>
                    replaceBlok({
                      ...blok,
                      headline: { ...blok.headline, [locale]: e.target.value },
                    })
                  }
                  className="w-full rounded-xl border border-[#D2D2D7] bg-white px-3 py-2 text-xs font-medium focus:outline-none focus:border-[#0071E3]"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-[11px] font-semibold text-[#1D1D1F]">
                  Subcopy ({locale.toUpperCase()})
                </span>
                <textarea
                  rows={3}
                  data-testid="field-hero-subcopy"
                  value={blok.subcopy[locale]}
                  onChange={(e) =>
                    replaceBlok({
                      ...blok,
                      subcopy: { ...blok.subcopy, [locale]: e.target.value },
                    })
                  }
                  className="w-full rounded-xl border border-[#D2D2D7] bg-white px-3 py-2 text-xs focus:outline-none focus:border-[#0071E3]"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-[11px] font-semibold text-[#1D1D1F]">
                  CTA Pill Label ({locale.toUpperCase()})
                </span>
                <input
                  type="text"
                  value={blok.ctaLabel[locale]}
                  onChange={(e) =>
                    replaceBlok({
                      ...blok,
                      ctaLabel: { ...blok.ctaLabel, [locale]: e.target.value },
                    })
                  }
                  className="w-full rounded-xl border border-[#D2D2D7] bg-white px-3 py-2 text-xs focus:outline-none focus:border-[#0071E3]"
                />
              </label>
            </div>
          </div>
        );

      case "kpi_strip":
        return (
          <div className="space-y-3.5">
            <label className="block space-y-1">
              <span className="text-[11px] font-semibold text-[#1D1D1F]">
                Section Title ({locale.toUpperCase()})
              </span>
              <input
                type="text"
                value={blok.sectionTitle[locale]}
                onChange={(e) =>
                  replaceBlok({
                    ...blok,
                    sectionTitle: { ...blok.sectionTitle, [locale]: e.target.value },
                  })
                }
                className="w-full rounded-xl border border-[#D2D2D7] bg-white px-3 py-2 text-xs focus:border-[#0071E3] focus:outline-none"
              />
            </label>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-[#1D1D1F]">
                  Bento Spec Cards ({blok.metrics.length})
                </span>
                <button
                  type="button"
                  onClick={() =>
                    replaceBlok({
                      ...blok,
                      metrics: [
                        ...blok.metrics,
                        {
                          _uid: `kpi-${Date.now().toString(36).slice(-4)}`,
                          value: "120 Hz",
                          label: { de: "Adaptives LTPO OLED", en: "Adaptive LTPO OLED" },
                          footnote: { de: "Delta-E < 0,8", en: "Delta-E < 0.8" },
                        },
                      ],
                    })
                  }
                  className="bw-btn inline-flex items-center gap-1 rounded-full bg-[#0071E3]/10 px-2.5 py-0.5 text-[10.5px] font-semibold text-[#0071E3] cursor-pointer"
                >
                  <Plus className="w-3 h-3" /> Spec
                </button>
              </div>
              {blok.metrics.map((m, idx) => (
                <div
                  key={m._uid}
                  className="rounded-xl border border-black/[0.06] bg-[#F8F9FB] p-2.5 space-y-1.5"
                >
                  <div className="flex items-center gap-1.5">
                    <div className="grid grid-cols-2 gap-1.5 flex-1">
                      <input
                        type="text"
                        value={m.value}
                        onChange={(e) => {
                          const nextMetrics = blok.metrics.map((item, i) =>
                            i === idx ? { ...item, value: e.target.value } : item,
                          );
                          replaceBlok({ ...blok, metrics: nextMetrics });
                        }}
                        className="rounded-lg border border-[#D2D2D7] bg-white px-2 py-1 font-mono-tech text-xs font-semibold"
                      />
                      <input
                        type="text"
                        value={m.label[locale]}
                        onChange={(e) => {
                          const nextMetrics = blok.metrics.map((item, i) =>
                            i === idx
                              ? { ...item, label: { ...item.label, [locale]: e.target.value } }
                              : item,
                          );
                          replaceBlok({ ...blok, metrics: nextMetrics });
                        }}
                        className="rounded-lg border border-[#D2D2D7] bg-white px-2 py-1 text-xs"
                      />
                    </div>
                    {blok.metrics.length > 1 && (
                      <button
                        type="button"
                        aria-label="Remove metric"
                        onClick={() =>
                          replaceBlok({
                            ...blok,
                            metrics: blok.metrics.filter((_, i) => i !== idx),
                          })
                        }
                        className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case "before_after_showcase":
        return (
          <div className="space-y-3.5">
            {renderAssetPicker(
              blok.beforeImage,
              (filename) => replaceBlok({ ...blok, beforeImage: filename }),
              "ba-before",
              locale === "de" ? "Foto Variante A (Links)" : "Finish A Photo (Left)",
            )}
            {renderAssetPicker(
              blok.afterImage,
              (filename) => replaceBlok({ ...blok, afterImage: filename }),
              "ba-after",
              locale === "de" ? "Foto Variante B (Rechts)" : "Finish B Photo (Right)",
            )}

            <label className="block space-y-1">
              <span className="text-[11px] font-semibold text-[#1D1D1F]">
                Heading ({locale.toUpperCase()})
              </span>
              <input
                type="text"
                value={blok.heading[locale]}
                onChange={(e) =>
                  replaceBlok({
                    ...blok,
                    heading: { ...blok.heading, [locale]: e.target.value },
                  })
                }
                className="w-full rounded-xl border border-[#D2D2D7] bg-white px-3 py-2 text-xs"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-[11px] font-semibold text-[#1D1D1F]">
                Description ({locale.toUpperCase()})
              </span>
              <textarea
                rows={3}
                value={blok.description[locale]}
                onChange={(e) =>
                  replaceBlok({
                    ...blok,
                    description: { ...blok.description, [locale]: e.target.value },
                  })
                }
                className="w-full rounded-xl border border-[#D2D2D7] bg-white px-3 py-2 text-xs"
              />
            </label>
            <div className="grid grid-cols-2 gap-2">
              <label className="block space-y-1">
                <span className="text-[11px] font-semibold text-[#1D1D1F]">Finish A</span>
                <input
                  type="text"
                  value={blok.beforeLabel[locale]}
                  onChange={(e) =>
                    replaceBlok({
                      ...blok,
                      beforeLabel: { ...blok.beforeLabel, [locale]: e.target.value },
                    })
                  }
                  className="w-full rounded-xl border border-[#D2D2D7] bg-white px-2.5 py-1.5 text-xs"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-[11px] font-semibold text-[#1D1D1F]">Finish B</span>
                <input
                  type="text"
                  value={blok.afterLabel[locale]}
                  onChange={(e) =>
                    replaceBlok({
                      ...blok,
                      afterLabel: { ...blok.afterLabel, [locale]: e.target.value },
                    })
                  }
                  className="w-full rounded-xl border border-[#D2D2D7] bg-white px-2.5 py-1.5 text-xs"
                />
              </label>
            </div>
          </div>
        );

      case "editorial_grid":
        return (
          <div className="space-y-3.5">
            <label className="block space-y-1">
              <span className="text-[11px] font-semibold text-[#1D1D1F]">
                Lineup Heading ({locale.toUpperCase()})
              </span>
              <input
                type="text"
                value={blok.heading[locale]}
                onChange={(e) =>
                  replaceBlok({
                    ...blok,
                    heading: { ...blok.heading, [locale]: e.target.value },
                  })
                }
                className="w-full rounded-xl border border-[#D2D2D7] bg-white px-3 py-2 text-xs"
              />
            </label>

            <div className="grid grid-cols-2 gap-2">
              <label className="block space-y-1">
                <span className="text-[11px] font-semibold text-[#1D1D1F]">Columns</span>
                <select
                  value={blok.columns}
                  onChange={(e) =>
                    replaceBlok({
                      ...blok,
                      columns: e.target.value === "2" ? "2" : "3",
                    })
                  }
                  className="w-full rounded-xl border border-[#D2D2D7] bg-white px-2.5 py-1.5 text-xs"
                >
                  <option value="2">2 Columns</option>
                  <option value="3">3 Columns</option>
                </select>
              </label>

              <label className="flex items-center gap-2 pt-5 text-xs font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={blok.enableFilter}
                  onChange={(e) =>
                    replaceBlok({ ...blok, enableFilter: e.target.checked })
                  }
                  className="accent-[#0071E3]"
                />
                <span>Filter Pills</span>
              </label>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-[#1D1D1F]">
                  Produkt-Karten ({blok.cards.length})
                </span>
                <button
                  type="button"
                  onClick={() =>
                    replaceBlok({
                      ...blok,
                      cards: [
                        ...blok.cards,
                        {
                          _uid: `card-${Date.now().toString(36).slice(-4)}`,
                          category: "Flagship",
                          year: "Ab 1.199 €",
                          priceEur: "1.199 €",
                          swatches: ["#B8B0A4", "#1D1D1F"],
                          title: { de: "Neues Hardware-Modul", en: "New Hardware Module" },
                          excerpt: {
                            de: "Über CMS-Block hinzugefügt und live gerendert.",
                            en: "Added dynamically inside headless card repeater.",
                          },
                          image: "/assets/modul-pro-titanium.jpg",
                          imageAlt: { de: "MODUL Hardware-Vorschau", en: "MODUL hardware preview" },
                        },
                      ],
                    })
                  }
                  className="bw-btn inline-flex items-center gap-1 rounded-full bg-[#0071E3]/10 px-2.5 py-0.5 text-[10.5px] font-semibold text-[#0071E3] cursor-pointer"
                >
                  <Plus className="w-3 h-3" /> Karte
                </button>
              </div>
              {blok.cards.map((card, idx) => (
                <div
                  key={card._uid}
                  className="rounded-2xl border border-black/[0.08] bg-white p-3 space-y-2.5 shadow-2xs"
                >
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={card.title[locale]}
                      onChange={(e) => {
                        const nextCards = blok.cards.map((c, i) =>
                          i === idx
                            ? { ...c, title: { ...c.title, [locale]: e.target.value } }
                            : c,
                        );
                        replaceBlok({ ...blok, cards: nextCards });
                      }}
                      className="flex-1 rounded-lg border border-[#D2D2D7] bg-white px-2.5 py-1 text-xs font-semibold"
                    />
                    {blok.cards.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          replaceBlok({
                            ...blok,
                            cards: blok.cards.filter((_, i) => i !== idx),
                          })
                        }
                        className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                        aria-label="Remove card"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    value={card.excerpt[locale]}
                    onChange={(e) => {
                      const nextCards = blok.cards.map((c, i) =>
                        i === idx
                          ? { ...c, excerpt: { ...c.excerpt, [locale]: e.target.value } }
                          : c,
                      );
                      replaceBlok({ ...blok, cards: nextCards });
                    }}
                    className="w-full rounded-lg border border-[#D2D2D7] bg-white px-2.5 py-1 text-[11px] text-[#6E6E73]"
                  />

                  {/* Per-Card Clear Photo Upload + Asset Grid */}
                  {renderAssetPicker(
                    card.image,
                    (filename) => {
                      const nextCards = blok.cards.map((c, i) =>
                        i === idx ? { ...c, image: filename } : c,
                      );
                      replaceBlok({ ...blok, cards: nextCards });
                    },
                    `grid-card-${idx}`,
                    `${card.title[locale]} Foto`,
                  )}
                </div>
              ))}
            </div>
          </div>
        );

      case "faq_accordion":
        return (
          <div className="space-y-3">
            <label className="block space-y-1">
              <span className="text-[11px] font-semibold text-[#1D1D1F]">
                FAQ Heading ({locale.toUpperCase()})
              </span>
              <input
                type="text"
                value={blok.heading[locale]}
                onChange={(e) =>
                  replaceBlok({
                    ...blok,
                    heading: { ...blok.heading, [locale]: e.target.value },
                  })
                }
                className="w-full rounded-xl border border-[#D2D2D7] bg-white px-3 py-2 text-xs"
              />
            </label>
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-[#1D1D1F]">
                FAQ Entries ({blok.items.length})
              </span>
              <button
                type="button"
                onClick={() =>
                  replaceBlok({
                    ...blok,
                    items: [
                      ...blok.items,
                      {
                        _uid: `faq-${Date.now().toString(36).slice(-4)}`,
                        question: {
                          de: "Neue Redaktionsfrage",
                          en: "New Editorial FAQ",
                        },
                        answer: {
                          de: "Antwort direkt im CMS gepflegt.",
                          en: "Answer maintained directly in CMS.",
                        },
                      },
                    ],
                  })
                }
                className="bw-btn inline-flex items-center gap-1 rounded-full bg-[#0071E3]/10 px-2.5 py-0.5 text-[10.5px] font-semibold text-[#0071E3] cursor-pointer"
              >
                <Plus className="w-3 h-3" /> FAQ
              </button>
            </div>
            {blok.items.map((item, idx) => (
              <div
                key={item._uid}
                className="rounded-xl border border-black/[0.06] bg-[#F8F9FB] p-2.5 space-y-1.5"
              >
                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={item.question[locale]}
                    onChange={(e) => {
                      const nextItems = blok.items.map((it, i) =>
                        i === idx
                          ? { ...it, question: { ...it.question, [locale]: e.target.value } }
                          : it,
                      );
                      replaceBlok({ ...blok, items: nextItems });
                    }}
                    className="flex-1 rounded-lg border border-[#D2D2D7] bg-white px-2 py-1 text-xs font-semibold"
                  />
                  {blok.items.length > 1 && (
                    <button
                      type="button"
                      aria-label="Remove FAQ item"
                      onClick={() =>
                        replaceBlok({
                          ...blok,
                          items: blok.items.filter((_, i) => i !== idx),
                        })
                      }
                      className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <textarea
                  rows={2}
                  value={item.answer[locale]}
                  onChange={(e) => {
                    const nextItems = blok.items.map((it, i) =>
                      i === idx
                        ? { ...it, answer: { ...it.answer, [locale]: e.target.value } }
                        : it,
                    );
                    replaceBlok({ ...blok, items: nextItems });
                  }}
                  className="w-full rounded-lg border border-[#D2D2D7] bg-white px-2 py-1 text-[11px] text-[#6E6E73]"
                />
              </div>
            ))}
          </div>
        );

      case "cta_banner":
        return (
          <div className="space-y-3">
            <label className="block space-y-1">
              <span className="text-[11px] font-semibold text-[#1D1D1F]">
                Eyebrow ({locale.toUpperCase()})
              </span>
              <input
                type="text"
                value={blok.eyebrow[locale]}
                onChange={(e) =>
                  replaceBlok({
                    ...blok,
                    eyebrow: { ...blok.eyebrow, [locale]: e.target.value },
                  })
                }
                className="w-full rounded-xl border border-[#D2D2D7] bg-white px-3 py-2 text-xs"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-[11px] font-semibold text-[#1D1D1F]">
                Headline ({locale.toUpperCase()})
              </span>
              <input
                type="text"
                value={blok.headline[locale]}
                onChange={(e) =>
                  replaceBlok({
                    ...blok,
                    headline: { ...blok.headline, [locale]: e.target.value },
                  })
                }
                className="w-full rounded-xl border border-[#D2D2D7] bg-white px-3 py-2 text-xs"
              />
            </label>
            <div className="grid grid-cols-2 gap-2">
              <label className="block space-y-1">
                <span className="text-[11px] font-semibold text-[#1D1D1F]">Button Text</span>
                <input
                  type="text"
                  value={blok.buttonText[locale]}
                  onChange={(e) =>
                    replaceBlok({
                      ...blok,
                      buttonText: { ...blok.buttonText, [locale]: e.target.value },
                    })
                  }
                  className="w-full rounded-xl border border-[#D2D2D7] bg-white px-2.5 py-1.5 text-xs"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-[11px] font-semibold text-[#1D1D1F]">Surface</span>
                <select
                  value={blok.surfaceTheme}
                  onChange={(e) =>
                    replaceBlok({
                      ...blok,
                      surfaceTheme: e.target.value === "teal" ? "teal" : "obsidian",
                    })
                  }
                  className="w-full rounded-xl border border-[#D2D2D7] bg-white px-2.5 py-1.5 text-xs"
                >
                  <option value="obsidian">Obsidian (#000000)</option>
                  <option value="teal">Action Blue (#0071E3)</option>
                </select>
              </label>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="bw-fade-in space-y-3">
      {/* Compact Tablet / Mobile Pane Switcher (< 1280px) */}
      {!liveWebsiteMode && (
        <div className="xl:hidden grid grid-cols-3 rounded-full bg-white p-1 border border-black/[0.08] shadow-xs text-[11.5px] font-medium">
          {(
            [
              { id: "layers", label: locale === "de" ? "Sektionen" : "Layers" },
              { id: "canvas", label: "Canvas" },
              { id: "inspector", label: locale === "de" ? "Foto & Felder" : "Inspector" },
            ] as const
          ).map((pane) => (
            <button
              key={pane.id}
              type="button"
              onClick={() => setMobilePane(pane.id)}
              className={`rounded-full py-1.5 cursor-pointer transition-all ${
                mobilePane === pane.id
                  ? "bg-[#1D1D1F] text-white font-semibold"
                  : "text-[#6E6E73]"
              }`}
            >
              {pane.label}
            </button>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
      {/* Left Pane: Pro Layer Outliner & Section Catalog */}
      {!liveWebsiteMode && (
        <aside
          className={`${
            mobilePane === "layers" ? "block" : "hidden xl:block"
          } xl:col-span-3 rounded-[22px] bg-[#FFFFFF] border border-black/[0.06] shadow-[0_14px_38px_-18px_rgba(0,0,0,0.08)] p-4 space-y-3.5 xl:sticky xl:top-20`}
        >
          <div className="flex items-center justify-between gap-2 border-b border-black/[0.06] pb-3">
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-xl bg-[#0071E3]/10 text-[#0071E3] flex items-center justify-center">
                <Layers className="w-4 h-4" />
              </span>
              <div>
                <h2 className="text-[12.5px] font-semibold text-[#1D1D1F] leading-tight">
                  {locale === "de" ? "Sektionen & Ebenen" : "Page Layers"}
                </h2>
                <p className="font-mono-tech text-[10px] text-[#6E6E73]">
                  {body.length} Bloks · Drag &amp; Drop
                </p>
              </div>
            </div>

            <button
              type="button"
              data-testid="add-blok-btn"
              onClick={() => setShowAddBlokMenu((v) => !v)}
              className="bw-btn inline-flex items-center gap-1 rounded-full bg-[#0071E3] hover:bg-[#0077ED] text-white px-3 py-1.5 text-[11px] font-medium cursor-pointer shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Blok</span>
            </button>
          </div>

          {showAddBlokMenu && (
            <div
              data-testid="add-blok-menu"
              className="rounded-2xl border border-[#0071E3]/25 bg-[#0071E3]/[0.04] p-2.5 space-y-1.5"
            >
              <div className="font-mono-tech text-[10px] font-semibold text-[#0071E3] uppercase px-1">
                {locale === "de" ? "Komponente einfügen:" : "Insert Blok Schema:"}
              </div>
              <div className="grid grid-cols-1 gap-1.5">
                {schemas.map((sc) => {
                  const meta = BLOK_META[sc.name];
                  const Glyph = meta.icon;
                  return (
                    <button
                      key={sc.name}
                      type="button"
                      data-testid={`insert-blok-${sc.name}`}
                      onClick={() => handleAddBlok(sc.name)}
                      className="bw-btn flex items-center justify-between rounded-xl border border-black/[0.06] bg-white hover:border-[#0071E3] px-2.5 py-2 text-left cursor-pointer"
                    >
                      <span className="flex items-center gap-2 text-[11.5px] font-medium text-[#1D1D1F]">
                        <span className="w-6 h-6 rounded-lg border border-black/[0.08] bg-[#F4F5F7] text-[#1D1D1F] flex items-center justify-center shrink-0">
                          <Glyph className="w-3.5 h-3.5" />
                        </span>
                        <span>{sc.displayName}</span>
                      </span>
                      <span className="font-mono-tech text-[9.5px] text-[#86868B]">
                        +
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="space-y-1.5 max-h-[540px] overflow-y-auto pr-0.5">
            {body.map((blok, idx) => {
              const selected = activeBlok?._uid === blok._uid;
              const isDropTarget = dragOverUid === blok._uid && draggedUid !== blok._uid;
              const meta = BLOK_META[blok.component];
              const Glyph = meta.icon;

              return (
                <div
                  key={blok._uid}
                  draggable
                  onDragStart={() => setDraggedUid(blok._uid)}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOverUid(blok._uid);
                  }}
                  onDragLeave={() => {
                    if (dragOverUid === blok._uid) setDragOverUid(null);
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    handleDropReorder(blok._uid);
                  }}
                  onDragEnd={() => {
                    setDraggedUid(null);
                    setDragOverUid(null);
                  }}
                  data-testid={`tree-blok-${blok._uid}`}
                  onClick={() => {
                    onSelectBlok(blok._uid);
                    setInspectorTab("content");
                  }}
                  className={`group rounded-2xl border p-2.5 flex items-center justify-between gap-2 cursor-pointer transition-all ${
                    isDropTarget
                      ? "border-[#0071E3] bg-[#0071E3]/10 ring-1 ring-[#0071E3]"
                      : selected
                        ? "border-[#0071E3] bg-[#0071E3]/[0.05] shadow-2xs"
                        : "border-black/[0.06] bg-[#F8F9FB] hover:bg-white hover:border-black/15"
                  } ${blok.hidden ? "opacity-50" : ""}`}
                >
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <GripVertical className="w-3.5 h-3.5 text-[#86868B] shrink-0 cursor-grab active:cursor-grabbing" />
                    <span
                      className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                        selected
                          ? "bg-[#0071E3] text-white shadow-2xs"
                          : "bg-white text-[#1D1D1F] border border-black/[0.08]"
                      }`}
                    >
                      <Glyph className="w-4 h-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-[12px] font-semibold text-[#1D1D1F] truncate">
                        {locale === "de" ? meta.labelDe : meta.labelEn}
                      </div>
                      <div className="font-mono-tech text-[9.5px] text-[#6E6E73] truncate">
                        #{idx + 1} · {blok._uid}
                      </div>
                    </div>
                  </div>

                  <div
                    className={`flex items-center gap-0.5 shrink-0 transition-opacity ${
                      selected ? "opacity-100" : "opacity-35 group-hover:opacity-100"
                    }`}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      aria-label="Move blok up"
                      disabled={idx === 0}
                      onClick={() => setBody(moveBlok(body, blok._uid, "up"))}
                      className="p-1 rounded-lg hover:bg-black/[0.06] text-slate-500 disabled:opacity-25 cursor-pointer"
                    >
                      <ArrowUp className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      aria-label="Move blok down"
                      disabled={idx === body.length - 1}
                      onClick={() => setBody(moveBlok(body, blok._uid, "down"))}
                      className="p-1 rounded-lg hover:bg-black/[0.06] text-slate-500 disabled:opacity-25 cursor-pointer"
                    >
                      <ArrowDown className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      aria-label="Toggle visibility"
                      onClick={() => setBody(toggleBlokHidden(body, blok._uid))}
                      className="p-1 rounded-lg hover:bg-black/[0.06] text-slate-500 cursor-pointer"
                    >
                      {blok.hidden ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                    </button>
                    <button
                      type="button"
                      aria-label="Duplicate blok"
                      onClick={() =>
                        setBody(
                          duplicateBlok(
                            body,
                            blok._uid,
                            Date.now().toString(36).slice(-3),
                          ),
                        )
                      }
                      className="p-1 rounded-lg hover:bg-black/[0.06] text-slate-500 cursor-pointer"
                    >
                      <Copy className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      aria-label="Delete blok"
                      disabled={body.length <= 1}
                      onClick={() => setBody(removeBlok(body, blok._uid))}
                      className="p-1 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-600 disabled:opacity-25 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </aside>
      )}

      {/* Center Pane: Dotted Modern Artboard Stage */}
      <section
        className={`${
          liveWebsiteMode
            ? "xl:col-span-12 block"
            : `${mobilePane === "canvas" ? "flex" : "hidden xl:flex"} xl:col-span-6`
        } rounded-[24px] border border-black/[0.07] bg-[#E8EBEF] overflow-hidden flex-col shadow-[inset_0_1px_2px_rgba(0,0,0,0.04)]`}
        style={{
          backgroundImage: "radial-gradient(#C8CFD8 1px, transparent 1px)",
          backgroundSize: "18px 18px",
        }}
      >
        {/* Floating Glassmorphic Viewport Controls Bar */}
        <div className="px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 bg-white/80 backdrop-blur-xl border-b border-black/[0.07]">
          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-full bg-[#F2F3F5] p-0.5 text-[11px] font-medium border border-black/[0.04]">
              <button
                type="button"
                data-testid="canvas-version-draft"
                onClick={() => setCanvasVersion("draft")}
                className={`rounded-full px-3 py-1 cursor-pointer transition-all inline-flex items-center gap-1.5 ${
                  canvasVersion === "draft"
                    ? "bg-[#1D1D1F] text-white shadow-2xs"
                    : "text-[#6E6E73] hover:text-[#1D1D1F]"
                }`}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                <span>Draft Preview</span>
              </button>
              <button
                type="button"
                data-testid="canvas-version-published"
                onClick={() => setCanvasVersion("published")}
                className={`rounded-full px-3 py-1 cursor-pointer transition-all inline-flex items-center gap-1.5 ${
                  canvasVersion === "published"
                    ? "bg-[#0071E3] text-white shadow-2xs"
                    : "text-[#6E6E73] hover:text-[#1D1D1F]"
                }`}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[#4DE8E4]" />
                <span>Published CDN</span>
              </button>
            </div>

            {!liveWebsiteMode && (
              <button
                type="button"
                data-testid="toggle-overlay-btn"
                onClick={() => setOverlayEnabled((v) => !v)}
                aria-pressed={overlayEnabled}
                className={`rounded-full border px-3 py-1 text-[11px] font-medium cursor-pointer transition-colors ${
                  overlayEnabled
                    ? "border-[#00B3B0]/45 bg-[#00B3B0]/12 text-[#007B79]"
                    : "border-black/10 bg-white text-[#6E6E73]"
                }`}
              >
                Click-to-Edit {overlayEnabled ? "ON" : "OFF"}
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden sm:inline-flex rounded-full bg-[#F2F3F5] p-0.5 border border-black/[0.04]">
              {(
                [
                  { id: "desktop", icon: Laptop, label: "Desktop" },
                  { id: "tablet", icon: Tablet, label: "Tablet 768px" },
                  { id: "mobile", icon: Smartphone, label: "Mobile 390px" },
                ] as const
              ).map((vp) => {
                const Icon = vp.icon;
                const active = viewport === vp.id;
                return (
                  <button
                    key={vp.id}
                    type="button"
                    aria-label={vp.label}
                    onClick={() => setViewport(vp.id)}
                    className={`p-1.5 rounded-full cursor-pointer transition-all ${
                      active
                        ? "bg-white text-[#1D1D1F] shadow-2xs"
                        : "text-[#6E6E73] hover:text-[#1D1D1F]"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              data-testid="toggle-live-site-btn"
              onClick={onToggleLiveWebsiteMode}
              className="bw-btn inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-white hover:bg-[#F5F5F7] px-3 py-1 text-[11px] font-medium text-[#1D1D1F] cursor-pointer shadow-2xs"
            >
              {liveWebsiteMode ? (
                <>
                  <Minimize2 className="w-3.5 h-3.5 text-[#0071E3]" />
                  <span>{locale === "de" ? "3-Pane Studio" : "Show Studio"}</span>
                </>
              ) : (
                <>
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span>{locale === "de" ? "Fokus-Vorschau" : "Expand Canvas"}</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Elevated Device Artboard Frame */}
        <div className="p-3 sm:p-5 overflow-x-auto flex-1">
          <div
            data-testid="live-preview-frame"
            className={`${viewportWidthClass} rounded-[20px] bg-white overflow-hidden transition-all duration-300 border border-black/[0.08] shadow-[0_28px_72px_-24px_rgba(0,0,0,0.22)]`}
          >
            {/* Minimalist Browser Address Chrome */}
            <div className="px-4 py-2 border-b border-black/[0.06] bg-[#FBFBFD] flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#FF5F57]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#FEBC2E]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#28C840]" />
              </div>

              <div className="flex-1 max-w-xs mx-auto rounded-full bg-[#F2F3F5] px-3 py-0.5 text-center font-mono-tech text-[10px] text-[#6E6E73] truncate">
                blokwerk-studio.vercel.app/{activeCanvasStory.full_slug === "home" ? "" : activeCanvasStory.full_slug}
              </div>

              <span className="font-mono-tech text-[9.5px] uppercase tracking-wider text-[#6E6E73]">
                {canvasVersion === "draft" ? "DRAFT" : "LIVE CDN"}
              </span>
            </div>

            <BlokRenderer
              bloks={activeCanvasStory.content.body}
              locale={locale}
              overlayEnabled={!liveWebsiteMode && overlayEnabled}
              selectedBlokUid={selectedBlokUid}
              onSelectBlok={(uid) => {
                onSelectBlok(uid);
                setInspectorTab("content");
              }}
            />
          </div>
        </div>
      </section>

      {/* Right Pane: Pro Property & Media Studio Inspector */}
      {!liveWebsiteMode && (
        <aside
          className={`${
            mobilePane === "inspector" ? "block" : "hidden xl:block"
          } xl:col-span-3 rounded-[22px] bg-[#FFFFFF] border border-black/[0.06] shadow-[0_14px_38px_-18px_rgba(0,0,0,0.08)] p-4 space-y-4 xl:sticky xl:top-20`}
        >
          {/* Inspector Mode Segmented Pill */}
          <div className="grid grid-cols-3 rounded-full bg-[#F2F3F5] p-1 text-[11px] font-medium">
            <button
              type="button"
              data-testid="inspector-tab-content"
              onClick={() => setInspectorTab("content")}
              className={`rounded-full py-1.5 px-2 cursor-pointer transition-all ${
                inspectorTab === "content"
                  ? "bg-white text-[#1D1D1F] font-semibold shadow-2xs"
                  : "text-[#6E6E73] hover:text-[#1D1D1F]"
              }`}
            >
              Inhalt
            </button>
            <button
              type="button"
              data-testid="inspector-tab-media"
              onClick={() => setInspectorTab("media")}
              className={`rounded-full py-1.5 px-2 cursor-pointer transition-all ${
                inspectorTab === "media"
                  ? "bg-white text-[#0071E3] font-semibold shadow-2xs"
                  : "text-[#6E6E73] hover:text-[#1D1D1F]"
              }`}
            >
              Medien
            </button>
            <button
              type="button"
              data-testid="inspector-tab-seo"
              onClick={() => setInspectorTab("seo")}
              className={`rounded-full py-1.5 px-2 cursor-pointer transition-all ${
                inspectorTab === "seo"
                  ? "bg-white text-[#1D1D1F] font-semibold shadow-2xs"
                  : "text-[#6E6E73] hover:text-[#1D1D1F]"
              }`}
            >
              SEO
            </button>
          </div>

          {uploadStatusMsg && (
            <div
              data-testid="media-upload-status"
              className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-[11px] font-medium text-emerald-800 flex items-center gap-1.5"
            >
              <Check className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{uploadStatusMsg}</span>
            </div>
          )}

          {inspectorTab === "seo" && (
            <div className="space-y-3">
              <div className="font-mono-tech text-[10px] uppercase tracking-wider text-[#6E6E73]">
                PAGE SEO &amp; META ({locale.toUpperCase()})
              </div>
              <label className="block space-y-1">
                <div className="flex items-center justify-between text-[11px] font-semibold text-[#1D1D1F]">
                  <span>Meta Title</span>
                  <span className="font-mono-tech text-[10px] text-[#6E6E73]">
                    {draftStory.content.metaTitle[locale].length} ch
                  </span>
                </div>
                <input
                  type="text"
                  value={draftStory.content.metaTitle[locale]}
                  onChange={(e) =>
                    onUpdateDraft({
                      ...draftStory,
                      content: {
                        ...draftStory.content,
                        metaTitle: {
                          ...draftStory.content.metaTitle,
                          [locale]: e.target.value,
                        },
                      },
                    })
                  }
                  className="w-full rounded-xl border border-[#D2D2D7] bg-white px-3 py-2 text-xs focus:border-[#0071E3] focus:outline-none"
                />
              </label>
              <label className="block space-y-1">
                <div className="flex items-center justify-between text-[11px] font-semibold text-[#1D1D1F]">
                  <span>Meta Description</span>
                  <span className="font-mono-tech text-[10px] text-[#6E6E73]">
                    {draftStory.content.metaDescription[locale].length} ch
                  </span>
                </div>
                <textarea
                  rows={4}
                  value={draftStory.content.metaDescription[locale]}
                  onChange={(e) =>
                    onUpdateDraft({
                      ...draftStory,
                      content: {
                        ...draftStory.content,
                        metaDescription: {
                          ...draftStory.content.metaDescription,
                          [locale]: e.target.value,
                        },
                      },
                    })
                  }
                  className="w-full rounded-xl border border-[#D2D2D7] bg-white px-3 py-2 text-xs focus:border-[#0071E3] focus:outline-none"
                />
              </label>
            </div>
          )}

          {inspectorTab === "media" && (
            <div className="space-y-4">
              {/* Dropzone Upload Card */}
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const file = e.dataTransfer.files?.[0];
                  if (file) {
                    void handleFileUpload(file, applyPrimaryAssetToActiveBlok);
                  }
                }}
                onClick={() => heroUploadInputRef.current?.click()}
                className="rounded-2xl border-2 border-dashed border-[#0071E3]/40 hover:border-[#0071E3] bg-[#0071E3]/[0.04] p-4 text-center space-y-1.5 cursor-pointer transition-colors"
              >
                <Upload className="w-5 h-5 text-[#0071E3] mx-auto" />
                <div className="text-[12px] font-semibold text-[#1D1D1F]">
                  {uploadingAsset
                    ? "Foto wird optimiert & hochgeladen..."
                    : "Eigenes Foto hochladen"}
                </div>
                <p className="text-[10.5px] text-[#6E6E73]">
                  JPG, PNG oder WebP hier ablegen oder klicken
                </p>
                <input
                  ref={heroUploadInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  data-testid="asset-upload-input"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      void handleFileUpload(f, applyPrimaryAssetToActiveBlok);
                    }
                    e.target.value = "";
                  }}
                  className="sr-only"
                />
              </div>

              {/* Paste Any Custom HTTPS Image URL */}
              <div className="space-y-1.5">
                <span className="text-[11px] font-semibold text-[#1D1D1F]">
                  Externe Bild-URL übernehmen
                </span>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={customUrlDraft}
                    onChange={(e) => setCustomUrlDraft(e.target.value)}
                    placeholder="https://images.unsplash.com/..."
                    className="flex-1 rounded-xl border border-[#D2D2D7] bg-white px-2.5 py-1.5 font-mono-tech text-[11px] focus:border-[#0071E3] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (customUrlDraft.trim()) {
                        applyPrimaryAssetToActiveBlok(customUrlDraft.trim());
                        setUploadStatusMsg("Bild-URL auf Block angewendet");
                      }
                    }}
                    className="rounded-xl bg-[#1D1D1F] text-white px-3 py-1.5 text-[11px] font-medium cursor-pointer shrink-0"
                  >
                    Setzen
                  </button>
                </div>
              </div>

              {/* Uploaded Photos */}
              {uploadedMedia.length > 0 && (
                <div className="space-y-2">
                  <div className="text-[11px] font-semibold text-[#1D1D1F]">
                    Hochgeladene Fotos ({uploadedMedia.length})
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {uploadedMedia.map((item) => {
                      const active = activePrimaryAssetUrl === item.url;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => applyPrimaryAssetToActiveBlok(item.url)}
                          className={`rounded-xl border p-1 text-left cursor-pointer ${
                            active
                              ? "border-[#0071E3] ring-2 ring-[#0071E3]/25"
                              : "border-black/10 hover:border-black/30"
                          }`}
                        >
                          <CmsImage
                            src={item.url}
                            alt={item.title}
                            className="w-full h-16 object-cover rounded-lg"
                          />
                          <div className="text-[10px] font-medium truncate mt-1 px-0.5">
                            {item.title}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Built-In Studio Mediathek */}
              <div className="space-y-2">
                <div className="text-[11px] font-semibold text-[#1D1D1F]">
                  MODUL® Studio Mediathek ({STUDIO_ASSETS.length})
                </div>
                <div className="grid grid-cols-2 gap-2 max-h-[280px] overflow-y-auto pr-0.5">
                  {STUDIO_ASSETS.map((asset) => {
                    const active = activePrimaryAssetUrl === asset.filename;
                    return (
                      <button
                        key={asset.id}
                        type="button"
                        onClick={() => {
                          applyPrimaryAssetToActiveBlok(asset.filename);
                          setUploadStatusMsg(
                            locale === "de" ? asset.titleDe : asset.titleEn,
                          );
                        }}
                        className={`rounded-xl border p-1 text-left cursor-pointer ${
                          active
                            ? "border-[#0071E3] bg-[#0071E3]/[0.05] ring-1 ring-[#0071E3]"
                            : "border-black/10 bg-[#F8F9FB] hover:border-black/25"
                        }`}
                      >
                        <CmsImage
                          src={asset.filename}
                          alt={asset.altEn}
                          className="w-full h-16 object-cover rounded-lg"
                        />
                        <div className="text-[10px] font-medium text-[#1D1D1F] truncate mt-1 px-0.5">
                          {locale === "de" ? asset.titleDe : asset.titleEn}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {!activePrimaryAssetUrl && (
                <div className="rounded-xl bg-[#F2F3F5] p-3 text-[11px] text-[#6E6E73] flex items-center gap-2">
                  <FileCode2 className="w-4 h-4 shrink-0" />
                  <span>
                    Der aktuelle Block ({activeBlok?.component}) nutzt kein direktes Bildfeld. Wähle Hero, Konfigurator oder Produkt-Grid, um Fotos zu tauschen.
                  </span>
                </div>
              )}
            </div>
          )}

          {inspectorTab === "content" && activeBlok && (
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-black/[0.06] pb-2">
                <div className="flex items-center gap-2">
                  {(() => {
                    const ActiveGlyph = BLOK_META[activeBlok.component].icon;
                    return (
                      <span className="w-6 h-6 rounded-lg bg-[#1D1D1F] text-white flex items-center justify-center shrink-0">
                        <ActiveGlyph className="w-3.5 h-3.5" />
                      </span>
                    );
                  })()}
                  <span className="text-[12px] font-semibold text-[#1D1D1F]">
                    {BLOK_META[activeBlok.component].labelDe}
                  </span>
                </div>
                <span className="font-mono-tech text-[9.5px] text-[#6E6E73]">
                  {activeBlok._uid}
                </span>
              </div>

              {renderBlokFields(activeBlok)}
            </div>
          )}
        </aside>
      )}
      </div>
    </div>
  );
}
