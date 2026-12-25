// Rule-based government AI. No LLM, no runtime API — pure, deterministic-given-rng
// decision logic. The government scores several candidate actions against its
// actual situation each week (poll gap vs the player, trust, fiscal headroom, how
// fast the player is rising) and picks one weighted by fit, rather than always
// drawing uniformly from a flat random event table. This replaces "the government
// does a random thing" with "the government does the thing a real government in
// this position would plausibly reach for."
//
// playerPollTrend should be getDelta(G.history, 'polls', 4) computed by the caller
// (this module stays free of any history/engine-internal imports beyond plain G reads).

const clamp = (v, min, max) => Math.min(max, Math.max(min, v))

export function decideGovAction(G, playerPollTrend = 0, rng = Math.random) {
  const govPolls = G.govPolls ?? 40
  const polls = G.polls ?? 20
  const govTrust = G.govTrust ?? 55
  const headroom = G.economy?.headroom ?? 10
  const pollGap = govPolls - polls // negative = government losing ground to the player

  const candidates = [{ type: 'routine', weight: 1.0 }]

  // Giveaway: government is behind and still has fiscal room to spend its way
  // back into favour — the real-world pre-election-budget-splash pattern.
  if (pollGap < -3 && headroom > 4) {
    candidates.push({ type: 'giveaway', weight: 1.0 + clamp(-pollGap * 0.08, 0, 2.5) })
  }

  // Defensive reshuffle: trust has sunk badly enough that "fresh faces" becomes
  // the obvious move, independent of waiting for a scandal to force one.
  if (govTrust < 38) {
    candidates.push({ type: 'reshuffle', weight: 1.0 + clamp((38 - govTrust) * 0.05, 0, 2) })
  }

  // Attack: the opposition (player) is surging — government goes on the offensive
  // rather than just absorbing the hit passively.
  if (playerPollTrend > 1.2) {
    candidates.push({ type: 'attack', weight: 1.0 + clamp(playerPollTrend * 0.4, 0, 2.5) })
  }

  const total = candidates.reduce((sum, c) => sum + c.weight, 0)
  let r = rng() * total
  for (const c of candidates) {
    r -= c.weight
    if (r <= 0) return c.type
  }
  return 'routine'
}
