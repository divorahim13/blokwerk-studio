import zlib from "node:zlib";
import { cloneStory, createTemplateBlok } from "@/domain/cmsEngine";
import {
  INITIAL_COMPONENT_SCHEMAS,
  INITIAL_CV,
  INITIAL_STORIES,
} from "@/domain/seedData";
import type {
  ClientInquiryRecord,
  DeliveryVersion,
  Locale,
  RevalidateLogEntry,
  SbBlokData,
  SbComponentSchema,
  SbDeliveryResponse,
  SbStoryContent,
  SbStoryData,
} from "@/domain/storyblokTypes";

export const PUB_STATE_COOKIE = "bw_pub_state";
export const DRAFT_STATE_COOKIE = "bw_draft_state";

interface UploadedAssetRecord {
  id: string;
  filename: string;
  mimeType: string;
  buffer: Buffer;
  createdAt: string;
}

interface CmsSpaceStore {
  cv: number;
  draftStories: Record<string, SbStoryData>;
  publishedStories: Record<string, SbStoryData>;
  schemas: SbComponentSchema[];
  revalidateLogs: RevalidateLogEntry[];
  inquiries: ClientInquiryRecord[];
  uploadedAssets: Record<string, UploadedAssetRecord>;
}

function createInitialStore(): CmsSpaceStore {
  const draftStories: Record<string, SbStoryData> = {};
  const publishedStories: Record<string, SbStoryData> = {};
  for (const [slug, story] of Object.entries(INITIAL_STORIES)) {
    draftStories[slug] = cloneStory(story);
    publishedStories[slug] = cloneStory(story);
  }
  return {
    cv: INITIAL_CV,
    draftStories,
    publishedStories,
    schemas: JSON.parse(JSON.stringify(INITIAL_COMPONENT_SCHEMAS)) as SbComponentSchema[],
    revalidateLogs: [
      {
        id: "rev-seed-01",
        timestamp: "2026-12-11T16:40:00.000Z",
        fullSlug: "home",
        action: "published",
        previousCv: INITIAL_CV - 120,
        nextCv: INITIAL_CV,
        latencyMs: 18,
      },
    ],
    inquiries: [
      {
        id: "inq-seed-01",
        name: "Dr. Hendrik Lindner",
        company: "Nordwerk Systems GmbH",
        email: "h.lindner@nordwerk-systems.de",
        projectType: "MODUL Fleet · 24× S1 Pro Titanium",
        message:
          "Wir evaluieren 24× MODUL S1 Pro (512 GB Titan Natur) inkl. Zero-Touch MDM-Provisionierung für unser Berliner Engineering-Team.",
        sourceSlug: "home",
        createdAt: "2026-12-11T14:22:00.000Z",
        status: "neu",
      },
    ],
    uploadedAssets: {},
  };
}

const globalForStore = globalThis as unknown as {
  __blokwerkStore?: CmsSpaceStore;
};

function getStore(): CmsSpaceStore {
  if (!globalForStore.__blokwerkStore) {
    globalForStore.__blokwerkStore = createInitialStore();
  }
  return globalForStore.__blokwerkStore;
}

export interface CompactCookieOverlay {
  cv?: number;
  stories?: Record<string, SbStoryContent>;
}

export function encodeStateCookie(
  storyMap: Record<string, SbStoryData>,
  cv: number,
): string | null {
  try {
    const compact: CompactCookieOverlay = { cv, stories: {} };
    for (const [slug, st] of Object.entries(storyMap)) {
      const seed = INITIAL_STORIES[slug];
      if (!seed || JSON.stringify(st.content) !== JSON.stringify(seed.content)) {
        compact.stories![slug] = st.content;
      }
    }
    if (Object.keys(compact.stories ?? {}).length === 0) {
      return "";
    }
    const deflated = zlib.deflateRawSync(
      Buffer.from(JSON.stringify(compact), "utf8"),
    );
    const encoded = deflated.toString("base64url");
    return encoded.length <= 3600 ? encoded : null;
  } catch {
    return null;
  }
}

export function decodeStateCookie(
  rawValue: string | undefined | null,
): CompactCookieOverlay | null {
  if (!rawValue) return null;
  try {
    const buf = Buffer.from(rawValue, "base64url");
    const inflated = zlib.inflateRawSync(buf).toString("utf8");
    return JSON.parse(inflated) as CompactCookieOverlay;
  } catch {
    return null;
  }
}

