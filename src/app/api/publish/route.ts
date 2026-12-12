import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { publishPayloadSchema } from "@/domain/cmsEngine";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth";
import {
  DRAFT_STATE_COOKIE,
  PUB_STATE_COOKIE,
  publishDraftStory,
} from "@/lib/storyStore";

export async function POST(req: NextRequest) {
  const session = await verifySessionToken(
    req.cookies.get(SESSION_COOKIE_NAME)?.value,
  );
  if (!session) {
    return NextResponse.json(
      { ok: false, error: "Authentication required to publish stories" },
      { status: 401 },
    );
  }

  try {
    const json: unknown = await req.json();
    const parsed = publishPayloadSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: "full_slug is required" },
        { status: 400 },
      );
    }

    const draftCookie = req.cookies.get(DRAFT_STATE_COOKIE)?.value;
    const result = publishDraftStory(parsed.data.full_slug, draftCookie);
    if (!result) {
      return NextResponse.json(
        { ok: false, error: "Story not found" },
        { status: 404 },
      );
    }

    revalidatePath("/");
    revalidatePath("/leistungen");
    revalidatePath("/projekte/berlin-hub");

    const res = NextResponse.json({
      ok: true,
      cv: result.cv,
      story: result.published,
      log: result.log,
    });

    if (result.pubCookie !== null) {
      res.cookies.set(PUB_STATE_COOKIE, result.pubCookie, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      });
    }

    return res;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid publish payload" },
      { status: 400 },
    );
  }
}
