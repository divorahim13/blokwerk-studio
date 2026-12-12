"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { calculateStoryDiff, cloneStory } from "@/domain/cmsEngine";
import {
  INITIAL_COMPONENT_SCHEMAS,
  INITIAL_CV,
  INITIAL_STORIES,
} from "@/domain/seedData";
import type {
  AdminUserSession,
  ClientInquiryRecord,
  Locale,
  RevalidateLogEntry,
  SbComponentSchema,
  SbDeliveryResponse,
  SbStoryData,
  StudioTab,
} from "@/domain/storyblokTypes";
import { ApiCachingInspector } from "@/components/studio/ApiCachingInspector";
import { ContentModelLab } from "@/components/studio/ContentModelLab";
import { InquiriesInboxPanel } from "@/components/studio/InquiriesInboxPanel";
import { QualityAuditPanel } from "@/components/studio/QualityAuditPanel";
import { VisualEditorWorkspace } from "@/components/studio/VisualEditorWorkspace";
import {
  ArrowUpRight,
  CheckCircle2,
  Database,
  FileCode2,
  Gauge,
  GitCompare,
  LayoutTemplate,
  LogOut,
  Mail,
  Plus,
  Redo2,
  Rocket,
  Save,
  Undo2,
  UserCheck,
  X,
} from "lucide-react";

