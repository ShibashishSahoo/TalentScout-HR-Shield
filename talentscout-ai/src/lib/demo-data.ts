import { CandidateEvaluation, GeneratedJobPosting } from "./types";

export const SAMPLE_RAW_JD = `We're hiring a Senior Product Engineer (Full-Stack + AI) at LumeFlow (Bengaluru / Hybrid).
Build AI-powered workflow automation features end-to-end — from React/Next.js interfaces to Python/Node APIs and LLM evaluation pipelines.
Need someone with 3+ years shipping production TypeScript, React/Next.js, backend APIs (Node or Python), PostgreSQL, and hands-on experience integrating LLMs (structured outputs, evals, latency/cost optimization).
Huge bonus if you've built B2B SaaS products, worked directly with customers, or designed human-in-the-loop AI workflows.
Comp: ₹28–42 LPA + equity. Fast-moving team of 18.`;

export const SAMPLE_JOB_POSTING: GeneratedJobPosting = {
  title: "Senior Product Engineer — Full-Stack & Applied AI",
  companyTagline: "LumeFlow • Building AI workflows teams actually trust",
  location: "Bengaluru, India (Hybrid • 3 days/week)",
  compensationHint: "₹28–42 LPA + meaningful equity",
  summary:
    "Join our 18-person product team to own AI-powered workflow automation end to end. You won't just wire up API calls — you'll craft intuitive React/Next.js experiences, engineer reliable backend pipelines, and build evaluation loops that make LLM outputs genuinely trustworthy for B2B customers.",
  responsibilities: [
    "Design, ship, and iterate on customer-facing AI workflow features across Next.js, TypeScript, and Node/Python services.",
    "Build reliable LLM pipelines with structured JSON outputs, prompt versioning, latency/cost controls, and automated evals.",
    "Partner directly with customers and product leads to design human-in-the-loop review flows and transparency controls.",
    "Own production data modeling and performance in PostgreSQL as usage scales across enterprise workspaces.",
    "Mentor teammates on pragmatism, clean UX engineering, and shipping measurable outcomes quickly.",
  ],
  requirements: [
    "3+ years shipping production full-stack applications in TypeScript and React/Next.js",
    "Strong backend engineering skills in Node.js or Python with REST/streaming API design",
    "Solid PostgreSQL experience (schema design, indexing, query optimization)",
    "Hands-on production experience with LLM APIs, structured outputs, and evaluation/guardrail practices",
    "Track record of owning features end-to-end with measurable business or user impact",
  ],
  niceToHaves: [
    "Experience building B2B SaaS workflow or productivity tools",
    "Human-in-the-loop AI UX design (confidence indicators, citations, override flows)",
    "Direct customer discovery and rapid prototyping experience",
    "Background in high-velocity startups or founding-engineer roles",
  ],
  benefits: [
    "₹28–42 LPA base + early-stage equity grant",
    "Flexible hybrid schedule in Indiranagar, Bengaluru",
    "Annual learning & AI tooling stipend (₹75,000/yr)",
    "Comprehensive health cover for you and your family",
  ],
  linkedinPost: `🚀 We're hiring a Senior Product Engineer (Full-Stack + AI) at LumeFlow (Bengaluru / Hybrid | ₹28–42 LPA + equity)!

Most teams are wrapping a chatbot in a box and calling it "AI." At our 18-person team, we're building human-in-the-loop workflow automation that real ops & hiring teams trust every day.

You'll own the full loop:
→ Crisp React / Next.js interfaces
→ Node or Python APIs + PostgreSQL
→ Production LLM pipelines (structured outputs, evals, latency & cost)

We're looking for builders with 3+ years of production full-stack experience who care as much about *how a user trusts the output* as how the prompt runs.

Non-traditional background? Self-taught? Built something wild in a weekend? We read every real project you've shipped.

📩 Drop a comment or DM me a link to something you built.`,
  rubric: {
    mustHaveSkills: [
      "TypeScript & React / Next.js",
      "Node.js or Python APIs",
      "PostgreSQL",
      "Production LLM integration & evals",
    ],
    niceToHaveSkills: [
      "B2B SaaS product sense",
      "Human-in-the-loop AI UX",
      "Customer-facing ownership",
    ],
    experienceTarget: "3+ years shipping production full-stack software",
    keySignals: [
      "Quantified impact (latency, conversion, adoption, revenue)",
      "Evidence of shipping past toy demos into production",
      "Clear ownership from UI to database to LLM reliability",
    ],
  },
  platforms: [
    {
      platform: "LinkedIn",
      category: "High-Intent Passive Talent",
      fitScore: 95,
      reason:
        "Best concentration of Bengaluru Senior Full-Stack engineers at B2B SaaS startups who are open to equity-backed roles.",
      postingTip:
        "Lead with a real engineering problem and a transparent ₹28–42 LPA range — posts with salary get 2.1× higher qualified clicks.",
      estimatedReach: "1,800–4,200 views • 25–45 quality applicants",
    },
    {
      platform: "Wellfound (AngelList)",
      category: "Startup Builders",
      fitScore: 93,
      reason:
        "Candidates self-select for small teams (18 people), high ownership, and equity upside — strong match for product engineers.",
      postingTip:
        "Tag 'Applied AI', 'Next.js', and 'B2B SaaS', and include a 2-sentence engineering culture note instead of generic perks.",
      estimatedReach: "900–2,000 views • 20–35 high-fit applicants",
    },
    {
      platform: "Cutshort / Instahyre",
      category: "Curated India Tech",
      fitScore: 88,
      reason:
        "Pre-filtered Bengaluru full-stack pool with notice-period visibility and fast recruiter response rates.",
      postingTip:
        "Filter specifically for 'LLM evals' or 'Next.js' combined with product-company tenure rather than generic 'AI enthusiast'.",
      estimatedReach: "400–900 matched profiles • 12–25 replies",
    },
    {
      platform: "X (Twitter) & Hacker News 'Who is Hiring'",
      category: "Hidden Gems & Makers",
      fitScore: 84,
      reason:
        "Surfaces high-agency indie builders and applied-AI engineers who never apply through traditional job portals.",
      postingTip:
        "Ask applicants to share one shipped link or demo video instead of a formal cover letter.",
      estimatedReach: "High signal • 5–15 exceptional portfolios",
    },
    {
      platform: "GitHub / AI Builder Communities",
      category: "Specialized Sourcing",
      fitScore: 76,
      reason:
        "Great for spotting engineers actively shipping open-source eval harnesses, MCP tools, or Next.js AI templates.",
      postingTip:
        "Reach out with a specific note referencing a repo/PR they shipped rather than a template blast.",
      estimatedReach: "Targeted outreach • 30%+ reply rate",
    },
  ],
  mode: "demo",
};

