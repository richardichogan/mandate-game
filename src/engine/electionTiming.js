// Pure function for election-call probability.
// Implements F4's election timing: rare early (< 3 years), ramps as statutory 5-year
// maximum (240 weeks) approaches, forced at deadline if not fired yet.
// Government more likely to call early when comfortably ahead in polls.

// Constants documenting the probability curve.
const MIN_WEEKS_FOR_ANY_CALL = 96 // 2 years: the game calendar has 48 weeks a year
const RAMP_START_WEEKS = 144 // 3 years: probability rises from baseline
export const RAMP_END_WEEKS = 240 // 5-year statutory maximum: force true if not fired
const BASE_PROBABILITY = 0.002 // Very low baseline per week before ramp
const POLL_LEAD_BONUS_COEFFICIENT = 0.0004 // Each point of poll lead adds this much probability

export function decideElectionCall(G, rng = Math.random) {
  const weeksSinceStart = (G.weeksElapsed ?? 0) - (G.parliamentFirstSatWeek ?? 0)

  // Force election call if statutory maximum reached (5 years with no call).
  if (weeksSinceStart >= RAMP_END_WEEKS) {
    return true
  }

  // As Prime Minister the date is yours to choose, up to the legal limit.
  if (G.inPower) {
    return false
  }

  // Never call before minimum threshold (2 years).
  if (weeksSinceStart < MIN_WEEKS_FOR_ANY_CALL) {
    return false
  }

  // Compute probability: base + ramp + poll-lead bonus.
  let probability = BASE_PROBABILITY

  // Ramp up as we approach 5-year maximum.
  if (weeksSinceStart >= RAMP_START_WEEKS) {
    // Linear ramp from week 144 to week 240.
    const weeksIntoRamp = weeksSinceStart - RAMP_START_WEEKS
    const rampDuration = RAMP_END_WEEKS - RAMP_START_WEEKS
    const rampFraction = Math.min(1, weeksIntoRamp / rampDuration)
    probability += rampFraction * 0.15 // Ramp adds up to ~0.15 by week 240
  }

  // Add bonus if government is comfortably ahead.
  const pollLead = (G.govPolls ?? 0) - (G.polls ?? 0)
  if (pollLead > 0) {
    probability += Math.max(0, pollLead) * POLL_LEAD_BONUS_COEFFICIENT
  }

  // Roll the dice.
  return rng() < probability
}
