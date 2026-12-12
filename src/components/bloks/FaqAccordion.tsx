"use client";

import { useState } from "react";
import type { FaqAccordionBlok, Locale } from "@/domain/storyblokTypes";
import { ScrollReveal } from "@/components/public/ScrollReveal";
import { Plus } from "lucide-react";

interface FaqAccordionProps {
  blok: FaqAccordionBlok;
  locale: Locale;
}

export function FaqAccordion({ blok, locale }: FaqAccordionProps) {
  const [openUid, setOpenUid] = useState<string | null>(blok.items[0]?._uid ?? null);

  return (
    <section className="px-4 @lg:px-8 @4xl:px-10 py-12 @lg:py-16 @4xl:py-20 bg-[#F5F5F7] text-[#1D1D1F]">
      <ScrollReveal className="max-w-[920px] mx-auto space-y-8">
        <div className="space-y-2 text-center @2xl:text-left">
          <div className="text-[11px] @lg:text-[12px] font-semibold uppercase tracking-[0.08em] text-[#6E6E73]">
            SPEZIFIKATIONEN · SUPPORT
          </div>
          <h2 className="font-editorial text-[26px] @lg:text-[34px] @4xl:text-[40px] font-semibold tracking-[-0.025em] leading-tight">
            {blok.heading[locale]}
          </h2>
        </div>

        <div className="rounded-[24px] bg-[#FFFFFF] px-5 @lg:px-8 py-2 divide-y divide-black/[0.08] border border-black/[0.04]">
          {blok.items.map((item) => {
            const isOpen = openUid === item._uid;
            return (
              <div key={item._uid} className="py-5">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={(e) => {
                    e.stopPropagation();
                    setOpenUid((curr) => (curr === item._uid ? null : item._uid));
                  }}
                  className="w-full flex items-center justify-between gap-4 text-left cursor-pointer"
                >
                  <span className="text-[16px] font-semibold text-[#1D1D1F]">
                    {item.question[locale]}
                  </span>
                  <span
                    className={`w-7 h-7 rounded-full bg-[#F5F5F7] text-[#1D1D1F] flex items-center justify-center shrink-0 transition-transform duration-200 ${
                      isOpen ? "rotate-45 bg-[#1D1D1F] text-white" : ""
                    }`}
                  >
                    <Plus className="w-4 h-4" />
                  </span>
                </button>
                {isOpen && (
                  <p className="mt-3 text-[14.5px] leading-relaxed text-[#6E6E73] pr-8">
                    {item.answer[locale]}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </ScrollReveal>
    </section>
  );
}
