// Pure function for election-call probability.
// Implements F4's election timing: rare early (< 3 years), ramps as statutory 5-year
// maximum (260 weeks) approaches, forced at deadline if not fired yet.
// Government more likely to call early when comfortably ahead in polls.

// Constants documenting the probability curve.
const MIN_WEEKS_FOR_ANY_CALL = 100 // ~1.9 years: don't fire before this
const RAMP_START_WEEKS = 150 // ~2.9 years: probability rises from baseline
const RAMP_END_WEEKS = 260 // 5-year statutory maximum: force true if not fired
const BASE_PROBABILITY = 0.002 // Very low baseline per week before ramp
const POLL_LEAD_BONUS_COEFFICIENT = 0.0004 // Each point of poll lead adds this much probability

export function decideElectionCall(G, rng = Math.random) {
  const weeksSinceStart = (G.weeksElapsed ?? 0) - (G.parliamentFirstSatWeek ?? 0)

  // Force election call if statutory maximum reached (5 years with no call).
  if (weeksSinceStart >= RAMP_END_WEEKS) {
    return true
  }

  // Never call before minimum threshold (~1.9 years).
  if (weeksSinceStart < MIN_WEEKS_FOR_ANY_CALL) {
    return false
  }

  // Compute probability: base + ramp + poll-lead bonus.
  let probability = BASE_PROBABILITY

  // Ramp up as we approach 5-year maximum.
  if (weeksSinceStart >= RAMP_START_WEEKS) {
    // Linear ramp from 0.002 at week 150 to near-certainty by week 258.
    const weeksIntoRamp = weeksSinceStart - RAMP_START_WEEKS
    const rampDuration = RAMP_END_WEEKS - RAMP_START_WEEKS
    const rampFraction = Math.min(1, weeksIntoRamp / rampDuration)
    probability += rampFraction * 0.15 // Ramp adds up to ~0.15 by week 260
  }

  // Add bonus if government is comfortably ahead.
  const pollLead = (G.govPolls ?? 0) - (G.polls ?? 0)
  if (pollLead > 0) {
    probability += Math.max(0, pollLead) * POLL_LEAD_BONUS_COEFFICIENT
  }

  // Roll the dice.
  return rng() < probability
}
