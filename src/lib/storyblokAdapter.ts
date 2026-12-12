import type { SbBlokData } from "@/domain/storyblokTypes";

/**
 * Drop-in integration pattern for @storyblok/react/rsc (v4.4+).
 * When STORYBLOK_PREVIEW_TOKEN is supplied in Vercel / .env.local,
 * storyblokInit({ accessToken, use: [apiPlugin], components }) routes
 * live Storyblok Visual Editor events directly into BlokRenderer.
 */
export const STORYBLOK_RSC_REFERENCE_SNIPPET = `import { apiPlugin, storyblokInit } from "@storyblok/react/rsc";
import { HeroEditorialBlok } from "@/components/bloks/HeroEditorialBlok";
import { KpiStripBlok } from "@/components/bloks/KpiStripBlok";
import { BeforeAfterBlok } from "@/components/bloks/BeforeAfterBlok";
import { EditorialGridBlok } from "@/components/bloks/EditorialGridBlok";

export const getStoryblokApi = storyblokInit({
  accessToken: process.env.STORYBLOK_PREVIEW_TOKEN ?? "",
  use: [apiPlugin],
  components: {
    hero_editorial: HeroEditorialBlok,
    kpi_strip: KpiStripBlok,
    before_after_showcase: BeforeAfterBlok,
    editorial_grid: EditorialGridBlok,
  },
});`;

export function getStoryblokBridgeAttributes(
  blok: SbBlokData,
  overlayEnabled: boolean,
): Record<string, string | undefined> {
  if (!overlayEnabled) return {};
  return {
    "data-blok-c": JSON.stringify({
      id: 4019201,
      uid: blok._uid,
      name: blok.component,
    }),
    "data-blok-uid": blok._uid,
  };
}
