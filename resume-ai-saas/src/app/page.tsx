"use client";

import { useState, useEffect } from "react";

const FOUNDER_CODE = "773377";

export default function Home() {
  const [resume, setResume] = useState("");
  const [jobDesc, setJobDesc] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState<"generate" | "checkout" | null>(null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  // Founder code state
  const [codeInput, setCodeInput] = useState("");
  const [founderUnlocked, setFounderUnlocked] = useState(false);
  const [codeError, setCodeError] = useState(false);
  const [codeSuccess, setCodeSuccess] = useState(false);

  // Persist unlock across sessions
  useEffect(() => {
    if (localStorage.getItem("dpc_founder") === "true") {
      setFounderUnlocked(true);
    }
  }, []);

  function handleCodeRedeem() {
    if (codeInput.trim() === FOUNDER_CODE) {
      setFounderUnlocked(true);
      setCodeError(false);
      setCodeSuccess(true);
      localStorage.setItem("dpc_founder", "true");
    } else {
      setCodeError(true);
      setCodeSuccess(false);
      setTimeout(() => setCodeError(false), 2000);
    }
  }

  async function handleGenerate() {
    if (!resume.trim() || !jobDesc.trim()) {
      setError("Please fill in both your resume and the job description.");
      return;
    }
    setLoading("generate");
    setError("");
    setResult("");
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resume, jobDesc }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Unknown error");
      setResult(data.result);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Generation failed. Please try again.");
    } finally {
      setLoading(null);
    }
  }

  async function handleCheckout() {
    setLoading("checkout");
    setError("");
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Unknown error");
      window.location.href = data.url;
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Checkout failed. Please try again.");
      setLoading(null);
    }
  }

  async function handleCopy() {
    await navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <main className="min-h-screen bg-[#04040a] text-slate-200 grid-bg">

      {/* ── NAV ── */}
      <nav className="border-b border-white/5 px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-cyan-400 font-black text-lg tracking-tight glow-cyan">ATS</span>
          <span className="text-white font-black text-lg tracking-tight">Forge</span>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-500 font-mono">
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
          AI-Powered · ATS Optimized
        </div>
      </nav>

      {/* ── HERO ── */}
      <section className="text-center pt-16 pb-10 px-6 relative">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[200px] bg-cyan-900/10 blur-[80px] pointer-events-none rounded-full" />
        <div className="relative">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 mb-6 rounded-full border border-cyan-500/25 bg-cyan-950/25 text-cyan-400 text-xs tracking-[0.2em] uppercase font-mono">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
            AI-Powered · Instant Results
          </div>
          <h1 className="text-4xl md:text-6xl font-black tracking-tight mb-4">
            <span className="text-white">Beat the </span>
            <span className="text-cyan-400 glow-cyan">ATS Filter.</span>
          </h1>
          <p className="text-slate-400 text-lg max-w-xl mx-auto">
            Paste your resume and the job description. Our AI rewrites your resume
            to match the exact keywords and structure ATS systems rank highest.
          </p>
        </div>
      </section>

      {/* ── EDITOR COLUMNS ── */}
      <section className="max-w-7xl mx-auto px-6 pb-6">
        <div className="grid md:grid-cols-2 gap-4">

          {/* Resume Column */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold tracking-[0.2em] uppercase text-slate-400 flex items-center gap-2">
              <span className="text-purple-400">◈</span> Paste Your Resume
            </label>
            <textarea
              value={resume}
              onChange={(e) => setResume(e.target.value)}
              placeholder="Paste your current resume here — plain text or formatted..."
              className="textarea-glow w-full h-80 md:h-[420px] resize-none rounded-xl bg-[#0c0c18] border border-purple-900/40 text-slate-300 text-sm p-5 placeholder-slate-600 font-mono leading-relaxed transition-all duration-200 hover:border-purple-700/50"
            />
            <div className="text-right text-xs text-slate-700 font-mono">
              {resume.length > 0 ? `${resume.length} chars` : "empty"}
            </div>
          </div>

          {/* Job Description Column */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold tracking-[0.2em] uppercase text-slate-400 flex items-center gap-2">
              <span className="text-cyan-400">⬡</span> Paste the Job Description
            </label>
            <textarea
              value={jobDesc}
              onChange={(e) => setJobDesc(e.target.value)}
              placeholder="Paste the full job posting here — requirements, responsibilities, keywords..."
              className="textarea-glow w-full h-80 md:h-[420px] resize-none rounded-xl bg-[#0c0c18] border border-cyan-900/40 text-slate-300 text-sm p-5 placeholder-slate-600 font-mono leading-relaxed transition-all duration-200 hover:border-cyan-700/50"
            />
            <div className="text-right text-xs text-slate-700 font-mono">
              {jobDesc.length > 0 ? `${jobDesc.length} chars` : "empty"}
            </div>
          </div>

        </div>
      </section>

      {/* ── ERROR ── */}
      {error && (
        <div className="max-w-7xl mx-auto px-6 mb-4">
          <div className="px-4 py-3 rounded-lg bg-red-950/40 border border-red-500/30 text-red-400 text-sm font-mono">
            ⚠ {error}
          </div>
        </div>
      )}

      {/* ── ACTIONS ── */}
      <section className="max-w-7xl mx-auto px-6 pb-10 flex flex-col items-center gap-5">

        {/* Generate Button */}
        <button
          onClick={handleGenerate}
          disabled={loading !== null}
          className="btn-generate w-full max-w-3xl py-6 rounded-xl bg-cyan-500 text-black font-black text-xl tracking-widest uppercase cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:-translate-y-0.5"
          style={{ boxShadow: "0 0 40px rgba(0,255,255,0.3)" }}
        >
          {loading === "generate" ? "✦ Generating…" : "✦ Generate ATS Resume"}
        </button>

        {/* Divider */}
        <div className="flex items-center gap-4 w-full max-w-3xl">
          <div className="flex-1 h-px bg-white/5" />
          <span className="text-slate-600 text-xs font-mono tracking-widest uppercase">
            {founderUnlocked ? "DPC Founders Access" : "Unlock Full Access"}
          </span>
          <div className="flex-1 h-px bg-white/5" />
        </div>

        {founderUnlocked ? (
          /* ── FOUNDER UNLOCKED BADGE ── */
          <div
            className="w-full max-w-3xl py-5 rounded-xl border border-yellow-500/40 bg-yellow-950/20 flex flex-col items-center justify-center gap-1"
            style={{ boxShadow: "0 0 30px rgba(234,179,8,0.08)" }}
          >
            <div className="flex items-center gap-2 text-yellow-400 font-black text-base tracking-wide">
              <span className="text-xl">👑</span>
              DPC Founders — Free Access Unlocked
            </div>
            <p className="text-yellow-600 text-xs font-mono tracking-wide">
              Da Players Collective · Members Only
            </p>
          </div>
        ) : (
          /* ── STRIPE + FOUNDER CODE ── */
          <>
            {/* Stripe Button */}
            <button
              onClick={handleCheckout}
              disabled={loading !== null}
              className="btn-stripe w-full max-w-3xl py-5 rounded-xl bg-[#0d0d20] border border-indigo-500/40 text-indigo-300 font-bold text-lg tracking-wide cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 transition-all hover:-translate-y-0.5"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M13.976 9.15c-2.172-.806-3.356-1.426-3.356-2.409 0-.831.683-1.305 1.901-1.305 2.227 0 4.515.858 6.09 1.631l.89-5.494C18.252.975 15.697 0 12.165 0 9.667 0 7.589.654 6.104 1.872 4.56 3.147 3.757 4.992 3.757 7.218c0 4.039 2.467 5.76 6.476 7.219 2.585.92 3.445 1.574 3.445 2.583 0 .98-.84 1.545-2.354 1.545-1.875 0-4.965-.921-6.99-2.109l-.9 5.555C5.175 22.99 8.385 24 11.714 24c2.641 0 4.843-.624 6.328-1.813 1.664-1.305 2.525-3.236 2.525-5.732 0-4.128-2.524-5.851-6.591-7.305z" />
              </svg>
              {loading === "checkout" ? "Redirecting…" : "Checkout with Stripe — $25"}
            </button>

            {/* Founder Code Input */}
            <div className="w-full max-w-3xl flex flex-col items-center gap-2">
              <p className="text-slate-600 text-xs font-mono tracking-widest uppercase">
                Have a founders code?
              </p>
              <div className="flex gap-2 w-full max-w-sm">
                <input
                  type="text"
                  value={codeInput}
                  onChange={(e) => setCodeInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleCodeRedeem()}
                  placeholder="Enter code"
                  maxLength={10}
                  className={`flex-1 rounded-lg bg-[#0c0c18] border text-slate-300 text-sm px-4 py-2.5 font-mono placeholder-slate-700 focus:outline-none transition-colors ${
                    codeError
                      ? "border-red-500/60 text-red-400"
                      : codeSuccess
                      ? "border-yellow-500/60"
                      : "border-white/10 focus:border-yellow-500/40"
                  }`}
                />
                <button
                  onClick={handleCodeRedeem}
                  className="px-4 py-2.5 rounded-lg bg-yellow-950/40 border border-yellow-500/25 text-yellow-400 text-sm font-bold font-mono hover:bg-yellow-950/70 transition-colors whitespace-nowrap"
                >
                  Redeem
                </button>
              </div>
              {codeError && (
                <p className="text-red-500 text-xs font-mono">Invalid code. Try again.</p>
              )}
            </div>
          </>
        )}

        <p className="text-slate-600 text-xs text-center font-mono">
          {founderUnlocked
            ? "Unlimited generations · DPC members only"
            : "One-time payment · Instant download · No subscription"}
        </p>

      </section>

      {/* ── OUTPUT PANEL ── */}
      {result && (
        <section className="max-w-7xl mx-auto px-6 pb-16">
          <div className="flex items-center justify-between mb-3">
            <label className="text-xs font-semibold tracking-[0.2em] uppercase text-slate-400 flex items-center gap-2">
              <span className="text-cyan-400">✦</span> ATS-Optimized Resume
            </label>
            <button
              onClick={handleCopy}
              className="text-xs px-3 py-1.5 rounded-lg bg-cyan-950/40 border border-cyan-500/25 text-cyan-400 hover:bg-cyan-950/70 transition-colors font-mono"
            >
              {copied ? "Copied!" : "Copy"}
            </button>
          </div>
          <pre className="w-full min-h-64 rounded-xl bg-[#0c0c18] border border-cyan-900/40 text-slate-300 text-sm p-5 font-mono leading-relaxed whitespace-pre-wrap overflow-auto">
            {result}
          </pre>
        </section>
      )}

      {/* ── FOOTER ── */}
      <footer className="border-t border-white/5 py-6 text-center">
        <p className="text-slate-700 text-xs tracking-widest uppercase font-mono">
          © 2026 ATS Forge · Da Players Collective · All rights reserved
        </p>
      </footer>

    </main>
  );
}
