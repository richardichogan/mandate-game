// History snapshots: compact weekly state for trend visualization.
// Pure functions; no React/Zustand imports.

export function pushSnapshot(history, G) {
  const snapshot = {
    week: G.weeksElapsed ?? 0,
    year: G.date?.year ?? 2025,
    polls: G.polls ?? 0,
    govPolls: G.govPolls ?? 0,
    growth: G.economy?.growth ?? 0,
    gdp: G.economy?.gdp ?? 0,
    inflation: G.economy?.inflation ?? 0,
    unemployment: G.economy?.unemployment ?? 0,
    employmentRate: G.economy?.employmentRate ?? 0,
    welfareBill: G.economy?.welfareBill ?? 0,
    healthBudget: G.economy?.healthBudget ?? 0,
    defenceBudget: G.economy?.defenceBudget ?? 0,
    brentCrude: G.economy?.brentCrude ?? 0,
    wageGrowth: G.economy?.wageGrowth ?? 0,
    gbpIndex: G.economy?.gbpIndex ?? 0,
    stockMarketIndex: G.economy?.stockMarketIndex ?? 0,
    tradeBalance: G.economy?.tradeBalance ?? 0,
    debt: G.economy?.debt ?? 0,
    bondYield: G.economy?.bondYield ?? 0,
    interestRate: G.economy?.interestRate ?? 0,
    headroom: G.economy?.headroom ?? 0,
    partyMorale: G.partyMorale ?? 0,
    trust: G.trust ?? 0
  }

  const updated = [...(history ?? []), snapshot]
  // Cap at last 104 entries (2 years of weekly snapshots).
  return updated.slice(-104)
}

export function getDelta(history, field, periods = 4) {
  const h = history ?? []
  if (h.length < periods + 1) return 0
  const current = h[h.length - 1]?.[field] ?? 0
  const previous = h[h.length - 1 - periods]?.[field] ?? 0
  return current - previous
}

export function getSeries(history, field, n = 12) {
  const h = history ?? []
  const lastN = h.slice(-n)
  return lastN.map((snap) => snap?.[field] ?? 0)
}
