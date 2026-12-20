import {
  CandidateEvaluation,
  GeneratedJobPosting,
  PlatformRecommendation,
  RubricWeights,
} from "./types";
import { computeWeightedScore, deriveTier } from "./scoring";

function extractKeywords(text: string): string[] {
  const known = [
    "TypeScript",
    "JavaScript",
    "React",
    "Next.js",
    "Node.js",
    "Python",
    "FastAPI",
    "Django",
    "PostgreSQL",
    "Postgres",
    "SQL",
    "MongoDB",
    "Redis",
    "AWS",
    "Docker",
    "Kubernetes",
    "LLM",
    "OpenAI",
    "Gemini",
    "RAG",
    "LangChain",
    "Evals",
    "Structured Outputs",
    "GraphQL",
    "REST",
    "Tailwind",
    "Go",
    "Rust",
    "Java",
    "Machine Learning",
    "PyTorch",
    "Figma",
    "Product Management",
    "B2B SaaS",
    "Analytics",
  ];
  const lower = text.toLowerCase();
  return known.filter((k) => lower.includes(k.toLowerCase()));
}

export function buildLocalJobPosting(rawJd: string): GeneratedJobPosting {
  const lines = rawJd
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean);
  const firstLine = lines[0] || "Product Engineer";
  const cleanedTitle = firstLine
    .replace(/^(we'?re hiring( a| an)?|hiring:?|role:?|job title:?)\s*/i, "")
    .split(/[.(—–]/)[0]
    .trim()
    .slice(0, 72);

  const skills = extractKeywords(rawJd);
  const mustHaves =
    skills.length >= 3
      ? skills.slice(0, 5)
      : ["Core domain execution", "Production shipping track record", "Cross-functional ownership"];
  const niceToHaves =
    skills.length > 5
      ? skills.slice(5, 9)
      : ["B2B SaaS experience", "Customer discovery", "High-agency startup background"];

  const lower = rawJd.toLowerCase();
  const isIndia =
    lower.includes("bengaluru") ||
    lower.includes("bangalore") ||
    lower.includes("mumbai") ||
    lower.includes("delhi") ||
    lower.includes("pune") ||
    lower.includes("hyderabad") ||
    lower.includes("lpa") ||
    lower.includes("₹") ||
    lower.includes("india");
  const isTech =
    skills.some((s) =>
      ["TypeScript", "React", "Next.js", "Python", "Node.js", "LLM", "PostgreSQL", "Java", "Go"].includes(s)
    ) || lower.includes("engineer") || lower.includes("developer");

  const compMatch = rawJd.match(/(₹[\d–\-.,]+\s*(?:LPA|Cr)?|\$[\d–\-.,]+[kK]?)/i);
  const compensationHint = compMatch ? compMatch[0] : "Competitive salary + equity";

  const platforms: PlatformRecommendation[] = isTech
    ? [
        {
          platform: "LinkedIn",
          category: "High-Intent Passive Talent",
          fitScore: 95,
          reason: `Broadest pool of experienced candidates matching ${cleanedTitle} with clear company and career history.`,
          postingTip: "Include compensation range and 2 concrete problems they'll own — dramatically increases qualified applies.",
          estimatedReach: "1,500–4,000 views • 20–45 quality applicants",
        },
        {
          platform: "Wellfound (AngelList)",
          category: "Startup Builders",
          fitScore: 91,
          reason: "Attracts builders who prefer high ownership, small teams, and direct product impact.",
          postingTip: "Highlight team size, shipping speed, and equity upside rather than generic perks.",
          estimatedReach: "800–1,800 views • 15–30 high-fit applicants",
        },
        ...(isIndia
          ? [
              {
                platform: "Cutshort / Instahyre",
                category: "Curated India Tech",
                fitScore: 87,
                reason: "Strong notice-period filters and pre-vetted Indian engineering talent.",
                postingTip: "Filter for shipped production outcomes instead of generic buzzwords.",
                estimatedReach: "350–850 matched profiles • 12–25 replies",
              },
            ]
          : []),
        {
          platform: "X (Twitter) & Hacker News",
          category: "Hidden Gems & Makers",
          fitScore: 82,
          reason: "Surfaces self-taught and non-traditional builders who rarely browse traditional job boards.",
          postingTip: "Invite applicants to share a shipped link or short Loom demo instead of a cover letter.",
          estimatedReach: "High signal • 5–12 standout portfolios",
        },
      ]
    : [
        {
          platform: "LinkedIn",
          category: "Primary Professional Network",
          fitScore: 94,
          reason: "Best reach for targeted role titles, industry background, and mutual referrals.",
          postingTip: "Lead with the team's mission and first-90-day outcomes.",
          estimatedReach: "1,200–3,500 views",
        },
        {
          platform: "Naukri / Indeed",
          category: "High-Volume Active Applicants",
          fitScore: 82,
          reason: "Strong coverage for active job seekers ready to interview quickly.",
          postingTip: "Use crisp screening questions to keep batch quality high.",
          estimatedReach: "800–2,500 views",
        },
      ];

  return {
    title: cleanedTitle || "Open Role",
    companyTagline: "Generated from your Job Description • Ready to publish",
    location: isIndia ? "India (Hybrid / Remote)" : "Flexible / Hybrid",
    compensationHint,
    summary: rawJd.trim(),
    responsibilities: [
      `Own end-to-end delivery for the ${cleanedTitle} charter from discovery to production impact.`,
      "Partner closely with product, design, and stakeholders to ship high-leverage improvements quickly.",
      "Measure outcomes with clear metrics and iterate based on real user feedback.",
      "Raise the bar on quality, reliability, and documentation across the team.",
    ],
    requirements: mustHaves.map((m) => `Proven hands-on experience with ${m}`),
    niceToHaves: niceToHaves.map((n) => `Bonus: ${n}`),
    benefits: [
      compensationHint,
      "High-ownership role with direct impact on roadmap decisions",
      "Learning & tooling budget plus flexible hybrid work",
    ],
    linkedinPost: `🚀 We're hiring: ${cleanedTitle}!\n\n${rawJd.trim().slice(0, 320)}${rawJd.length > 320 ? "..." : ""}\n\nWhat matters most to us:\n${mustHaves.slice(0, 4).map((m) => `→ ${m}`).join("\n")}\n\nNon-traditional background or self-taught builder? We care about what you've shipped.\n\n📩 Comment or DM a link to work you're proud of.`,
    rubric: {
      mustHaveSkills: mustHaves,
      niceToHaveSkills: niceToHaves,
      experienceTarget: rawJd.match(/\d\+\s*years?/i)?.[0] || "Relevant hands-on experience",
      keySignals: [
        "Quantified outcomes (%, revenue, latency, users)",
        "Clear personal ownership vs. passive team participation",
        "Evidence of shipping to real users",
      ],
    },
    platforms,
    mode: "demo",
  };
}

export function evaluateResumeLocally(params: {
  id: string;
  fileName: string;
  text: string;
  jdText: string;
  mustHaves: string[];
  weights: RubricWeights;
  index: number;
}): CandidateEvaluation {
  const { id, fileName, text, mustHaves, weights, index } = params;
  const cleanText = text.replace(/\s+/g, " ").trim();
  const lower = cleanText.toLowerCase();

  // Extract name from first line or filename
  const firstLine = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .find((l) => l.length > 2 && l.length < 48 && !l.includes("@"));
  const fallbackName = fileName
    .replace(/\.(pdf|txt|md|docx?)$/i, "")
    .replace(/[_-]+/g, " ")
    .replace(/\bresume|cv\b/gi, "")
    .trim();
  const name = (firstLine || fallbackName || `Applicant ${index + 1}`).slice(0, 40);

  const emailMatch = cleanText.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const yearsMatch = cleanText.match(/(\d+(?:\.\d+)?)\+?\s*(?:years?|yrs?)/i);
  const yearsExperience = yearsMatch ? Math.min(20, parseFloat(yearsMatch[1])) : 2.5;

  const targetReqs =
    mustHaves.length > 0
      ? mustHaves
      : extractKeywords(params.jdText).slice(0, 4);

  const matchedReqs: string[] = [];
  const evidence = targetReqs.map((req) => {
    const tokens = req
      .toLowerCase()
      .split(/[\/,&+\s]+/)
      .filter((t) => t.length >= 2 && !["and", "or", "with", "the", "for"].includes(t));
    const hitToken = tokens.find((tok) => lower.includes(tok));
    if (hitToken) {
      matchedReqs.push(req);
      const pos = lower.indexOf(hitToken);
      const start = Math.max(0, pos - 45);
      const end = Math.min(cleanText.length, pos + 115);
      return {
        requirement: req,
        status: "matched" as const,
        quote: cleanText.slice(start, end).trim(),
        note: `Found direct mention of "${hitToken}" in resume text.`,
      };
    }
    return {
      requirement: req,
      status: "missing" as const,
      quote: "No explicit mention found in uploaded resume text.",
      note: `Verify whether candidate has unlisted experience with ${req}.`,
    };
  });

  // Check quantified impact signals (%, $, ₹, x, numbers with metrics)
  const metricMatches = cleanText.match(/(\d+%|\$[\d,.]+[kKmMbB]?|₹[\d,.]+[lLkKcCrR]*|\d+x\b|\d+ms\b|\d+k\+?)/g) || [];
  const vagueCount = (lower.match(/\b(assisted|explored|helped|familiar with|exposure to|worked on)\b/g) || []).length;

  const mustHavesScore =
    targetReqs.length > 0
      ? Math.round((matchedReqs.length / targetReqs.length) * 100)
      : 65;
  const impactScore = Math.max(
    28,
    Math.min(95, 42 + metricMatches.length * 11 - vagueCount * 6)
  );
  const experienceScore = Math.max(35, Math.min(95, Math.round(yearsExperience * 20)));
  const domainFit = Math.max(
    35,
    Math.min(92, Math.round((mustHavesScore * 0.65) + (impactScore * 0.35)))
  );

  const scores = {
    mustHaves: mustHavesScore,
    impact: impactScore,
    experience: experienceScore,
    domainFit,
  };
  const overallScore = computeWeightedScore(scores, weights);
  const tier = deriveTier(overallScore);

  const missingReqs = targetReqs.filter((r) => !matchedReqs.includes(r));
  const riskFlags = [];
  if (metricMatches.length === 0) {
    riskFlags.push({
      severity: "high" as const,
      label: "No quantified impact metrics found",
      detail: "Resume lacks concrete numbers (%, users, latency, revenue). Probe personal ownership before advancing.",
    });
  }
  if (vagueCount >= 2) {
    riskFlags.push({
      severity: "medium" as const,
      label: "Passive phrasing detected",
      detail: "Multiple bullets use phrases like 'assisted' or 'worked on' — clarify direct contribution.",
    });
  }

  return {
    id,
    name,
    blindLabel: `Candidate U-0${index + 1}`,
    email: emailMatch ? emailMatch[0] : "not-found@resume.local",
    location: "Extracted from upload",
    currentRole: fileName,
    education: "See resume snippet",
    yearsExperience,
    sourceFileName: fileName,
    archetype: tier === "Strong Fit" ? "Uploaded Standout" : "Uploaded Profile",
    scores,
    overallScore,
    tier,
    summary: `Matched ${matchedReqs.length}/${targetReqs.length || 1} core rubric requirements with ${metricMatches.length} quantified outcome signal(s). ${
      missingReqs.length > 0
        ? `Main areas to verify: ${missingReqs.slice(0, 2).join(", ")}.`
        : "Covers every listed must-have requirement."
    }`,
    topStrengths:
      matchedReqs.length > 0
        ? matchedReqs.slice(0, 3).map((m) => `Direct evidence for ${m}`)
        : ["Submitted profile ready for recruiter review"],
    gaps:
      missingReqs.length > 0
        ? missingReqs.slice(0, 3).map((m) => `Missing explicit evidence for ${m}`)
        : ["No major rubric gaps flagged in initial scan"],
    evidence,
    riskFlags,
    interviewQuestions: [
      {
        focus: missingReqs[0] || "Impact & Ownership",
        question: missingReqs[0]
          ? `We didn't see ${missingReqs[0]} highlighted on your resume — how have you approached it (or something closest to it) in production?`
          : "Walk us through the highest-impact project on your resume and the exact metric that proved it succeeded.",
        whatToListenFor: "Specific personal decisions, tradeoffs, and measurable outcomes.",
      },
    ],
    outreachEmail: {
      subject: `Quick chat about your application — ${name.split(" ")[0]}`,
      body: `Hi ${name.split(" ")[0]},\n\nThank you for sending over your resume (${fileName}). Your experience caught our eye, especially around ${matchedReqs[0] || "your project work"}.\n\nWould you be open to a quick 20-minute intro call this week?\n\nBest,\nHiring Team`,
    },
    rejectionEmail: {
      subject: "Update on your application",
      body: `Hi ${name.split(" ")[0]},\n\nThank you for applying and sharing your background with us. While we're moving forward with candidates whose experience aligns more closely with our current must-haves, we appreciate your interest and wish you the best.\n\nBest,\nHiring Team`,
    },
    rawSnippet: cleanText.slice(0, 260) + (cleanText.length > 260 ? "..." : ""),
    shortlisted: tier === "Strong Fit",
    decision: tier === "Strong Fit" ? "advance" : tier === "Worth a Look" ? "hold" : "pass",
  };
}
