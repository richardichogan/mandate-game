// advancePolicyLifecycle(G) -> { policyLifecycle }
// Pure-ish function (uses Math.random for transition rolls, matching economy.js's
// convention of drawing entropy directly from Math.random inside otherwise-pure
// engine files rather than threading an rng through every call site).
import { POLICY_AREAS } from '../data/policies'

// Lifecycle stages: manifesto → drafted → tabled (≈ First+Second Reading) → committee (≈ Committee+Report Stage) → lords (≈ Lords stages, skipped for Money Bills per Parliament Act convention) → royal_assent → enacted
const STAGES = ['manifesto', 'drafted', 'tabled', 'committee', 'lords', 'royal_assent', 'enacted']

function lordsRiskFactor(lordsRisk) {
  if (lordsRisk === 'High') return 0.5
  if (lordsRisk === 'Medium') return 0.75
  return 1
}

function majorityFactor(commonsEffectiveSize, playerSeats) {
  if (!commonsEffectiveSize) return 1
  const majorityThreshold = commonsEffectiveSize / 2
  const ratio = playerSeats / majorityThreshold
  return Math.min(1.3, Math.max(0.4, ratio))
}

function rebelDragFactor(rebels) {
  if (!rebels || rebels.length === 0) return 1
  const avgLoyalty = rebels.reduce((sum, r) => sum + (r.loyalty ?? 50), 0) / rebels.length
  return Math.min(1.2, Math.max(0.6, avgLoyalty / 60))
}

export function advancePolicyLifecycle(G) {
  const lifecycle = { ...(G.policyLifecycle ?? {}) }
  const partnerSeats = (G.coalition?.partners ?? []).reduce((n, id) => n + (G.seatsActual?.[id] ?? 0), 0)
  const playerSeats = (G.seatsActual?.player ?? 0) + partnerSeats
  const majFactor = majorityFactor(G.commonsEffectiveSize, playerSeats)
  const rebelFactor = rebelDragFactor(G.rebels)

  for (const area of POLICY_AREAS) {
    const chosenStanceId = G.policies?.[area.id]
    if (!chosenStanceId) continue

    const govStance = (area.govStances ?? []).find((s) => s.id === chosenStanceId)
    const lordsRisk = govStance?.lordsRisk

    const current = lifecycle[area.id] ?? { status: 'manifesto', weeksInStatus: 0 }
    if (current.status === 'enacted' || current.status === 'stalled' || current.status === 'withdrawn') {
      lifecycle[area.id] = current
      continue
    }

    const baseProb = 0.12 * majFactor * rebelFactor
    const roll = Math.random()

    let nextStatus = current.status
    let weeksInStatus = current.weeksInStatus + 1

    if (current.status === 'lords') {
      const riskFactor = lordsRiskFactor(lordsRisk)
      const advanceProb = baseProb * riskFactor
      const stallProb = 0.012 * (1 / riskFactor)
      if (roll < advanceProb) {
        nextStatus = 'royal_assent'
        weeksInStatus = 0
      } else if (roll > 1 - stallProb) {
        nextStatus = 'stalled'
        weeksInStatus = 0
      }
    } else if (current.status === 'committee') {
      if (roll < baseProb) {
        // Skip lords stage entirely for Money Bills per Parliament Act convention
        nextStatus = govStance?.isMoneyBill ? 'royal_assent' : 'lords'
        weeksInStatus = 0
      } else if (roll > 0.995) {
        nextStatus = 'withdrawn'
        weeksInStatus = 0
      }
    } else {
      const idx = STAGES.indexOf(current.status)
      if (idx >= 0 && idx < STAGES.length - 1 && roll < baseProb) {
        nextStatus = STAGES[idx + 1]
        weeksInStatus = 0
      }
    }

    lifecycle[area.id] = { status: nextStatus, weeksInStatus }
  }

  return { policyLifecycle: lifecycle }
}
