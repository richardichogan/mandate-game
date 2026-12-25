// advanceTrends(G, milestones, usedIds, randomFn) -> { techSovereignty, geopoliticalRisk,
//   usedTrendIds, fired: milestone|null, economyDelta: {growth?}|null, pollsDelta, trustDelta }
// Pure function, called once per year at the year-rollover point in
// gameStore.advanceWeek()'s date-advance logic. Drifts techSovereignty/geopoliticalRisk
// ambiently every year, then rolls eligible unused milestones against probabilityPerYear,
// capping at one firing per year (highest-probability eligible pick if multiple roll true).

const clamp = (v, min, max) => Math.min(max, Math.max(min, v))

export function advanceTrends(G, milestones, usedIds, randomFn = Math.random) {
  const usedSet = new Set(usedIds ?? [])
  const year = G.date?.year ?? 2025

  // Ambient yearly drift, independent of any milestone firing.
  let techSovereignty = clamp((G.techSovereignty ?? 50) + (randomFn() * 2 - 1) * 1.5, 0, 100)
  let geopoliticalRisk = clamp((G.geopoliticalRisk ?? 30) + (randomFn() * 2 - 1) * 1.5, 0, 100)

  const eligible = (milestones ?? []).filter((m) => {
    if (usedSet.has(m.id)) return false
    if (year < m.minYear) return false
    if (typeof m.maxYear === 'number' && year > m.maxYear) return false
    return true
  })

  const rolled = eligible.filter((m) => randomFn() < (m.probabilityPerYear ?? 0))
  rolled.sort((a, b) => (b.probabilityPerYear ?? 0) - (a.probabilityPerYear ?? 0))
  const fired = rolled[0] ?? null

  let economyDelta = null
  let pollsDelta = 0
  let trustDelta = 0
  let newUsedIds = usedIds ?? []

  if (fired) {
    const eff = fired.effects ?? {}
    if (typeof eff.techSovereignty === 'number') {
      techSovereignty = clamp(techSovereignty + eff.techSovereignty, 0, 100)
    }
    if (typeof eff.geopoliticalRisk === 'number') {
      geopoliticalRisk = clamp(geopoliticalRisk + eff.geopoliticalRisk, 0, 100)
    }
    if (eff.economy && typeof eff.economy.growth === 'number') {
      economyDelta = { growth: eff.economy.growth }
    }
    if (typeof eff.polls === 'number') pollsDelta = eff.polls
    if (typeof eff.trust === 'number') trustDelta = eff.trust
    newUsedIds = [...new Set([...(usedIds ?? []), fired.id])]
  }

  return { techSovereignty, geopoliticalRisk, usedTrendIds: newUsedIds, fired, economyDelta, pollsDelta, trustDelta }
}
