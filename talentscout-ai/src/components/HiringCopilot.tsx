"use client";

import { useState } from "react";
import { Bot, Send, Sparkles, X } from "lucide-react";
import { CandidateEvaluation } from "@/lib/types";

interface HiringCopilotProps {
  candidates: CandidateEvaluation[];
  blindMode: boolean;
  onSelectCandidate: (id: string) => void;
}

interface Message {
  role: "user" | "assistant";
  text: string;
  candidateIds?: string[];
}

const QUICK_PROMPTS = [
  "Who should we interview first?",
  "Who is our hidden gem?",
  "Who has red flags?",
  "Summarize batch skill gaps",
];

function label(c: CandidateEvaluation, blindMode: boolean) {
  return blindMode ? c.blindLabel : c.name;
}

function answerQuestion(
  q: string,
  candidates: CandidateEvaluation[],
  blindMode: boolean
): Message {
  const lower = q.toLowerCase();
  const sorted = [...candidates].sort((a, b) => b.overallScore - a.overallScore);
  const top = sorted[0];
  const second = sorted[1];
  const gem = candidates.find((c) =>
    (c.archetype || "").toLowerCase().includes("gem")
  );
  const flagged = candidates.filter((c) =>
    c.riskFlags.some((r) => r.severity === "high")
  );

  if (lower.includes("gem") || lower.includes("non-traditional") || lower.includes("hidden")) {
    if (gem) {
      return {
        role: "assistant",
        text: `${label(gem, blindMode)} (Score ${gem.overallScore}) is the standout hidden gem. ${gem.summary}`,
        candidateIds: [gem.id],
      };
    }
    return {
      role: "assistant",
      text: `No explicit non-traditional archetype is tagged in this batch, though ${top ? label(top, blindMode) : "the #1 candidate"} leads overall.`,
      candidateIds: top ? [top.id] : [],
    };
  }

  if (lower.includes("red flag") || lower.includes("avoid") || lower.includes("risk") || lower.includes("stuffer") || lower.includes("buzzword")) {
    if (!flagged.length) {
      return {
        role: "assistant",
        text: "No high-severity risk flags were detected in the current batch.",
      };
    }
    return {
      role: "assistant",
      text: `${flagged.length} candidate(s) have high-severity flags: ${flagged
        .map(
          (c) =>
            `${label(c, blindMode)} (${c.overallScore}) — ${c.riskFlags
              .filter((r) => r.severity === "high")
              .map((r) => r.label)
              .join(", ")}`
        )
        .join("; ")}.`,
      candidateIds: flagged.map((c) => c.id),
    };
  }

  if (lower.includes("gap") || lower.includes("missing") || lower.includes("summarize") || lower.includes("batch")) {
    const missingMap = new Map<string, number>();
    for (const c of candidates) {
      for (const e of c.evidence) {
        if (e.status === "missing") {
          missingMap.set(e.requirement, (missingMap.get(e.requirement) || 0) + 1);
        }
      }
    }
    const topGaps = [...missingMap.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([req, count]) => `${req} (missing in ${count}/${candidates.length})`);

    return {
      role: "assistant",
      text: topGaps.length
        ? `Across ${candidates.length} candidates, the scarcest requirements are: ${topGaps.join(
            ", "
          )}. Consider widening sourcing on LinkedIn/Wellfound or prioritizing ramp-up speed in interviews.`
        : "Your applicant pool shows strong coverage across every rubric requirement.",
    };
  }

  if (lower.includes("compare") && top && second) {
    return {
      role: "assistant",
      text: `${label(top, blindMode)} (${top.overallScore}) vs ${label(second, blindMode)} (${second.overallScore}): ${label(top, blindMode)} leads by ${
        top.overallScore - second.overallScore
      } pts overall (Must-Haves ${top.scores.mustHaves} vs ${second.scores.mustHaves}, Impact ${top.scores.impact} vs ${second.scores.impact}).`,
      candidateIds: [top.id, second.id],
    };
  }

  // Default: top recommendations
  const topThree = sorted.slice(0, 3);
  return {
    role: "assistant",
    text: topThree.length
      ? `Based on your current rubric weights, interview ${topThree
          .map((c, i) => `#${i + 1} ${label(c, blindMode)} (${c.overallScore})`)
          .join(", ")} first. ${top?.topStrengths[0] ? `Top signal: ${top.topStrengths[0]}.` : ""}`
      : "Upload resumes first to get tailored recommendations.",
    candidateIds: topThree.map((c) => c.id),
  };
}

export function HiringCopilot({
  candidates,
  blindMode,
  onSelectCandidate,
}: HiringCopilotProps) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      text: "Ask me anything about this batch — who to interview first, hidden gems, red flags, or skill gaps.",
    },
  ]);

  function send(text: string) {
    const q = text.trim();
    if (!q) return;
    const reply = answerQuestion(q, candidates, blindMode);
    setMessages((prev) => [...prev, { role: "user", text: q }, reply]);
    setInput("");
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full bg-slate-900 text-white px-4 py-3 text-xs font-semibold shadow-xl hover:bg-indigo-600 transition cursor-pointer"
      >
        <Sparkles className="w-4 h-4 text-indigo-300" />
        Ask TalentScout AI
      </button>
    );
  }

  return (
    <div className="fixed bottom-5 right-5 z-40 w-[360px] max-w-[calc(100vw-2rem)] bg-white border border-slate-200 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 bg-slate-900 text-white">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-indigo-500 flex items-center justify-center">
            <Bot className="w-4 h-4" />
          </div>
          <div>
            <p className="text-xs font-bold leading-none">Hiring Copilot</p>
            <p className="text-[10px] text-slate-300 mt-0.5">
              Grounded in {candidates.length} live candidates
              {blindMode ? " • Blind Mode" : ""}
            </p>
          </div>
        </div>
        <button
          onClick={() => setOpen(false)}
          className="rounded-lg p-1 text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="p-3 space-y-2.5 max-h-72 overflow-y-auto bg-slate-50">
        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`flex flex-col ${
              m.role === "user" ? "items-end" : "items-start"
            }`}
          >
            <div
              className={`rounded-2xl px-3 py-2 text-xs leading-relaxed max-w-[90%] ${
                m.role === "user"
                  ? "bg-indigo-600 text-white"
                  : "bg-white border border-slate-200 text-slate-800"
              }`}
            >
              {m.text}
            </div>
            {m.candidateIds && m.candidateIds.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-1.5">
                {m.candidateIds.map((id) => {
                  const found = candidates.find((c) => c.id === id);
                  if (!found) return null;
                  return (
                    <button
                      key={id}
                      onClick={() => onSelectCandidate(id)}
                      className="rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 px-2.5 py-0.5 text-[10px] font-semibold hover:bg-indigo-100 cursor-pointer"
                    >
                      Inspect {label(found, blindMode)} →
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="px-3 py-2 border-t border-slate-100 flex flex-wrap gap-1.5 bg-white">
        {QUICK_PROMPTS.map((p) => (
          <button
            key={p}
            onClick={() => send(p)}
            className="rounded-full bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 text-slate-600 px-2.5 py-1 text-[10px] font-medium transition cursor-pointer"
          >
            {p}
          </button>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
        className="flex items-center gap-2 p-2.5 border-t border-slate-200 bg-white"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about candidates, gaps, risks..."
          className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
        />
        <button
          type="submit"
          className="rounded-xl bg-indigo-600 text-white p-2 hover:bg-indigo-700 cursor-pointer"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </div>
  );
}
