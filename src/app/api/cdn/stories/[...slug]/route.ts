import { NextRequest, NextResponse } from "next/server";
import { storyUpdatePayloadSchema } from "@/domain/cmsEngine";
import type { DeliveryVersion, Locale, SbBlokData } from "@/domain/storyblokTypes";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth";
import {
  DRAFT_STATE_COOKIE,
  PUB_STATE_COOKIE,
  getStoryDelivery,
  updateDraftStory,
} from "@/lib/storyStore";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ slug: string[] }> },
) {
  const { slug } = await context.params;
  const fullSlug = slug.join("/");
  const search = req.nextUrl.searchParams;
  const versionParam = search.get("version");
  const langParam = search.get("language");

  const version: DeliveryVersion = versionParam === "published" ? "published" : "draft";
  const lang: Locale = langParam === "en" ? "en" : "de";

  const cookieVal =
    version === "draft"
      ? req.cookies.get(DRAFT_STATE_COOKIE)?.value
      : req.cookies.get(PUB_STATE_COOKIE)?.value;

  const payload = getStoryDelivery(fullSlug, version, lang, cookieVal);
  if (!payload) {
    return NextResponse.json(
      { ok: false, error: `Story "${fullSlug}" not found` },
      { status: 404 },
    );
  }

  return NextResponse.json(payload, {
    headers: {
      "Cache-Control":
        version === "published"
          ? "public, max-age=0, s-maxage=60, stale-while-revalidate=300"
          : "no-store",
      "X-Storyblok-Cache-Version": String(payload.cv),
      "X-Storyblok-Version": version,
    },
  });
}

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ slug: string[] }> },
) {
  const session = await verifySessionToken(
    req.cookies.get(SESSION_COOKIE_NAME)?.value,
  );
  if (!session) {
    return NextResponse.json(
      { ok: false, error: "Authentication required for Draft mutations" },
      { status: 401 },
    );
  }

  const { slug } = await context.params;
  const fullSlug = slug.join("/");

  try {
    const json: unknown = await req.json();
    const parsed = storyUpdatePayloadSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: "Invalid Storyblok story payload",
          issues: parsed.error.issues,
        },
        { status: 400 },
      );
    }

    const result = updateDraftStory(
      fullSlug,
      parsed.data.content.body as unknown as SbBlokData[],
      parsed.data.content.metaTitle,
      parsed.data.content.metaDescription,
      parsed.data.lang,
    );

    if (!result) {
      return NextResponse.json(
        { ok: false, error: `Story "${fullSlug}" not found` },
        { status: 404 },
      );
    }

    const res = NextResponse.json({
      ok: true,
      story: result.updated,
      version: "draft",
    });

    if (result.draftCookie !== null) {
      res.cookies.set(DRAFT_STATE_COOKIE, result.draftCookie, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24,
      });
    }

    return res;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Malformed JSON request" },
      { status: 400 },
    );
  }
}
