// Pure helpers for making PMQ topic selection and framing reflect the
// current game state, rather than picking a session purely at random.
// No React/Zustand imports — keeps this testable in isolation.

const clamp = (v, min, max) => Math.max(min, Math.min(max, v))

// govPerformance[area] is a 0-100 delivery score; below 40 is "bad" per the
// existing poll-drag logic in engine/polling.js. We treat lower delivery as
// more newsworthy for the opposition to press on.
function deliveryBadness(delivery) {
  if (typeof delivery !== 'number') return 10 // unknown/no data: modest baseline
  return clamp((50 - delivery) / 50, 0, 1) * 10
}

// Scores how "newsworthy" a single PMQ topic is right now, based on G.
// Higher score = more relevant to raise today. Each topic maps to 0-10ish scale.
function scoreTopic(G, topicId) {
  const economy = G?.economy ?? {}
  const govPerformance = G?.govPerformance ?? {}
  const govTrust = G?.govTrust ?? 50
  const geopoliticalRisk = G?.geopoliticalRisk ?? 30
  const localGovControl = G?.localGovControl ?? 50
  const devolvedAlignment = G?.devolvedAlignment ?? {}
  const avgDevolvedAlignment = (() => {
    const vals = Object.values(devolvedAlignment)
    if (vals.length === 0) return 70
    return vals.reduce((a, b) => a + b, 0) / vals.length
  })()

  switch (topicId) {
    case 'pmq_cost_of_living': {
      const inflationScore = clamp((economy.inflation ?? 2) - 2, 0, 8) * 1.2
      const rateScore = clamp((economy.interestRate ?? 4) - 3, 0, 6)
      return inflationScore + rateScore
    }
    case 'pmq_nhs_waiting_lists': {
      const trustScore = clamp((55 - govTrust) / 10, 0, 5)
      return deliveryBadness(govPerformance.health) + trustScore
    }
    case 'pmq_immigration_asylum': {
      // No strong numeric driver — modest baseline so data-driven topics win
      // when something is actually moving, with a small bump from geopolitical risk.
      return 3 + clamp((geopoliticalRisk - 30) / 20, 0, 2)
    }
    case 'pmq_taxation': {
      const debtScore = clamp(((economy.debt ?? 90) - 90) / 5, 0, 5)
      const headroomScore = clamp((10 - (economy.headroom ?? 10)) / 2, 0, 4)
      const rateScore = clamp((economy.interestRate ?? 4) - 3, 0, 3)
      return debtScore + headroomScore + rateScore
    }
    case 'pmq_housing_crisis': {
      const rateScore = clamp((economy.interestRate ?? 4) - 3, 0, 4)
      return deliveryBadness(govPerformance.housing) + rateScore
    }
    case 'pmq_school_funding':
      return deliveryBadness(govPerformance.education)
    case 'pmq_defence_foreign_policy':
      return clamp((geopoliticalRisk - 30) / 4, 0, 10)
    case 'pmq_crime_policing':
      return deliveryBadness(govPerformance.justice)
    case 'pmq_energy_net_zero': {
      const tradeScore = clamp((-(economy.tradeBalance ?? -20) - 20) / 8, 0, 3)
      const techScore = clamp((50 - (G?.techSovereignty ?? 50)) / 10, 0, 2)
      return deliveryBadness(govPerformance.climate) + tradeScore + techScore
    }
    case 'pmq_welfare_reform': {
      const unemploymentScore = clamp((economy.unemployment ?? 4.5) - 4, 0, 6) * 1.2
      return deliveryBadness(govPerformance.welfare) + unemploymentScore
    }
    case 'pmq_devolution':
      return clamp((70 - avgDevolvedAlignment) / 8, 0, 10)
    case 'pmq_transport_infrastructure':
      return deliveryBadness(govPerformance.transport)
    case 'pmq_social_care':
      // No dedicated policy area; mapped to welfare delivery per spec.
      return deliveryBadness(govPerformance.welfare) * 0.8
    case 'pmq_local_government_funding':
      return clamp((50 - localGovControl) / 5, 0, 10)
    case 'pmq_economy_growth': {
      const growthScore = clamp((1.5 - (economy.growth ?? 1.5)) / 0.3, 0, 5)
      const unemploymentScore = clamp((economy.unemployment ?? 4.5) - 4, 0, 4)
      const marketScore = clamp((100 - (economy.stockMarketIndex ?? 100)) / 10, 0, 3)
      return growthScore + unemploymentScore + marketScore
    }
    default:
      return 3
  }
}

