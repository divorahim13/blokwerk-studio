export type Locale = "de" | "en";
export type ViewportMode = "desktop" | "tablet" | "mobile";
export type StudioTab = "editor" | "models" | "api" | "quality" | "inquiries";
export type DeliveryVersion = "draft" | "published";

export interface AdminUserSession {
  email: string;
  name: string;
  role: "admin" | "editor";
  exp: number;
}

export interface ClientInquiryRecord {
  id: string;
  name: string;
  company: string;
  email: string;
  projectType: string;
  message: string;
  sourceSlug: string;
  createdAt: string;
  status: "neu" | "in_bearbeitung" | "beantwortet";
}

export interface LocalizedString {
  de: string;
  en: string;
}

export interface StudioAsset {
  id: string;
  filename: string;
  titleDe: string;
  titleEn: string;
  altDe: string;
  altEn: string;
  dimensions: string;
}

export interface SbBlokBase {
  _uid: string;
  component: SbComponentKey;
  _editable?: string;
  hidden?: boolean;
}

export type SbComponentKey =
  | "hero_editorial"
  | "kpi_strip"
  | "before_after_showcase"
  | "editorial_grid"
  | "faq_accordion"
  | "cta_banner";

export interface HeroEditorialBlok extends SbBlokBase {
  component: "hero_editorial";
  eyebrow: LocalizedString;
  headline: LocalizedString;
  subcopy: LocalizedString;
  ctaLabel: LocalizedString;
  ctaHref: string;
  surfaceTheme: "alabaster" | "obsidian";
  coverImage: string;
  coverAlt: LocalizedString;
}

export interface KpiMetricItem {
  _uid: string;
  value: string;
  label: LocalizedString;
  footnote: LocalizedString;
}

export interface KpiStripBlok extends SbBlokBase {
  component: "kpi_strip";
  sectionTitle: LocalizedString;
  metrics: KpiMetricItem[];
}

export interface BeforeAfterShowcaseBlok extends SbBlokBase {
  component: "before_after_showcase";
  eyebrow: LocalizedString;
  heading: LocalizedString;
  description: LocalizedString;
  beforeLabel: LocalizedString;
  afterLabel: LocalizedString;
  beforeImage: string;
  afterImage: string;
  locationMeta: string;
}

export interface EditorialGridCard {
  _uid: string;
  category: "Flagship" | "Audio" | "Optik" | "Enterprise";
  year: string;
  priceEur?: string;
  swatches?: string[];
  title: LocalizedString;
  excerpt: LocalizedString;
  image: string;
  imageAlt: LocalizedString;
}

export interface EditorialGridBlok extends SbBlokBase {
  component: "editorial_grid";
  heading: LocalizedString;
  columns: "2" | "3";
  enableFilter: boolean;
  cards: EditorialGridCard[];
}

export interface FaqEntryItem {
  _uid: string;
  question: LocalizedString;
  answer: LocalizedString;
}

export interface FaqAccordionBlok extends SbBlokBase {
  component: "faq_accordion";
  heading: LocalizedString;
  items: FaqEntryItem[];
}

export interface CtaBannerBlok extends SbBlokBase {
  component: "cta_banner";
  eyebrow: LocalizedString;
  headline: LocalizedString;
  buttonText: LocalizedString;
  surfaceTheme: "obsidian" | "teal";
}

export type SbBlokData =
  | HeroEditorialBlok
  | KpiStripBlok
  | BeforeAfterShowcaseBlok
  | EditorialGridBlok
  | FaqAccordionBlok
  | CtaBannerBlok;

export interface SbStoryContent {
  _uid: string;
  component: "page";
  metaTitle: LocalizedString;
  metaDescription: LocalizedString;
  body: SbBlokData[];
}

export interface SbStoryData {
  id: number;
  uuid: string;
  name: string;
  slug: string;
  full_slug: string;
  created_at: string;
  updated_at: string;
  published_at: string | null;
  first_published_at: string | null;
  lang: Locale;
  is_startpage: boolean;
  tag_list: string[];
  content: SbStoryContent;
}

export interface SbDeliveryResponse {
  story: SbStoryData;
  cv: number;
  version: DeliveryVersion;
  cacheStatus: "DRAFT_BYPASS" | "CDN_HIT" | "REVALIDATED";
  adapterMode: "storyblok_local_v2" | "storyblok_remote_v2";
}

export type SbFieldType =
  | "text"
  | "textarea"
  | "asset"
  | "option"
  | "boolean"
  | "bloks";

export interface SbSchemaField {
  key: string;
  labelDe: string;
  labelEn: string;
  type: SbFieldType;
  required: boolean;
  translatable: boolean;
  maxLength?: number;
  options?: string[];
  description: string;
}

export interface SbComponentSchema {
  name: SbComponentKey;
  displayName: string;
  isRoot: boolean;
  isNestable: boolean;
  category: "Editorial" | "Data" | "Interactive";
  fields: SbSchemaField[];
}

export interface DiffEntry {
  uid: string;
  component: string;
  fieldPath: string;
  changeType: "modified" | "added" | "removed" | "reordered";
  draftSummary: string;
  publishedSummary: string;
}

export interface RevalidateLogEntry {
  id: string;
  timestamp: string;
  fullSlug: string;
  action: "published" | "webhook_revalidate";
  previousCv: number;
  nextCv: number;
  latencyMs: number;
}

export interface QualityAuditReport {
  payloadBytes: number;
  payloadKb: number;
  h1Count: number;
  singleH1Valid: boolean;
  metaTitleLength: number;
  metaDescLength: number;
  seoValid: boolean;
  missingAltCount: number;
  totalAssetsCount: number;
  visibleBloksCount: number;
  hiddenBloksCount: number;
  contrastRatioEditorial: string;
  lighthouseReadinessScore: number;
}
