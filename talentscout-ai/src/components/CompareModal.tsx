"use client";

import { AlertTriangle, CheckCircle2, Trophy, X } from "lucide-react";
import { CandidateEvaluation } from "@/lib/types";

interface CompareModalProps {
  candidates: CandidateEvaluation[];
  blindMode: boolean;
  onClose: () => void;
}

export function CompareModal({ candidates, blindMode, onClose }: CompareModalProps) {
  if (candidates.length < 2) return null;
  const sorted = [...candidates].sort((a, b) => b.overallScore - a.overallScore);
  const top = sorted[0];

  const rows: { label: string; render: (c: CandidateEvaluation) => React.ReactNode }[] = [
    {
      label: "Overall Fit Score",
      render: (c) => (
        <div className="flex items-center gap-2">
          <span className="text-xl font-bold text-slate-900">{c.overallScore}</span>
          <span className="text-xs text-slate-400">/ 100</span>
          {c.id === top.id && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
              <Trophy className="w-3 h-3" /> Top Pick
            </span>
          )}
        </div>
      ),
    },
    {
      label: "Score Breakdown",
      render: (c) => (
        <div className="space-y-1.5 text-xs">
          {[
            ["Must-Haves", c.scores.mustHaves],
            ["Impact", c.scores.impact],
            ["Experience", c.scores.experience],
            ["Domain Fit", c.scores.domainFit],
          ].map(([k, v]) => (
            <div key={k as string} className="flex items-center justify-between gap-2">
              <span className="text-slate-500">{k}</span>
              <div className="flex items-center gap-2">
                <div className="w-20 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-indigo-600"
                    style={{ width: `${v}%` }}
                  />
                </div>
                <span className="font-semibold text-slate-800 w-6 text-right">{v}</span>
              </div>
            </div>
          ))}
        </div>
      ),
    },
    {
      label: "Top Strengths",
      render: (c) => (
        <ul className="space-y-1.5 text-xs text-slate-700">
          {c.topStrengths.slice(0, 3).map((s, i) => (
            <li key={i} className="flex gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
              <span>{s}</span>
            </li>
          ))}
        </ul>
      ),
    },
    {
      label: "Key Gaps & Risks",
      render: (c) => (
        <ul className="space-y-1.5 text-xs text-slate-700">
          {c.gaps.length === 0 ? (
            <li className="text-emerald-700">No significant gaps flagged</li>
          ) : (
            c.gaps.slice(0, 3).map((g, i) => (
              <li key={i} className="flex gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                <span>{g}</span>
              </li>
            ))
          )}
        </ul>
      ),
    },
    {
      label: "AI Recommendation",
      render: (c) => (
        <p className="text-xs text-slate-600 leading-relaxed">{c.summary}</p>
      ),
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-[2px] p-4">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-5xl max-h-[88vh] flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
          <div>
            <h2 className="text-base font-bold text-slate-900">Side-by-Side Candidate Comparison</h2>
            <p className="text-xs text-slate-500">
              Comparing {sorted.length} shortlisted profiles using your current rubric weights
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200/70 hover:text-slate-900 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-auto p-6">
          <table className="w-full border-collapse">
            <thead>
              <tr>
                <th className="w-40 text-left pb-4 pr-4 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Criteria
                </th>
                {sorted.map((c) => (
                  <th key={c.id} className="text-left pb-4 px-3 align-top min-w-[210px]">
                    <p className="text-sm font-bold text-slate-900">
                      {blindMode ? c.blindLabel : c.name}
                    </p>
                    <p className="text-xs font-normal text-slate-500 mt-0.5">
                      {blindMode ? `${c.yearsExperience} yrs experience` : c.currentRole}
                    </p>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((row) => (
                <tr key={row.label}>
                  <td className="py-4 pr-4 align-top text-xs font-semibold text-slate-600">
                    {row.label}
                  </td>
                  {sorted.map((c) => (
                    <td key={c.id} className="py-4 px-3 align-top">
                      {row.render(c)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