export function listAllStories(
  version: DeliveryVersion,
  cookieRaw?: string | null,
): SbStoryData[] {
  const store = getStore();
  const baseMap =
    version === "draft" ? store.draftStories : store.publishedStories;
  const overlay = decodeStateCookie(cookieRaw);

  const out: Record<string, SbStoryData> = {};
  for (const [slug, s] of Object.entries(baseMap)) {
    out[slug] = cloneStory(s);
  }
  if (overlay?.stories) {
    for (const [slug, content] of Object.entries(overlay.stories)) {
      const target = out[slug] ?? cloneStory(INITIAL_STORIES.home!);
      target.slug = slug.split("/").pop() ?? slug;
      target.full_slug = slug;
      target.content = JSON.parse(JSON.stringify(content)) as SbStoryContent;
      out[slug] = target;
    }
  }
  return Object.values(out);
}

export function getStoryDelivery(
  fullSlug: string,
  version: DeliveryVersion,
  lang: Locale,
  cookieRaw?: string | null,
): SbDeliveryResponse | null {
  const store = getStore();
  const sourceMap =
    version === "draft" ? store.draftStories : store.publishedStories;
  const overlay = decodeStateCookie(cookieRaw);

  let story = sourceMap[fullSlug] ? cloneStory(sourceMap[fullSlug]!) : null;
  if (overlay?.stories?.[fullSlug]) {
    if (!story) {
      story = cloneStory(INITIAL_STORIES.home!);
      story.slug = fullSlug.split("/").pop() ?? fullSlug;
      story.full_slug = fullSlug;
    }
    story.content = JSON.parse(
      JSON.stringify(overlay.stories[fullSlug]),
    ) as SbStoryContent;
  }

  if (!story) return null;
  story.lang = lang;

  return {
    story,
    cv: Math.max(store.cv, overlay?.cv ?? 0),
    version,
    cacheStatus: version === "draft" ? "DRAFT_BYPASS" : "CDN_HIT",
    adapterMode: process.env.STORYBLOK_PREVIEW_TOKEN
      ? "storyblok_remote_v2"
      : "storyblok_local_v2",
  };
}

export function updateDraftStory(
  fullSlug: string,
  body: SbBlokData[],
  metaTitle?: { de: string; en: string },
  metaDescription?: { de: string; en: string },
  lang?: Locale,
): { updated: SbStoryData; draftCookie: string | null } | null {
  const store = getStore();
  const current = store.draftStories[fullSlug];
  if (!current) return null;

  const updated = cloneStory(current);
  updated.updated_at = new Date().toISOString();
  if (lang) updated.lang = lang;
  if (metaTitle) updated.content.metaTitle = metaTitle;
  if (metaDescription) updated.content.metaDescription = metaDescription;
  updated.content.body = JSON.parse(JSON.stringify(body)) as SbBlokData[];
  store.draftStories[fullSlug] = updated;

  return {
    updated: cloneStory(updated),
    draftCookie: encodeStateCookie(store.draftStories, store.cv),
  };
}

export function publishDraftStory(
  fullSlug: string,
  draftCookieRaw?: string | null,
): {
  published: SbStoryData;
  cv: number;
  log: RevalidateLogEntry;
  pubCookie: string | null;
} | null {
  const store = getStore();
  const draftFromCookie = decodeStateCookie(draftCookieRaw)?.stories?.[fullSlug];

  let draft = store.draftStories[fullSlug];
  if (!draft) return null;
  if (draftFromCookie) {
    const hydrated = cloneStory(draft);
    hydrated.content = JSON.parse(JSON.stringify(draftFromCookie)) as SbStoryContent;
    store.draftStories[fullSlug] = hydrated;
    draft = hydrated;
  }

  const previousCv = store.cv;
  const nextCv = Math.max(previousCv + 1, Math.floor(Date.now() / 1000));
  store.cv = nextCv;

  const nowIso = new Date().toISOString();
  const nextDraft = cloneStory(draft);
  nextDraft.published_at = nowIso;
  nextDraft.updated_at = nowIso;
  store.draftStories[fullSlug] = nextDraft;

  const published = cloneStory(nextDraft);
  store.publishedStories[fullSlug] = published;

  const log: RevalidateLogEntry = {
    id: `rev-${nextCv}`,
    timestamp: nowIso,
    fullSlug,
    action: "published",
    previousCv,
    nextCv,
    latencyMs: 14,
  };
  store.revalidateLogs = [log, ...store.revalidateLogs].slice(0, 15);

  return {
    published: cloneStory(published),
    cv: nextCv,
    log,
    pubCookie: encodeStateCookie(store.publishedStories, nextCv),
  };
}

