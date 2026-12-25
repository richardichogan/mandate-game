// advanceEconomy(economy) -> economy
// Pure function. Applies one week of random drift to all five original indicators,
// plus four additional macro-economic indicators (Phase D §15): interestRate,
// tradeBalance, stockMarketIndex, bondYield. Same random-drift-with-clamp convention
// throughout. economy.sectors is static (set once in starts.js) and is read but
// never mutated here.
//
// Phase E adds three new transmitted indicators: gdp (£tn), employmentRate (%),
// welfareBill (£bn/yr), which drift based on economic fundamentals.

const clamp = (v, min, max) => Math.min(max, Math.max(min, v))
// Weekly pull back towards a long-run level. Without it sterling, inflation and spending all
// ran to their limits within about four years and stayed there.
const revert = (value, level, rate) => (level - value) * rate
const drift = (range) => (Math.random() * 2 - 1) * range

export const BOUNDS = {
  growth: [-2, 4],
  unemployment: [2, 10],
  inflation: [0.5, 8],
  debt: [60, 140],
  headroom: [-5, 30],
  interestRate: [0.1, 8],
  tradeBalance: [-120, 60],
  stockMarketIndex: [4000, 15000],
  bondYield: [0.5, 12],
  gdp: [1.5, 4],
  employmentRate: [68, 80],
  welfareBill: [180, 400],
  healthBudget: [140, 280],
  defenceBudget: [40, 100],
  brentCrude: [30, 150],
  wageGrowth: [0, 12],
  gbpIndex: [70, 130]
}

// Phase F1: Discrete MPC rate decision (replaces continuous drift entirely —
// interestRate must ONLY change here, at MPC weeks, never inside advanceEconomy).
// Pure function: weighs inflation vs the 2% target, growth, and a "business outlook"
// signal (recent FTSE/stock-market trend, passed in by the caller since the MPC
// reads market sentiment as one input to its decision, not just raw GDP growth).
// outlookTrend is a small signed number (e.g. % change in the index over the last
// MPC cycle) — positive = business optimism gives the Committee room to tighten
// without choking growth; negative = the Committee turns more cautious about hiking
// (or more willing to cut) even with inflation still somewhat elevated, mirroring
// the real MPC's dual mandate of price stability AND growth/employment.
export function decideRateMove(economy, outlookTrend = 0) {
  const inflation = economy.inflation ?? 2.5
  const growth = economy.growth ?? 1.0
  const inflationGap = inflation - 2 // distance from the 2% target
  const outlook = clamp(outlookTrend, -5, 5) // bounded so one wild week can't dominate

  // Net hawkish/dovish pressure: inflation above target pushes toward hiking,
  // weak growth or a souring business outlook pushes toward cutting.
  const pressure = inflationGap * 0.6 + (growth - 1) * 0.3 - outlook * 0.15

  if (pressure > 2) return 0.5 // overheating + confident outlook: decisive hike
  if (pressure > 0.6) return 0.25 // standard hike
  if (pressure < -2) return -0.5 // growth/outlook scare: decisive cut
  if (pressure < -0.6) return -0.25 // standard cut
  return 0 // hold — most meetings, in reality, are holds
}

