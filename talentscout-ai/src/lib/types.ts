export type FitTier = "Strong Fit" | "Worth a Look" | "Pass";

export interface RubricWeights {
  mustHaves: number;
  impact: number;
  experience: number;
  domainFit: number;
}

export interface ScreeningRubric {
  mustHaveSkills: string[];
  niceToHaveSkills: string[];
  experienceTarget: string;
  keySignals: string[];
}

export interface PlatformRecommendation {
  platform: string;
  category: string;
  fitScore: number;
  reason: string;
  postingTip: string;
  estimatedReach: string;
}

export interface GeneratedJobPosting {
  title: string;
  companyTagline: string;
  location: string;
  compensationHint: string;
  summary: string;
  responsibilities: string[];
  requirements: string[];
  niceToHaves: string[];
  benefits: string[];
  linkedinPost: string;
  rubric: ScreeningRubric;
  platforms: PlatformRecommendation[];
  mode?: "gemini" | "demo";
}

export interface EvidenceItem {
  requirement: string;
  status: "matched" | "partial" | "missing";
  quote: string;
  note: string;
}

export interface RiskFlag {
  severity: "high" | "medium" | "low";
  label: string;
  detail: string;
}

export interface InterviewQuestion {
  focus: string;
  question: string;
  whatToListenFor: string;
}

export interface CandidateScores {
  mustHaves: number; // 0-100
  impact: number; // 0-100
  experience: number; // 0-100
  domainFit: number; // 0-100
}

export interface SecurityCheck {
  scanId: string;
  verdict: "Approved" | "Manual Review" | "Blocked" | "Offline";
  riskLevel: "Low" | "Medium" | "High" | "Critical";
  riskScore: number;
  hashStatus: string;
  explanation: string;
  piiMasked?: {
    emails_masked: number;
    phones_masked: number;
  };
}

export interface CandidateEvaluation {
  id: string;
  name: string;
  blindLabel: string;
  email: string;
  location: string;
  currentRole: string;
  education: string;
  yearsExperience: number;
  sourceFileName: string;
  archetype?: string;
  scores: CandidateScores;
  overallScore: number;
  tier: FitTier;
  summary: string;
  topStrengths: string[];
  gaps: string[];
  evidence: EvidenceItem[];
  riskFlags: RiskFlag[];
  interviewQuestions: InterviewQuestion[];
  outreachEmail: {
    subject: string;
    body: string;
  };
  rejectionEmail: {
    subject: string;
    body: string;
  };
  rawSnippet: string;
  shortlisted?: boolean;
  decision?: "advance" | "hold" | "pass" | null;
  notes?: string;
  security?: SecurityCheck;
}
