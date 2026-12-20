"use client";

import { useState } from "react";
import {
  Check,
  Copy,
  Globe,
  Loader2,
  Plus,
  Send,
  Sparkles,
  Target,
  TrendingUp,
  X,
  ArrowRight,
  FileText,
} from "lucide-react";
import { GeneratedJobPosting } from "@/lib/types";

interface JdStudioProps {
  rawJd: string;
  onRawJdChange: (val: string) => void;
  posting: GeneratedJobPosting;
  onPostingGenerated: (p: GeneratedJobPosting) => void;
  onProceedToScreening: () => void;
  onUpdateMustHaves: (skills: string[]) => void;
  onToast: (msg: string) => void;
}

export function JdStudio({
  rawJd,
  onRawJdChange,
  posting,
  onPostingGenerated,
  onProceedToScreening,
  onUpdateMustHaves,
  onToast,
}: JdStudioProps) {
  const [loading, setLoading] = useState(false);
  const [activeOutput, setActiveOutput] = useState<"posting" | "linkedin" | "platforms">("posting");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [newSkill, setNewSkill] = useState("");

  async function handleGenerate() {
    if (!rawJd.trim()) return;
    setLoading(true);
    try {
      const res = await fetch("/api/jd-studio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rawJd }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to generate");
      onPostingGenerated(data.posting);
      onToast(
        data.mode === "gemini"
          ? "Generated ready-to-publish posting with Gemini 3.8 Flash"
          : "Generated posting & platform plan (Smart Demo Mode)"
      );
    } catch (e) {
      onToast(e instanceof Error ? e.message : "Could not generate job posting");
    } finally {
      setLoading(false);
    }
  }

  function copyText(key: string, text: string) {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    onToast("Copied to clipboard");
    setTimeout(() => setCopiedKey(null), 1800);
  }

  function buildFullPostingText() {
    return [
      posting.title,
      `${posting.companyTagline} | ${posting.location} | ${posting.compensationHint}`,
      "",
      posting.summary,
      "",
      "What You'll Do:",
      ...posting.responsibilities.map((r) => `• ${r}`),
      "",
      "Requirements:",
      ...posting.requirements.map((r) => `• ${r}`),
      "",
      "Nice to Have:",
      ...posting.niceToHaves.map((r) => `• ${r}`),
      "",
      "Benefits:",
      ...posting.benefits.map((b) => `• ${b}`),
    ].join("\n");
  }

  function addMustHave() {
    const trimmed = newSkill.trim();
    if (!trimmed) return;
    if (!posting.rubric.mustHaveSkills.includes(trimmed)) {
      onUpdateMustHaves([...posting.rubric.mustHaveSkills, trimmed]);
    }
    setNewSkill("");
  }

  function removeMustHave(skill: string) {
    onUpdateMustHaves(posting.rubric.mustHaveSkills.filter((s) => s !== skill));
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Raw JD Input + Editable Rubric */}
      <div className="lg:col-span-5 space-y-5">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <FileText className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-slate-900">Raw Job Description</h2>
                <p className="text-xs text-slate-500">Paste messy notes or an existing JD</p>
              </div>
            </div>
          </div>

          <textarea
            value={rawJd}
            onChange={(e) => onRawJdChange(e.target.value)}
            rows={8}
            placeholder="Paste your rough role notes, stack, location, comp..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-3 text-sm text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition resize-none leading-relaxed"
          />

          <div className="mt-4 flex flex-wrap gap-2.5">
            <button
              onClick={handleGenerate}
              disabled={loading || !rawJd.trim()}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-indigo-700 disabled:opacity-50 transition cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Generate Posting & Channels
                </>
              )}
            </button>
          </div>
        </div>

        {/* Editable Screening Rubric — feeds Batch Screener */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Target className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Extracted Screening Rubric</h3>
              <p className="text-xs text-slate-500">Feeds directly into Batch Resume Screening</p>
            </div>
          </div>

          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2">
            Must-Have Requirements
          </p>
          <div className="flex flex-wrap gap-1.5 mb-3">
            {posting.rubric.mustHaveSkills.map((skill) => (
              <span
                key={skill}
                className="inline-flex items-center gap-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100 px-2.5 py-1 text-xs font-medium"
              >
                {skill}
                <button
                  onClick={() => removeMustHave(skill)}
                  className="hover:text-indigo-950 cursor-pointer"
                  aria-label={`Remove ${skill}`}
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>

          <div className="flex gap-2 mb-4">
            <input
              type="text"
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addMustHave()}
              placeholder="Add must-have skill..."
              className="flex-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            />
            <button
              onClick={addMustHave}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </div>

          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
            Target Experience
          </p>
          <p className="text-xs text-slate-700 bg-slate-50 border border-slate-200/80 rounded-lg px-3 py-2 mb-3">
            {posting.rubric.experienceTarget}
          </p>

          <button
            onClick={onProceedToScreening}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 transition cursor-pointer"
          >
            Screen Resumes Against This Rubric
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Right: Output Studio */}
      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-3 bg-slate-50/70">
          <div className="flex items-center gap-1 rounded-xl bg-slate-200/60 p-1">
            {[
              { id: "posting", label: "Ready-to-Publish Posting", icon: FileText },
              { id: "platforms", label: `Best Platforms (${posting.platforms.length})`, icon: Globe },
              { id: "linkedin", label: "LinkedIn Post", icon: Send },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeOutput === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveOutput(tab.id as typeof activeOutput)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    active
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {activeOutput === "posting" && (
            <button
              onClick={() => copyText("full", buildFullPostingText())}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              {copiedKey === "full" ? (
                <Check className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              {copiedKey === "full" ? "Copied" : "Copy Posting"}
            </button>
          )}
          {activeOutput === "linkedin" && (
            <button
              onClick={() => copyText("li", posting.linkedinPost)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              {copiedKey === "li" ? (
                <Check className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              {copiedKey === "li" ? "Copied" : "Copy Post"}
            </button>
          )}
        </div>

        <div className="p-6">
          {activeOutput === "posting" && (
            <div className="space-y-5">
              <div className="border-b border-slate-100 pb-4">
                <h2 className="text-xl font-bold text-slate-900 tracking-tight">
                  {posting.title}
                </h2>
                <p className="text-sm text-indigo-600 font-medium mt-1">{posting.companyTagline}</p>
                <div className="flex flex-wrap gap-2 mt-3">
                  <span className="inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                    {posting.location}
                  </span>
                  <span className="inline-flex items-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
                    {posting.compensationHint}
                  </span>
                </div>
              </div>

              <p className="text-sm text-slate-700 leading-relaxed">{posting.summary}</p>

              <div className="grid sm:grid-cols-2 gap-5">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                    What You&apos;ll Own
                  </h4>
                  <ul className="space-y-2 text-sm text-slate-700">
                    {posting.responsibilities.map((item, i) => (
                      <li key={i} className="flex gap-2 leading-relaxed">
                        <span className="text-indigo-500 font-bold mt-0.5">•</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="space-y-4">
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                      Requirements
                    </h4>
                    <ul className="space-y-2 text-sm text-slate-700">
                      {posting.requirements.map((item, i) => (
                        <li key={i} className="flex gap-2 leading-relaxed">
                          <span className="text-emerald-500 font-bold mt-0.5">✓</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                      Nice to Have
                    </h4>
                    <ul className="space-y-1.5 text-sm text-slate-600">
                      {posting.niceToHaves.map((item, i) => (
                        <li key={i} className="flex gap-2">
                          <span className="text-slate-400">+</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Compensation & Benefits
                </h4>
                <div className="flex flex-wrap gap-2">
                  {posting.benefits.map((b, i) => (
                    <span
                      key={i}
                      className="rounded-lg bg-white border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700"
                    >
                      {b}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeOutput === "platforms" && (
            <div className="space-y-3.5">
              <p className="text-xs text-slate-500 mb-1">
                Ranked channel recommendations tailored to role seniority, stack, and target talent pool.
              </p>
              {posting.platforms.map((p) => (
                <div
                  key={p.platform}
                  className="rounded-xl border border-slate-200 p-4 hover:border-indigo-200 transition"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-bold text-slate-900">{p.platform}</h3>
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                          {p.category}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{p.reason}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-lg font-bold text-indigo-600">{p.fitScore}</span>
                      <span className="text-[11px] text-slate-400 block -mt-1">fit score</span>
                    </div>
                  </div>
                  <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mt-3">
                    <div
                      className="h-full bg-indigo-600 rounded-full"
                      style={{ width: `${p.fitScore}%` }}
                    />
                  </div>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <span className="text-slate-600">
                      <strong className="text-slate-800">Tip:</strong> {p.postingTip}
                    </span>
                    <span className="inline-flex items-center gap-1 text-emerald-700 font-medium bg-emerald-50 px-2 py-0.5 rounded-full">
                      <TrendingUp className="w-3 h-3" /> {p.estimatedReach}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeOutput === "linkedin" && (
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5">
              <div className="flex items-center gap-2.5 mb-3 pb-3 border-b border-slate-200">
                <div className="w-9 h-9 rounded-full bg-indigo-600 text-white font-bold text-sm flex items-center justify-center">
                  HM
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-900">Hiring Manager Draft</p>
                  <p className="text-[11px] text-slate-500">Optimized for organic reach & high-agency replies</p>
                </div>
              </div>
              <pre className="whitespace-pre-wrap font-sans text-sm text-slate-800 leading-relaxed">
                {posting.linkedinPost}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
