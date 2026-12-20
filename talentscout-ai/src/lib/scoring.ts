import { CandidateEvaluation, CandidateScores, FitTier, RubricWeights } from "./types";

export const DEFAULT_WEIGHTS: RubricWeights = {
  mustHaves: 35,
  impact: 30,
  experience: 20,
  domainFit: 15,
};

export function computeWeightedScore(
  scores: CandidateScores,
  weights: RubricWeights
): number {
  const totalWeight =
    weights.mustHaves + weights.impact + weights.experience + weights.domainFit;
  if (totalWeight <= 0) return 0;

  const weighted =
    scores.mustHaves * weights.mustHaves +
    scores.impact * weights.impact +
    scores.experience * weights.experience +
    scores.domainFit * weights.domainFit;

  return Math.round(weighted / totalWeight);
}

export function deriveTier(score: number): FitTier {
  if (score >= 76) return "Strong Fit";
  if (score >= 54) return "Worth a Look";
  return "Pass";
}

export function rerankCandidates(
  candidates: CandidateEvaluation[],
  weights: RubricWeights
): CandidateEvaluation[] {
  return [...candidates]
    .map((c) => {
      const overallScore = computeWeightedScore(c.scores, weights);
      return {
        ...c,
        overallScore,
        tier: deriveTier(overallScore),
      };
    })
    .sort((a, b) => b.overallScore - a.overallScore);
}
