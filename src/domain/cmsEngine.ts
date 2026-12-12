import { z } from "zod";
import type {
  DiffEntry,
  Locale,
  QualityAuditReport,
  SbBlokData,
  SbComponentKey,
  SbComponentSchema,
  SbFieldType,
  SbStoryData,
} from "@/domain/storyblokTypes";

const localizedSchema = z.object({
  de: z.string().min(1),
  en: z.string().min(1),
});

export const heroBlokSchema = z.object({
  _uid: z.string().min(2),
  component: z.literal("hero_editorial"),
  _editable: z.string().optional(),
  hidden: z.boolean().optional(),
  eyebrow: localizedSchema,
  headline: localizedSchema,
  subcopy: localizedSchema,
  ctaLabel: localizedSchema,
  ctaHref: z.string().min(1),
  surfaceTheme: z.enum(["alabaster", "obsidian"]),
  coverImage: z.string().min(1),
  coverAlt: localizedSchema,
});

export const storyUpdatePayloadSchema = z.object({
  lang: z.enum(["de", "en"]).optional(),
  content: z.object({
    _uid: z.string().min(1),
    component: z.literal("page"),
    metaTitle: localizedSchema,
    metaDescription: localizedSchema,
    body: z.array(z.record(z.string(), z.unknown())).min(1),
  }),
});

export const publishPayloadSchema = z.object({
  full_slug: z.string().min(1),
});

export const revalidatePayloadSchema = z.object({
  full_slug: z.string().min(1),
  story_id: z.number().int().positive().optional(),
  action: z.enum(["published", "unpublished", "manual"]).default("published"),
});

export const addSchemaFieldPayloadSchema = z.object({
  componentName: z.enum([
    "hero_editorial",
    "kpi_strip",
    "before_after_showcase",
    "editorial_grid",
    "faq_accordion",
    "cta_banner",
  ]),
  key: z
    .string()
    .min(2)
    .max(40)
    .regex(/^[a-z][a-z0-9_]*$/, "Snake-case identifier required (e.g. badge_label)"),
  labelDe: z.string().min(2).max(60),
  labelEn: z.string().min(2).max(60),
  type: z.enum(["text", "textarea", "asset", "option", "boolean", "bloks"] satisfies readonly SbFieldType[]),
  required: z.boolean(),
  translatable: z.boolean(),
});

export const loginPayloadSchema = z.object({
  email: z.string().email(),
  password: z.string().min(4),
});

export const inquiryPayloadSchema = z.object({
  name: z.string().min(2).max(80),
  company: z.string().max(80).default("Privat / Unbekannt"),
  email: z.string().email(),
  projectType: z.string().min(2).max(80).default("MODUL S1 Pro · Pre-Order / Fleet"),
  message: z.string().min(5).max(1000),
  sourceSlug: z.string().min(1).max(80).default("home"),
});

export const createStoryPayloadSchema = z.object({
  slug: z
    .string()
    .min(2)
    .max(50)
    .regex(/^[a-z0-9-/]+$/, "Lowercase slug only (e.g. projekte/munich-hub)"),
  name: z.string().min(2).max(80),
});

export function cloneStory(story: SbStoryData): SbStoryData {
  return JSON.parse(JSON.stringify(story)) as SbStoryData;
}

export function moveBlok(
  body: ReadonlyArray<SbBlokData>,
  uid: string,
  direction: "up" | "down",
): SbBlokData[] {
  const index = body.findIndex((b) => b._uid === uid);
  if (index === -1) return [...body];
  const target = direction === "up" ? index - 1 : index + 1;
  if (target < 0 || target >= body.length) return [...body];
  const next = [...body];
  const currentItem = next[index];
  const swapItem = next[target];
  if (!currentItem || !swapItem) return [...body];
  next[index] = swapItem;
  next[target] = currentItem;
  return next;
}

export function duplicateBlok(
  body: ReadonlyArray<SbBlokData>,
  uid: string,
  suffix: string,
): SbBlokData[] {
  const idx = body.findIndex((b) => b._uid === uid);
  if (idx === -1) return [...body];
  const src = body[idx];
  if (!src) return [...body];
  const copy = JSON.parse(JSON.stringify(src)) as SbBlokData;
  copy._uid = `${src._uid}-copy-${suffix}`;
  const next = [...body];
  next.splice(idx + 1, 0, copy);
  return next;
}