// Maps each of the 15 PMQ sessions to a relevance score given current G.
// Returns a plain object: { [sessionId]: score }.
export function scoreTopicRelevance(G, sessions) {
  const scores = {}
  for (const session of sessions ?? []) {
    scores[session.id] = scoreTopic(G, session.id)
  }
  return scores
}

// Builds a short, factual one-sentence opening line citing real current
// numbers relevant to the topic, used to make PMQ context dynamic.
export function buildDynamicContext(G, topicId) {
  const economy = G?.economy ?? {}
  const govPerformance = G?.govPerformance ?? {}

  const fmtPct = (v, digits = 1) => (typeof v === 'number' ? v.toFixed(digits) : 'n/a')

  switch (topicId) {
    case 'pmq_cost_of_living':
      return `With inflation at ${fmtPct(economy.inflation)}% and the Bank Rate at ${fmtPct(economy.interestRate, 2)}%, pressure on household budgets is the story of the week.`
    case 'pmq_nhs_waiting_lists':
      return `NHS delivery is tracking at ${Math.round(govPerformance.health ?? 50)}/100, keeping waiting lists firmly in the headlines.`
    case 'pmq_immigration_asylum':
      return 'The asylum backlog and Channel crossings remain a live flashpoint at the dispatch box.'
    case 'pmq_taxation':
      return `With public debt at ${fmtPct(economy.debt, 0)}% of GDP and fiscal headroom down to £${fmtPct(economy.headroom, 1)}bn, tax choices are under fresh scrutiny.`
    case 'pmq_housing_crisis':
      return `Housing delivery sits at ${Math.round(govPerformance.housing ?? 50)}/100, while a Bank Rate of ${fmtPct(economy.interestRate, 2)}% keeps mortgage costs high.`
    case 'pmq_school_funding':
      return `Education delivery is running at ${Math.round(govPerformance.education ?? 50)}/100, fuelling questions over school funding.`
    case 'pmq_defence_foreign_policy':
      return `With geopolitical risk reading ${Math.round(G?.geopoliticalRisk ?? 30)}/100, defence and foreign policy are firmly on the agenda.`
    case 'pmq_crime_policing':
      return `Justice system delivery stands at ${Math.round(govPerformance.justice ?? 50)}/100, sharpening questions over crime and policing.`
    case 'pmq_energy_net_zero':
      return `Climate delivery is at ${Math.round(govPerformance.climate ?? 50)}/100, with the trade balance at £${fmtPct(economy.tradeBalance, 0)}bn keeping energy costs in focus.`
    case 'pmq_welfare_reform':
      return `Unemployment stands at ${fmtPct(economy.unemployment)}%, with welfare delivery at ${Math.round(govPerformance.welfare ?? 50)}/100.`
    case 'pmq_devolution':
      return 'Relations with the devolved administrations remain strained, keeping the future of the union in question.'
    case 'pmq_transport_infrastructure':
      return `Transport delivery is running at ${Math.round(govPerformance.transport ?? 50)}/100, with strikes and delays still biting.`
    case 'pmq_social_care':
      return `With welfare delivery at ${Math.round(govPerformance.welfare ?? 50)}/100, social care for an ageing population remains under pressure.`
    case 'pmq_local_government_funding':
      return `Local government control is reading ${Math.round(G?.localGovControl ?? 50)}/100, as councils warn of funding shortfalls.`
    case 'pmq_economy_growth':
      return `Growth is running at ${fmtPct(economy.growth)}% with unemployment at ${fmtPct(economy.unemployment)}%, keeping the productivity debate alive.`
    default:
      return ''
  }
}

// Weighted random pick among candidate sessions, biased toward higher
// relevance scores while still allowing variety (not strictly top-pick).
export function pickWeightedByRelevance(sessions, scores) {
  if (!sessions || sessions.length === 0) return null
  if (sessions.length === 1) return sessions[0]

  // Add a floor so even low-scoring topics retain a real chance of being picked.
  const weights = sessions.map((s) => (scores[s.id] ?? 0) + 1)
  const total = weights.reduce((a, b) => a + b, 0)
  let r = Math.random() * total
  for (let i = 0; i < sessions.length; i++) {
    r -= weights[i]
    if (r <= 0) return sessions[i]
  }
  return sessions[sessions.length - 1]
}
