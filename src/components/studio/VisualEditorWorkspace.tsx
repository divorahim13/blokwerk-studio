"use client";

import { useState } from "react";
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
import { BlokRenderer } from "@/components/bloks/BlokRenderer";
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Eye,
  EyeOff,
  GripVertical,
  Image as ImageIcon,
  Layers,
  Laptop,
  Maximize2,
  Minimize2,
  Plus,
  Smartphone,
  Sparkles,
  Tablet,
  Trash2,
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
  const [showSeoMeta, setShowSeoMeta] = useState<boolean>(false);
  const [draggedUid, setDraggedUid] = useState<string | null>(null);
  const [dragOverUid, setDragOverUid] = useState<string | null>(null);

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

  const activeCanvasStory = canvasVersion === "draft" ? draftStory : publishedStory;
  const body = draftStory.content.body;
  const activeBlok =
    body.find((b) => b._uid === selectedBlokUid) ?? body[0] ?? null;

  const setBody = (nextBody: SbBlokData[]) => {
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

  const handleAddBlok = (component: SbComponentKey) => {
    const uid = `blk-${component.slice(0, 4)}-${Date.now().toString(36).slice(-4)}`;
    const nextBlok = createTemplateBlok(component, uid);
    setBody([...body, nextBlok]);
    onSelectBlok(uid);
    setShowAddBlokMenu(false);
  };

  const viewportWidthClass =
    viewport === "mobile"
      ? "max-w-[390px] mx-auto border-x shadow-sm"
      : viewport === "tablet"
        ? "max-w-[768px] mx-auto border-x shadow-sm"
        : "w-full";

  const renderAssetPicker = (
    currentSrc: string,
    onPick: (filename: string) => void,
    testIdPrefix: string,
  ) => (
    <div className="space-y-2">
      <div className="grid grid-cols-2 gap-1.5">
        {STUDIO_ASSETS.map((asset) => {
          const active = currentSrc === asset.filename;
          return (
            <button
              key={asset.id}
              type="button"
              data-testid={`${testIdPrefix}-${asset.id}`}
              onClick={() => onPick(asset.filename)}
              className={`bw-btn p-1.5 rounded-lg border text-left space-y-1 cursor-pointer ${
                active
                  ? "border-[#00B3B0] bg-[#00B3B0]/8 ring-1 ring-[#00B3B0]"
                  : "border-[#E5E7EB] bg-[#F6F7F9] hover:border-slate-300"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={asset.filename}
                alt={asset.altEn}
                className="w-full h-12 object-cover rounded"
              />
              <div className="text-[10px] font-medium text-[#161616] truncate">
                {locale === "de" ? asset.titleDe : asset.titleEn}
              </div>
            </button>
          );
        })}
      </div>
      <div className="flex items-center gap-1.5 text-[10.5px] font-mono-tech text-[#6E6B64]">
        <ImageIcon className="w-3 h-3 shrink-0" />
        <input
          type="text"
          value={currentSrc}
          onChange={(e) => onPick(e.target.value)}
          className="w-full rounded border border-[#E5E7EB] bg-white px-2 py-1 text-[11px] text-[#161616]"
        />
      </div>
    </div>
  );

  const renderBlokFields = (blok: SbBlokData) => {
    switch (blok.component) {
      case "hero_editorial":
        return (
          <div className="space-y-3">
            <label className="block space-y-1">
              <span className="text-[11px] font-semibold text-[#161616]">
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
                className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs focus:outline-none focus:border-[#00B3B0]"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-[11px] font-semibold text-[#161616]">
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
                className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs font-medium focus:outline-none focus:border-[#00B3B0]"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-[11px] font-semibold text-[#161616]">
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
                className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs focus:outline-none focus:border-[#00B3B0]"
              />
            </label>

            <div className="grid grid-cols-2 gap-2">
              <label className="block space-y-1">
                <span className="text-[11px] font-semibold text-[#161616]">
                  CTA Text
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
                  className="w-full rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-xs focus:outline-none focus:border-[#00B3B0]"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-[11px] font-semibold text-[#161616]">
                  Surface Theme
                </span>
                <select
                  data-testid="field-hero-theme"
                  value={blok.surfaceTheme}
                  onChange={(e) =>
                    replaceBlok({
                      ...blok,
                      surfaceTheme: e.target.value === "obsidian" ? "obsidian" : "alabaster",
                    })
                  }
                  className="w-full rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-xs focus:outline-none focus:border-[#00B3B0]"
                >
                  <option value="alabaster">Alabaster (#ECEAE5)</option>
                  <option value="obsidian">Obsidian (#161616)</option>
                </select>
              </label>
            </div>

            <div className="space-y-1.5">
              <span className="block text-[11px] font-semibold text-[#161616]">
                Cover Image (Asset Manager)
              </span>
              {renderAssetPicker(
                blok.coverImage,
                (filename) => replaceBlok({ ...blok, coverImage: filename }),
                "hero-asset",
              )}
            </div>
          </div>
        );

      case "kpi_strip":
        return (
          <div className="space-y-3">
            <label className="block space-y-1">
              <span className="text-[11px] font-semibold text-[#161616]">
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
                className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs"
              />
            </label>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-[#161616]">
                  Nested KPI Items ({blok.metrics.length})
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
                          value: "100%",
                          label: { de: "Neuer Kennwert", en: "New Metric" },
                          footnote: { de: "Verifiziert", en: "Verified" },
                        },
                      ],
                    })
                  }
                  className="bw-btn inline-flex items-center gap-1 rounded border border-[#00B3B0]/40 bg-[#00B3B0]/10 px-2 py-0.5 font-mono-tech text-[10px] font-semibold text-[#007B79] cursor-pointer"
                >
                  <Plus className="w-3 h-3" /> Metric
                </button>
              </div>
              {blok.metrics.map((m, idx) => (
                <div
                  key={m._uid}
                  className="rounded-lg border border-[#E5E7EB] bg-[#F6F7F9] p-2.5 space-y-1.5"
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
                        className="rounded border border-[#E5E7EB] bg-white px-2 py-1 font-mono-tech text-xs font-semibold"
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
                        className="rounded border border-[#E5E7EB] bg-white px-2 py-1 text-xs"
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
          <div className="space-y-3">
            <label className="block space-y-1">
              <span className="text-[11px] font-semibold text-[#161616]">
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
                className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-[11px] font-semibold text-[#161616]">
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
                className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs"
              />
            </label>
            <div className="grid grid-cols-2 gap-2">
              <label className="block space-y-1">
                <span className="text-[11px] font-semibold text-[#161616]">Before Label</span>
                <input
                  type="text"
                  value={blok.beforeLabel[locale]}
                  onChange={(e) =>
                    replaceBlok({
                      ...blok,
                      beforeLabel: { ...blok.beforeLabel, [locale]: e.target.value },
                    })
                  }
                  className="w-full rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-xs"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-[11px] font-semibold text-[#161616]">After Label</span>
                <input
                  type="text"
                  value={blok.afterLabel[locale]}
                  onChange={(e) =>
                    replaceBlok({
                      ...blok,
                      afterLabel: { ...blok.afterLabel, [locale]: e.target.value },
                    })
                  }
                  className="w-full rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-xs"
                />
              </label>
            </div>
            <div className="space-y-1.5">
              <span className="block text-[11px] font-semibold text-[#161616]">
                Before Image (Bestand)
              </span>
              {renderAssetPicker(
                blok.beforeImage,
                (filename) => replaceBlok({ ...blok, beforeImage: filename }),
                "ba-before",
              )}
            </div>
            <div className="space-y-1.5">
              <span className="block text-[11px] font-semibold text-[#161616]">
                After Image (Umbau)
              </span>
              {renderAssetPicker(
                blok.afterImage,
                (filename) => replaceBlok({ ...blok, afterImage: filename }),
                "ba-after",
              )}
            </div>
          </div>
        );

      case "editorial_grid":
        return (
          <div className="space-y-3">
            <label className="block space-y-1">
              <span className="text-[11px] font-semibold text-[#161616]">
                Grid Heading ({locale.toUpperCase()})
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
                className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs"
              />
            </label>

            <div className="grid grid-cols-2 gap-2">
              <label className="block space-y-1">
                <span className="text-[11px] font-semibold text-[#161616]">Columns</span>
                <select
                  value={blok.columns}
                  onChange={(e) =>
                    replaceBlok({
                      ...blok,
                      columns: e.target.value === "2" ? "2" : "3",
                    })
                  }
                  className="w-full rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-xs"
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
                  className="accent-[#00B3B0]"
                />
                <span>Filter Tabs</span>
              </label>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-[#161616]">
                  Cards ({blok.cards.length})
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
                  className="bw-btn inline-flex items-center gap-1 rounded border border-[#00B3B0]/40 bg-[#00B3B0]/10 px-2 py-0.5 font-mono-tech text-[10px] font-semibold text-[#007B79] cursor-pointer"
                >
                  <Plus className="w-3 h-3" /> Add Card
                </button>
              </div>
              {blok.cards.map((card, idx) => (
                <div
                  key={card._uid}
                  className="rounded-lg border border-[#E5E7EB] bg-[#F6F7F9] p-2.5 space-y-1.5"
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
                      className="flex-1 rounded border border-[#E5E7EB] bg-white px-2 py-1 text-xs font-medium"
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
                    className="w-full rounded border border-[#E5E7EB] bg-white px-2 py-1 text-[11px] text-[#6E6B64]"
                  />
                  <div className="flex items-center gap-1 pt-0.5">
                    {STUDIO_ASSETS.map((asset) => (
                      <button
                        key={asset.id}
                        type="button"
                        onClick={() => {
                          const nextCards = blok.cards.map((c, i) =>
                            i === idx ? { ...c, image: asset.filename } : c,
                          );
                          replaceBlok({ ...blok, cards: nextCards });
                        }}
                        className={`rounded border p-0.5 cursor-pointer ${
                          card.image === asset.filename
                            ? "border-[#00B3B0] ring-1 ring-[#00B3B0]"
                            : "border-transparent opacity-70 hover:opacity-100"
                        }`}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={asset.filename}
                          alt={asset.altEn}
                          className="w-9 h-6 object-cover rounded-[3px]"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case "faq_accordion":
        return (
          <div className="space-y-3">
            <label className="block space-y-1">
              <span className="text-[11px] font-semibold text-[#161616]">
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
                className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs"
              />
            </label>
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-[#161616]">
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
                className="bw-btn inline-flex items-center gap-1 rounded border border-[#00B3B0]/40 bg-[#00B3B0]/10 px-2 py-0.5 font-mono-tech text-[10px] font-semibold text-[#007B79] cursor-pointer"
              >
                <Plus className="w-3 h-3" /> FAQ
              </button>
            </div>
            {blok.items.map((item, idx) => (
              <div
                key={item._uid}
                className="rounded-lg border border-[#E5E7EB] bg-[#F6F7F9] p-2.5 space-y-1.5"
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
                    className="flex-1 rounded border border-[#E5E7EB] bg-white px-2 py-1 text-xs font-semibold"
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
                  className="w-full rounded border border-[#E5E7EB] bg-white px-2 py-1 text-xs"
                />
              </div>
            ))}
          </div>
        );

      case "cta_banner":
        return (
          <div className="space-y-3">
            <label className="block space-y-1">
              <span className="text-[11px] font-semibold text-[#161616]">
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
                className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs"
              />
            </label>
            <div className="grid grid-cols-2 gap-2">
              <label className="block space-y-1">
                <span className="text-[11px] font-semibold text-[#161616]">Button Text</span>
                <input
                  type="text"
                  value={blok.buttonText[locale]}
                  onChange={(e) =>
                    replaceBlok({
                      ...blok,
                      buttonText: { ...blok.buttonText, [locale]: e.target.value },
                    })
                  }
                  className="w-full rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-xs"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-[11px] font-semibold text-[#161616]">Theme</span>
                <select
                  value={blok.surfaceTheme}
                  onChange={(e) =>
                    replaceBlok({
                      ...blok,
                      surfaceTheme: e.target.value === "teal" ? "teal" : "obsidian",
                    })
                  }
                  className="w-full rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-xs"
                >
                  <option value="obsidian">Obsidian (#161616)</option>
                  <option value="teal">Editorial Teal (#007B79)</option>
                </select>
              </label>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="bw-fade-in grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
      {/* Left Studio Sidebar: Blok Tree + Dynamic Schema Inspector */}
      {!liveWebsiteMode && (
        <aside className="lg:col-span-4 space-y-4">
          {/* Blok Tree Card */}
          <section className="bw-card p-3.5 space-y-3">
            <div className="flex items-center justify-between gap-2 border-b border-[#E5E7EB] pb-2.5">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#00B3B0]" />
                <div>
                  <h2 className="text-xs font-bold uppercase tracking-wider text-[#161616]">
                    {locale === "de" ? "Seiten-Blöcke (Bloks)" : "Page Bloks Tree"}
                  </h2>
                  <p className="font-mono-tech text-[10px] text-[#6E6B64]">
                    {body.length} {locale === "de" ? "Sektionen im Schema" : "active sections"}
                  </p>
                </div>
              </div>

              <button
                type="button"
                data-testid="add-blok-btn"
                onClick={() => setShowAddBlokMenu((v) => !v)}
                className="bw-btn inline-flex items-center gap-1 rounded-lg bg-[#00B3B0] hover:bg-[#009693] text-white px-2.5 py-1 text-[11px] font-semibold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Blok</span>
              </button>
            </div>

            {showAddBlokMenu && (
              <div
                data-testid="add-blok-menu"
                className="rounded-lg border border-[#00B3B0]/30 bg-[#00B3B0]/6 p-2 space-y-1.5"
              >
                <div className="font-mono-tech text-[10px] font-semibold text-[#007B79] uppercase">
                  {locale === "de" ? "Komponente einfügen:" : "Insert component blok:"}
                </div>
                <div className="grid grid-cols-1 gap-1">
                  {schemas.map((sc) => (
                    <button
                      key={sc.name}
                      type="button"
                      data-testid={`insert-blok-${sc.name}`}
                      onClick={() => handleAddBlok(sc.name)}
                      className="bw-btn flex items-center justify-between rounded border border-[#E5E7EB] bg-white hover:border-[#00B3B0] px-2.5 py-1.5 text-left text-[11.5px] font-medium cursor-pointer"
                    >
                      <span>{sc.displayName}</span>
                      <span className="font-mono-tech text-[9.5px] text-[#6E6B64]">
                        {sc.name}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-1.5 max-h-[260px] overflow-y-auto pr-1">
              {body.map((blok, idx) => {
                const selected = activeBlok?._uid === blok._uid;
                const isDropTarget = dragOverUid === blok._uid && draggedUid !== blok._uid;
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
                    onClick={() => onSelectBlok(blok._uid)}
                    className={`rounded-xl border px-2.5 py-2 flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                      isDropTarget
                        ? "border-[#0071E3] bg-[#0071E3]/10 ring-1 ring-[#0071E3]"
                        : selected
                          ? "border-[#0071E3] bg-[#0071E3]/[0.06]"
                          : "border-[#E5E7EB] bg-[#F6F7F9]/70 hover:border-slate-300"
                    } ${blok.hidden ? "opacity-55" : ""}`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <GripVertical className="w-3.5 h-3.5 text-slate-400 shrink-0 cursor-grab active:cursor-grabbing" />
                      <div className="min-w-0">
                        <div className="text-[12px] font-semibold text-[#161616] truncate">
                          {idx + 1}. {blok.component}
                        </div>
                        <div className="font-mono-tech text-[10px] text-[#6E6B64] truncate">
                          _uid: {blok._uid}
                        </div>
                      </div>
                    </div>

                    <div
                      className="flex items-center gap-0.5 shrink-0"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        aria-label="Move blok up"
                        disabled={idx === 0}
                        onClick={() => setBody(moveBlok(body, blok._uid, "up"))}
                        className="p-1 rounded hover:bg-white text-slate-500 disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label="Move blok down"
                        disabled={idx === body.length - 1}
                        onClick={() => setBody(moveBlok(body, blok._uid, "down"))}
                        className="p-1 rounded hover:bg-white text-slate-500 disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label="Toggle visibility"
                        onClick={() => setBody(toggleBlokHidden(body, blok._uid))}
                        className="p-1 rounded hover:bg-white text-slate-500 cursor-pointer"
                      >
                        {blok.hidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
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
                        className="p-1 rounded hover:bg-white text-slate-500 cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label="Delete blok"
                        disabled={body.length <= 1}
                        onClick={() => setBody(removeBlok(body, blok._uid))}
                        className="p-1 rounded hover:bg-white text-slate-500 hover:text-rose-600 disabled:opacity-30 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Schema-Driven Field Inspector */}
          <section className="bw-card p-3.5 space-y-3">
            <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-2">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#00B3B0]" />
                <span className="text-xs font-bold uppercase tracking-wider text-[#161616]">
                  {activeBlok ? activeBlok.component : "Field Editor"}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setShowSeoMeta((v) => !v)}
                className="font-mono-tech text-[10px] rounded border border-[#E5E7EB] bg-[#F6F7F9] px-2 py-0.5 text-[#6E6B64] hover:text-[#161616] cursor-pointer"
              >
                {showSeoMeta ? "Blok Fields" : "Page SEO Meta"}
              </button>
            </div>

            {showSeoMeta ? (
              <div className="space-y-3">
                <label className="block space-y-1">
                  <span className="text-[11px] font-semibold text-[#161616]">
                    Meta Title ({locale.toUpperCase()})
                  </span>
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
                    className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-[11px] font-semibold text-[#161616]">
                    Meta Description ({locale.toUpperCase()})
                  </span>
                  <textarea
                    rows={3}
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
                    className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs"
                  />
                </label>
              </div>
            ) : activeBlok ? (
              renderBlokFields(activeBlok)
            ) : null}
          </section>
        </aside>
      )}

      {/* Right Column: Live Visual Preview Viewport */}
      <section
        className={`${liveWebsiteMode ? "lg:col-span-12" : "lg:col-span-8"} bw-card overflow-hidden flex flex-col`}
      >
        {/* Browser Frame + Viewport Controls Bar */}
        <div className="border-b border-[#E5E7EB] bg-[#FFFFFF] px-3.5 py-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {/* Draft Preview vs Published CDN Switcher */}
            <div className="inline-flex rounded-lg border border-[#E5E7EB] bg-[#F6F7F9] p-0.5 font-mono-tech text-[10.5px]">
              <button
                type="button"
                data-testid="canvas-version-draft"
                onClick={() => setCanvasVersion("draft")}
                className={`rounded-md px-2.5 py-1 cursor-pointer transition-colors ${
                  canvasVersion === "draft"
                    ? "bg-[#D97706] text-white font-semibold"
                    : "text-[#6E6B64] hover:text-[#161616]"
                }`}
              >
                Draft Preview
              </button>
              <button
                type="button"
                data-testid="canvas-version-published"
                onClick={() => setCanvasVersion("published")}
                className={`rounded-md px-2.5 py-1 cursor-pointer transition-colors ${
                  canvasVersion === "published"
                    ? "bg-[#00B3B0] text-white font-semibold"
                    : "text-[#6E6B64] hover:text-[#161616]"
                }`}
              >
                Published CDN
              </button>
            </div>

            {!liveWebsiteMode && (
              <button
                type="button"
                data-testid="toggle-overlay-btn"
                onClick={() => setOverlayEnabled((v) => !v)}
                aria-pressed={overlayEnabled}
                className={`bw-btn rounded-lg border px-2.5 py-1 font-mono-tech text-[10.5px] cursor-pointer ${
                  overlayEnabled
                    ? "border-[#00B3B0] bg-[#00B3B0]/10 text-[#007B79] font-semibold"
                    : "border-[#E5E7EB] bg-[#F6F7F9] text-[#6E6B64]"
                }`}
              >
                Click-to-Edit {overlayEnabled ? "ON" : "OFF"}
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {/* Responsive Breakpoints */}
            <div className="hidden sm:inline-flex rounded-lg border border-[#E5E7EB] bg-[#F6F7F9] p-0.5">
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
                    className={`p-1.5 rounded-md cursor-pointer transition-colors ${
                      active
                        ? "bg-white text-[#161616] shadow-xs"
                        : "text-[#6E6B64] hover:text-[#161616]"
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
              className="bw-btn inline-flex items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-[#F6F7F9] hover:bg-white px-2.5 py-1 text-[11px] font-medium text-[#161616] cursor-pointer"
            >
              {liveWebsiteMode ? (
                <>
                  <Minimize2 className="w-3.5 h-3.5 text-[#00B3B0]" />
                  <span>{locale === "de" ? "Studio-Editor zeigen" : "Show CMS Studio"}</span>
                </>
              ) : (
                <>
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span>{locale === "de" ? "Live-Website Modus" : "Live Site View"}</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Rendered Website Viewport Wrapper */}
        <div className="bg-[#DFE2E7]/65 p-2 sm:p-4 overflow-y-auto max-h-[840px]">
          <div
            data-testid="live-preview-frame"
            className={`${viewportWidthClass} bg-[#ECEAE5] border border-[#161616]/15 shadow-sm transition-all duration-200 overflow-hidden`}
          >
            {/* Rendered Client Editorial Top Header (KRONWERK) */}
            <div className="px-6 sm:px-10 py-4 bg-[#ECEAE5] border-b border-[#161616]/12 flex items-center justify-between text-[#161616]">
              <div className="flex items-center gap-3">
                <span className="font-editorial text-[21px] tracking-tight">KRONWERK®</span>
                <span className="font-mono-tech text-[9.5px] uppercase tracking-widest text-[#6E6B64] hidden sm:inline">
                  /{activeCanvasStory.full_slug} · {canvasVersion.toUpperCase()}
                </span>
              </div>
              <div className="flex items-center gap-5 font-mono-tech text-[10.5px] uppercase tracking-wider text-[#6E6B64]">
                <span>Projekte</span>
                <span>Leistungen</span>
                <span className="text-[#161616] font-semibold">Berlin</span>
              </div>
            </div>

            <BlokRenderer
              bloks={activeCanvasStory.content.body}
              locale={locale}
              overlayEnabled={!liveWebsiteMode && overlayEnabled && canvasVersion === "draft"}
              selectedBlokUid={selectedBlokUid}
              onSelectBlok={onSelectBlok}
            />

            {/* Rendered Client Editorial Footer */}
            <footer className="px-6 sm:px-10 py-6 bg-[#ECEAE5] border-t border-[#161616]/12 flex flex-wrap items-center justify-between gap-2 font-mono-tech text-[10.5px] text-[#6E6B64]">
              <span>© 2026 KRONWERK Architektur &amp; Digital GmbH</span>
              <span>Rendered via Dynamic Next.js BlokRenderer ({locale.toUpperCase()})</span>
            </footer>
          </div>
        </div>
      </section>
    </div>
  );
}
