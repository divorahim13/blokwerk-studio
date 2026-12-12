"use client";

import { useState } from "react";
import type { CtaBannerBlok, Locale } from "@/domain/storyblokTypes";
import { ArrowUpRight, CheckCircle2, X } from "lucide-react";

interface CtaBannerProps {
  blok: CtaBannerBlok;
  locale: Locale;
  sourceSlug?: string;
}

export function CtaBanner({ blok, locale, sourceSlug = "home" }: CtaBannerProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [projectType, setProjectType] = useState("MODUL S1 Pro · Pre-Order / Fleet");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submittedOk, setSubmittedOk] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const isAccent = blok.surfaceTheme === "teal";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          company: company || "Privat / Enterprise",
          email,
          projectType,
          message,
          sourceSlug,
        }),
      });
      const data = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setErrorMsg(data.error ?? "Bitte prüfen Sie Ihre Eingaben.");
      } else {
        setSubmittedOk(true);
      }
    } catch {
      setErrorMsg("Verbindungsfehler. Bitte erneut versuchen.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      className={`px-4 @lg:px-8 @4xl:px-10 py-12 @lg:py-16 @4xl:py-20 transition-colors ${
        isAccent ? "bg-[#0071E3] text-white" : "bg-[#000000] text-[#F5F5F7]"
      }`}
    >
      <div className="max-w-[920px] mx-auto text-center space-y-4 @lg:space-y-5">
        <div
          className={`text-[11px] @lg:text-[12px] font-semibold uppercase tracking-[0.08em] ${
            isAccent ? "text-white/80" : "text-[#2997FF]"
          }`}
        >
          {blok.eyebrow[locale]}
        </div>
        <h2 className="font-editorial text-[28px] @lg:text-[40px] @4xl:text-[50px] font-semibold leading-[1.08] tracking-[-0.03em]">
          {blok.headline[locale]}
        </h2>

        <div className="pt-2">
          <button
            type="button"
            data-testid="cta-open-inquiry-btn"
            onClick={(e) => {
              e.stopPropagation();
              setModalOpen(true);
              setSubmittedOk(false);
            }}
            className={`bw-btn rounded-full px-7 py-3.5 text-[15px] font-medium inline-flex items-center gap-2 cursor-pointer ${
              isAccent
                ? "bg-white text-[#1D1D1F] hover:bg-[#F5F5F7]"
                : "bg-[#0071E3] text-white hover:bg-[#0077ED]"
            }`}
          >
            <span>{blok.buttonText[locale]}</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Apple-clean Pre-Order & B2B Inquiry Sheet */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            data-testid="inquiry-modal"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-[24px] bg-[#FFFFFF] text-[#1D1D1F] border border-black/10 shadow-2xl p-6 sm:p-7 space-y-5 text-left"
          >
            <div className="flex items-start justify-between gap-3 border-b border-black/[0.08] pb-4">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#0071E3]">
                  MODUL® Direct Concierge · /api/inquiries
                </div>
                <h3 className="font-editorial text-[24px] font-semibold mt-1">
                  {locale === "de"
                    ? "Bestellung & Business-Beratung"
                    : "Pre-Order & Business Concierge"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="w-8 h-8 rounded-full bg-[#F5F5F7] text-[#6E6E73] hover:text-[#1D1D1F] flex items-center justify-center cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {submittedOk ? (
              <div
                data-testid="inquiry-success-state"
                className="rounded-2xl bg-[#F5F5F7] p-6 text-center space-y-3"
              >
                <CheckCircle2 className="w-9 h-9 text-[#0071E3] mx-auto" />
                <div className="font-editorial text-[22px] font-semibold text-[#1D1D1F]">
                  {locale === "de" ? "Anfrage eingegangen." : "Request confirmed."}
                </div>
                <p className="text-[13.5px] text-[#6E6E73]">
                  {locale === "de"
                    ? "Ihr Datensatz wurde gespeichert und erscheint live im geschützten /admin CMS Posteingang."
                    : "Your inquiry has been persisted and is visible inside the protected /admin CMS inbox."}
                </p>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="bw-btn rounded-full bg-[#1D1D1F] text-white px-5 py-2 text-[13px] font-medium cursor-pointer"
                >
                  {locale === "de" ? "Schließen" : "Close"}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3.5">
                {errorMsg && (
                  <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
                    {errorMsg}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="block space-y-1">
                    <span className="text-[12px] font-medium text-[#1D1D1F]">
                      Name *
                    </span>
                    <input
                      type="text"
                      required
                      data-testid="inquiry-name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Dr. Anna Weber"
                      className="w-full rounded-xl border border-[#D2D2D7] bg-white px-3.5 py-2 text-[13px] focus:border-[#0071E3] focus:outline-none"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-[12px] font-medium text-[#1D1D1F]">
                      Unternehmen / Privat
                    </span>
                    <input
                      type="text"
                      data-testid="inquiry-company"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder="Nordwerk GmbH"
                      className="w-full rounded-xl border border-[#D2D2D7] bg-white px-3.5 py-2 text-[13px] focus:border-[#0071E3] focus:outline-none"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="block space-y-1">
                    <span className="text-[12px] font-medium text-[#1D1D1F]">
                      E-Mail *
                    </span>
                    <input
                      type="email"
                      required
                      data-testid="inquiry-email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@unternehmen.de"
                      className="w-full rounded-xl border border-[#D2D2D7] bg-white px-3.5 py-2 text-[13px] focus:border-[#0071E3] focus:outline-none"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-[12px] font-medium text-[#1D1D1F]">
                      Konfiguration / Modell
                    </span>
                    <select
                      value={projectType}
                      onChange={(e) => setProjectType(e.target.value)}
                      className="w-full rounded-xl border border-[#D2D2D7] bg-white px-3 py-2 text-[13px] focus:border-[#0071E3] focus:outline-none"
                    >
                      <option value="MODUL S1 Pro · Pre-Order / Fleet">
                        MODUL S1 Pro · Pre-Order / Fleet
                      </option>
                      <option value="MODUL Studio H1 · Audio Suite">
                        MODUL Studio H1 · Audio Suite
                      </option>
                      <option value="Enterprise MDM Provisioning">
                        Enterprise MDM Provisioning
                      </option>
                    </select>
                  </label>
                </div>

                <label className="block space-y-1">
                  <span className="text-[12px] font-medium text-[#1D1D1F]">
                    Konfigurationswunsch & Nachricht *
                  </span>
                  <textarea
                    rows={3}
                    required
                    data-testid="inquiry-message"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Gewünschte Ausführung (z. B. Titan Natur 512 GB, Stückzahl, Liefertermin)..."
                    className="w-full rounded-xl border border-[#D2D2D7] bg-white px-3.5 py-2 text-[13px] focus:border-[#0071E3] focus:outline-none"
                  />
                </label>

                <button
                  type="submit"
                  disabled={submitting}
                  data-testid="inquiry-submit-btn"
                  className="bw-btn w-full rounded-full bg-[#0071E3] hover:bg-[#0077ED] text-white py-3 text-[14px] font-medium cursor-pointer disabled:opacity-60"
                >
                  {submitting
                    ? locale === "de"
                      ? "Wird übertragen..."
                      : "Submitting..."
                    : locale === "de"
                      ? "Anfrage verbindlich absenden"
                      : "Submit Request"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