export function createStoryEntry(slug: string, name: string): SbStoryData {
  const store = getStore();
  const existing = store.draftStories[slug];
  if (existing) return cloneStory(existing);

  const nowIso = new Date().toISOString();
  const created: SbStoryData = {
    id: 4019200 + Object.keys(store.draftStories).length + 1,
    uuid: `st-${Date.now().toString(36)}`,
    name,
    slug: slug.split("/").pop() ?? slug,
    full_slug: slug,
    created_at: nowIso,
    updated_at: nowIso,
    published_at: nowIso,
    first_published_at: nowIso,
    lang: "de",
    is_startpage: false,
    tag_list: ["editorial"],
    content: {
      _uid: `root-${slug}`,
      component: "page",
      metaTitle: {
        de: `${name} · MODUL® Berlin`,
        en: `${name} · MODUL® Berlin`,
      },
      metaDescription: {
        de: `Dynamisch angelegte CMS-Seite für ${name}.`,
        en: `Dynamically registered CMS story for ${name}.`,
      },
      body: [createTemplateBlok("hero_editorial", `blk-hero-${Date.now().toString(36)}`)],
    },
  };

  store.draftStories[slug] = cloneStory(created);
  store.publishedStories[slug] = cloneStory(created);
  return cloneStory(created);
}

export function recordWebhookRevalidation(
  fullSlug: string,
  action: "published" | "unpublished" | "manual",
): { cv: number; log: RevalidateLogEntry } {
  const store = getStore();
  const previousCv = store.cv;
  const nextCv = previousCv + 1;
  store.cv = nextCv;

  const log: RevalidateLogEntry = {
    id: `wh-${nextCv}`,
    timestamp: new Date().toISOString(),
    fullSlug,
    action: action === "published" ? "published" : "webhook_revalidate",
    previousCv,
    nextCv,
    latencyMs: 11,
  };
  store.revalidateLogs = [log, ...store.revalidateLogs].slice(0, 15);
  return { cv: nextCv, log };
}

export function getComponentSchemas(): SbComponentSchema[] {
  return JSON.parse(JSON.stringify(getStore().schemas)) as SbComponentSchema[];
}

export function addFieldToSchema(
  componentName: string,
  field: SbComponentSchema["fields"][number],
): SbComponentSchema[] {
  const store = getStore();
  store.schemas = store.schemas.map((sc) => {
    if (sc.name !== componentName) return sc;
    const filtered = sc.fields.filter((f) => f.key !== field.key);
    return { ...sc, fields: [...filtered, field] };
  });
  return getComponentSchemas();
}

export function getRevalidateLogs(): RevalidateLogEntry[] {
  return [...getStore().revalidateLogs];
}

export function getInquiries(): ClientInquiryRecord[] {
  return [...getStore().inquiries];
}

export function addInquiry(
  input: Omit<ClientInquiryRecord, "id" | "createdAt" | "status">,
): ClientInquiryRecord {
  const store = getStore();
  const record: ClientInquiryRecord = {
    ...input,
    id: `inq-${Date.now().toString(36)}`,
    createdAt: new Date().toISOString(),
    status: "neu",
  };
  store.inquiries = [record, ...store.inquiries].slice(0, 40);
  return record;
}

export function updateInquiryStatus(
  id: string,
  status: ClientInquiryRecord["status"],
): ClientInquiryRecord[] {
  const store = getStore();
  store.inquiries = store.inquiries.map((item) =>
    item.id === id ? { ...item, status } : item,
  );
  return getInquiries();
}

export function saveUploadedAsset(
  filename: string,
  mimeType: string,
  buffer: Buffer,
): { id: string; url: string } {
  const store = getStore();
  if (!store.uploadedAssets) store.uploadedAssets = {};
  const id = `up-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  store.uploadedAssets[id] = {
    id,
    filename,
    mimeType,
    buffer,
    createdAt: new Date().toISOString(),
  };
  return { id, url: `/api/assets/${id}` };
}

export function getUploadedAsset(id: string): UploadedAssetRecord | null {
  const store = getStore();
  return store.uploadedAssets?.[id] ?? null;
}
