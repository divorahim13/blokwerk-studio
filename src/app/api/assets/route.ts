import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth";
import { saveUploadedAsset } from "@/lib/storyStore";

const uploadSchema = z.object({
  filename: z.string().min(1).max(120),
  dataUrl: z
    .string()
    .regex(
      /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/,
      "Only PNG, JPEG, WebP, or GIF base64 images are accepted",
    ),
});

export async function POST(req: NextRequest) {
  const session = await verifySessionToken(
    req.cookies.get(SESSION_COOKIE_NAME)?.value,
  );
  if (!session) {
    return NextResponse.json(
      { ok: false, error: "Authentication required to upload media assets" },
      { status: 401 },
    );
  }

  try {
    const json: unknown = await req.json();
    const parsed = uploadSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: parsed.error.issues[0]?.message ?? "Invalid image payload",
        },
        { status: 400 },
      );
    }

    const match = parsed.data.dataUrl.match(
      /^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/,
    );
    if (!match) {
      return NextResponse.json(
        { ok: false, error: "Malformed image data URL" },
        { status: 400 },
      );
    }

    const mimeType = match[1]!;
    const buffer = Buffer.from(match[2]!, "base64");
    if (buffer.byteLength > 2 * 1024 * 1024) {
      return NextResponse.json(
        { ok: false, error: "Image exceeds 2 MB limit" },
        { status: 413 },
      );
    }

    const saved = saveUploadedAsset(parsed.data.filename, mimeType, buffer);
    return NextResponse.json(
      { ok: true, id: saved.id, url: saved.url, filename: parsed.data.filename },
      { status: 201 },
    );
  } catch {
    return NextResponse.json(
      { ok: false, error: "Failed to process uploaded asset" },
      { status: 500 },
    );
  }
}