export const SAMPLE_CANDIDATES: CandidateEvaluation[] = [
  {
    id: "cand-1",
    name: "Ananya Deshmukh",
    blindLabel: "Candidate A-01",
    email: "ananya.deshmukh@example.com",
    location: "Bengaluru, IN",
    currentRole: "Senior Full-Stack Engineer, FinPulse",
    education: "B.Tech CS, NIT Surathkal",
    yearsExperience: 4.5,
    sourceFileName: "Ananya_Deshmukh_Resume.pdf",
    archetype: "Clear Star",
    scores: {
      mustHaves: 95,
      impact: 92,
      experience: 90,
      domainFit: 94,
    },
    overallScore: 93,
    tier: "Strong Fit",
    summary:
      "End-to-end product engineer who shipped production LLM document workflows in Next.js/TypeScript + Python/PostgreSQL. Strong quantified reliability wins — cut hallucination rate by 61% using structured JSON schemas and automated regression evals.",
    topStrengths: [
      "Directly matches every must-have with production scale proof",
      "Built human-in-the-loop review UI with inline evidence citations",
      "Measured cost & latency optimizations (p95 dropped from 6.2s to 1.9s)",
    ],
    gaps: [
      "Smaller team exposure (current team is 45 engineers vs. LumeFlow's 18)",
    ],
    evidence: [
      {
        requirement: "TypeScript & React / Next.js",
        status: "matched",
        quote:
          "Architected FinPulse's Next.js 14 + TypeScript reconciliation workspace serving 1,400+ finance analysts weekly.",
        note: "Production ownership of complex interactive B2B UI.",
      },
      {
        requirement: "Production LLM integration & evals",
        status: "matched",
        quote:
          "Built a 250-case golden eval suite with structured JSON outputs; reduced extraction errors by 61% and LLM spend by 38%.",
        note: "Rare, concrete evidence of eval-driven AI engineering.",
      },
      {
        requirement: "PostgreSQL",
        status: "matched",
        quote:
          "Redesigned PostgreSQL indexing and JSONB audit tables, cutting dashboard queries from 1.8s to 140ms.",
        note: "Strong database fundamentals under real query load.",
      },
      {
        requirement: "Node.js or Python APIs",
        status: "matched",
        quote:
          "Owned FastAPI streaming endpoints and Celery background workers processing 18k PDFs/day.",
        note: "Handles asynchronous batch processing — directly mirrors LumeFlow.",
      },
    ],
    riskFlags: [
      {
        severity: "low",
        label: "Scope check for 18-person pace",
        detail:
          "Verify comfort wearing product/customer-call hats alongside engineering at an early-stage team.",
      },
    ],
    interviewQuestions: [
      {
        focus: "LLM Evaluation Tradeoffs",
        question:
          "Walk us through how you constructed your 250-case golden eval suite — how did you catch silent regressions without blocking deploys?",
        whatToListenFor:
          "Practical metrics (precision/recall on critical fields), error taxonomy, and human-review sampling loop.",
      },
      {
        focus: "Product Ownership",
        question:
          "Tell us about a time you changed an AI UX decision after watching real users distrust an automated output.",
        whatToListenFor:
          "Adding transparency (citations, override controls) instead of just tweaking the prompt.",
      },
      {
        focus: "PostgreSQL Scale",
        question:
          "How did you balance JSONB flexibility against relational integrity in your audit tables?",
        whatToListenFor:
          "Clear indexing strategy (GIN vs B-tree), migration safety, and query profiling habits.",
      },
    ],
    outreachEmail: {
      subject: "Loved your LLM eval work at FinPulse — LumeFlow Senior Product Engineer",
      body: `Hi Ananya,

I came across your resume while hiring for our Senior Product Engineer (Full-Stack + AI) role at LumeFlow in Bengaluru.

What immediately stood out was your 250-case eval suite and cutting extraction errors by 61% while dropping p95 latency from 6.2s to 1.9s — that's the exact craft we're looking for as we build human-in-the-loop AI workflows for B2B teams.

We're a team of 18 (hybrid in Indiranagar, ₹28–42 LPA + equity). Would you be open to a quick 20-minute chat with our CTO this week?

Best,
Hiring Team, LumeFlow`,
    },
    rejectionEmail: {
      subject: "Update on your LumeFlow application",
      body: `Hi Ananya,

Thank you for taking the time to share your background with LumeFlow. We were genuinely impressed by your work on FinPulse's AI reconciliation platform, and we'd love to keep in touch for upcoming roles.

Best,
Hiring Team, LumeFlow`,
    },
    rawSnippet:
      "Ananya Deshmukh — Senior Full-Stack Engineer, FinPulse (2022–Present). Next.js 14, TypeScript, FastAPI, PostgreSQL, Gemini/OpenAI structured outputs. Built 250-case golden eval suite (-61% errors, -38% cost), p95 latency 6.2s -> 1.9s. Processing 18k PDFs/day.",
    shortlisted: true,
    decision: "advance",
  },
  {
    id: "cand-2",
    name: "Rohan Kulkarni",
    blindLabel: "Candidate B-02",
    email: "rohan.kulkarni@example.com",
    location: "Pune, IN (open to relocate)",
    currentRole: "Founding Engineer, IndieOps (Bootstrapped)",
    education: "B.Sc. Physics, Fergusson College (Self-taught CS)",
    yearsExperience: 3.5,
    sourceFileName: "Rohan_Kulkarni_CV.pdf",
    archetype: "Hidden Gem",
    scores: {
      mustHaves: 84,
      impact: 95,
      experience: 74,
      domainFit: 92,
    },
    overallScore: 86,
    tier: "Strong Fit",
    summary:
      "Non-traditional background (Physics degree, no big-brand logo) that traditional keyword filters miss — yet he solo-built a profitable B2B workflow SaaS (₹4.2L MRR) in Next.js, Node, PostgreSQL, and LLM agents with remarkable product intuition.",
    topStrengths: [
      "Highest agency & shipping speed in the batch (zero-to-₹4.2L MRR solo)",
      "Deep B2B workflow empathy — personally onboarded 60+ paying customers",
      "Strong hands-on LLM reliability (retries, schema repair, human approvals)",
    ],
    gaps: [
      "No large-scale multi-engineer codebase experience (mostly solo/pair)",
      "Needs relocation from Pune to Bengaluru for hybrid schedule",
    ],
    evidence: [
      {
        requirement: "TypeScript & React / Next.js",
        status: "matched",
        quote:
          "Solo-built IndieOps with Next.js App Router, TypeScript, and Tailwind — 1,100 active weekly teams.",
        note: "High-craft builder with live users, not just side projects.",
      },
      {
        requirement: "Production LLM integration & evals",
        status: "partial",
        quote:
          "Implemented JSON-schema repair, fallback models, and manual QA dashboards for 30k+ monthly AI runs.",
        note: "Strong production pragmatism; automated CI evals still informal.",
      },
      {
        requirement: "PostgreSQL",
        status: "matched",
        quote:
          "Designed multi-tenant PostgreSQL architecture with row-level security handling 12M+ workflow logs.",
        note: "Solid real-world multi-tenant DB design.",
      },
      {
        requirement: "Node.js or Python APIs",
        status: "matched",
        quote:
          "Built Node.js webhook engine and queue workers with 99.94% uptime over 14 months.",
        note: "Dependable backend execution.",
      },
    ],
    riskFlags: [
      {
        severity: "low",
        label: "Non-traditional resume — do not filter out",
        detail:
          "No CS degree or Tier-1 logo, so automated ATS filters penalize him. Live product traction strongly validates skill.",
      },
      {
        severity: "medium",
        label: "Location: Pune (Hybrid Bengaluru)",
        detail:
          "Confirm relocation timeline and expectations early in the intro call.",
      },
    ],
    interviewQuestions: [
      {
        focus: "Collaboration & Code Quality",
        question:
          "Having shipped solo for the past 2 years, what habits will you bring — or need to adjust — inside a collaborative 18-person team?",
        whatToListenFor:
          "Openness to PR feedback, docs/RFC discipline, and avoiding lone-wolf bottlenecks.",
      },
      {
        focus: "Automated LLM Evals",
        question:
          "If your monthly AI runs grew 10× overnight, how would you evolve your manual QA dashboard into automated evals?",
        whatToListenFor:
          "Dataset curation, regression gates, latency/cost budgeting, and shadow testing.",
      },
    ],
    outreachEmail: {
      subject: "Huge respect for IndieOps — Senior Product Engineer chat at LumeFlow?",
      body: `Hi Rohan,

Getting a B2B workflow tool to ₹4.2L MRR solo while keeping 99.94% uptime is seriously impressive. That exact builder instinct is what we hire for at LumeFlow.

We're an 18-person team in Bengaluru (hybrid, ₹28–42 LPA + equity) building AI-powered workflow automation. Would you be open to relocating to Bengaluru and grabbing a quick 20-min call this week?

Best,
Hiring Team, LumeFlow`,
    },
    rejectionEmail: {
      subject: "Update on your LumeFlow application",
      body: `Hi Rohan,

Thank you for applying to LumeFlow. We were truly impressed by what you built at IndieOps — even though we're moving forward with another match right now, we'd love to stay connected.

Best,
Hiring Team, LumeFlow`,
    },
    rawSnippet:
      "Rohan Kulkarni — Founding Engineer, IndieOps. B.Sc Physics (self-taught). Solo-built B2B workflow SaaS to ₹4.2L MRR, 1,100 weekly teams. Next.js, TypeScript, Node.js, PostgreSQL (12M logs, RLS), 30k+ monthly AI runs.",
    shortlisted: true,
    decision: "advance",
  },
  {
    id: "cand-3",
    name: "Meera Nair",
    blindLabel: "Candidate C-03",
    email: "meera.nair@example.com",
    location: "Bengaluru, IN",
    currentRole: "Full-Stack Developer, CloudLedger",
    education: "B.E. Information Science, BMSCE",
    yearsExperience: 4.0,
    sourceFileName: "Meera_Nair_Resume.pdf",
    archetype: "Strong Near-Miss",
    scores: {
      mustHaves: 72,
      impact: 81,
      experience: 85,
      domainFit: 74,
    },
    overallScore: 77,
    tier: "Strong Fit",
    summary:
      "Very strong B2B SaaS full-stack engineer (React/TypeScript, Node, PostgreSQL) with clean product execution and mentorship. Main gap: LLM experience is limited to one internal hackathon prototype rather than production eval pipelines.",
    topStrengths: [
      "Strong 4-year B2B SaaS track record in Bengaluru with clean UI + API ownership",
      "Improved onboarding activation by 24% through UX-driven engineering",
      "Great SQL/PostgreSQL depth and zero-downtime migration history",
    ],
    gaps: [
      "No production LLM evaluation or cost/latency tuning yet",
      "Lighter on Python (strong Node.js only — acceptable per JD)",
    ],
    evidence: [
      {
        requirement: "TypeScript & React / Next.js",
        status: "matched",
        quote:
          "Led migration of legacy CRA dashboard to Next.js + TypeScript, lifting Core Web Vitals LCP by 42%.",
        note: "Strong frontend engineering & modernization impact.",
      },
      {
        requirement: "Production LLM integration & evals",
        status: "missing",
        quote:
          "Built internal Slack Q&A prototype using OpenAI API during company hackathon (not deployed to customers).",
        note: "Clear gap on production LLM reliability — worth probing ramp-up speed.",
      },
      {
        requirement: "PostgreSQL",
        status: "matched",
        quote:
          "Executed zero-downtime PostgreSQL partition migration for 90M invoice records.",
        note: "Very strong database engineering.",
      },
      {
        requirement: "Node.js or Python APIs",
        status: "matched",
        quote:
          "Maintained Node.js/Express REST APIs at 350 req/sec peak with 99.98% SLA.",
        note: "Solid production backend rigor.",
      },
    ],
    riskFlags: [
      {
        severity: "medium",
        label: "Missing production LLM eval experience",
        detail:
          "Strong engineer overall, so decide whether the team can mentor her on LLM evals in the first 30 days.",
      },
    ],
    interviewQuestions: [
      {
        focus: "Applied AI Ramp-Up",
        question:
          "If you took your hackathon Slack bot to 1,000 paying customers next month, what are the first 3 failure modes you'd instrument and guard against?",
        whatToListenFor:
          "Structured validation, hallucination checks, rate limits, fallback UX, and cost tracking.",
      },
      {
        focus: "Product Thinking",
        question:
          "How did you diagnose and validate the changes that lifted onboarding activation by 24%?",
        whatToListenFor:
          "Funnel instrumentation, user interviews, and disciplined iteration.",
      },
    ],
    outreachEmail: {
      subject: "Quick chat about LumeFlow's Senior Product Engineer role?",
      body: `Hi Meera,

Your migration to Next.js (+42% LCP) and zero-downtime PostgreSQL work at CloudLedger really caught our eye.

We're hiring a Senior Product Engineer at LumeFlow in Bengaluru to build AI-powered B2B workflows. While we love production LLM experience, we care even more about sharp product engineers who learn fast. Open to a 20-minute intro this week?

Best,
Hiring Team, LumeFlow`,
    },
    rejectionEmail: {
      subject: "Update on your LumeFlow application",
      body: `Hi Meera,

Thank you for speaking with us about LumeFlow. Your full-stack craft is strong; right now we're prioritizing candidates with deeper production LLM evaluation experience, though we'd love to stay in touch.

Best,
Hiring Team, LumeFlow`,
    },
    rawSnippet:
      "Meera Nair — Full-Stack Developer, CloudLedger (2022–Present). Next.js, TypeScript, Node.js, PostgreSQL (90M rows partitioned). Improved onboarding activation +24%, LCP +42%. Hackathon OpenAI Slack bot prototype.",
    shortlisted: false,
    decision: "hold",
  },
  {
    id: "cand-4",
    name: "Kabir Malhotra",
    blindLabel: "Candidate D-04",
    email: "kabir.malhotra@example.com",
    location: "Gurugram, IN",
    currentRole: "Software Engineer II, ScaleBridge",
    education: "B.Tech IT, DTU",
    yearsExperience: 3.0,
    sourceFileName: "Kabir_Malhotra_Resume.pdf",
    archetype: "Keyword Stuffer",
    scores: {
      mustHaves: 64,
      impact: 34,
      experience: 62,
      domainFit: 52,
    },
    overallScore: 53,
    tier: "Pass",
    summary:
      "High buzzword density ('GenAI', 'RAG', 'Agents', 'LangChain', 'Next.js', 'Vector DB') across the skills section, but almost zero concrete metrics, shipped user numbers, or technical ownership in experience bullets.",
    topStrengths: [
      "Familiarity with modern AI/web tooling vocabulary",
      "Right years-of-experience window (3 yrs)",
    ],
    gaps: [
      "Zero quantified outcomes across 3 roles (every bullet says 'worked on' or 'assisted')",
      "No proof any AI feature reached production customers",
    ],
    evidence: [
      {
        requirement: "TypeScript & React / Next.js",
        status: "partial",
        quote:
          "Assisted in developing responsive UI modules using React, Next.js, and TypeScript.",
        note: "Vague phrasing — unclear ownership vs. minor ticket fixes.",
      },
      {
        requirement: "Production LLM integration & evals",
        status: "partial",
        quote:
          "Explored LangChain, RAG, CrewAI, Prompt Engineering, and Vector Databases for next-gen AI solutions.",
        note: "Buzzword list without a single shipped metric, eval, or scale number.",
      },
      {
        requirement: "PostgreSQL",
        status: "missing",
        quote: "No PostgreSQL schema, query, or migration details mentioned (listed once in skills footer).",
        note: "Unverified depth.",
      },
      {
        requirement: "Node.js or Python APIs",
        status: "partial",
        quote: "Worked on REST APIs and microservices integration.",
        note: "No stack detail, traffic, or latency evidence.",
      },
    ],
    riskFlags: [
      {
        severity: "high",
        label: "Keyword-stuffing risk detected",
        detail:
          "Mentions 14+ trending AI keywords in header/skills footer, but zero bullets contain a measurable metric, customer count, or shipped artifact.",
      },
    ],
    interviewQuestions: [
      {
        focus: "Ownership Verification",
        question:
          "Pick one AI feature from your resume that real customers used — what broke in week one, and what metric proved your fix worked?",
        whatToListenFor:
          "Specific error logs, metrics, and personal ownership (not 'the team handled it').",
      },
    ],
    outreachEmail: {
      subject: "Quick question about your AI projects — LumeFlow",
      body: `Hi Kabir,

Thanks for applying to LumeFlow! Before we schedule next steps, could you share one link or brief summary of an AI feature you personally shipped to production (including what problem it solved and how you evaluated quality)?

Best,
Hiring Team, LumeFlow`,
    },
    rejectionEmail: {
      subject: "Update on your LumeFlow application",
      body: `Hi Kabir,

Thank you for applying to the Senior Product Engineer role at LumeFlow. We're prioritizing candidates with deeper demonstrated production ownership in AI workflows and full-stack systems right now. Wishing you the very best in your search!

Best,
Hiring Team, LumeFlow`,
    },
    rawSnippet:
      "Kabir Malhotra — SWE II, ScaleBridge. Skills: GenAI, LLM, RAG, LangChain, CrewAI, AutoGPT, Next.js, TypeScript, Python, Node, PostgreSQL, VectorDB. 'Assisted in developing UI modules', 'Explored next-gen AI solutions'.",
    shortlisted: false,
    decision: "pass",
  },
  {
    id: "cand-5",
    name: "Siddharth Rao",
    blindLabel: "Candidate E-05",
    email: "siddharth.rao@example.com",
    location: "Hyderabad, IN",
    currentRole: "Backend & ML Platform Engineer, DataKite",
    education: "M.Tech CS, IIIT Hyderabad",
    yearsExperience: 5.0,
    sourceFileName: "Siddharth_Rao_Resume.pdf",
    archetype: "Strong Backend / Weak Frontend",
    scores: {
      mustHaves: 68,
      impact: 84,
      experience: 88,
      domainFit: 66,
    },
    overallScore: 76,
    tier: "Strong Fit",
    summary:
      "Outstanding Python, PostgreSQL, and LLM evaluation engineer (built high-throughput eval harness at 120k docs/day). However, minimal React/Next.js frontend experience — better fit if LumeFlow wants a backend-heavy AI engineer paired with a UI engineer.",
    topStrengths: [
      "Best-in-batch LLM infrastructure & evaluation rigor",
      "Strong PostgreSQL performance tuning and distributed queuing",
      "Clear senior engineering judgment (5 years, IIIT Hyderabad M.Tech)",
    ],
    gaps: [
      "No production Next.js or modern TypeScript frontend work since 2021",
      "More infrastructure-oriented than customer-facing product UX",
    ],
    evidence: [
      {
        requirement: "Production LLM integration & evals",
        status: "matched",
        quote:
          "Architected automated eval pipeline scoring 120k daily document extractions across latency, cost, and citation accuracy.",
        note: "Exceptional systems depth.",
      },
      {
        requirement: "PostgreSQL",
        status: "matched",
        quote: "Tuned pgvector + PostgreSQL hybrid search serving p99 under 180ms.",
        note: "Strong applied database skills.",
      },
      {
        requirement: "TypeScript & React / Next.js",
        status: "missing",
        quote: "Built basic internal Streamlit dashboards; last React work was an internship in 2021.",
        note: "Clear gap against JD's end-to-end Next.js requirement.",
      },
      {
        requirement: "Node.js or Python APIs",
        status: "matched",
        quote: "Owned Python FastAPI gateway serving 40M LLM tokens/day with graceful fallbacks.",
        note: "Production-hardened backend.",
      },
    ],
    riskFlags: [
      {
        severity: "medium",
        label: "Role-shape mismatch (UI vs. Backend)",
        detail:
          "Excellent hire if you can pair him with a frontend-heavy engineer; risky if he must solo-ship polished React/Next.js UX.",
      },
    ],
    interviewQuestions: [
      {
        focus: "Frontend Comfort",
        question:
          "This role expects ~40% of your week in React/Next.js refining user trust flows. Is that genuinely exciting to you, or would you prefer pure AI backend?",
        whatToListenFor:
          "Honest alignment — avoids a mismatch hire 3 months in.",
      },
    ],
    outreachEmail: {
      subject: "Impressed by your 120k/day eval pipeline — LumeFlow AI/Backend role",
      body: `Hi Siddharth,

Your work scaling automated LLM evals and pgvector search at DataKite stood out immediately.

Our Senior Product Engineer role at LumeFlow spans Next.js + backend + LLM pipelines — would you be open to a quick chat to see whether the balance of backend AI systems vs. product UI excites you?

Best,
Hiring Team, LumeFlow`,
    },
    rejectionEmail: {
      subject: "Update on your LumeFlow application",
      body: `Hi Siddharth,

Thank you for applying to LumeFlow. Your AI infrastructure background is impressive — right now this specific role requires heavier daily Next.js/TypeScript UI ownership, so we'll hold your profile for our upcoming backend AI opening.

Best,
Hiring Team, LumeFlow`,
    },
    rawSnippet:
      "Siddharth Rao — Backend & ML Platform Engineer, DataKite (5 yrs). M.Tech CS IIIT-H. FastAPI, Python, PostgreSQL + pgvector (p99 <180ms), 120k daily doc eval pipeline. Internal Streamlit only; no recent Next.js.",
    shortlisted: false,
    decision: "hold",
  },
  {
    id: "cand-6",
    name: "Priya Verma",
    blindLabel: "Candidate F-06",
    email: "priya.verma@example.com",
    location: "Noida, IN",
    currentRole: "Senior Frontend Engineer, ShopSwift",
    education: "B.Tech CS, VIT Vellore",
    yearsExperience: 4.2,
    sourceFileName: "Priya_Verma_Resume.pdf",
    archetype: "Frontend Specialist",
    scores: {
      mustHaves: 58,
      impact: 72,
      experience: 78,
      domainFit: 61,
    },
    overallScore: 66,
    tier: "Worth a Look",
    summary:
      "Polished React/Next.js frontend engineer with strong design-system and performance craft. However, no PostgreSQL ownership and only basic client-side API consumption — missing core full-stack + LLM pipeline requirements.",
    topStrengths: [
      "Strong UX craft and React/TypeScript performance metrics",
      "Cross-functional collaboration with design and product",
    ],
    gaps: [
      "No backend API architecture or PostgreSQL ownership",
      "No production LLM integration experience",
    ],
    evidence: [
      {
        requirement: "TypeScript & React / Next.js",
        status: "matched",
        quote: "Built ShopSwift checkout design system in Next.js + TypeScript, cutting bundle size by 31%.",
        note: "Strong frontend execution.",
      },
      {
        requirement: "PostgreSQL",
        status: "missing",
        quote: "No database or SQL work mentioned.",
        note: "Major gap for full-stack ownership.",
      },
      {
        requirement: "Production LLM integration & evals",
        status: "missing",
        quote: "No LLM/AI projects referenced.",
        note: "Major gap against core role focus.",
      },
    ],
    riskFlags: [
      {
        severity: "medium",
        label: "Frontend-only scope",
        detail: "Would require significant backend + AI support for this specific JD.",
      },
    ],
    interviewQuestions: [
      {
        focus: "Full-Stack Depth",
        question:
          "Tell us about the deepest backend or data-modeling problem you've personally owned end to end.",
        whatToListenFor: "Whether she has hidden backend depth she omitted from her resume.",
      },
    ],
    outreachEmail: {
      subject: "LumeFlow Frontend / Product Engineer conversation",
      body: `Hi Priya,

Love the checkout performance work you led at ShopSwift! While our current role leans heavier on full-stack + LLM pipelines, we'd love to learn if you've built backend/AI projects recently.

Best,
Hiring Team, LumeFlow`,
    },
    rejectionEmail: {
      subject: "Update on your LumeFlow application",
      body: `Hi Priya,

Thank you for applying to LumeFlow! Your React/Next.js craft really shines. For this particular role we need deeper backend, PostgreSQL, and LLM pipeline ownership, so we'll keep your resume handy when a dedicated Frontend Engineer role opens up.

Best,
Hiring Team, LumeFlow`,
    },
    rawSnippet:
      "Priya Verma — Senior Frontend Engineer, ShopSwift (4.2 yrs). Next.js, TypeScript, design systems, -31% bundle size. No backend/PostgreSQL/LLM work.",
    shortlisted: false,
    decision: null,
  },
  {
    id: "cand-7",
    name: "Vikram Singh",
    blindLabel: "Candidate G-07",
    email: "vikram.singh@example.com",
    location: "Mumbai, IN",
    currentRole: "Data Analyst, RetailMetrics",
    education: "B.Com + PG Diploma in Data Science",
    yearsExperience: 2.2,
    sourceFileName: "Vikram_Singh_Resume.pdf",
    archetype: "Wrong Role Family",
    scores: {
      mustHaves: 26,
      impact: 55,
      experience: 40,
      domainFit: 42,
    },
    overallScore: 39,
    tier: "Pass",
    summary:
      "Strong business analyst with SQL/PowerBI dashboards and Excel automation, but no full-stack software engineering, TypeScript/React, or backend API production experience.",
    topStrengths: ["Good SQL reporting and stakeholder communication"],
    gaps: [
      "No React, Next.js, TypeScript, or production API development",
      "No LLM engineering experience",
      "Below 3-year software engineering threshold",
    ],
    evidence: [
      {
        requirement: "TypeScript & React / Next.js",
        status: "missing",
        quote: "Skills focus on PowerBI, Tableau, Excel, and SQL reporting.",
        note: "Different role family.",
      },
      {
        requirement: "Node.js or Python APIs",
        status: "missing",
        quote: "Python used strictly for pandas CSV cleanup scripts.",
        note: "Not production backend engineering.",
      },
    ],
    riskFlags: [
      {
        severity: "high",
        label: "Role mismatch (Analytics vs. Product Eng)",
        detail: "Consider routing to Operations/Data Analyst roles if open.",
      },
    ],
    interviewQuestions: [],
    outreachEmail: {
      subject: "Staying connected — LumeFlow",
      body: `Hi Vikram,

Thanks for reaching out! Our current opening is software engineering, but we'll gladly keep your profile for future Data Analyst roles.

Best,
Hiring Team, LumeFlow`,
    },
    rejectionEmail: {
      subject: "Update on your LumeFlow application",
      body: `Hi Vikram,

Thank you for your interest in LumeFlow. Your analytics background is solid, though this particular role requires production full-stack software engineering (TypeScript, Next.js, APIs, and LLMs). We wish you the very best!

Best,
Hiring Team, LumeFlow`,
    },
    rawSnippet:
      "Vikram Singh — Data Analyst, RetailMetrics (2.2 yrs). SQL, PowerBI, Tableau, Excel, pandas CSV scripts.",
    shortlisted: false,
    decision: "pass",
  },
];
