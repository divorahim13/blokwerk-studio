import { NextRequest, NextResponse } from "next/server";
import {
  addSchemaFieldPayloadSchema,
  buildStoryblokManagementJson,
} from "@/domain/cmsEngine";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth";
import { addFieldToSchema, getComponentSchemas } from "@/lib/storyStore";

export async function GET() {
  const schemas = getComponentSchemas();
  return NextResponse.json({
    ok: true,
    schemas,
    managementSchemas: schemas.map(buildStoryblokManagementJson),
  });
}

export async function POST(req: NextRequest) {
  const session = await verifySessionToken(
    req.cookies.get(SESSION_COOKIE_NAME)?.value,
  );
  if (!session) {
    return NextResponse.json(
      { ok: false, error: "Authentication required to modify Content-Modelle" },
      { status: 401 },
    );
  }

  try {
    const json: unknown = await req.json();
    const parsed = addSchemaFieldPayloadSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: "Invalid schema field", issues: parsed.error.issues },
        { status: 400 },
      );
    }

    const updated = addFieldToSchema(parsed.data.componentName, {
      key: parsed.data.key,
      labelDe: parsed.data.labelDe,
      labelEn: parsed.data.labelEn,
      type: parsed.data.type,
      required: parsed.data.required,
      translatable: parsed.data.translatable,
      description: "Custom schema field registered via Management API",
    });

    return NextResponse.json({
      ok: true,
      schemas: updated,
      managementSchemas: updated.map(buildStoryblokManagementJson),
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON payload" },
      { status: 400 },
    );
  }
}