export function removeBlok(
  body: ReadonlyArray<SbBlokData>,
  uid: string,
): SbBlokData[] {
  if (body.length <= 1) return [...body];
  return body.filter((b) => b._uid !== uid);
}

export function toggleBlokHidden(
  body: ReadonlyArray<SbBlokData>,
  uid: string,
): SbBlokData[] {
  return body.map((b) => (b._uid === uid ? { ...b, hidden: !b.hidden } : b));
}

export function createTemplateBlok(
  component: SbComponentKey,
  uid: string,
): SbBlokData {
  switch (component) {
    case "hero_editorial":
      return {
        _uid: uid,
        component: "hero_editorial",
        eyebrow: { de: "NEU · MODUL SERIES", en: "NEW · MODUL SERIES" },
        headline: {
          de: "Präzision in Grade-5-Titan.",
          en: "Engineered in Grade 5 Titanium.",
        },
        subcopy: {
          de: "Direkt im Headless-CMS modular konfiguriert und edge-cached via Next.js App Router.",
          en: "Configured natively in the headless CMS schema and edge-delivered via Next.js.",
        },
        ctaLabel: { de: "Jetzt entdecken", en: "Explore Hardware" },
        ctaHref: "#before-after",
        surfaceTheme: "obsidian",
        coverImage: "/assets/modul-pro-titanium.jpg",
        coverAlt: {
          de: "MODUL S1 Pro Smartphone aus gebürstetem Titan Natur",
          en: "MODUL S1 Pro flagship smartphone in brushed natural titanium",
        },
      };
    case "kpi_strip":
      return {
        _uid: uid,
        component: "kpi_strip",
        sectionTitle: { de: "PRO BENTO · HARDWARE-TELEMETRIE", en: "PRO BENTO · SILICON BENCHMARKS" },
        metrics: [
          {
            _uid: `${uid}-k1`,
            value: "M4 Core",
            label: { de: "16-Core Neural Architecture", en: "16-Core Neural Architecture" },
            footnote: { de: "0,4 ms On-Device Latenz", en: "0.4 ms on-device inference" },
          },
          {
            _uid: `${uid}-k2`,
            value: "Grade 5",
            label: { de: "CNC-gefrästes Titan-Chassis", en: "CNC-Milled Titanium Frame" },
            footnote: { de: "178 g · IP68 Saphirglas", en: "178 g · IP68 Sapphire" },
          },
          {
            _uid: `${uid}-k3`,
            value: "38 Std.",
            label: { de: "Dual-Cell Dauerlaufzeit", en: "Dual-Cell Endurance" },
            footnote: { de: "65W USB-C Schnellladung", en: "65W USB-C fast charge" },
          },
        ],
      };
    case "before_after_showcase":
      return {
        _uid: uid,
        component: "before_after_showcase",
        eyebrow: { de: "FINISH & CHASSIS KONFIGURATOR", en: "FINISH & CHASSIS STUDIO" },
        heading: {
          de: "Titan Natur vs. Obsidian Graphit",
          en: "Natural Titanium vs. Obsidian Graphite",
        },
        description: {
          de: "Vergleichen Sie Rückansicht mit Saphir-Optik und OLED-Frontglas oder wählen Sie Ihre Wunschkonfiguration für den Warenkorb.",
          en: "Compare the sapphire triple-lens housing against the ceramic-shield OLED display and add your exact tier to bag.",
        },
        beforeLabel: { de: "TITAN NATUR · OPTIK", en: "NATURAL TITANIUM · OPTICS" },
        afterLabel: { de: "OBSIDIAN · FRONTGLAS", en: "OBSIDIAN · DISPLAY" },
        beforeImage: "/assets/modul-pro-titanium.jpg",
        afterImage: "/assets/modul-pro-graphite.jpg",
        locationMeta: "Berlin Hardware Lab · Serie 2026",
      };
    case "editorial_grid":
      return {
        _uid: uid,
        component: "editorial_grid",
        heading: { de: "Alle Modelle im Überblick.", en: "Explore the Full Lineup." },
        columns: "2",
        enableFilter: true,
        cards: [
          {
            _uid: `${uid}-c1`,
            category: "Flagship",
            year: "Ab 1.199 €",
            priceEur: "1.199 €",
            swatches: ["#B8B0A4", "#1D1D1F", "#E2E4E9"],
            title: { de: "MODUL S1 Pro", en: "MODUL S1 Pro" },
            excerpt: {
              de: "6,3″ Pro-Motion OLED, M4 Neural Chip und dreifach Saphir-Teleobjektiv.",
              en: "6.3″ Pro-Motion OLED, M4 Neural silicon, and sapphire triple-lens array.",
            },
            image: "/assets/modul-pro-titanium.jpg",
            imageAlt: { de: "MODUL S1 Pro Titan", en: "MODUL S1 Pro Titanium" },
          },
          {
            _uid: `${uid}-c2`,
            category: "Audio",
            year: "549 €",
            priceEur: "549 €",
            swatches: ["#D2D4D9", "#2C2C2E"],
            title: { de: "MODUL Studio H1", en: "MODUL Studio H1" },
            excerpt: {
              de: "Verlustfreies USB-C Audio, eloxierte Aluminiumschalen und atmungsaktive Merinopolster.",
              en: "Lossless USB-C acoustics with anodized aluminum cups and merino wool cushions.",
            },
            image: "/assets/modul-headphones.jpg",
            imageAlt: { de: "MODUL Studio H1 Kopfhörer", en: "MODUL Studio H1 headphones" },
          },
        ],
      };
    case "faq_accordion":
      return {
        _uid: uid,
        component: "faq_accordion",
        heading: { de: "Technische Spezifikationen & Bestellung", en: "Technical Specs & Orders" },
        items: [
          {
            _uid: `${uid}-f1`,
            question: {
              de: "Wie schnell greifen Store-Inhaltsänderungen?",
              en: "How fast do storefront updates go live?",
            },
            answer: {
              de: "Im Visual Editor sofort als Live-Vorschau; öffentlich unmittelbar nach Klick auf Veröffentlichen mit Storyblok-ISR.",
              en: "Instantly inside Draft Visual Preview, and globally after Publish via On-Demand ISR.",
            },
          },
        ],
      };
    case "cta_banner":
      return {
        _uid: uid,
        component: "cta_banner",
        eyebrow: { de: "BUSINESS & PRE-ORDER SERVICE", en: "ENTERPRISE & PRE-ORDER" },
        headline: {
          de: "MODUL Fleet für Unternehmen oder persönliche Beratung.",
          en: "Configure MODUL Fleet or request specialist hardware guidance.",
        },
        buttonText: { de: "Beratung & Pre-Order anfragen", en: "Request Pre-Order / Demo" },
        surfaceTheme: "obsidian",
      };
  }
}

