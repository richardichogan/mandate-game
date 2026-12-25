// Two pure functions. recalcPolls runs after every decision; driftPolls runs once a week.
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

const weightedAverage = (blocs) => BLOC_KEYS.reduce((sum, k) => sum + (blocs?.[k] ?? 0) * BLOC_WEIGHTS[k], 0)
const pull = (value, anchor, rate) => value + (anchor - value) * rate

// The voter groups must average out to the headline figure. Scales a set of groups to match it.
export function alignBlocs(blocs, polls) {
  const factor = polls / (weightedAverage(blocs) || 1)
  return Object.fromEntries(Object.entries(blocs).map(([k, v]) => [k, clamp(v * factor, 0, 100)]))
}

// Keeps the headline poll and the voter groups in step after a decision. A change to one group
// moves the headline by its weight; a change to the headline is shared across every group.
export function recalcPolls(G) {
  const average = weightedAverage(G.blocs)
  const polls = clamp(G.polls + (average - (G.lastBlocAvg ?? average)), 3, 60)
  const blocs = { ...G.blocs }
  for (const k of BLOC_KEYS) blocs[k] = clamp((blocs[k] ?? 0) + (polls - average), 0, 100)
  return { polls, blocs, lastBlocAvg: weightedAverage(blocs) }
}

// The lift your opposition pledges give one voter group.
export function liftFor(policies, bloc) {
  let lift = 0
  for (const area of POLICY_AREAS) if (policies?.[area.id]) lift += (area.blocs[bloc] ?? 0) * 0.6
  return Math.min(8, lift)
}

// One week of public opinion. Everything here is pulled gently back towards an anchor:
// news fades, reputations settle, and nobody drifts to the cap by standing still.
export function driftPolls(G) {
  const { economy, inPower } = G
  const policies = G.policies ?? {}
  const pollBase = G.pollBase ?? G.polls
  const blocBase = G.blocBase ?? G.blocs

  // Voter groups move towards their anchor. In opposition your pledges lift it; in
  // government only what you actually deliver does.
  const blocs = { ...G.blocs }
  for (const k of BLOC_KEYS) {
    let lift = 0
    if (inPower) {
      for (const area of POLICY_AREAS) {
        const delivery = G.govPerformance?.[area.id]
        if (typeof delivery === 'number') lift += (area.blocs[k] ?? 0) * Math.max(0, delivery - 50) / 25
      }
      lift = Math.min(10, lift)
    } else {
      lift = liftFor(policies, k)
    }
    blocs[k] = clamp(pull(blocs[k] ?? 0, (blocBase[k] ?? 0) + lift, 0.05), 0, 100)
  }
  // Momentum: in opposition, support you hold for long enough slowly becomes your floor.
  // Lose it for long enough and the floor sinks too.
  const nextBase = { ...blocBase }
  if (!inPower) {
    for (const k of BLOC_KEYS) nextBase[k] = clamp(pull(blocBase[k] ?? 0, (blocs[k] ?? 0) - liftFor(policies, k), G.startType === 'insurgent' ? 0.014 : 0.006), 3, 55)
  }

  // In government, weak delivery and stalled bills drag every week.
  let drag = 0
  if (inPower) {
    for (const area of POLICY_AREAS) {
      const delivery = G.govPerformance?.[area.id]
      if (typeof delivery === 'number' && delivery < 40) drag += (40 - delivery) / 400
    }
  }
  for (const bill of Object.values(G.policyLifecycle ?? {})) if (bill?.status === 'stalled') drag += 0.1

  const moved = recalcPolls({ ...G, polls: G.polls - drag, blocs })
  const polls = moved.polls

  // The government is judged on the economy and loses some support to you as you rise.
  const mood = (economy.growth > 1.5 ? 3 : economy.growth < 0 ? -4 : -1) - (economy.inflation > 5 ? 3 : 0)
  const squeeze = Math.max(0, polls - pollBase) * 0.3
  const recent = G.mediaHistory?.recent ?? []
  const averageShare = recent.length ? recent.reduce((a, b) => a + b, 0) / recent.length : 0
  // Broadcasters balance airtime: a jump in your coverage earns the government some too.
  const airtime = Math.max(0, (G.lastMediaShare ?? 0) - averageShare) * 0.05
  const skew = airtime > 0 ? computePressCoverage({ favoursPlayer: true, magnitude: airtime }, PRESS_OUTLETS) : 0
  // Governments recover as polling day nears and voters weigh the risk of changing.
  const swingback = inPower ? 0 : 5 * clamp(((G.weeksElapsed ?? 0) - (G.parliamentFirstSatWeek ?? 0) - 144) / 96, 0, 1)
  const govAnchor = (G.govPollBase ?? 38) + mood - squeeze + swingback
  const govPolls = clamp(pull(G.govPolls, govAnchor, 0.05) + (Math.random() - 0.5) * 0.8 + airtime - skew, 15, 55)

  // Reputation and skills fade back if you stop working on them.
  const settle = (value, base) => pull(value, base, 0.02)
  const stats = { ...G.stats }
  for (const k of Object.keys(stats)) stats[k] = settle(stats[k], G.statBase?.[k] ?? stats[k])

  return {
    polls,
    govPolls,
    blocBase: nextBase,
    blocs: moved.blocs,
    lastBlocAvg: moved.lastBlocAvg,
    stats,
    trust: settle(G.trust, G.trustBase ?? G.trust),
    partyMorale: settle(G.partyMorale ?? 60, G.moraleBase ?? 60)
  }
}
