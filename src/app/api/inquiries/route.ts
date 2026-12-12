import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { inquiryPayloadSchema } from "@/domain/cmsEngine";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth";
import { addInquiry, getInquiries, updateInquiryStatus } from "@/lib/storyStore";

export async function GET(req: NextRequest) {
  const session = await verifySessionToken(req.cookies.get(SESSION_COOKIE_NAME)?.value);
  if (!session) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ ok: true, inquiries: getInquiries() });
}

export async function POST(req: NextRequest) {
  try {
    const json: unknown = await req.json();
    const parsed = inquiryPayloadSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: "Bitte alle Pflichtfelder korrekt ausfüllen.", issues: parsed.error.issues },
        { status: 400 },
      );
    }

    const record = addInquiry({
      name: parsed.data.name.trim(),
      company: parsed.data.company.trim() || "Privat / Projektanfrage",
      email: parsed.data.email.trim(),
      projectType: parsed.data.projectType.trim(),
      message: parsed.data.message.trim(),
      sourceSlug: parsed.data.sourceSlug,
    });

    return NextResponse.json({ ok: true, inquiry: record }, { status: 201 });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Malformed JSON payload" },
      { status: 400 },
    );
  }
}

const patchSchema = z.object({
  id: z.string().min(1),
  status: z.enum(["neu", "in_bearbeitung", "beantwortet"]),
});

export async function PATCH(req: NextRequest) {
  const session = await verifySessionToken(req.cookies.get(SESSION_COOKIE_NAME)?.value);
  if (!session) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const json: unknown = await req.json();
    const parsed = patchSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ ok: false, error: "Invalid update" }, { status: 400 });
    }
    const inquiries = updateInquiryStatus(parsed.data.id, parsed.data.status);
    return NextResponse.json({ ok: true, inquiries });
  } catch {
    return NextResponse.json({ ok: false, error: "Malformed JSON" }, { status: 400 });
  }
}