function summarizeVal(v: unknown): string {
  if (typeof v === "string") return v.length > 52 ? `${v.slice(0, 49)}...` : v;
  if (typeof v === "boolean" || typeof v === "number") return String(v);
  if (v && typeof v === "object" && "de" in v) {
    const loc = v as { de?: unknown };
    if (typeof loc.de === "string") {
      return loc.de.length > 52 ? `${loc.de.slice(0, 49)}...` : loc.de;
    }
  }
  return JSON.stringify(v).slice(0, 52);
}

export function calculateStoryDiff(
  draft: SbStoryData,
  published: SbStoryData,
): DiffEntry[] {
  const diffs: DiffEntry[] = [];

  if (
    draft.content.metaTitle.de !== published.content.metaTitle.de ||
    draft.content.metaTitle.en !== published.content.metaTitle.en
  ) {
    diffs.push({
      uid: draft.content._uid,
      component: "page",
      fieldPath: "metaTitle",
      changeType: "modified",
      draftSummary: summarizeVal(draft.content.metaTitle),
      publishedSummary: summarizeVal(published.content.metaTitle),
    });
  }

  const pubMap = new Map(published.content.body.map((b, idx) => [b._uid, { blok: b, idx }]));
  const draftMap = new Map(draft.content.body.map((b, idx) => [b._uid, { blok: b, idx }]));

  draft.content.body.forEach((dBlok, dIdx) => {
    const pubMatch = pubMap.get(dBlok._uid);
    if (!pubMatch) {
      diffs.push({
        uid: dBlok._uid,
        component: dBlok.component,
        fieldPath: "blok (added)",
        changeType: "added",
        draftSummary: `New ${dBlok.component} @ #${dIdx + 1}`,
        publishedSummary: "—",
      });
      return;
    }
    if (pubMatch.idx !== dIdx) {
      diffs.push({
        uid: dBlok._uid,
        component: dBlok.component,
        fieldPath: "order.position",
        changeType: "reordered",
        draftSummary: `Pos #${dIdx + 1}`,
        publishedSummary: `Pos #${pubMatch.idx + 1}`,
      });
    }
    const keys = new Set([...Object.keys(dBlok), ...Object.keys(pubMatch.blok)]);
    for (const key of keys) {
      if (key === "_uid" || key === "component" || key === "_editable") continue;
      const dVal = (dBlok as unknown as Record<string, unknown>)[key];
      const pVal = (pubMatch.blok as unknown as Record<string, unknown>)[key];
      if (JSON.stringify(dVal) !== JSON.stringify(pVal)) {
        diffs.push({
          uid: dBlok._uid,
          component: dBlok.component,
          fieldPath: `${dBlok.component}.${key}`,
          changeType: "modified",
          draftSummary: summarizeVal(dVal),
          publishedSummary: summarizeVal(pVal),
        });
      }
    }
  });

  published.content.body.forEach((pBlok) => {
    if (!draftMap.has(pBlok._uid)) {
      diffs.push({
        uid: pBlok._uid,
        component: pBlok.component,
        fieldPath: "blok (removed)",
        changeType: "removed",
        draftSummary: "Removed",
        publishedSummary: pBlok.component,
      });
    }
  });

  return diffs;
}

