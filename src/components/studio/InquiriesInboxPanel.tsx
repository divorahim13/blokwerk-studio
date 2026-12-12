"use client";

import type { ClientInquiryRecord, Locale } from "@/domain/storyblokTypes";
import { CheckCircle2, Clock, Mail } from "lucide-react";

interface InquiriesInboxPanelProps {
  inquiries: ReadonlyArray<ClientInquiryRecord>;
  locale: Locale;
  onUpdateStatus: (id: string, status: ClientInquiryRecord["status"]) => void;
}

export function InquiriesInboxPanel({
  inquiries,
  locale,
  onUpdateStatus,
}: InquiriesInboxPanelProps) {
  const badgeStyle = (status: ClientInquiryRecord["status"]) => {
    switch (status) {
      case "neu":
        return "border-[#D97706]/35 bg-[#D97706]/10 text-[#B45309]";
      case "in_bearbeitung":
        return "border-sky-500/35 bg-sky-500/10 text-sky-700";
      case "beantwortet":
        return "border-[#00B3B0]/35 bg-[#00B3B0]/10 text-[#007B79]";
    }
  };

  return (
    <div className="bw-fade-in space-y-4">
      <section className="bw-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E7EB] pb-3.5">
          <div className="flex items-center gap-2.5">
            <Mail className="w-4 h-4 text-[#00B3B0]" />
            <div>
              <h2 className="text-[15px] font-bold text-[#161616]">
                {locale === "de"
                  ? "Kundenanfragen & Beratungs-Postfach"
                  : "Live Client Inquiries Inbox"}
              </h2>
              <p className="text-xs text-[#6E6B64]">
                {locale === "de"
                  ? "Direkt über CTA-Modal oder Warenkorb der Live-Website (/ , /produkte, /tech-specs) eingegangen"
                  : "Submitted directly by visitors via public site consultation modals"}
              </p>
            </div>
          </div>

          <span className="font-mono-tech text-xs font-bold rounded-full border border-[#00B3B0]/35 bg-[#00B3B0]/10 px-3 py-1 text-[#007B79]">
            {inquiries.length} {locale === "de" ? "Einträge" : "Entries"}
          </span>
        </div>

        <div className="space-y-3" data-testid="inquiries-list">
          {inquiries.map((inq) => (
            <article
              key={inq.id}
              className="rounded-xl border border-[#E5E7EB] bg-[#F6F7F9]/80 p-4 space-y-2.5"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-[#161616]">{inq.name}</span>
                    <span className="text-xs text-[#6E6B64]">· {inq.company}</span>
                    <span
                      className={`font-mono-tech text-[10px] font-semibold uppercase rounded-full border px-2 py-0.5 ${badgeStyle(inq.status)}`}
                    >
                      {inq.status}
                    </span>
                  </div>
                  <div className="font-mono-tech text-[11px] text-[#6E6B64] mt-0.5">
                    {inq.email} · {inq.projectType} · /{inq.sourceSlug}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 font-mono-tech text-[10.5px]">
                  <button
                    type="button"
                    onClick={() => onUpdateStatus(inq.id, "in_bearbeitung")}
                    className="bw-btn inline-flex items-center gap-1 rounded border border-[#E5E7EB] bg-white hover:border-sky-400 px-2 py-1 text-[#161616] cursor-pointer"
                  >
                    <Clock className="w-3 h-3 text-sky-600" />
                    <span>In Bearbeitung</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateStatus(inq.id, "beantwortet")}
                    className="bw-btn inline-flex items-center gap-1 rounded border border-[#00B3B0]/40 bg-[#00B3B0]/10 hover:bg-[#00B3B0] hover:text-white px-2 py-1 text-[#007B79] font-semibold cursor-pointer"
                  >
                    <CheckCircle2 className="w-3 h-3" />
                    <span>Beantwortet</span>
                  </button>
                </div>
              </div>

              <p className="text-xs leading-relaxed text-[#161616]/85 bg-white rounded-lg border border-[#E5E7EB] p-3">
                {inq.message}
              </p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
