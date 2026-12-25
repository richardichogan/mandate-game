// recalcPolls(G) -> { polls, govPolls, blocs }
// Pure function. Recomputes headline poll and bloc-level polling.
import { POLICY_AREAS } from '../data/policies'
import { PRESS_OUTLETS } from '../data/press'
import { computePressCoverage } from './press'

const clamp = (v, min, max) => Math.min(max, Math.max(min, v))

export const BLOC_KEYS = ['renters', 'homeowners', 'public_sector', 'business', 'under30', 'rural', 'pensioners']

const BLOC_WEIGHTS = {
  renters: 0.22,
  homeowners: 0.18,
  public_sector: 0.18,
  business: 0.15,
  under30: 0.15,
  rural: 0.08,
  pensioners: 0.04
}

export function recalcPolls(G) {
  const { economy, polls, govPolls, blocs, policies, govPerformance, inPower, mediaHistory, lastMediaShare } = G

  // 1. Economy mood factor.
  const moodFactor = (economy.growth > 1.5 ? -0.5 : 0.3) + (economy.inflation > 5 ? 0.5 : 0)

  // 2. Government poll drift, consolidated here (single source of truth).
  // "Equal airtime" counter-boost: a rising player media share nudges govPolls up slightly,
  // modeling broadcasters balancing coverage.
  const recent = mediaHistory?.recent ?? []
  const recentAvgMediaShare = recent.length ? recent.reduce((a, b) => a + b, 0) / recent.length : 0
  const mediaRiseBoost = Math.max(0, (lastMediaShare ?? 0) - recentAvgMediaShare) * 0.05

  // 2b. Partisan press structurally skews how "balanced" the equal-airtime media
  // boost actually lands — a rising player media share is itself a "story" that the
  // partisan press distribution amplifies or dampens depending on outlet lean mix.
  const pressSkew = mediaRiseBoost > 0
    ? computePressCoverage({ favoursPlayer: true, magnitude: mediaRiseBoost }, PRESS_OUTLETS)
    : 0

  const newGovPolls = clamp(
    govPolls + (Math.random() - 0.5 - moodFactor) * 0.6 + mediaRiseBoost - pressSkew,
    25,
    55
  )

  // 3. Bloc movement toward committed policy targets.
  // Each bloc drifts toward its own starting level (blocBase) plus a bounded lift from the
  // policy areas the player has committed to. The old model targeted "current headline poll
  // plus a large offset", which fed back into itself and ratcheted every start to the 55 cap.
  const scaleFactor = inPower ? 0.8 : 0.6
  const MAX_POLICY_LIFT = 12
  const blocBase = G.blocBase ?? null
  const newBlocs = { ...blocs }

  if (blocBase) {
    for (const blocKey of BLOC_KEYS) {
      let lift = 0
      for (const area of POLICY_AREAS) {
        if (!policies[area.id]) continue
        lift += (area.blocs[blocKey] ?? 0) * scaleFactor * 1.5
      }
      const target = (blocBase[blocKey] ?? 0) + Math.min(MAX_POLICY_LIFT, lift)
      const current = newBlocs[blocKey] ?? 0
      newBlocs[blocKey] = clamp(current + (target - current) * 0.05, 0, 100)
    }
  }

  // 4. Government delivery drag.
  let deliveryDrag = 0
  if (inPower) {
    for (const area of POLICY_AREAS) {
      const chosenStanceId = policies[area.id]
      if (!chosenStanceId) continue
      const delivery = govPerformance[area.id]
      if (typeof delivery === 'number' && delivery < 40) {
        deliveryDrag += (40 - delivery) / 400
      }
    }
  }

  // 4b. Stalled policy lifecycle status feeds the same poll-drag mechanism (section 9):
  // a stalled bill is treated like chronically low delivery on that policy area.
  const policyLifecycle = G.policyLifecycle ?? {}
  for (const areaId of Object.keys(policyLifecycle)) {
    if (policyLifecycle[areaId]?.status === 'stalled') {
      deliveryDrag += 0.1
    }
  }

  // 5. Headline poll moves by the change in the weighted bloc average since the last
  // recalculation, so direct poll effects (events, PMQs) stick instead of being overwritten.
  let blocAverage = 0
  for (const blocKey of BLOC_KEYS) {
    blocAverage += (newBlocs[blocKey] ?? 0) * BLOC_WEIGHTS[blocKey]
  }
  const prevAverage = G.lastBlocAvg ?? blocAverage
  const newPolls = clamp(polls + (blocAverage - prevAverage) - deliveryDrag, 3, 55)

  return {
    polls: newPolls,
    govPolls: newGovPolls,
    blocs: newBlocs,
    lastBlocAvg: blocAverage
  }
}

// Weekly "news cycle" gravity. Event and PMQs effects move the headline poll directly; without
// a pull-back every start ratchets to the cap. Called once per week (not on every effect), it
// drags the poll 3% of the way back toward its fundamentals: the starting poll plus whatever
// the committed policies have lifted the blocs by.
export function driftPolls(G) {
  if (typeof G.pollBase !== 'number' || !G.blocBase) return G.polls
  let base = 0
  let now = 0
  for (const k of BLOC_KEYS) {
    base += (G.blocBase[k] ?? 0) * BLOC_WEIGHTS[k]
    now += (G.blocs[k] ?? 0) * BLOC_WEIGHTS[k]
  }
  const anchor = G.pollBase + (now - base)
  return clamp(G.polls + (anchor - G.polls) * 0.03, 3, 55)
}
