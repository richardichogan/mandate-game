// applyWeeklyPlan(G, plan, budget, mediaHistory) -> Partial<G>
// Pure function. No React/Zustand imports.
// plan: { media, ground, party, fundraising } percentages summing to 100.
// budget: cash committed this week (caller pre-clamps to <= G.funds).

const clamp = (v, min, max) => Math.min(max, Math.max(min, v))

export const TRADEOFF_THRESHOLD = 60

export function applyWeeklyPlan(G, plan, budget, mediaHistory, mediaChannelMix) {
  const out = {}
  const safeBudget = Math.max(0, budget || 0)
  const safePlan = plan || { media: 25, ground: 25, party: 25, fundraising: 25 }
  const safeMix = mediaChannelMix || { social: 34, print: 33, broadcast: 33 }

  // Deduct budget from funds (defensive floor at 0).
  out.funds = Math.max(0, (G.funds ?? 0) - safeBudget)

  const mediaPct = safePlan.media ?? 0
  const groundPct = safePlan.ground ?? 0
  const partyPct = safePlan.party ?? 0
  const fundraisingPct = safePlan.fundraising ?? 0

  // Scale factor: budget size matters but with diminishing per-pound returns.
  const budgetScale = Math.sqrt(safeBudget / 10000 + 1) - 1 // ~0 at low budget, grows sub-linearly

  // Media saturation / diminishing returns.
  const history = mediaHistory?.recent ?? G.mediaHistory?.recent ?? []
  const recentAvgMediaShare = history.length ? history.reduce((a, b) => a + b, 0) / history.length : 0
  const baseMediaGain = (mediaPct / 100) * (0.5 + budgetScale)
  const effectiveMediaGain = baseMediaGain * (50 / (50 + recentAvgMediaShare))

  // Split the overall media gain across social/print/broadcast, each with distinct
  // dynamics: social is cheap and fast but volatile (carries gaffe risk if it
  // dominates the mix); print builds durable trust more than raw polling; broadcast
  // is the steadiest, reaching all blocs evenly but contributing least per point of
  // gain (it's the most expensive channel in reality — TV airtime isn't cheap).
  const socialShare = (safeMix.social ?? 34) / 100
  const printShare = (safeMix.print ?? 33) / 100
  const broadcastShare = (safeMix.broadcast ?? 33) / 100
  const socialGain = effectiveMediaGain * socialShare
  const printGain = effectiveMediaGain * printShare
  const broadcastGain = effectiveMediaGain * broadcastShare

  let pollsDelta = socialGain * 1.0 + printGain * 0.5 + broadcastGain * 0.6
  let mediaStatDelta = socialGain * 2.2 + printGain * 1.6 + broadcastGain * 1.8
  let trustDelta = printGain * 0.8 + broadcastGain * 0.4 - socialGain * 0.1
  let charismaDelta = 0
  let partyMoraleDelta = 0
  let partyStatDelta = 0
  let fundsReturn = 0

  // Social media backfire risk: if social dominates the mix (>60%) there's a small
  // chance per week of a viral-gaffe-style backfire, mirroring how a social-first
  // strategy with no print/broadcast moderation is genuinely riskier in reality.
  if (socialShare > 0.6 && Math.random() < 0.06) {
    pollsDelta -= 0.5
    trustDelta -= 1.5
  }

  // Ground campaign -> trust/charisma.
  const groundGain = (groundPct / 100) * (0.5 + budgetScale)
  trustDelta += groundGain * 1.2
  charismaDelta += groundGain * 1.0

  // Party management -> partyMorale + party stat.
  const partyGain = (partyPct / 100) * (0.5 + budgetScale)
  partyMoraleDelta += partyGain * 2.5
  partyStatDelta += partyGain * 1.5

  // Fundraising -> funds return.
  const fundraisingGain = (fundraisingPct / 100) * (0.5 + budgetScale)
  fundsReturn += fundraisingGain * (safeBudget * 0.3 + 5000)

  // Equal-and-opposite tradeoffs above the threshold.
  if (mediaPct > TRADEOFF_THRESHOLD) {
    trustDelta -= (mediaPct - TRADEOFF_THRESHOLD) * 0.05
  }
  if (groundPct > TRADEOFF_THRESHOLD) {
    mediaStatDelta -= (groundPct - TRADEOFF_THRESHOLD) * 0.05
  }
  if (fundraisingPct > TRADEOFF_THRESHOLD) {
    partyMoraleDelta -= (fundraisingPct - TRADEOFF_THRESHOLD) * 0.08
  }
  if (partyPct > TRADEOFF_THRESHOLD) {
    pollsDelta -= (partyPct - TRADEOFF_THRESHOLD) * 0.03
  }

  // A week of campaigning is a nudge, and a smaller one the higher you already are.
  const room = (value, ceiling) => clamp((ceiling - value) / 25, 0.1, 1)
  out.polls = clamp((G.polls ?? 0) + (pollsDelta > 0 ? pollsDelta * 0.5 * room(G.polls ?? 0, 46) : pollsDelta), 3, 55)
  out.trust = clamp((G.trust ?? 0) + (trustDelta > 0 ? trustDelta * 0.5 * room(G.trust ?? 0, 85) : trustDelta), 5, 95)
  out.partyMorale = clamp((G.partyMorale ?? 60) + (partyMoraleDelta > 0 ? partyMoraleDelta * 0.35 * room(G.partyMorale ?? 60, 85) : partyMoraleDelta), 5, 95)
  out.funds = Math.max(0, out.funds + fundsReturn)

  const statDelta = {}
  if (mediaStatDelta !== 0) statDelta.media = clamp((G.stats?.media ?? 50) + mediaStatDelta, 5, 95)
  if (charismaDelta !== 0) statDelta.charisma = clamp((G.stats?.charisma ?? 50) + charismaDelta, 5, 95)
  if (partyStatDelta !== 0) statDelta.party = clamp((G.stats?.party ?? 50) + partyStatDelta, 5, 95)
  if (Object.keys(statDelta).length > 0) {
    out.stats = { ...G.stats, ...statDelta }
  }

  // Media saturation tracking: roll mediaPct into a 4-week window.
  const newRecent = [...history, mediaPct].slice(-4)
  out.mediaHistory = { recent: newRecent }
  out.lastMediaShare = mediaPct

  return out
}
