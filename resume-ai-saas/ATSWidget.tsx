"use client";

import { useState } from "react";

// ─── CONFIG ───────────────────────────────────────────────────────────────────
// After deploying to Vercel, replace this with your deployment URL.
const API_BASE_URL = "https://resume-ai-saas-ck9qn5xwr-dpcneros-projects.vercel.app";
// ─────────────────────────────────────────────────────────────────────────────

export default function ATSWidget() {
  const [resume, setResume] = useState("");
  const [jobDesc, setJobDesc] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState<"generate" | "checkout" | null>(null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  async function handleGenerate() {
    if (!resume.trim() || !jobDesc.trim()) {
      setError("Please fill in both your resume and the job description.");
      return;
    }
    setLoading("generate");
    setError("");
    setResult("");
    try {
      const res = await fetch(`${API_BASE_URL}/api/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resume, jobDesc }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Unknown error");
      setResult(data.result);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Generation failed.");
    } finally {
      setLoading(null);
    }
  }

  async function handleCheckout() {
    setLoading("checkout");
    setError("");
    try {
      const res = await fetch(`${API_BASE_URL}/api/checkout`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Unknown error");
      window.location.href = data.url;
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Checkout failed.");
      setLoading(null);
    }
  }

  async function handleCopy() {
    await navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div
      className="min-h-screen bg-[#04040a] text-slate-200 font-sans px-4 py-10"
      style={{
        backgroundImage:
          "linear-gradient(rgba(0,255,255,0.03) 1px,transparent 1px),linear-gradient(90deg,rgba(0,255,255,0.03) 1px,transparent 1px)",
        backgroundSize: "64px 64px",
      }}
    >
      {/* Header */}
      <div className="max-w-4xl mx-auto mb-10 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 mb-5 rounded-full border border-cyan-500/25 bg-cyan-950/25 text-cyan-400 text-xs tracking-[0.2em] uppercase font-mono">
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
          AI-Powered · ATS Optimized
        </div>
        <h2 className="text-4xl font-black tracking-tight mb-3">
          <span className="text-white">Beat the </span>
          <span
            className="text-cyan-400"
            style={{
              textShadow:
                "0 0 20px rgba(0,255,255,0.5), 0 0 40px rgba(0,255,255,0.25)",
            }}
          >
            ATS Filter.
          </span>
        </h2>
        <p className="text-slate-400 text-base max-w-xl mx-auto">
          Paste your resume and the job description. Our AI rewrites your resume
          to match the exact keywords ATS systems rank highest.
        </p>
      </div>

      {/* Input Grid */}
      <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-4 mb-5">
        <div className="flex flex-col gap-2">
          <label className="text-xs font-semibold tracking-[0.2em] uppercase text-slate-400">
            <span className="text-purple-400 mr-1">◈</span> Your Resume
          </label>
          <textarea
            value={resume}
            onChange={(e) => setResume(e.target.value)}
            placeholder="Paste your current resume here — plain text or formatted..."
            className="w-full h-72 resize-none rounded-xl bg-[#0c0c18] border border-purple-900/40 text-slate-300 text-sm p-4 placeholder-slate-600 font-mono leading-relaxed focus:outline-none focus:border-purple-500/60 hover:border-purple-700/50 transition-colors"
          />
          <div className="text-right text-xs text-slate-700 font-mono">
            {resume.length > 0 ? `${resume.length} chars` : "empty"}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-xs font-semibold tracking-[0.2em] uppercase text-slate-400">
            <span className="text-cyan-400 mr-1">⬡</span> Job Description
          </label>
          <textarea
            value={jobDesc}
            onChange={(e) => setJobDesc(e.target.value)}
            placeholder="Paste the full job posting here — requirements, responsibilities, keywords..."
            className="w-full h-72 resize-none rounded-xl bg-[#0c0c18] border border-cyan-900/40 text-slate-300 text-sm p-4 placeholder-slate-600 font-mono leading-relaxed focus:outline-none focus:border-cyan-500/60 hover:border-cyan-700/50 transition-colors"
          />
          <div className="text-right text-xs text-slate-700 font-mono">
            {jobDesc.length > 0 ? `${jobDesc.length} chars` : "empty"}
          </div>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="max-w-4xl mx-auto mb-4 px-4 py-3 rounded-lg bg-red-950/40 border border-red-500/30 text-red-400 text-sm font-mono">
          {error}
        </div>
      )}

      {/* Actions */}
      <div className="max-w-4xl mx-auto flex flex-col items-center gap-4">
        <button
          onClick={handleGenerate}
          disabled={loading !== null}
          className="w-full py-5 rounded-xl bg-cyan-500 text-black font-black text-lg tracking-widest uppercase disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:-translate-y-0.5"
          style={{ boxShadow: "0 0 40px rgba(0,255,255,0.3)" }}
        >
          {loading === "generate" ? "Generating…" : "✦ Generate ATS Resume"}
        </button>

        <div className="flex items-center gap-4 w-full">
          <div className="flex-1 h-px bg-white/5" />
          <span className="text-slate-600 text-xs font-mono tracking-widest uppercase">
            Unlock Full Access
          </span>
          <div className="flex-1 h-px bg-white/5" />
        </div>

        <button
          onClick={handleCheckout}
          disabled={loading !== null}
          className="w-full py-4 rounded-xl bg-[#0d0d20] border border-indigo-500/40 text-indigo-300 font-bold text-base tracking-wide disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 transition-all hover:-translate-y-0.5"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
            <path d="M13.976 9.15c-2.172-.806-3.356-1.426-3.356-2.409 0-.831.683-1.305 1.901-1.305 2.227 0 4.515.858 6.09 1.631l.89-5.494C18.252.975 15.697 0 12.165 0 9.667 0 7.589.654 6.104 1.872 4.56 3.147 3.757 4.992 3.757 7.218c0 4.039 2.467 5.76 6.476 7.219 2.585.92 3.445 1.574 3.445 2.583 0 .98-.84 1.545-2.354 1.545-1.875 0-4.965-.921-6.99-2.109l-.9 5.555C5.175 22.99 8.385 24 11.714 24c2.641 0 4.843-.624 6.328-1.813 1.664-1.305 2.525-3.236 2.525-5.732 0-4.128-2.524-5.851-6.591-7.305z" />
          </svg>
          {loading === "checkout" ? "Redirecting…" : "Checkout with Stripe — $25"}
        </button>

        <p className="text-slate-600 text-xs font-mono text-center">
          One-time payment · No subscription
        </p>
      </div>

      {/* Output Panel */}
      {result && (
        <div className="max-w-4xl mx-auto mt-8">
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs font-semibold tracking-[0.2em] uppercase text-slate-400">
              <span className="text-cyan-400 mr-1">✦</span> ATS-Optimized Resume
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
        </div>
      )}
    </div>
  );
}
