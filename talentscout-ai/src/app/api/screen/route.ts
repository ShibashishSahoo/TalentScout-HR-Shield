import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { evaluateResumeLocally } from "@/lib/local-engine";
import { computeWeightedScore, DEFAULT_WEIGHTS, deriveTier } from "@/lib/scoring";
import { CandidateEvaluation, RubricWeights, SecurityCheck } from "@/lib/types";

interface ResumeInput {
  fileName: string;
  text: string;
}

interface ShieldEntry {
  fileName: string;
  scan_id: string;
  status: string;
  risk_level: "Low" | "Medium" | "High" | "Critical";
  risk_score: number;
  hash_status: string;
  pii_masked: { emails_masked: number; phones_masked: number };
  ai_explanation: string;
  findings: { category: string; severity: string; label: string; evidence: string }[];
  sanitized_text: string;
}

interface ShieldResponse {
  gateway: string;
  approved: ShieldEntry[];
  manual_review: ShieldEntry[];
  blocked: ShieldEntry[];
}

function toSecurityCheck(
  entry: ShieldEntry,
  verdict: SecurityCheck["verdict"]
): SecurityCheck {
  return {
    scanId: entry.scan_id,
    verdict,
    riskLevel: entry.risk_level,
    riskScore: entry.risk_score,
    hashStatus: entry.hash_status || "Unique",
    explanation: entry.ai_explanation || "",
    piiMasked: entry.pii_masked,
  };
}