export function evaluateSeoAndQualityBudget(
  story: SbStoryData,
  locale: Locale,
): QualityAuditReport {
  const payloadStr = JSON.stringify(story);
  const payloadBytes = new TextEncoder().encode(payloadStr).length;
  const payloadKb = Number((payloadBytes / 1024).toFixed(2));

  const visibleBloks = story.content.body.filter((b) => !b.hidden);
  const hiddenBloks = story.content.body.length - visibleBloks.length;

  const heroVisible = visibleBloks.filter((b) => b.component === "hero_editorial");
  const h1Count = heroVisible.length;
  const singleH1Valid = h1Count === 1;

  const metaTitleLength = story.content.metaTitle[locale].trim().length;
  const metaDescLength = story.content.metaDescription[locale].trim().length;
  const seoValid =
    singleH1Valid &&
    metaTitleLength >= 15 &&
    metaTitleLength <= 72 &&
    metaDescLength >= 40 &&
    metaDescLength <= 180;

  let totalAssetsCount = 0;
  let missingAltCount = 0;
  for (const b of visibleBloks) {
    if (b.component === "hero_editorial") {
      totalAssetsCount += 1;
      if (!b.coverAlt[locale].trim()) missingAltCount += 1;
    } else if (b.component === "before_after_showcase") {
      totalAssetsCount += 2;
      if (!b.beforeLabel[locale].trim() || !b.afterLabel[locale].trim()) {
        missingAltCount += 1;
      }
    } else if (b.component === "editorial_grid") {
      for (const c of b.cards) {
        totalAssetsCount += 1;
        if (!c.imageAlt[locale].trim()) missingAltCount += 1;
      }
    }
  }

  let score = 100;
  if (!singleH1Valid) score -= 12;
  if (!seoValid) score -= 8;
  if (missingAltCount > 0) score -= missingAltCount * 6;
  if (payloadKb > 64) score -= 5;

  return {
    payloadBytes,
    payloadKb,
    h1Count,
    singleH1Valid,
    metaTitleLength,
    metaDescLength,
    seoValid,
    missingAltCount,
    totalAssetsCount,
    visibleBloksCount: visibleBloks.length,
    hiddenBloksCount: hiddenBloks,
    contrastRatioEditorial: "14.6:1 (AAA)",
    lighthouseReadinessScore: Math.max(60, score),
  };
}

export function buildStoryblokManagementJson(schema: SbComponentSchema): Record<string, unknown> {
  const mappedFields: Record<string, unknown> = {};
  schema.fields.forEach((f, idx) => {
    mappedFields[f.key] = {
      type: f.type,
      pos: idx,
      required: f.required,
      translatable: f.translatable,
      ...(f.maxLength ? { max_length: f.maxLength } : {}),
      ...(f.options
        ? {
            options: f.options.map((opt) => ({
              name: opt,
              value: opt,
            })),
          }
        : {}),
    };
  });

  return {
    component: {
      name: schema.name,
      display_name: schema.displayName,
      is_root: schema.isRoot,
      is_nestable: schema.isNestable,
      schema: mappedFields,
    },
  };
}
