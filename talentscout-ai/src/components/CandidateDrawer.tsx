"use client";

import { useState } from "react";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  HelpCircle,
  Mail,
  MessageSquareText,
  Quote,
  ShieldAlert,
  ThumbsDown,
  ThumbsUp,
  X,
  XCircle,
} from "lucide-react";
import { CandidateEvaluation } from "@/lib/types";

interface CandidateDrawerProps {
  candidate: CandidateEvaluation;
  blindMode: boolean;
  onClose: () => void;
  onDecision: (id: string, decision: "advance" | "hold" | "pass") => void;
  onNoteChange: (id: string, note: string) => void;
  onToast: (msg: string) => void;
}

export function CandidateDrawer({
  candidate,
  blindMode,
  onClose,
  onDecision,
  onNoteChange,
  onToast,
}: CandidateDrawerProps) {
  const [tab, setTab] = useState<"reasoning" | "interview" | "email">("reasoning");
  const [emailType, setEmailType] = useState<"outreach" | "rejection">(
    candidate.tier === "Pass" ? "rejection" : "outreach"
  );
  const [copied, setCopied] = useState(false);

  const activeEmail =
    emailType === "outreach" ? candidate.outreachEmail : candidate.rejectionEmail;

  function copyEmail() {
    navigator.clipboard.writeText(`Subject: ${activeEmail.subject}\n\n${activeEmail.body}`);
    setCopied(true);
    onToast("Email draft copied to clipboard");
    setTimeout(() => setCopied(false), 1800);
  }

  const tierBadge =
    candidate.tier === "Strong Fit"
      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
      : candidate.tier === "Worth a Look"
      ? "bg-amber-50 text-amber-700 border-amber-200"
      : "bg-rose-50 text-rose-700 border-rose-200";

  return (
    <div className="bg-white border border-slate-200 rounded-2xl shadow-sm flex flex-col overflow-hidden sticky top-20 max-h-[calc(100vh-6.5rem)]">
      {/* Header */}
      <div className="p-5 border-b border-slate-200 bg-slate-50/70">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-bold text-slate-900 truncate">
                {blindMode ? candidate.blindLabel : candidate.name}
              </h2>
              <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${tierBadge}`}>
                {candidate.tier}
              </span>
              {candidate.archetype && (
                <span className="rounded-full bg-indigo-50 border border-indigo-100 px-2 py-0.5 text-[10px] font-semibold text-indigo-700">
                  {candidate.archetype}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-600 mt-1">
              {blindMode
                ? `Identity masked • ${candidate.yearsExperience} yrs relevant experience`
                : `${candidate.currentRole} • ${candidate.location} • ${candidate.yearsExperience} yrs`}
            </p>
            {!blindMode && (
              <p className="text-[11px] text-slate-500 mt-0.5">
                {candidate.education} • {candidate.email}
              </p>
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <div className="text-right">
              <div className="text-2xl font-extrabold text-indigo-600 leading-none">
                {candidate.overallScore}
              </div>
              <div className="text-[10px] font-medium text-slate-400 uppercase tracking-wider mt-0.5">
                score
              </div>
            </div>
            <button
              onClick={onClose}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 cursor-pointer"
              aria-label="Close detail panel"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Decision Controls */}
        <div className="mt-4 flex items-center gap-2">
          <button
            onClick={() => onDecision(candidate.id, "advance")}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold border transition cursor-pointer ${
              candidate.decision === "advance"
                ? "bg-emerald-600 text-white border-emerald-600"
                : "bg-white text-slate-700 border-slate-200 hover:border-emerald-300 hover:text-emerald-700"
            }`}
          >
            <ThumbsUp className="w-3.5 h-3.5" /> Advance
          </button>
          <button
            onClick={() => onDecision(candidate.id, "hold")}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold border transition cursor-pointer ${
              candidate.decision === "hold"
                ? "bg-amber-500 text-white border-amber-500"
                : "bg-white text-slate-700 border-slate-200 hover:border-amber-300 hover:text-amber-700"
            }`}
          >
            <Clock className="w-3.5 h-3.5" /> Hold
          </button>
          <button
            onClick={() => onDecision(candidate.id, "pass")}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold border transition cursor-pointer ${
              candidate.decision === "pass"
                ? "bg-rose-600 text-white border-rose-600"
                : "bg-white text-slate-700 border-slate-200 hover:border-rose-300 hover:text-rose-700"
            }`}
          >
            <ThumbsDown className="w-3.5 h-3.5" /> Pass
          </button>
        </div>

        {/* Sub-tabs */}
        <div className="mt-3 flex gap-1 rounded-xl bg-slate-200/60 p-1">
          {[
            { id: "reasoning", label: "Evidence & Reasoning", icon: Quote },
            {
              id: "interview",
              label: `Interview (${candidate.interviewQuestions.length})`,
              icon: MessageSquareText,
            },
            { id: "email", label: "Email Draft", icon: Mail },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id as typeof tab)}
                className={`flex-1 inline-flex items-center justify-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-semibold transition cursor-pointer ${
                  active
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Body */}
      <div className="overflow-y-auto p-5 space-y-5 flex-1">
        {tab === "reasoning" && (
          <>
            <div>
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Why the agent picked this tier
              </h4>
              <p className="text-sm text-slate-700 leading-relaxed">{candidate.summary}</p>
            </div>

            {candidate.security && (
              <div
                className={`rounded-xl border p-3.5 text-xs space-y-1 ${
                  candidate.security.verdict === "Approved"
                    ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                    : candidate.security.verdict === "Manual Review"
                    ? "bg-amber-50 border-amber-200 text-amber-900"
                    : candidate.security.verdict === "Blocked"
                    ? "bg-rose-50 border-rose-200 text-rose-900"
                    : "bg-slate-50 border-slate-200 text-slate-700"
                }`}
              >
                <div className="flex items-center justify-between gap-2 font-bold">
                  <span>HR Shield Gateway: {candidate.security.verdict}</span>
                  <span className="font-mono text-[10px] opacity-80">
                    {candidate.security.scanId} • {candidate.security.hashStatus}
                  </span>
                </div>
                <p className="leading-relaxed opacity-90">{candidate.security.explanation}</p>
              </div>
            )}

            {/* Score Bars */}
            <div className="grid grid-cols-2 gap-3 bg-slate-50 border border-slate-200/70 rounded-xl p-3.5">
              {[
                { label: "Must-Haves", value: candidate.scores.mustHaves },
                { label: "Quantified Impact", value: candidate.scores.impact },
                { label: "Experience", value: candidate.scores.experience },
                { label: "Domain Fit", value: candidate.scores.domainFit },
              ].map((m) => (
                <div key={m.label}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-600 font-medium">{m.label}</span>
                    <span className="font-bold text-slate-900">{m.value}</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-200 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        m.value >= 76
                          ? "bg-emerald-500"
                          : m.value >= 54
                          ? "bg-amber-500"
                          : "bg-rose-500"
                      }`}
                      style={{ width: `${m.value}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Risk Flags */}
            {candidate.riskFlags.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Signals & Risk Flags
                </h4>
                {candidate.riskFlags.map((flag, i) => (
                  <div
                    key={i}
                    className={`rounded-xl border p-3 flex gap-2.5 ${
                      flag.severity === "high"
                        ? "bg-rose-50 border-rose-200 text-rose-900"
                        : flag.severity === "medium"
                        ? "bg-amber-50 border-amber-200 text-amber-900"
                        : "bg-sky-50 border-sky-200 text-sky-900"
                    }`}
                  >
                    <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-bold">{flag.label}</p>
                      <p className="text-xs opacity-90 mt-0.5 leading-relaxed">{flag.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Evidence Citations */}
            <div className="space-y-2.5">
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Resume Evidence Citations
              </h4>
              {candidate.evidence.map((ev, i) => (
                <div
                  key={i}
                  className="rounded-xl border border-slate-200 p-3 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900">
                      {ev.requirement}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize ${
                        ev.status === "matched"
                          ? "bg-emerald-50 text-emerald-700"
                          : ev.status === "partial"
                          ? "bg-amber-50 text-amber-700"
                          : "bg-rose-50 text-rose-700"
                      }`}
                    >
                      {ev.status === "matched" ? (
                        <CheckCircle2 className="w-3 h-3" />
                      ) : ev.status === "partial" ? (
                        <AlertTriangle className="w-3 h-3" />
                      ) : (
                        <XCircle className="w-3 h-3" />
                      )}
                      {ev.status}
                    </span>
                  </div>
                  <blockquote className="border-l-2 border-indigo-300 pl-2.5 text-xs italic text-slate-700 leading-relaxed">
                    &ldquo;{ev.quote}&rdquo;
                  </blockquote>
                  <p className="text-[11px] text-slate-500">{ev.note}</p>
                </div>
              ))}
            </div>
          </>
        )}

        {/* Private Recruiter Notes (always accessible at bottom of Reasoning tab) */}
        {tab === "reasoning" && (
          <div className="pt-2 border-t border-slate-100">
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
              Private Recruiter Notes (auto-saved)
            </label>
            <textarea
              value={candidate.notes || ""}
              onChange={(e) => onNoteChange(candidate.id, e.target.value)}
              rows={2}
              placeholder="Jot down call notes, comp expectations, or hiring manager feedback..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 resize-none"
            />
          </div>
        )}

        {tab === "interview" && (
          <div className="space-y-3.5">
            <p className="text-xs text-slate-500">
              Tailored probes targeting this candidate&apos;s specific claims, strengths, and gaps.
            </p>
            {candidate.interviewQuestions.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-xs text-slate-500">
                No interview probes generated — candidate is currently flagged as a Pass.
              </div>
            ) : (
              candidate.interviewQuestions.map((q, i) => (
                <div key={i} className="rounded-xl border border-slate-200 p-4 space-y-2">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-indigo-600">
                    <HelpCircle className="w-3.5 h-3.5" />
                    {q.focus}
                  </div>
                  <p className="text-sm font-medium text-slate-900 leading-relaxed">
                    &ldquo;{q.question}&rdquo;
                  </p>
                  <div className="rounded-lg bg-emerald-50/70 border border-emerald-100 px-3 py-2 text-xs text-emerald-900">
                    <strong>What to listen for:</strong> {q.whatToListenFor}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === "email" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex rounded-lg bg-slate-100 p-0.5">
                <button
                  onClick={() => setEmailType("outreach")}
                  className={`rounded-md px-3 py-1 text-xs font-semibold cursor-pointer transition ${
                    emailType === "outreach"
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600"
                  }`}
                >
                  Interview Outreach
                </button>
                <button
                  onClick={() => setEmailType("rejection")}
                  className={`rounded-md px-3 py-1 text-xs font-semibold cursor-pointer transition ${
                    emailType === "rejection"
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600"
                  }`}
                >
                  Respectful Pass
                </button>
              </div>
              <button
                onClick={copyEmail}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? "Copied" : "Copy Email"}
              </button>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-2.5">
              <div className="border-b border-slate-200 pb-2 text-xs">
                <span className="font-semibold text-slate-500">To: </span>
                <span className="text-slate-800">
                  {blindMode ? `${candidate.blindLabel} (hidden)` : candidate.email}
                </span>
              </div>
              <div className="border-b border-slate-200 pb-2 text-xs">
                <span className="font-semibold text-slate-500">Subject: </span>
                <span className="font-semibold text-slate-900">{activeEmail.subject}</span>
              </div>
              <pre className="whitespace-pre-wrap font-sans text-xs text-slate-800 leading-relaxed pt-1">
                {activeEmail.body}
              </pre>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
