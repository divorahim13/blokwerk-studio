import { NextRequest, NextResponse } from "next/server";
import { createStoryPayloadSchema } from "@/domain/cmsEngine";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth";
import {
  DRAFT_STATE_COOKIE,
  PUB_STATE_COOKIE,
  createStoryEntry,
  listAllStories,
} from "@/lib/storyStore";

export async function GET(req: NextRequest) {
  const versionParam = req.nextUrl.searchParams.get("version");
  const version = versionParam === "draft" ? "draft" : "published";
  const cookieRaw =
    version === "draft"
      ? req.cookies.get(DRAFT_STATE_COOKIE)?.value
      : req.cookies.get(PUB_STATE_COOKIE)?.value;

  const stories = listAllStories(version, cookieRaw);
  return NextResponse.json({ ok: true, stories });
}

export async function POST(req: NextRequest) {
  const session = await verifySessionToken(
    req.cookies.get(SESSION_COOKIE_NAME)?.value,
  );
  if (!session) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const json: unknown = await req.json();
    const parsed = createStoryPayloadSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: "Invalid slug or name", issues: parsed.error.issues },
        { status: 400 },
      );
    }

    const normalizedSlug = parsed.data.slug.replace(/^\/+|\/+$/g, "");
    const created = createStoryEntry(normalizedSlug, parsed.data.name.trim());
    return NextResponse.json({ ok: true, story: created }, { status: 201 });
  } catch {
    return NextResponse.json({ ok: false, error: "Malformed JSON" }, { status: 400 });
  }
}
