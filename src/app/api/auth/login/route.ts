import { NextRequest, NextResponse } from "next/server";
import { loginPayloadSchema } from "@/domain/cmsEngine";
import {
  SESSION_COOKIE_NAME,
  authenticateCredentials,
  createSessionToken,
} from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const json: unknown = await req.json();
    const parsed = loginPayloadSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: "Ungültige Eingabe (E-Mail & Passwort erforderlich)." },
        { status: 400 },
      );
    }

    const session = authenticateCredentials(
      parsed.data.email,
      parsed.data.password,
    );
    if (!session) {
      return NextResponse.json(
        { ok: false, error: "E-Mail oder Passwort nicht korrekt." },
        { status: 401 },
      );
    }

    const token = await createSessionToken(session);
    const isHttps =
      req.nextUrl.protocol === "https:" ||
      req.headers.get("x-forwarded-proto") === "https";
    const res = NextResponse.json({
      ok: true,
      user: { email: session.email, name: session.name, role: session.role },
    });
    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: isHttps,
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Ungültige JSON-Anfrage." },
      { status: 400 },
    );
  }
}
