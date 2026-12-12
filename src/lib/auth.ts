import type { AdminUserSession } from "@/domain/storyblokTypes";

export const SESSION_COOKIE_NAME = "bw_session";

const DEMO_ACCOUNTS: ReadonlyArray<{
  email: string;
  password: string;
  name: string;
  role: "admin" | "editor";
}> = [
  {
    email: "admin@kronwerk.de",
    password: process.env.BLOKWERK_ADMIN_PASSWORD ?? "BlokWerk!2026",
    name: "Divo Tarjono",
    role: "admin",
  },
  {
    email: "admin@modul-berlin.de",
    password: process.env.BLOKWERK_ADMIN_PASSWORD ?? "BlokWerk!2026",
    name: "Divo Tarjono",
    role: "admin",
  },
  {
    email: "redaktion@kronwerk.de",
    password: process.env.BLOKWERK_EDITOR_PASSWORD ?? "Editor!2026",
    name: "Laura Weber",
    role: "editor",
  },
];

function getSessionSecret(): string {
  return (
    process.env.BLOKWERK_SESSION_SECRET ??
    "blokwerk-kronwerk-studio-v2-hmac-signing-key-2026"
  );
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]!);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlToBytes(input: string): Uint8Array {
  const padded = input.replace(/-/g, "+").replace(/_/g, "/");
  const mod = padded.length % 4;
  const full = mod === 0 ? padded : `${padded}${"=".repeat(4 - mod)}`;
  const binary = atob(full);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function importHmacKey(): Promise<CryptoKey> {
  const enc = new TextEncoder().encode(getSessionSecret());
  return crypto.subtle.importKey(
    "raw",
    enc,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}

export function authenticateCredentials(
  email: string,
  password: string,
): AdminUserSession | null {
  const norm = email.trim().toLowerCase();
  const match = DEMO_ACCOUNTS.find(
    (acc) => acc.email === norm && acc.password === password,
  );
  if (!match) return null;
  return {
    email: match.email,
    name: match.name,
    role: match.role,
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7,
  };
}

export async function createSessionToken(
  session: AdminUserSession,
): Promise<string> {
  const payloadBytes = new TextEncoder().encode(JSON.stringify(session));
  const payloadB64 = bytesToBase64Url(payloadBytes);
  const key = await importHmacKey();
  const sigBuf = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(payloadB64),
  );
  const sigB64 = bytesToBase64Url(new Uint8Array(sigBuf));
  return `${payloadB64}.${sigB64}`;
}

export async function verifySessionToken(
  token: string | undefined | null,
): Promise<AdminUserSession | null> {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payloadB64, sigB64] = parts;
  if (!payloadB64 || !sigB64) return null;

  try {
    const key = await importHmacKey();
    const sigBytes = base64UrlToBytes(sigB64);
    const sigArrayBuffer = sigBytes.buffer.slice(
      sigBytes.byteOffset,
      sigBytes.byteOffset + sigBytes.byteLength,
    ) as ArrayBuffer;
    const valid = await crypto.subtle.verify(
      "HMAC",
      key,
      sigArrayBuffer,
      new TextEncoder().encode(payloadB64),
    );
    if (!valid) return null;

    const decoded = new TextDecoder().decode(base64UrlToBytes(payloadB64));
    const parsed = JSON.parse(decoded) as AdminUserSession;
    if (!parsed.email || !parsed.exp || parsed.exp < Date.now()) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}
