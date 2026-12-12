import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { revalidatePayloadSchema } from "@/domain/cmsEngine";
import { getRevalidateLogs, recordWebhookRevalidation } from "@/lib/storyStore";

export async function GET() {
  return NextResponse.json({ ok: true, logs: getRevalidateLogs() });
}

export async function POST(req: NextRequest) {
  try {
    const json: unknown = await req.json();
    const parsed = revalidatePayloadSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: "Invalid webhook payload", issues: parsed.error.issues },
        { status: 400 },
      );
    }

    const result = recordWebhookRevalidation(
      parsed.data.full_slug,
      parsed.data.action,
    );
    revalidatePath("/");

    return NextResponse.json({
      ok: true,
      revalidated: true,
      full_slug: parsed.data.full_slug,
      cv: result.cv,
      log: result.log,
      logs: getRevalidateLogs(),
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON body" },
      { status: 400 },
    );
  }
}
