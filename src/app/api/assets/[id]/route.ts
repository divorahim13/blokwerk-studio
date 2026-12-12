import { NextRequest, NextResponse } from "next/server";
import { getUploadedAsset } from "@/lib/storyStore";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const asset = getUploadedAsset(id);
  if (!asset) {
    return new NextResponse("Asset not found", { status: 404 });
  }

  return new NextResponse(new Uint8Array(asset.buffer), {
    status: 200,
    headers: {
      "Content-Type": asset.mimeType,
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
