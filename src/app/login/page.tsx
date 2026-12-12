"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Suspense, useState } from "react";
import { ArrowLeft, KeyRound, Lock, ShieldCheck } from "lucide-react";

function LoginFormContent() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const submitCredentials = async (targetEmail: string, targetPassword: string) => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: targetEmail, password: targetPassword }),
      });
      const data = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setErrorMsg(data.error ?? "Anmeldung fehlgeschlagen.");
        setLoading(false);
        return;
      }

      const params = new URLSearchParams(window.location.search);
      const nextPath = params.get("next");
      router.push(nextPath && nextPath.startsWith("/") ? nextPath : "/admin");
      router.refresh();
    } catch {
      setErrorMsg("Netzwerkfehler beim Login.");
      setLoading(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void submitCredentials(email, password);
  };

  const handleQuickDemoLogin = () => {
    setEmail("admin@modul-berlin.de");
    setPassword("BlokWerk!2026");
    void submitCredentials("admin@modul-berlin.de", "BlokWerk!2026");
  };

  return (
    <div className="min-h-screen bg-[#F5F5F7] text-[#1D1D1F] flex flex-col justify-between p-4 sm:p-8">
      <div className="max-w-md w-full mx-auto pt-4">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6E6E73] hover:text-[#1D1D1F]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Zurück zum MODUL® Online Store</span>
        </Link>
      </div>

      <main className="max-w-md w-full mx-auto rounded-[28px] bg-[#FFFFFF] border border-black/[0.06] p-7 sm:p-8 space-y-6 my-8 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.12)]">
        <div className="space-y-2 border-b border-black/[0.08] pb-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-full bg-[#1D1D1F] text-white flex items-center justify-center font-editorial font-semibold text-sm">
                M
              </span>
              <div>
                <div className="text-sm font-semibold leading-none text-[#1D1D1F]">
                  BlokWerk Studio
                </div>
                <div className="font-mono-tech text-[10px] text-[#0071E3] mt-0.5">
                  MODUL® Headless Admin
                </div>
              </div>
            </div>
            <Lock className="w-4 h-4 text-[#0071E3]" />
          </div>
          <h1 className="font-editorial text-[28px] font-semibold text-[#1D1D1F] pt-1">
            Studio Sign In
          </h1>
          <p className="text-[13px] text-[#6E6E73]">
            Geschützter Zugang zum Visual Editor, Content-Modellen, Publish-Workflow &amp; Bestellanfragen.
          </p>
        </div>

        <form onSubmit={handleFormSubmit} className="space-y-3.5 text-xs">
          <label className="block space-y-1.5">
            <span className="font-medium text-[#1D1D1F]">E-Mail-Adresse</span>
            <input
              type="email"
              required
              data-testid="login-email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@modul-berlin.de"
              className="w-full rounded-xl border border-[#D2D2D7] bg-white px-3.5 py-2.5 text-[13px] focus:outline-none focus:border-[#0071E3]"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="font-medium text-[#1D1D1F]">Passwort</span>
            <input
              type="password"
              required
              data-testid="login-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="w-full rounded-xl border border-[#D2D2D7] bg-white px-3.5 py-2.5 text-[13px] focus:outline-none focus:border-[#0071E3]"
            />
          </label>

          {errorMsg && (
            <div
              data-testid="login-error"
              className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 font-medium text-rose-700"
            >
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            data-testid="login-submit-btn"
            className="bw-btn w-full rounded-full bg-[#1D1D1F] hover:bg-black text-white py-3 text-[13px] font-medium cursor-pointer"
          >
            {loading ? "Authentifizierung..." : "Anmelden & Studio öffnen"}
          </button>
        </form>

        {/* Recruiter / Reviewer One-Click Credential Panel */}
        <div className="rounded-2xl border border-[#0071E3]/20 bg-[#0071E3]/[0.04] p-4 space-y-2.5">
          <div className="flex items-center gap-1.5 font-mono-tech text-[10.5px] font-semibold uppercase text-[#0071E3]">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Demo Review Access</span>
          </div>
          <div className="font-mono-tech text-[11px] text-[#1D1D1F] space-y-0.5">
            <div>admin@modul-berlin.de / BlokWerk!2026</div>
            <div className="text-[#6E6E73]">editor: redaktion@kronwerk.de / Editor!2026</div>
          </div>
          <button
            type="button"
            disabled={loading}
            data-testid="demo-quick-login-btn"
            onClick={handleQuickDemoLogin}
            className="bw-btn w-full inline-flex items-center justify-center gap-1.5 rounded-full bg-[#0071E3] hover:bg-[#0077ED] text-white py-2.5 text-[13px] font-medium cursor-pointer"
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>Mit Demo-Admin einloggen →</span>
          </button>
        </div>
      </main>

      <footer className="text-center font-mono-tech text-[10.5px] text-[#6E6E73]">
        Copyright © 2026{" "}
        <a
          href="https://www.devdivo.my.id"
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-[#1D1D1F] underline hover:text-[#0071E3]"
        >
          devdivo.my.id
        </a>{" "}
        · Divo Tarjono · HMAC-SHA256 HttpOnly Session
      </footer>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F6F7F9]" />}>
      <LoginFormContent />
    </Suspense>
  );
}
