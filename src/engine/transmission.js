// transmission.js — Phase E2: Economic transmission chains
// Pure function. Models small, bounded weekly knock-on effects between economic indicators.
// applyTransmission(economy, prevEconomy, opts={}) -> { economy, blocDeltas, trustDelta }
// opts.applyHeadroomDrain (boolean, default true): if false, skips the debt-servicing headroom drain
// (Phase F1 Budget weeks gate this separately in gameStore.js).

import { BOUNDS } from './economy.js'

const clamp = (v, min, max) => Math.min(max, Math.max(min, v))

export function applyTransmission(economy, prevEconomy, opts = {}) {
  const prevEcon = prevEconomy ?? {}
  const applyHeadroomDrain = opts.applyHeadroomDrain !== false
  let e = { ...economy }

  // REMOVED: Phase F1 discrete MPC-week rate decisions now replace the continuous drift.
  // The bondYield still drifts continuously (market-driven), but interestRate only moves
  // at MPC weeks via decideRateMove() in gameStore.js. The gilt→rate level-seeking below
  // is also removed to avoid continuous creep.
  // (bondYield market dynamics continue to influence future rates, but NOT THIS TICK.)

  // Rates → households: interestRate above ~4 raises mortgage costs.
  const blocDeltas = {}
  let trustDelta = 0
  if (e.interestRate > 4) {
    const ratesExcess = e.interestRate - 4
    blocDeltas.homeowners = -(ratesExcess * 0.3)
    blocDeltas.renters = -(ratesExcess * 0.2)
    trustDelta -= ratesExcess * 0.05
  }

  // Debt servicing → headroom. Phase F1: only apply this discrete drain at Budget weeks.
  // The caller (gameStore.js) gates this via opts.applyHeadroomDrain = false on non-Budget weeks.
  if (applyHeadroomDrain) {
    e.headroom = clamp(
      e.headroom - Math.max(0, e.bondYield - 3) * e.debt * 0.0004,
      ...BOUNDS.headroom
    )
  }

  // Welfare bill: rises with inflation, falls with growth.
  e.welfareBill = clamp(
    (e.welfareBill ?? 250) + Math.max(0, e.inflation - 2) * 0.8 - Math.max(0, e.growth - 1) * 0.5,
    ...BOUNDS.welfareBill
  )

  // Inflation → trust.
  trustDelta -= Math.max(0, e.inflation - 4) * 0.05

  return { economy: e, blocDeltas, trustDelta }
}
