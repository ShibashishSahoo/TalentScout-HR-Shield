"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Briefcase,
  Eye,
  EyeOff,
  FileSearch,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import {
  SAMPLE_CANDIDATES,
  SAMPLE_JOB_POSTING,
  SAMPLE_RAW_JD,
} from "@/lib/demo-data";
import { DEFAULT_WEIGHTS, rerankCandidates } from "@/lib/scoring";
import {
  CandidateEvaluation,
  GeneratedJobPosting,
  RubricWeights,
} from "@/lib/types";
import { BatchScreener } from "@/components/BatchScreener";
import { JdStudio } from "@/components/JdStudio";

const STORAGE_KEY = "talentscout-ai-state-v1";

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<"screener" | "jd">("screener");
  const [blindMode, setBlindMode] = useState(false);
  const [rawJd, setRawJd] = useState(SAMPLE_RAW_JD);
  const [posting, setPosting] = useState<GeneratedJobPosting>(SAMPLE_JOB_POSTING);
  const [candidates, setCandidates] = useState<CandidateEvaluation[]>(SAMPLE_CANDIDATES);
  const [weights, setWeights] = useState<RubricWeights>(DEFAULT_WEIGHTS);
  const [hydrated, setHydrated] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Restore saved decisions, notes, and weights from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.candidates) && parsed.candidates.length > 0) {
          setCandidates(parsed.candidates);
        }
        if (parsed.weights) setWeights(parsed.weights);
        if (typeof parsed.blindMode === "boolean") setBlindMode(parsed.blindMode);
      }
    } catch {
      // ignore corrupted storage
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ candidates, weights, blindMode })
      );
    } catch {
      // ignore storage quota errors
    }
  }, [candidates, weights, blindMode, hydrated]);

  const rankedCandidates = useMemo(
    () => rerankCandidates(candidates, weights),
    [candidates, weights]
  );

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 2400);
  }

  function handleDecision(id: string, decision: "advance" | "hold" | "pass") {
    setCandidates((prev) =>
      prev.map((c) =>
        c.id === id ? { ...c, decision, shortlisted: decision === "advance" } : c
      )
    );
    showToast(
      decision === "advance"
        ? "Marked as Advance — ready for interview outreach"
        : decision === "hold"
        ? "Moved to Hold for team review"
        : "Marked as Pass — respectful email draft ready"
    );
  }

  function handleNoteChange(id: string, notes: string) {
    setCandidates((prev) =>
      prev.map((c) => (c.id === id ? { ...c, notes } : c))
    );
  }

  function handleAddCandidates(newOnes: CandidateEvaluation[]) {
    setCandidates((prev) => [...newOnes, ...prev]);
  }

  function handleResetSample() {
    setCandidates(SAMPLE_CANDIDATES);
    setWeights(DEFAULT_WEIGHTS);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    showToast("Sample hiring batch restored");
  }

  function handleUpdateMustHaves(skills: string[]) {
    setPosting((prev) => ({
      ...prev,
      rubric: { ...prev.rubric, mustHaveSkills: skills },
    }));
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top SaaS Navigation */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white flex items-center justify-center shadow-sm shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-sm sm:text-base font-extrabold tracking-tight text-slate-900 truncate">
                  TalentScout AI
                </h1>
                <span className="hidden sm:inline-flex items-center rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100 px-2 py-0.5 text-[10px] font-semibold">
                  Pro Recruiter Suite
                </span>
              </div>
              <p className="text-[11px] text-slate-500 truncate">
                Role: {posting.title}
              </p>
            </div>
          </div>

          {/* Primary Workflow Switcher */}
          <nav className="hidden md:flex items-center gap-1 rounded-xl bg-slate-100 p-1">
            <button
              onClick={() => setActiveTab("screener")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                activeTab === "screener"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <FileSearch className="w-3.5 h-3.5" />
              Batch Screener
              <span className="rounded-full bg-indigo-50 text-indigo-700 px-1.5 py-0.2 text-[10px]">
                {candidates.length}
              </span>
            </button>
            <button
              onClick={() => setActiveTab("jd")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                activeTab === "jd"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Briefcase className="w-3.5 h-3.5" />
              JD & Channel Studio
            </button>
          </nav>

          {/* Right: HR Shield Link + Blind Review Toggle */}
          <div className="flex items-center gap-2 shrink-0">
            <a
              href="http://localhost:5050"
              target="_blank"
              rel="noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 transition"
              title="Open HR Shield Sentinel security dashboard"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              HR Shield Active ↗
            </a>
            <button
              onClick={() => {
                setBlindMode((v) => !v);
                showToast(
                  !blindMode
                    ? "Blind Review ON — names, emails, colleges & locations hidden"
                    : "Blind Review OFF — full profiles visible"
                );
              }}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition cursor-pointer shrink-0 ${
                blindMode
                  ? "bg-slate-900 text-white border-slate-900"
                  : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
              }`}
            >
              {blindMode ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">Blind Review</span>
            </button>
          </div>
        </div>

        {/* Mobile Tab Switcher */}
        <div className="flex md:hidden border-t border-slate-100 px-4 py-2 gap-2">
          <button
            onClick={() => setActiveTab("screener")}
            className={`flex-1 rounded-lg py-1.5 text-xs font-semibold ${
              activeTab === "screener"
                ? "bg-indigo-600 text-white"
                : "bg-slate-100 text-slate-600"
            }`}
          >
            Batch Screener ({candidates.length})
          </button>
          <button
            onClick={() => setActiveTab("jd")}
            className={`flex-1 rounded-lg py-1.5 text-xs font-semibold ${
              activeTab === "jd"
                ? "bg-indigo-600 text-white"
                : "bg-slate-100 text-slate-600"
            }`}
          >
            JD & Channel Studio
          </button>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6 pb-20">
        {activeTab === "screener" ? (
          <BatchScreener
            candidates={rankedCandidates}
            weights={weights}
            blindMode={blindMode}
            mustHaves={posting.rubric.mustHaveSkills}
            rawJd={rawJd}
            roleTitle={posting.title}
            onWeightsChange={setWeights}
            onAddCandidates={handleAddCandidates}
            onResetSample={handleResetSample}
            onDecision={handleDecision}
            onNoteChange={handleNoteChange}
            onToast={showToast}
          />
        ) : (
          <JdStudio
            rawJd={rawJd}
            onRawJdChange={setRawJd}
            posting={posting}
            onPostingGenerated={(p) => setPosting(p)}
            onProceedToScreening={() => setActiveTab("screener")}
            onUpdateMustHaves={handleUpdateMustHaves}
            onToast={showToast}
          />
        )}
      </main>

      {/* Subtle Toast (shifted above Copilot button) */}
      {toast && (
        <div className="fixed bottom-20 right-5 z-50 inline-flex items-center gap-2 rounded-xl bg-slate-900 text-white px-4 py-2.5 text-xs font-medium shadow-lg">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          {toast}
        </div>
      )}
    </div>
  );
}
