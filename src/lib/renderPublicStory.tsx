import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth";
import {
  DRAFT_STATE_COOKIE,
  PUB_STATE_COOKIE,
  getStoryDelivery,
} from "@/lib/storyStore";
import { PublicSiteView } from "@/components/public/PublicSiteView";

export async function renderPublicStoryPage(
  fullSlug: string,
  version: "published" | "draft" = "published",
) {
  const cookieStore = await cookies();
  const stateCookie =
    version === "draft"
      ? cookieStore.get(DRAFT_STATE_COOKIE)?.value
      : cookieStore.get(PUB_STATE_COOKIE)?.value;

  const delivery = getStoryDelivery(fullSlug, version, "de", stateCookie);
  if (!delivery) {
    notFound();
  }

  const session = await verifySessionToken(
    cookieStore.get(SESSION_COOKIE_NAME)?.value,
  );

  return (
    <PublicSiteView
      story={delivery.story}
      cv={delivery.cv}
      isAdminLoggedIn={Boolean(session)}
      isDraftPreview={version === "draft"}
    />
  );
}
