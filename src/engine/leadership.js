// Leadership security computation: pure function deriving leader jeopardy from existing tracked state.
// No React/Zustand imports; reads G and returns a single 0-100 score.

import { getDelta } from './history'

export function computeLeadershipSecurity(G) {
  if (!G) return 50

  // Component 1: Trust (0-100, weight 0.25)
  const trust = Math.max(0, Math.min(100, G.trust ?? 50))

  // Component 2: Competence (0-100, weight 0.20)
  const competence = Math.max(0, Math.min(100, G.stats?.economics ?? 50))

  // Component 3: Party Morale (0-100, weight 0.25)
  const partyMorale = Math.max(0, Math.min(100, G.partyMorale ?? 60))

  // Component 4: Average rebel loyalty (0-100, weight 0.15)
  // If no rebels, treat as neutral (60)
  let avgRebelLoyalty = 60
  if (G.rebels && G.rebels.length > 0) {
    const totalLoyalty = G.rebels.reduce((sum, r) => sum + (r.loyalty ?? 50), 0)
    avgRebelLoyalty = totalLoyalty / G.rebels.length
    avgRebelLoyalty = Math.max(0, Math.min(100, avgRebelLoyalty))
  }

  // Component 5: Poll trend (8-week delta, small bonus/penalty, flat addition not percentage)
  // Positive trend adds small bonus (clamped), negative trend subtracts
  const pollTrend = getDelta(G.history ?? [], 'polls', 8)
  const trendBonus = Math.max(-10, Math.min(10, pollTrend * 2))

  // Neutral filler to balance percentage weights (all percentage components sum to 1.0)
  // trust(0.25) + competence(0.20) + partyMorale(0.25) + avgRebelLoyalty(0.15) = 0.85
  // So filler gets 0.15 weight and contributes 60 (neutral)
  const neutralFiller = 60

  // Weighted average: (0.25 * trust) + (0.20 * competence) + (0.25 * partyMorale) +
  // (0.15 * avgRebelLoyalty) + (0.15 * neutralFiller) = sum of all percentage weights
  const weightedAvg =
    trust * 0.25 +
    competence * 0.2 +
    partyMorale * 0.25 +
    avgRebelLoyalty * 0.15 +
    neutralFiller * 0.15

  // Add poll-trend bonus (flat addition, not percentage-weighted)
  const withTrendBonus = weightedAvg + trendBonus

  // Final clamp 0-100
  return Math.max(0, Math.min(100, withTrendBonus))
}
