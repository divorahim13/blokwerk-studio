"use client";

import Link from "next/link";
import { useState } from "react";
import type { Locale, SbStoryData } from "@/domain/storyblokTypes";
import { BlokRenderer } from "@/components/bloks/BlokRenderer";
import { CmsXRayPanel } from "@/components/public/CmsXRayPanel";
import {
  StoreBagProvider,
  useStoreBagOptional,
} from "@/components/public/StoreBagContext";
import {
  ArrowUpRight,
  CheckCircle2,
  Lock,
  Minus,
  Plus,
  ShoppingBag,
  SlidersHorizontal,
  Trash2,
  X,
} from "lucide-react";

interface PublicSiteViewProps {
  story: SbStoryData;
  cv: number;
  isAdminLoggedIn: boolean;
  isDraftPreview?: boolean;
}

export function PublicSiteView(props: PublicSiteViewProps) {
  return (
    <StoreBagProvider>
      <PublicSiteInner {...props} />
    </StoreBagProvider>
  );
}

function PublicSiteInner({
  story,
  cv,
  isAdminLoggedIn,
  isDraftPreview = false,
}: PublicSiteViewProps) {
  const [locale, setLocale] = useState<Locale>(story.lang);
  const [xrayEnabled, setXrayEnabled] = useState<boolean>(false);
  const bag = useStoreBagOptional();

  const [checkoutEmail, setCheckoutEmail] = useState("");
  const [checkoutName, setCheckoutName] = useState("");
  const [checkoutSubmitting, setCheckoutSubmitting] = useState(false);
  const [checkoutSuccess, setCheckoutSuccess] = useState(false);

  const navLinks = [
    { href: "/", slug: "home", labelDe: "S1 Pro", labelEn: "S1 Pro", shortDe: "S1 Pro", shortEn: "S1 Pro" },
    { href: "/produkte", slug: "produkte", labelDe: "Produkte", labelEn: "Products", shortDe: "Produkte", shortEn: "Products" },
    { href: "/tech-specs", slug: "tech-specs", labelDe: "Tech Specs", labelEn: "Tech Specs", shortDe: "Specs", shortEn: "Specs" },
  ];

  const scrollToSection = (id: string) => {
    const target = document.getElementById(id);
    target?.scrollIntoView({ behavior: "smooth" });
  };

  const handleBagReservation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bag || bag.items.length === 0) return;
    setCheckoutSubmitting(true);
    try {
      const summary = bag.items
        .map((i) => `${i.quantity}× ${i.name} (${i.variantLabel}) – ${i.unitPriceEur} €`)
        .join("; ");
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: checkoutName || "Online Shop Reservierung",
          company: "Direktbestellung Storefront",
          email: checkoutEmail,
          projectType: `Warenkorb · ${bag.totalEur.toLocaleString("de-DE")} €`,
          message: `Reservierungsanfrage: ${summary}`,
          sourceSlug: story.full_slug,
        }),
      });
      if (res.ok) {
        setCheckoutSuccess(true);
        bag.clearBag();
      }
    } finally {
      setCheckoutSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFFFF] text-[#1D1D1F]">
      {/* Draft Preview Indicator Bar when opened via /preview */}
      {isDraftPreview && (
        <div className="bg-[#F56300] text-white px-4 py-1.5 text-[11px] font-mono-tech flex flex-wrap items-center justify-between gap-2">
          <span>
            DRAFT PREVIEW · /{story.full_slug} (Unveröffentlichter CMS-Entwurf)
          </span>
          <div className="flex items-center gap-3">
            <Link href="/admin" className="underline font-semibold">
              ← Zurück zu /admin
            </Link>
            <Link
              href={`/${story.full_slug === "home" ? "" : story.full_slug}`}
              className="underline"
            >
              Exit Preview
            </Link>
          </div>
        </div>
      )}

      {/* Apple-Sliced Translucent 44px Global Navigation Rail */}
      <header className="sticky top-0 z-30 border-b border-black/[0.08] bg-[#FBFBFD]/88 backdrop-blur-xl px-4 sm:px-8">
        <div className="max-w-[1120px] mx-auto h-11 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 sm:gap-5 min-w-0">
            <div className="flex items-center gap-2 shrink-0">
              <Link
                href="/"
                className="font-editorial text-[16px] sm:text-[18px] font-semibold tracking-[-0.025em] text-[#1D1D1F]"
              >
                MODUL®
              </Link>
              <a
                href="https://www.devdivo.my.id"
                target="_blank"
                rel="noopener noreferrer"
                className="hidden md:inline-flex items-center rounded-full border border-black/[0.08] bg-[#F5F5F7] hover:bg-[#E8E8ED] px-2 py-0.5 font-mono-tech text-[10px] font-medium text-[#6E6E73] hover:text-[#1D1D1F] transition-colors"
              >
                by devdivo.my.id
              </a>
            </div>

            <nav className="flex items-center gap-2.5 sm:gap-6 text-[11.5px] sm:text-[12px] font-normal min-w-0">
              {navLinks.map((lnk) => {
                const active = story.full_slug === lnk.slug;
                return (
                  <Link
                    key={lnk.href}
                    href={lnk.href}
                    className={`whitespace-nowrap transition-colors ${
                      active
                        ? "text-[#1D1D1F] font-semibold"
                        : "text-[#6E6E73] hover:text-[#1D1D1F]"
                    }`}
                  >
                    <span className="sm:hidden">
                      {locale === "de" ? lnk.shortDe : lnk.shortEn}
                    </span>
                    <span className="hidden sm:inline">
                      {locale === "de" ? lnk.labelDe : lnk.labelEn}
                    </span>
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <div className="hidden sm:inline-flex rounded-full bg-[#E8E8ED] p-0.5 text-[10px] font-medium">
              {(["de", "en"] as const).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLocale(lang)}
                  className={`px-2 py-0.5 rounded-full uppercase cursor-pointer transition-colors ${
                    locale === lang
                      ? "bg-white text-[#1D1D1F] font-semibold shadow-2xs"
                      : "text-[#6E6E73]"
                  }`}
                >
                  {lang}
                </button>
              ))}
            </div>

            <button
              type="button"
              data-testid="header-bag-btn"
              onClick={() => {
                setCheckoutSuccess(false);
                bag?.openBag();
              }}
              aria-label="Warenkorb öffnen"
              className="relative p-1.5 rounded-full hover:bg-black/[0.05] text-[#1D1D1F] transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              {bag && bag.totalCount > 0 && (
                <span
                  data-testid="header-bag-count"
                  className="absolute -top-0.5 -right-0.5 min-w-[15px] h-[15px] rounded-full bg-[#0071E3] text-white text-[9px] font-semibold flex items-center justify-center px-1"
                >
                  {bag.totalCount}
                </span>
              )}
            </button>

            <Link
              href={isAdminLoggedIn ? "/admin" : "/login"}
              data-testid="public-admin-link"
              className="bw-btn inline-flex items-center gap-1 rounded-full bg-[#1D1D1F] hover:bg-black text-white px-2.5 sm:px-3 py-1 text-[11px] font-medium whitespace-nowrap"
            >
              {isAdminLoggedIn ? (
                <>
                  <SlidersHorizontal className="w-3 h-3 text-[#2997FF]" />
                  <span>CMS</span>
                  <span className="hidden sm:inline">Studio</span>
                </>
              ) : (
                <>
                  <Lock className="w-3 h-3 text-[#2997FF]" />
                  <span className="hidden sm:inline">CMS Admin</span>
                  <span className="sm:hidden">Admin</span>
                </>
              )}
              <ArrowUpRight className="w-3 h-3 opacity-80" />
            </Link>
          </div>
        </div>

        {/* Apple Signature Secondary Sticky Product Action Ribbon (Desktop Home) */}
        {story.full_slug === "home" && (
          <div className="hidden md:block border-t border-black/[0.06] -mx-4 sm:-mx-8 px-4 sm:px-8 bg-[#FFFFFF]/75">
            <div className="max-w-[1120px] mx-auto h-11 flex items-center justify-between gap-4">
              <div className="font-editorial text-[14.5px] font-semibold tracking-tight text-[#1D1D1F]">
                MODUL S1 Pro
              </div>

              <div className="flex items-center gap-5 text-[11.5px] text-[#6E6E73]">
                <button
                  type="button"
                  onClick={() => scrollToSection("overview")}
                  className="hover:text-[#1D1D1F] cursor-pointer"
                >
                  {locale === "de" ? "Übersicht" : "Overview"}
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection("highlights")}
                  className="hover:text-[#1D1D1F] cursor-pointer"
                >
                  Highlights
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection("before-after")}
                  className="hover:text-[#1D1D1F] cursor-pointer"
                >
                  {locale === "de" ? "Konfigurator" : "Configure"}
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection("grid")}
                  className="hover:text-[#1D1D1F] cursor-pointer"
                >
                  {locale === "de" ? "Modelle" : "Lineup"}
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection("before-after")}
                  className="bw-btn rounded-full bg-[#0071E3] hover:bg-[#0077ED] text-white px-3.5 py-1 text-[11px] font-medium cursor-pointer"
                >
                  {locale === "de" ? "Kaufen" : "Buy"}
                </button>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Dynamic Headless CMS Content */}
      <main className="flex-1">
        <BlokRenderer
          bloks={story.content.body}
          locale={locale}
          overlayEnabled={false}
          xrayMode={xrayEnabled}
          selectedBlokUid={null}
          onSelectBlok={() => undefined}
        />
      </main>

      {/* Subtle Floating Storyblok X-Ray Inspector for CTOs & Interviewers */}
      <CmsXRayPanel
        story={story}
        cv={cv}
        locale={locale}
        xrayEnabled={xrayEnabled}
        onToggleXray={() => setXrayEnabled((v) => !v)}
      />

      {/* Slide-Over Warenkorb (Apple Bag Drawer) */}
      {bag?.isOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex justify-end"
          onClick={bag.closeBag}
        >
          <aside
            data-testid="bag-drawer"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[#FFFFFF] h-full shadow-2xl flex flex-col justify-between p-6 overflow-y-auto"
          >
            <div className="space-y-5">
              <div className="flex items-center justify-between border-b border-black/[0.08] pb-4">
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#6E6E73]">
                    MODUL® ONLINE STORE
                  </div>
                  <h2 className="font-editorial text-[24px] font-semibold text-[#1D1D1F]">
                    {locale === "de" ? "Warenkorb" : "Shopping Bag"}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={bag.closeBag}
                  className="w-8 h-8 rounded-full bg-[#F5F5F7] text-[#6E6E73] hover:text-[#1D1D1F] flex items-center justify-center cursor-pointer"
                  aria-label="Warenkorb schließen"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {checkoutSuccess ? (
                <div className="rounded-2xl bg-[#F5F5F7] p-6 text-center space-y-2.5">
                  <CheckCircle2 className="w-8 h-8 text-[#0071E3] mx-auto" />
                  <div className="font-semibold text-[16px]">
                    {locale === "de"
                      ? "Bestellanfrage übermittelt."
                      : "Order reservation submitted."}
                  </div>
                  <p className="text-[13px] text-[#6E6E73]">
                    {locale === "de"
                      ? "Ihre Konfiguration wurde als Lead im /admin Posteingang protokolliert."
                      : "Your bag order was logged inside the /admin CMS inbox."}
                  </p>
                </div>
              ) : bag.items.length === 0 ? (
                <div className="py-16 text-center space-y-2">
                  <ShoppingBag className="w-8 h-8 text-[#86868B] mx-auto" />
                  <p className="text-[15px] font-medium text-[#1D1D1F]">
                    {locale === "de" ? "Dein Warenkorb ist leer." : "Your bag is empty."}
                  </p>
                  <p className="text-[13px] text-[#6E6E73]">
                    {locale === "de"
                      ? "Wähle ein Finish beim MODUL S1 Pro Konfigurator oder füge Studio H1 hinzu."
                      : "Configure MODUL S1 Pro finishes or add Studio H1 acoustics."}
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-black/[0.08]">
                  {bag.items.map((item) => (
                    <div key={item.sku} className="py-4 flex items-center gap-3.5">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-16 h-16 rounded-xl object-cover bg-[#F5F5F7] shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="text-[14px] font-semibold text-[#1D1D1F] truncate">
                          {item.name}
                        </div>
                        <div className="text-[12px] text-[#6E6E73] truncate">
                          {item.variantLabel}
                        </div>
                        <div className="flex items-center gap-2 mt-2">
                          <button
                            type="button"
                            onClick={() => bag.updateQty(item.sku, -1)}
                            className="w-6 h-6 rounded-full bg-[#F5F5F7] flex items-center justify-center cursor-pointer"
                            aria-label="Menge verringern"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="text-[12px] font-semibold tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => bag.updateQty(item.sku, 1)}
                            className="w-6 h-6 rounded-full bg-[#F5F5F7] flex items-center justify-center cursor-pointer"
                            aria-label="Menge erhöhen"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>

                      <div className="text-right space-y-1 shrink-0">
                        <div className="text-[14px] font-semibold tabular-nums">
                          {(item.unitPriceEur * item.quantity).toLocaleString("de-DE")} €
                        </div>
                        <button
                          type="button"
                          onClick={() => bag.removeItem(item.sku)}
                          className="text-[#86868B] hover:text-rose-600 cursor-pointer"
                          aria-label="Artikel entfernen"
                        >
                          <Trash2 className="w-3.5 h-3.5 ml-auto" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {bag.items.length > 0 && (
              <form
                onSubmit={handleBagReservation}
                className="border-t border-black/[0.08] pt-5 space-y-3"
              >
                <div className="flex items-center justify-between text-[16px] font-semibold">
                  <span>{locale === "de" ? "Gesamtsumme" : "Total"}</span>
                  <span className="tabular-nums">
                    {bag.totalEur.toLocaleString("de-DE")} €
                  </span>
                </div>
                <input
                  type="text"
                  required
                  value={checkoutName}
                  onChange={(e) => setCheckoutName(e.target.value)}
                  placeholder={locale === "de" ? "Ihr Name *" : "Full name *"}
                  className="w-full rounded-xl border border-[#D2D2D7] px-3 py-2 text-[13px] focus:border-[#0071E3] focus:outline-none"
                />
                <input
                  type="email"
                  required
                  value={checkoutEmail}
                  onChange={(e) => setCheckoutEmail(e.target.value)}
                  placeholder="E-Mail für Bestellbestätigung *"
                  className="w-full rounded-xl border border-[#D2D2D7] px-3 py-2 text-[13px] focus:border-[#0071E3] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={checkoutSubmitting}
                  className="bw-btn w-full rounded-full bg-[#0071E3] hover:bg-[#0077ED] text-white py-3 text-[14px] font-medium cursor-pointer disabled:opacity-60"
                >
                  {checkoutSubmitting
                    ? locale === "de"
                      ? "Wird reserviert..."
                      : "Reserving..."
                    : locale === "de"
                      ? "Unverbindlich reservieren"
                      : "Reserve Configuration"}
                </button>
              </form>
            )}
          </aside>
        </div>
      )}

      {/* Apple-Style Clean Storefront Footer */}
      <footer className="px-5 sm:px-10 py-10 pb-20 sm:pb-12 bg-[#F5F5F7] border-t border-black/[0.06] text-[#6E6E73]">
        <div className="max-w-[1120px] mx-auto space-y-4 text-[12px]">
          <p className="leading-relaxed border-b border-black/[0.08] pb-4">
            {locale === "de"
              ? "Inzahlungnahmewerte variieren je nach Zustand und Modell. 0 % effektiver Jahreszins über 24 Monate. Alle Inhalte und Blöcke werden live über das BlokWerk Headless CMS (Storyblok v2 Schema) gesteuert."
              : "Trade-in values vary by condition and configuration. Content bloks and catalog models are powered live by BlokWerk Headless CMS (Storyblok v2 Spec)."}
          </p>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div data-testid="devdivo-copyright">
              Copyright © 2026{" "}
              <a
                href="https://www.devdivo.my.id"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#1D1D1F] underline underline-offset-2 hover:text-[#0071E3]"
              >
                devdivo.my.id
              </a>{" "}
              (Divo Tarjono) · MODUL® Hardware Labs Showcase · CDN cv={cv}
            </div>
            <div className="flex flex-wrap items-center gap-5">
              <Link
                href="/api/cdn/stories/home?version=published"
                target="_blank"
                className="hover:text-[#1D1D1F] hover:underline"
              >
                Delivery API JSON
              </Link>
              <Link
                href="/tech-specs"
                className="hover:text-[#1D1D1F] hover:underline"
              >
                Tech Specs
              </Link>
              <Link
                href="/admin"
                className="hover:text-[#1D1D1F] font-medium text-[#1D1D1F] hover:underline"
              >
                CMS Admin Studio →
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
