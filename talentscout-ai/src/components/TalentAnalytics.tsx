"use client";

import {
  Clock,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Download,
  Copy,
  Layers,
  ShieldCheck,
} from "lucide-react";
import { CandidateEvaluation } from "@/lib/types";

interface TalentAnalyticsProps {
  candidates: CandidateEvaluation[];
  mustHaves: string[];
  blindMode: boolean;
  onExportCsv: () => void;
  onCopyBrief: () => void;
}

export function TalentAnalytics({
  candidates,
  mustHaves,
  blindMode,
  onExportCsv,
  onCopyBrief,
}: TalentAnalyticsProps) {
  const total = candidates.length;
  const strong = candidates.filter((c) => c.tier === "Strong Fit").length;
  const review = candidates.filter((c) => c.tier === "Worth a Look").length;
  const pass = candidates.filter((c) => c.tier === "Pass").length;
  const advancing = candidates.filter((c) => c.decision === "advance").length;
  const highRisks = candidates.filter((c) =>
    c.riskFlags.some((r) => r.severity === "high")
  ).length;
  const blockedCount = candidates.filter(
    (c) => c.security?.verdict === "Blocked"
  ).length;

  const hoursSaved = ((total * 18) / 60).toFixed(1);
  const avgScore =
    total > 0
      ? Math.round(candidates.reduce((sum, c) => sum + c.overallScore, 0) / total)
      : 0;

  const ringCirc = 2 * Math.PI * 24;
  const ringOffset = ringCirc - (avgScore / 100) * ringCirc;

  const skillStats = mustHaves.slice(0, 5).map((skill) => {
    let matched = 0;
    let partial = 0;
    for (const c of candidates) {
      const ev = c.evidence.find(
        (e) =>
          e.requirement.toLowerCase().includes(skill.toLowerCase().split(" ")[0]) ||
          skill.toLowerCase().includes(e.requirement.toLowerCase().split(" ")[0])
      );
      if (ev?.status === "matched") matched += 1;
      else if (ev?.status === "partial") partial += 1;
    }
    const pct = total > 0 ? Math.round(((matched + partial * 0.5) / total) * 100) : 0;
    return { skill, matched, partial, pct };
  });

  const maxFunnel = Math.max(total, 1);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      {/* Executive Command Card */}
      <div className="lg:col-span-5 relative overflow-hidden bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 text-white rounded-3xl p-6 shadow-lg flex flex-col justify-between">
        {/* Ambient glow orbs */}
        <div className="pointer-events-none absolute -top-12 -right-12 w-44 h-44 rounded-full bg-indigo-500/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-10 -left-10 w-36 h-36 rounded-full bg-emerald-500/15 blur-3xl" />

        <div className="relative flex items-start justify-between gap-4">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-indigo-200">
                <TrendingUp className="w-3 h-3" /> Hiring Command Center
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 px-2.5 py-1 text-[10px] font-semibold text-emerald-200">
                <ShieldCheck className="w-3 h-3" /> HR Shield Linked
              </span>
              {blindMode && (
                <span className="rounded-full bg-violet-500/25 text-violet-100 border border-violet-300/30 px-2 py-0.5 text-[10px] font-semibold">
                  Blind Safe
                </span>
              )}
            </div>

            <div className="grid grid-cols-3 gap-4 pt-1">
              <div>
                <p className="text-3xl font-extrabold tracking-tight leading-none">
                  {hoursSaved}h
                </p>
                <p className="text-[11px] text-indigo-200/80 mt-1.5 flex items-center gap-1">
                  <Clock className="w-3 h-3" /> Time Saved
                </p>
              </div>
              <div>
                <p className="text-3xl font-extrabold tracking-tight leading-none text-amber-300">
                  {highRisks}
                </p>
                <p className="text-[11px] text-indigo-200/80 mt-1.5 flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" /> Risk Flags
                </p>
              </div>
              <div>
                <p className="text-3xl font-extrabold tracking-tight leading-none text-rose-300">
                  {blockedCount}
                </p>
                <p className="text-[11px] text-indigo-200/80 mt-1.5 flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" /> Blocked
                </p>
              </div>
            </div>
          </div>

          {/* Radial Avg Fit Score Ring */}
          <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
            <svg viewBox="0 0 60 60" className="w-16 h-16 -rotate-90">
              <circle
                cx="30"
                cy="30"
                r="24"
                fill="none"
                stroke="rgba(255,255,255,0.12)"
                strokeWidth="5"
              />
              <circle
                cx="30"
                cy="30"
                r="24"
                fill="none"
                stroke="#34d399"
                strokeWidth="5"
                strokeLinecap="round"
                strokeDasharray={ringCirc}
                strokeDashoffset={ringOffset}
                className="transition-all duration-700"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-sm font-extrabold leading-none">{avgScore}</span>
              <span className="text-[8px] uppercase tracking-wider text-indigo-200/80 mt-0.5">
                avg fit
              </span>
            </div>
          </div>
        </div>

        <div className="relative mt-5 pt-4 border-t border-white/10 flex flex-wrap gap-2.5">
          <button
            onClick={onExportCsv}
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-white text-slate-900 px-3.5 py-2.5 text-xs font-bold hover:bg-indigo-50 transition shadow-sm cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export Shortlist CSV
          </button>
          <button
            onClick={onCopyBrief}
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-white/10 border border-white/20 text-white px-3.5 py-2.5 text-xs font-bold hover:bg-white/20 transition cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5" />
            Copy Hiring Brief
          </button>
        </div>
      </div>

      {/* Screening Funnel */}
      <div className="lg:col-span-3 premium-card border border-slate-200/80 rounded-3xl p-5 flex flex-col justify-between transition">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Layers className="w-4 h-4" />
            </div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Screening Funnel
            </h3>
          </div>
        </div>
        <div className="space-y-3">
          {[
            { label: "Total Screened", value: total, color: "bg-slate-800" },
            { label: "Strong Fit (≥76)", value: strong, color: "bg-emerald-500" },
            { label: "Worth a Look", value: review, color: "bg-amber-500" },
            { label: "Advancing", value: advancing, color: "bg-indigo-600" },
            { label: "Filtered (Pass)", value: pass, color: "bg-rose-400" },
          ].map((row) => (
            <div key={row.label}>
              <div className="flex justify-between text-xs mb-1">
                <span className="font-medium text-slate-600">{row.label}</span>
                <span className="font-bold text-slate-900 tabular-nums">{row.value}</span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${row.color}`}
                  style={{ width: `${Math.max(row.value > 0 ? 7 : 0, (row.value / maxFunnel) * 100)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Must-Have Pool Coverage Heatmap */}
      <div className="lg:col-span-4 premium-card border border-slate-200/80 rounded-3xl p-5 flex flex-col justify-between transition">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Pool Skill Coverage
            </h3>
          </div>
          <span className="text-[10px] font-semibold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">
            Live Batch
          </span>
        </div>

        <div className="space-y-3">
          {skillStats.length === 0 ? (
            <p className="text-xs text-slate-500">
              Add must-have skills in JD & Channel Studio to view pool coverage.
            </p>
          ) : (
            skillStats.map((s) => (
              <div key={s.skill}>
                <div className="flex justify-between text-xs mb-1 gap-2">
                  <span className="font-semibold text-slate-700 truncate">{s.skill}</span>
                  <span className="font-bold text-slate-900 shrink-0 tabular-nums">
                    {s.pct}%{" "}
                    <span className="text-[10px] font-normal text-slate-400">
                      ({s.matched} full)
                    </span>
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      s.pct >= 65
                        ? "bg-gradient-to-r from-emerald-500 to-teal-400"
                        : s.pct >= 40
                        ? "bg-gradient-to-r from-amber-500 to-yellow-400"
                        : "bg-gradient-to-r from-rose-500 to-pink-400"
                    }`}
                    style={{ width: `${Math.max(5, s.pct)}%` }}
                  />
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