export function advanceEconomy(economy) {
  const growth = clamp(economy.growth + drift(0.15) + revert(economy.growth, 1.2, 0.02), -2, 4)
  const oldUnemployment = economy.unemployment
  const unemployment = clamp(economy.unemployment + drift(0.10) + revert(economy.unemployment, 4.5, 0.01), 2, 10)
  // Inflationary pressures, tracked explicitly rather than folded into one opaque
  // drift number — each term is a named, real driver, summed to produce the headline
  // CPI figure. Exposed in the return value (inflationPressures) so the UI can show
  // a breakdown of what's actually pushing inflation up or down, not just the result.

  // 1. Monetary policy: a restrictive Bank Rate (above the ~2.5% neutral rate) pulls
  // inflation down over time; a loose rate lets it drift up. Small coefficient since
  // this is a slow, lagged real-world effect.
  const neutralRate = 2.5
  const policyPressure = -((economy.interestRate ?? 4.5) - neutralRate) * 0.012

  // 2. Energy: Brent crude ($/barrel) — genuinely volatile (OPEC decisions, Middle
  // East/Russia geopolitics, demand shocks), higher weekly noise reflects that.
  // Elevated oil prices pass through to CPI with a short lag.
  const brentCrude = clamp((economy.brentCrude ?? 78) + drift(2.2) + revert(economy.brentCrude ?? 78, 78, 0.02), 30, 150)
  const energyPressure = Math.max(0, brentCrude - 85) * 0.0025

  // 3. Wages: a tight labour market (low unemployment) pushes wage growth up; wage
  // growth above ~3%/yr (above trend productivity growth) feeds a wage-price spiral.
  const wageGrowth = clamp(
    (economy.wageGrowth ?? 4.0) - (unemployment - oldUnemployment) * 1.2 + drift(0.08) + revert(economy.wageGrowth ?? 4, 3.5, 0.02),
    0,
    12
  )
  const wagePressure = Math.max(0, wageGrowth - 3) * 0.01

  // 4. Currency/imports: sterling weakens when fiscal credibility wobbles (rising
  // debt, gilt yields running ahead of the policy rate signalling investor unease).
  // A weaker pound raises import costs, which passes through to inflation.
  const yieldGap = (economy.bondYield ?? 4.0) - (economy.interestRate ?? 4.5)
  const gbpIndex = clamp(
    (economy.gbpIndex ?? 100) - Math.max(0, (economy.debt ?? 95) - 100) * 0.015 - Math.max(0, yieldGap) * 0.4 + drift(0.45) + revert(economy.gbpIndex ?? 100, 100, 0.05),
    70,
    130
  )
  const currencyPressure = Math.max(0, 100 - gbpIndex) * 0.003

  const inflationPressures = { policy: policyPressure, energy: energyPressure, wages: wagePressure, currency: currencyPressure }
  const inflation = clamp(
    economy.inflation + drift(0.08) + policyPressure + energyPressure + wagePressure + currencyPressure + revert(economy.inflation, 2.2, 0.02),
    0.5,
    8
  )

  const debtDrift = drift(0.05)
  const debt = clamp(economy.debt + debtDrift, 60, 140)
  // Headroom drifts inversely to the direction debt is moving.
  const headroom = clamp(economy.headroom - debtDrift * 2, -5, 30)

  // Interest rate (BoE base rate): Phase F1 — the Bank Rate ONLY moves via the
  // discrete decideRateMove() decision at MPC weeks (gameStore.js), reflecting the
  // real 8-meetings-a-year cadence. No drift happens here between meetings; the
  // rate simply holds at whatever it was last set to.
  const interestRate = economy.interestRate ?? 4.5

  // Trade balance (£bn/year, can be negative = deficit). Drifts loosely around a
  // sector-weighted baseline — a services/finance-heavy economy (the UK-ish norm)
  // tends to run a goods deficit offset partly by services surplus, so the noise
  // is centred slightly negative and scaled down when manufacturing share is higher.
  const manufacturingShare = economy.sectors?.manufacturing ?? 10
  const tradeBalance = clamp(
    (economy.tradeBalance ?? -20) + drift(3 - manufacturingShare * 0.05),
    -120,
    60
  )

  // FTSE 100 (field name stockMarketIndex kept for backward-compat with history/save
  // shape; UI labels it "FTSE 100"). Modelled at real index scale (~8000+), so drift
  // is percentage-based rather than fixed-point — a fixed +/-1.5 swing meant something
  // at a toy 100-point baseline but is meaningless noise at 8000+.
  const growthSentiment = (growth - 1) * 0.002
  const stockMarketIndex = clamp(
    (economy.stockMarketIndex ?? 8200) * (1 + drift(0.006) + growthSentiment * 0.4),
    4000,
    15000
  )

  // Bond yield (UK 10-year gilt, %): unlike the Bank Rate, gilts trade continuously
  // and react every week to (a) inflation expectations, (b) a gentle pull toward
  // wherever the Bank Rate currently sits (the yield curve normalising over time,
  // not copying same-week rate-decision deltas — those are rare discrete events
  // now), and (c) a "bond vigilante" premium when debt is high and rising.
  const inflationExpectation = Math.max(0, inflation - 2) * 0.03
  const pullToPolicyRate = (interestRate - (economy.bondYield ?? 4.0)) * 0.05
  const debtPremium = debt > 100 && debtDrift > 0 ? (debt - 100) * 0.01 + debtDrift * 0.5 : 0
  const bondYield = clamp(
    (economy.bondYield ?? 4.0) + drift(0.08) + inflationExpectation + pullToPolicyRate + debtPremium,
    0.5,
    12
  )

  // GDP (£tn): grows weekly by annualised growth spread over 52 weeks.
  const gdp = clamp((economy.gdp ?? 2.3) * (1 + (growth / 100) / 48), 1.5, 4.0)

  // Employment rate (%): moves inversely to the unemployment change this tick.
  const employmentRate = clamp(
    (economy.employmentRate ?? 75.5) - (unemployment - oldUnemployment) * 1.4,
    68,
    80
  )

  // Welfare bill (£bn/yr): rises with unemployment, inflation-driven uprating
  // (state pension/benefits triple-lock-style annual uprating tracks inflation).
  const welfareBill = clamp(
    (economy.welfareBill ?? 250) + (unemployment - oldUnemployment) * 8 + Math.max(0, inflation - 2) * 0.05,
    180,
    400
  )

  // NHS/health budget (£bn/yr): real UK day-to-day health spend is structurally
  // upward-only — ageing population + inflation-linked staff/drug costs mean it
  // almost never falls in cash terms, only the rate of real-terms growth varies.
  const healthBudget = clamp(
    (economy.healthBudget ?? 190) + Math.max(0, inflation - 2) * 0.04 + drift(0.4) + 0.15,
    140,
    280
  )

  // Defence budget (£bn/yr): slow autonomous upward creep reflecting sustained
  // pressure toward the NATO 2%+ GDP commitment, independent of any single event.
  const defenceBudget = clamp(
    (economy.defenceBudget ?? 56) + drift(0.25) + 0.08,
    40,
    100
  )

  return {
    ...economy,
    growth,
    unemployment,
    inflation,
    debt,
    headroom,
    interestRate,
    tradeBalance,
    stockMarketIndex,
    bondYield,
    gdp,
    employmentRate,
    welfareBill,
    healthBudget,
    defenceBudget,
    brentCrude,
    wageGrowth,
    gbpIndex,
    inflationPressures
  }
}