export default function AdminStudioPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<StudioTab>("editor");
  const [slugList, setSlugList] = useState<string[]>([
    "home",
    "produkte",
    "tech-specs",
  ]);
  const [activeSlug, setActiveSlug] = useState<string>("home");
  const [locale, setLocale] = useState<Locale>("de");
  const [liveWebsiteMode, setLiveWebsiteMode] = useState<boolean>(false);
  const [currentUser, setCurrentUser] = useState<Pick<
    AdminUserSession,
    "email" | "name" | "role"
  > | null>(null);

  const [draftStories, setDraftStories] = useState<Record<string, SbStoryData>>(() => {
    const out: Record<string, SbStoryData> = {};
    for (const [slug, st] of Object.entries(INITIAL_STORIES)) {
      out[slug] = cloneStory(st);
    }
    return out;
  });

  const [publishedStories, setPublishedStories] = useState<Record<string, SbStoryData>>(() => {
    const out: Record<string, SbStoryData> = {};
    for (const [slug, st] of Object.entries(INITIAL_STORIES)) {
      out[slug] = cloneStory(st);
    }
    return out;
  });

  const [schemas, setSchemas] = useState<SbComponentSchema[]>(() =>
    JSON.parse(JSON.stringify(INITIAL_COMPONENT_SCHEMAS)) as SbComponentSchema[],
  );
  const [cv, setCv] = useState<number>(INITIAL_CV);
  const [selectedBlokUid, setSelectedBlokUid] = useState<string | null>(
    INITIAL_STORIES.home!.content.body[0]?._uid ?? null,
  );
  const [logs, setLogs] = useState<RevalidateLogEntry[]>([
    {
      id: "rev-seed-01",
      timestamp: "2026-12-11T16:40:00.000Z",
      fullSlug: "home",
      action: "published",
      previousCv: INITIAL_CV - 120,
      nextCv: INITIAL_CV,
      latencyMs: 18,
    },
  ]);
  const [inquiries, setInquiries] = useState<ClientInquiryRecord[]>([]);

  const [showNewStoryForm, setShowNewStoryForm] = useState(false);
  const [newSlugInput, setNewSlugInput] = useState("zubehoer/dock-pro");
  const [newNameInput, setNewNameInput] = useState("MODUL Dock Pro");

  const [undoStacks, setUndoStacks] = useState<Record<string, SbStoryData[]>>({});
  const [redoStacks, setRedoStacks] = useState<Record<string, SbStoryData[]>>({});
  const [diffDrawerOpen, setDiffDrawerOpen] = useState(false);

  const [isSavingDraft, setIsSavingDraft] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const draftStory = draftStories[activeSlug] ?? draftStories.home!;
  const publishedStory = publishedStories[activeSlug] ?? publishedStories.home!;

  const pendingDiffs = useMemo(
    () => calculateStoryDiff(draftStory, publishedStory),
    [draftStory, publishedStory],
  );

  // Hydrate authenticated session, stories catalog & inquiries inbox
  useEffect(() => {
    let mounted = true;
    const bootstrapAdmin = async () => {
      try {
        const [meRes, storiesRes, inqRes, revRes] = await Promise.all([
          fetch("/api/auth/me"),
          fetch("/api/stories?version=draft"),
          fetch("/api/inquiries"),
          fetch("/api/revalidate"),
        ]);
        if (!mounted) return;
        if (meRes.ok) {
          const meData = (await meRes.json()) as {
            authenticated: boolean;
            user: Pick<AdminUserSession, "email" | "name" | "role"> | null;
          };
          if (meData.authenticated && meData.user) {
            setCurrentUser(meData.user);
          }
        }
        if (storiesRes.ok) {
          const stData = (await storiesRes.json()) as {
            ok: boolean;
            stories: SbStoryData[];
          };
          if (stData.ok && stData.stories.length > 0) {
            setSlugList(stData.stories.map((s) => s.full_slug));
            setDraftStories((prev) => {
              const copy = { ...prev };
              for (const s of stData.stories) copy[s.full_slug] = s;
              return copy;
            });
          }
        }
        if (inqRes.ok) {
          const inqData = (await inqRes.json()) as {
            ok: boolean;
            inquiries: ClientInquiryRecord[];
          };
          if (inqData.ok) setInquiries(inqData.inquiries);
        }
        if (revRes.ok) {
          const revData = (await revRes.json()) as {
            ok: boolean;
            logs: RevalidateLogEntry[];
          };
          if (revData.ok && revData.logs.length > 0) setLogs(revData.logs);
        }
      } catch {
        // Resilient local state fallback
      }
    };
    void bootstrapAdmin();
    return () => {
      mounted = false;
    };
  }, []);

  // Sync active story Draft + Published from API
  useEffect(() => {
    let active = true;
    const syncSlug = async () => {
      try {
        const [dRes, pRes] = await Promise.all([
          fetch(`/api/cdn/stories/${activeSlug}?version=draft&language=${locale}`),
          fetch(`/api/cdn/stories/${activeSlug}?version=published&language=${locale}`),
        ]);
        if (!active) return;
        if (dRes.ok) {
          const dPayload = (await dRes.json()) as SbDeliveryResponse;
          setDraftStories((prev) => ({ ...prev, [activeSlug]: dPayload.story }));
          setCv(dPayload.cv);
        }
        if (pRes.ok) {
          const pPayload = (await pRes.json()) as SbDeliveryResponse;
          setPublishedStories((prev) => ({ ...prev, [activeSlug]: pPayload.story }));
        }
      } catch {
        // Fallback already seeded
      }
    };
    void syncSlug();
    return () => {
      active = false;
    };
  }, [activeSlug, locale]);

  const currentUndoStack = undoStacks[activeSlug] ?? [];
  const currentRedoStack = redoStacks[activeSlug] ?? [];

  const handleUpdateDraft = (nextStory: SbStoryData) => {
    const prevSnapshot = cloneStory(draftStory);
    setUndoStacks((stacks) => ({
      ...stacks,
      [activeSlug]: [...(stacks[activeSlug] ?? []).slice(-29), prevSnapshot],
    }));
    setRedoStacks((stacks) => ({ ...stacks, [activeSlug]: [] }));
    setDraftStories((prev) => ({ ...prev, [activeSlug]: nextStory }));
  };

  const handleUndo = () => {
    const past = undoStacks[activeSlug] ?? [];
    if (past.length === 0) return;
    const previous = past[past.length - 1]!;
    setUndoStacks((s) => ({ ...s, [activeSlug]: past.slice(0, -1) }));
    setRedoStacks((s) => ({
      ...s,
      [activeSlug]: [...(s[activeSlug] ?? []), cloneStory(draftStory)],
    }));
    setDraftStories((prev) => ({ ...prev, [activeSlug]: previous }));
    setToastMessage(locale === "de" ? "Änderung rückgängig gemacht" : "Undid last edit");
  };

  const handleRedo = () => {
    const future = redoStacks[activeSlug] ?? [];
    if (future.length === 0) return;
    const restored = future[future.length - 1]!;
    setRedoStacks((s) => ({ ...s, [activeSlug]: future.slice(0, -1) }));
    setUndoStacks((s) => ({
      ...s,
      [activeSlug]: [...(s[activeSlug] ?? []), cloneStory(draftStory)],
    }));
    setDraftStories((prev) => ({ ...prev, [activeSlug]: restored }));
    setToastMessage(locale === "de" ? "Änderung wiederhergestellt" : "Redid edit");
  };

  const handleSaveDraftApi = async () => {
    setIsSavingDraft(true);
    try {
      const res = await fetch(`/api/cdn/stories/${activeSlug}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lang: locale,
          content: draftStory.content,
        }),
      });
      if (res.status === 401) {
        router.push("/login?next=/admin");
        return;
      }
      if (res.ok) {
        setToastMessage(
          locale === "de"
            ? `Draft API (/${activeSlug}) gespeichert`
            : `Draft API (/${activeSlug}) saved`,
        );
      }
    } finally {
      setIsSavingDraft(false);
    }
  };

  const handlePublish = async () => {
    setIsPublishing(true);
    try {
      const putRes = await fetch(`/api/cdn/stories/${activeSlug}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lang: locale,
          content: draftStory.content,
        }),
      });
      if (putRes.status === 401) {
        router.push("/login?next=/admin");
        return;
      }

      const res = await fetch("/api/publish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ full_slug: activeSlug }),
      });

      if (res.ok) {
        const payload = (await res.json()) as {
          ok: boolean;
          cv: number;
          story: SbStoryData;
          log: RevalidateLogEntry;
        };
        if (payload.ok) {
          setPublishedStories((prev) => ({
            ...prev,
            [activeSlug]: cloneStory(payload.story),
          }));
          setDraftStories((prev) => ({
            ...prev,
            [activeSlug]: cloneStory(payload.story),
          }));
          setCv(payload.cv);
          setLogs((prev) => [payload.log, ...prev].slice(0, 15));
          setToastMessage(
            locale === "de"
              ? `Live veröffentlicht & ISR revalidiert (cv=${payload.cv})`
              : `Published & live cache updated (cv=${payload.cv})`,
          );
        }
      }
    } finally {
      setIsPublishing(false);
    }
  };

  const handleCreateStory = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/stories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug: newSlugInput, name: newNameInput }),
    });
    if (res.ok) {
      const data = (await res.json()) as { ok: boolean; story: SbStoryData };
      if (data.ok) {
        setSlugList((prev) =>
          prev.includes(data.story.full_slug)
            ? prev
            : [...prev, data.story.full_slug],
        );
        setDraftStories((prev) => ({ ...prev, [data.story.full_slug]: data.story }));
        setPublishedStories((prev) => ({
          ...prev,
          [data.story.full_slug]: cloneStory(data.story),
        }));
        setActiveSlug(data.story.full_slug);
        setSelectedBlokUid(data.story.content.body[0]?._uid ?? null);
        setShowNewStoryForm(false);
        setToastMessage(`Neue Seite /${data.story.full_slug} erstellt`);
      }
    }
  };

  const handleUpdateInquiryStatus = async (
    id: string,
    status: ClientInquiryRecord["status"],
  ) => {
    const res = await fetch("/api/inquiries", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      const data = (await res.json()) as {
        ok: boolean;
        inquiries: ClientInquiryRecord[];
      };
      if (data.ok) setInquiries(data.inquiries);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  useEffect(() => {
    if (!toastMessage) return;
    const t = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(t);
  }, [toastMessage]);

  const navItems: ReadonlyArray<{
    id: StudioTab;
    labelDe: string;
    labelEn: string;
    icon: typeof LayoutTemplate;
  }> = [
    { id: "editor", labelDe: "Visual Editor", labelEn: "Visual Editor", icon: LayoutTemplate },
    { id: "models", labelDe: "Content-Modelle", labelEn: "Content Models", icon: Database },
    { id: "api", labelDe: "API & Caching", labelEn: "API & Caching", icon: FileCode2 },
    { id: "quality", labelDe: "SEO & Adapter", labelEn: "SEO & Adapter", icon: Gauge },
    {
      id: "inquiries",
      labelDe: `Anfragen (${inquiries.length})`,
      labelEn: `Inquiries (${inquiries.length})`,
      icon: Mail,
    },
  ];

  const publicHref = activeSlug === "home" ? "/" : `/${activeSlug}`;

  return (
    <div className="min-h-screen w-full overflow-x-hidden flex flex-col bg-[#F0F2F6] text-[#1D1D1F]">
      {/* Sleek Obsidian Precision Studio Header */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0D0D10]/95 backdrop-blur-xl text-[#F5F5F7] px-3 sm:px-5 py-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <div className="flex items-center gap-2">
            <span className="w-7 h-7 rounded-full bg-white text-[#1D1D1F] flex items-center justify-center font-editorial font-bold text-sm leading-none shrink-0">
              M
            </span>
            <div className="leading-tight">
              <div className="text-[13px] font-semibold leading-none text-white whitespace-nowrap">
                BlokWerk{" "}
                <span className="font-mono-tech text-[10px] font-semibold text-[#2997FF]">
                  Studio
                </span>
              </div>
              <div className="font-mono-tech text-[9.5px] text-[#A1A1A6] whitespace-nowrap">
                {currentUser ? currentUser.name : "Protected Space"}
              </div>
            </div>
          </div>

          <span className="hidden sm:inline text-white/15">|</span>

          {/* Story Route Selector + Add Page */}
          <div className="flex items-center gap-1">
            <select
              data-testid="story-slug-select"
              value={activeSlug}
              onChange={(e) => {
                const nextSlug = e.target.value;
                setActiveSlug(nextSlug);
                setSelectedBlokUid(
                  draftStories[nextSlug]?.content.body[0]?._uid ?? null,
                );
              }}
              className="rounded-full border border-white/15 bg-white/8 px-2.5 py-1 font-mono-tech text-[10.5px] font-medium text-white cursor-pointer"
            >
              {slugList.map((s) => (
                <option key={s} value={s} className="text-[#1D1D1F]">
                  /{s}
                </option>
              ))}
            </select>
            <button
              type="button"
              title="Neue Story erstellen"
              onClick={() => setShowNewStoryForm((v) => !v)}
              className="bw-btn rounded-full border border-white/15 bg-white/8 hover:bg-white/15 p-1 text-white cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            data-testid="story-sync-badge"
            onClick={() => setDiffDrawerOpen(true)}
            title="Draft vs. Published Diff öffnen"
            className={`inline-flex items-center gap-1 font-mono-tech text-[10px] font-semibold rounded-full px-2 py-0.5 border cursor-pointer transition-colors whitespace-nowrap ${
              pendingDiffs.length > 0
                ? "border-amber-400/45 bg-amber-400/15 text-amber-300 hover:bg-amber-400/25"
                : "border-[#00B3B0]/40 bg-[#00B3B0]/15 text-[#4DE8E4] hover:bg-[#00B3B0]/25"
            }`}
          >
            <GitCompare className="w-3 h-3" />
            <span>
              {pendingDiffs.length > 0
                ? `Draft (${pendingDiffs.length})`
                : "Published"}
            </span>
          </button>

          <div className="inline-flex items-center gap-1">
            <button
              type="button"
              data-testid="undo-btn"
              disabled={currentUndoStack.length === 0}
              onClick={handleUndo}
              title={locale === "de" ? "Rückgängig (Undo)" : "Undo"}
              className="rounded-full border border-white/15 bg-white/6 hover:bg-white/15 p-1 text-white disabled:opacity-30 cursor-pointer"
            >
              <Undo2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              data-testid="redo-btn"
              disabled={currentRedoStack.length === 0}
              onClick={handleRedo}
              title={locale === "de" ? "Wiederholen (Redo)" : "Redo"}
              className="rounded-full border border-white/15 bg-white/6 hover:bg-white/15 p-1 text-white disabled:opacity-30 cursor-pointer"
            >
              <Redo2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 min-w-0 max-w-full">
          <nav className="flex items-center rounded-full border border-white/12 bg-white/6 p-0.5 overflow-x-auto max-w-full">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  data-testid={`tab-${item.id}`}
                  onClick={() => {
                    setActiveTab(item.id);
                    if (item.id !== "editor") setLiveWebsiteMode(false);
                  }}
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium whitespace-nowrap cursor-pointer ${
                    active
                      ? "bg-white text-[#1D1D1F] font-semibold shadow-xs"
                      : "text-[#A1A1A6] hover:text-white"
                  }`}
                >
                  <Icon
                    className={`w-3 h-3 ${active ? "text-[#0071E3]" : "text-[#A1A1A6]"}`}
                  />
                  <span>{locale === "de" ? item.labelDe : item.labelEn}</span>
                </button>
              );
            })}
          </nav>

          <div className="inline-flex rounded-full border border-white/12 bg-white/6 p-0.5 font-mono-tech text-[10px]">
            {(["de", "en"] as const).map((lang) => (
              <button
                key={lang}
                type="button"
                data-testid={`locale-${lang}`}
                onClick={() => setLocale(lang)}
                className={`rounded-full px-2 py-0.5 uppercase cursor-pointer ${
                  locale === lang
                    ? "bg-[#2997FF] text-white font-bold"
                    : "text-[#A1A1A6] hover:text-white"
                }`}
              >
                {lang}
              </button>
            ))}
          </div>

          <Link
            href={publicHref}
            data-testid="view-live-site-link"
            className="bw-btn inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/8 hover:bg-white/15 px-2.5 py-1 text-[11px] font-medium text-white whitespace-nowrap"
          >
            <span>Storefront</span>
            <ArrowUpRight className="w-3 h-3 text-[#2997FF]" />
          </Link>

          <button
            type="button"
            data-testid="save-draft-btn"
            disabled={isSavingDraft}
            onClick={() => void handleSaveDraftApi()}
            className="bw-btn inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/8 hover:bg-white/15 px-2.5 py-1 text-[11px] font-medium text-white whitespace-nowrap cursor-pointer"
          >
            <Save className="w-3 h-3 text-amber-300" />
            <span>{isSavingDraft ? "..." : "Save"}</span>
          </button>

          <button
            type="button"
            data-testid="publish-btn"
            disabled={isPublishing}
            onClick={() => void handlePublish()}
            className="bw-btn inline-flex items-center gap-1 rounded-full bg-[#0071E3] hover:bg-[#0077ED] px-3 py-1 text-[11px] font-medium text-white whitespace-nowrap cursor-pointer"
          >
            <Rocket className="w-3 h-3" />
            <span>{isPublishing ? "Publishing..." : "Publish"}</span>
          </button>

          <button
            type="button"
            data-testid="logout-btn"
            onClick={() => void handleLogout()}
            title="Abmelden"
            className="bw-btn inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/8 hover:bg-rose-500/20 hover:text-rose-300 p-1.5 text-[11px] font-medium text-[#A1A1A6] cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* Create New Story Bar */}
      {showNewStoryForm && (
        <form
          onSubmit={(e) => void handleCreateStory(e)}
          className="border-b border-[#E5E7EB] bg-[#00B3B0]/6 px-4 sm:px-6 py-2.5 flex flex-wrap items-center gap-2 text-xs"
        >
          <UserCheck className="w-4 h-4 text-[#007B79]" />
          <span className="font-semibold">Neue CMS-Seite anlegen:</span>
          <input
            type="text"
            value={newSlugInput}
            onChange={(e) => setNewSlugInput(e.target.value)}
            placeholder="slug (z.B. projekte/munich)"
            className="rounded border border-[#E5E7EB] bg-white px-2.5 py-1 font-mono-tech text-xs"
          />
          <input
            type="text"
            value={newNameInput}
            onChange={(e) => setNewNameInput(e.target.value)}
            placeholder="Seitentitel"
            className="rounded border border-[#E5E7EB] bg-white px-2.5 py-1 text-xs"
          />
          <button
            type="submit"
            className="rounded bg-[#161616] text-white px-3 py-1 font-semibold cursor-pointer"
          >
            Erstellen
          </button>
        </form>
      )}

      {toastMessage && (
        <div
          data-testid="studio-toast"
          className="fixed bottom-4 right-4 z-50 rounded-full border border-white/15 bg-[#0D0D10] text-white px-4 py-2.5 text-xs font-mono-tech shadow-xl flex items-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4 text-[#4DE8E4]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Visual Draft vs. Published Field Diff Inspector Modal */}
      {diffDrawerOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setDiffDrawerOpen(false)}
        >
          <div
            data-testid="diff-drawer"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-[24px] bg-[#FFFFFF] text-[#1D1D1F] border border-black/10 shadow-2xl p-6 space-y-5"
          >
            <div className="flex items-start justify-between gap-3 border-b border-black/[0.08] pb-4">
              <div>
                <div className="font-mono-tech text-[10.5px] uppercase tracking-wider text-[#0071E3] font-semibold">
                  RELEASE DIFF INSPECTOR · /{activeSlug}
                </div>
                <h2 className="font-editorial text-[24px] font-semibold mt-0.5">
                  {locale === "de"
                    ? "Draft vs. Published Änderungen"
                    : "Draft vs. Published Field Diff"}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Diff schließen"
                onClick={() => setDiffDrawerOpen(false)}
                className="w-8 h-8 rounded-full bg-[#F5F5F7] hover:bg-[#E8E8ED] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {pendingDiffs.length === 0 ? (
              <div className="rounded-2xl bg-[#F5F5F7] p-6 text-center space-y-2">
                <CheckCircle2 className="w-7 h-7 text-[#00B3B0] mx-auto" />
                <div className="text-[14px] font-semibold">
                  {locale === "de"
                    ? "Draft und Published CDN sind 100 % synchron."
                    : "Draft and Published CDN are 100% synchronized."}
                </div>
                <div className="font-mono-tech text-[11px] text-[#6E6E73]">
                  Active Cache Version cv={cv}
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {pendingDiffs.map((diff, i) => (
                  <div
                    key={`${diff.uid}-${diff.fieldPath}-${i}`}
                    className="rounded-2xl border border-black/[0.08] bg-[#F5F5F7]/70 p-3.5 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono-tech text-[11px] font-semibold text-[#1D1D1F]">
                        {diff.fieldPath}
                      </span>
                      <span className="font-mono-tech text-[10px] uppercase rounded-full px-2 py-0.5 bg-amber-100 text-amber-800 font-semibold">
                        {diff.changeType}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11.5px] font-mono-tech">
                      <div className="rounded-xl bg-rose-50/80 border border-rose-200/70 p-2.5 text-rose-900">
                        <div className="text-[9.5px] uppercase text-rose-600 mb-1">
                          Published (Live)
                        </div>
                        <div className="break-words">{diff.publishedSummary}</div>
                      </div>
                      <div className="rounded-xl bg-emerald-50/80 border border-emerald-200/70 p-2.5 text-emerald-950">
                        <div className="text-[9.5px] uppercase text-emerald-700 mb-1">
                          Draft (Entwurf)
                        </div>
                        <div className="break-words">{diff.draftSummary}</div>
                      </div>
                    </div>
                  </div>
                ))}

                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setDiffDrawerOpen(false)}
                    className="rounded-full border border-[#D2D2D7] px-4 py-2 text-xs font-medium cursor-pointer"
                  >
                    {locale === "de" ? "Weiter bearbeiten" : "Keep editing"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDiffDrawerOpen(false);
                      void handlePublish();
                    }}
                    className="bw-btn inline-flex items-center gap-1.5 rounded-full bg-[#0071E3] hover:bg-[#0077ED] text-white px-5 py-2 text-xs font-medium cursor-pointer"
                  >
                    <Rocket className="w-3.5 h-3.5" />
                    <span>
                      {locale === "de"
                        ? "Alle Änderungen veröffentlichen"
                        : "Publish All Changes"}
                    </span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <main className="flex-1 p-3 sm:p-5 max-w-[1600px] w-full mx-auto">
        {activeTab === "editor" && (
          <VisualEditorWorkspace
            draftStory={draftStory}
            publishedStory={publishedStory}
            schemas={schemas}
            locale={locale}
            selectedBlokUid={selectedBlokUid}
            onSelectBlok={setSelectedBlokUid}
            onUpdateDraft={handleUpdateDraft}
            liveWebsiteMode={liveWebsiteMode}
            onToggleLiveWebsiteMode={() => setLiveWebsiteMode((v) => !v)}
          />
        )}

        {activeTab === "models" && (
          <ContentModelLab
            schemas={schemas}
            locale={locale}
            onSchemasUpdated={setSchemas}
          />
        )}

        {activeTab === "api" && (
          <ApiCachingInspector
            slug={activeSlug}
            locale={locale}
            draftStory={draftStory}
            publishedStory={publishedStory}
            cv={cv}
            logs={logs}
            onWebhookRevalidated={(nextCv, nextLogs) => {
              setCv(nextCv);
              setLogs(nextLogs);
            }}
          />
        )}

        {activeTab === "quality" && (
          <QualityAuditPanel draftStory={draftStory} locale={locale} />
        )}

        {activeTab === "inquiries" && (
          <InquiriesInboxPanel
            inquiries={inquiries}
            locale={locale}
            onUpdateStatus={(id, status) =>
              void handleUpdateInquiryStatus(id, status)
            }
          />
        )}
      </main>

      <footer className="px-4 sm:px-6 py-3 border-t border-black/[0.06] bg-white/70 text-center sm:text-left">
        <div className="max-w-[1600px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 font-mono-tech text-[10.5px] text-[#6E6E73]">
          <span>
            Copyright © 2026{" "}
            <a
              href="https://www.devdivo.my.id"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#1D1D1F] underline hover:text-[#0071E3]"
            >
              devdivo.my.id
            </a>{" "}
            · Divo Tarjono · BlokWerk Studio Headless CMS
          </span>
          <span>Storyblok v2 Delivery API &amp; On-Demand ISR</span>
        </div>
      </footer>
    </div>
  );
}