function buildBlockedCandidate(entry: ShieldEntry, index: number): CandidateEvaluation {
  return {
    id: `blocked-${entry.scan_id}-${index}`,
    name: entry.fileName.replace(/\.(pdf|txt|md|docx?)$/i, "").replace(/[_-]+/g, " "),
    blindLabel: `Quarantined #${entry.scan_id}`,
    email: "blocked@hr-shield.quarantine",
    location: "Quarantined before LLM",
    currentRole: `HR Shield Blocked (${entry.scan_id})`,
    education: "Not ingested",
    yearsExperience: 0,
    sourceFileName: entry.fileName,
    archetype: "Blocked Threat",
    scores: {
      mustHaves: 0,
      impact: 0,
      experience: 0,
      domainFit: 0,
    },
    overallScore: 0,
    tier: "Pass",
    summary:
      entry.ai_explanation ||
      "Blocked by HR Shield Sentinel before reaching Gemini AI due to critical security risk.",
    topStrengths: [],
    gaps: ["Quarantined at security gateway — never forwarded to AI ranking engine"],
    evidence: (entry.findings || []).map((f) => ({
      requirement: `${f.category}: ${f.label}`,
      status: "missing" as const,
      quote: f.evidence,
      note: `Severity: ${f.severity} • Blocked by HR Shield`,
    })),
    riskFlags: [
      {
        severity: "high",
        label: `HR Shield ${entry.risk_level} Alert (${entry.risk_score}/100)`,
        detail: entry.ai_explanation,
      },
    ],
    interviewQuestions: [],
    outreachEmail: {
      subject: "Submission held for security verification",
      body: "This resume was quarantined by HR Shield Sentinel and must be reviewed by SecOps before any recruiter outreach.",
    },
    rejectionEmail: {
      subject: "Update on your application",
      body: "Thank you for your interest. We are unable to process this submission automatically.",
    },
    rawSnippet: "[QUARANTINED BY HR SHIELD SENTINEL]",
    shortlisted: false,
    decision: "pass",
    security: toSecurityCheck(entry, "Blocked"),
  };
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const jdText = String(body.jdText || "").trim();
    const mustHaves: string[] = Array.isArray(body.mustHaves) ? body.mustHaves : [];
    const weights: RubricWeights = body.weights || DEFAULT_WEIGHTS;
    const resumes: ResumeInput[] = Array.isArray(body.resumes) ? body.resumes : [];

    if (!resumes.length) {
      return NextResponse.json({ error: "Please upload or paste at least one resume." }, { status: 400 });
    }

    // STEP 1: Pass every resume through HR Shield Sentinel security gateway BEFORE any LLM call
    const shieldUrl = process.env.HR_SHIELD_URL || "http://127.0.0.1:5050/api/agent/screen-safe";
    let shieldConnected = false;
    let safeToScreen: { input: ResumeInput; security: SecurityCheck }[] = [];
    const blockedCandidates: CandidateEvaluation[] = [];

    try {
      const shieldRes = await fetch(shieldUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resumes }),
      });

      if (shieldRes.ok) {
        const shieldData: ShieldResponse = await shieldRes.json();
        shieldConnected = true;

        for (const entry of shieldData.approved || []) {
          safeToScreen.push({
            input: {
              fileName: entry.fileName,
              // Use sanitized, PII-masked text from HR Shield
              text: entry.sanitized_text || resumes.find((r) => r.fileName === entry.fileName)?.text || "",
            },
            security: toSecurityCheck(entry, "Approved"),
          });
        }
        for (const entry of shieldData.manual_review || []) {
          safeToScreen.push({
            input: {
              fileName: entry.fileName,
              text: entry.sanitized_text || resumes.find((r) => r.fileName === entry.fileName)?.text || "",
            },
            security: toSecurityCheck(entry, "Manual Review"),
          });
        }
        (shieldData.blocked || []).forEach((entry, idx) => {
          blockedCandidates.push(buildBlockedCandidate(entry, idx));
        });
      } else {
        throw new Error("HR Shield returned non-200");
      }
    } catch {
      // Graceful fallback if HR Shield isn't running
      safeToScreen = resumes.map((r) => ({
        input: r,
        security: {
          scanId: "OFFLINE",
          verdict: "Offline",
          riskLevel: "Low",
          riskScore: 0,
          hashStatus: "Unchecked",
          explanation: "HR Shield Sentinel (:5050) was offline — screened directly.",
        },
      }));
    }

    // STEP 2: Screen ONLY Approved & Manual Review resumes (Blocked never reach Gemini!)
    let screenedCandidates: CandidateEvaluation[] = [];
    const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
    let mode: "gemini" | "demo" = "demo";

    if (safeToScreen.length > 0) {
      if (!apiKey) {
        screenedCandidates = safeToScreen.map((item, i) => {
          const ev = evaluateResumeLocally({
            id: `upload-${Date.now()}-${i}`,
            fileName: item.input.fileName,
            text: item.input.text,
            jdText,
            mustHaves,
            weights,
            index: i,
          });
          if (item.security.verdict === "Manual Review") {
            ev.riskFlags = [
              {
                severity: "medium",
                label: `HR Shield: Manual Review (${item.security.riskLevel})`,
                detail: item.security.explanation,
              },
              ...ev.riskFlags,
            ];
            ev.decision = "hold";
            ev.shortlisted = false;
          }
          return { ...ev, security: item.security };
        });
      } else {
        mode = "gemini";
        const ai = new GoogleGenAI({ apiKey });
        const schema = {
          type: "object",
          properties: {
            candidates: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  name: { type: "string" },
                  email: { type: "string" },
                  location: { type: "string" },
                  currentRole: { type: "string" },
                  education: { type: "string" },
                  yearsExperience: { type: "number" },
                  sourceFileName: { type: "string" },
                  archetype: { type: "string" },
                  scores: {
                    type: "object",
                    properties: {
                      mustHaves: { type: "number" },
                      impact: { type: "number" },
                      experience: { type: "number" },
                      domainFit: { type: "number" },
                    },
                    required: ["mustHaves", "impact", "experience", "domainFit"],
                  },
                  summary: { type: "string" },
                  topStrengths: { type: "array", items: { type: "string" } },
                  gaps: { type: "array", items: { type: "string" } },
                  evidence: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        requirement: { type: "string" },
                        status: { type: "string", enum: ["matched", "partial", "missing"] },
                        quote: { type: "string" },
                        note: { type: "string" },
                      },
                      required: ["requirement", "status", "quote", "note"],
                    },
                  },
                  riskFlags: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        severity: { type: "string", enum: ["high", "medium", "low"] },
                        label: { type: "string" },
                        detail: { type: "string" },
                      },
                      required: ["severity", "label", "detail"],
                    },
                  },
                  interviewQuestions: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        focus: { type: "string" },
                        question: { type: "string" },
                        whatToListenFor: { type: "string" },
                      },
                      required: ["focus", "question", "whatToListenFor"],
                    },
                  },
                  outreachEmail: {
                    type: "object",
                    properties: { subject: { type: "string" }, body: { type: "string" } },
                    required: ["subject", "body"],
                  },
                  rejectionEmail: {
                    type: "object",
                    properties: { subject: { type: "string" }, body: { type: "string" } },
                    required: ["subject", "body"],
                  },
                },
                required: [
                  "name",
                  "email",
                  "location",
                  "currentRole",
                  "education",
                  "yearsExperience",
                  "sourceFileName",
                  "scores",
                  "summary",
                  "topStrengths",
                  "gaps",
                  "evidence",
                  "riskFlags",
                  "interviewQuestions",
                  "outreachEmail",
                  "rejectionEmail",
                ],
              },
            },
          },
          required: ["candidates"],
        };

        const resumeBundle = safeToScreen
          .map((item, i) => `--- RESUME ${i + 1} (${item.input.fileName}) ---\n${item.input.text.slice(0, 6000)}`)
          .join("\n\n");

        const prompt = `You are a sharp, fair, bias-aware AI recruiting agent.
Evaluate EVERY pre-sanitized resume below against the Job Description and Must-Have Rubric.
Rules:
- Cite EXACT quotes from each resume as evidence.
- Flag keyword-stuffing as a high-severity riskFlag.
- Celebrate hidden gems with strong shipped impact.
- Give 0-100 scores for mustHaves, impact, experience, domainFit.

JOB DESCRIPTION:
${jdText}

MUST-HAVE RUBRIC:
${mustHaves.join(", ")}

RESUMES:
${resumeBundle}`;

        const response = await ai.interactions.create({
          model: "gemini-3.8-flash",
          input: prompt,
          response_format: { type: "text", mime_type: "application/json", schema },
        });

        const text = response.output_text;
        if (!text) throw new Error("Empty Gemini response");
        const parsed = JSON.parse(text);
        screenedCandidates = (parsed.candidates || []).map(
          (c: Omit<CandidateEvaluation, "id" | "blindLabel" | "overallScore" | "tier" | "rawSnippet">, idx: number) => {
            const overallScore = computeWeightedScore(c.scores, weights);
            const tier = deriveTier(overallScore);
            const sec = safeToScreen[idx]?.security;
            return {
              ...c,
              id: `gem-${Date.now()}-${idx}`,
              blindLabel: `Candidate G-0${idx + 1}`,
              overallScore,
              tier,
              rawSnippet: (safeToScreen[idx]?.input.text || "").slice(0, 260),
              shortlisted: sec?.verdict === "Manual Review" ? false : tier === "Strong Fit",
              decision: sec?.verdict === "Manual Review" ? "hold" : tier === "Strong Fit" ? "advance" : tier === "Worth a Look" ? "hold" : "pass",
              security: sec,
            };
          }
        );
      }
    }

    return NextResponse.json({
      candidates: [...screenedCandidates, ...blockedCandidates],
      mode,
      shieldConnected,
      shieldStats: {
        approved: safeToScreen.filter((s) => s.security.verdict === "Approved").length,
        manualReview: safeToScreen.filter((s) => s.security.verdict === "Manual Review").length,
        blocked: blockedCandidates.length,
      },
    });
  } catch (err) {
    console.error("Batch screen error:", err);
    return NextResponse.json(
      { error: "Failed to analyze resume batch. Please try again." },
      { status: 500 }
    );
  }
}
