// Council elections each May: a third of the country votes, and first past the post
// exaggerates whoever is ahead.
const SEATS = 2400
const clamp = (v, min, max) => Math.min(max, Math.max(min, v))

export function localElections(G, rng = Math.random) {
  const main = G.govPolls
  const rest = Math.max(10, 100 - G.polls - main)
  // Voters like to kick whoever is in power, and ground organisation counts for more here.
  const organisation = 1 + ((G.partyMorale ?? 60) - 55) / 400
  const weights = {
    player: (G.polls * organisation * (G.inPower ? 0.82 : 1) * (0.92 + rng() * 0.16)) ** 2,
    main: (main * (G.inPower ? 1 : 0.82)) ** 2,
    others: (rest * 0.55) ** 2 + (rest * 0.45) ** 2
  }
  const total = weights.player + weights.main + weights.others
  const player = Math.round((weights.player / total) * SEATS)
  const change = player - (G.councillors ?? player)
  const councils = Math.round(clamp((player / SEATS - 0.25) * 1.6, 0, 0.85) * 130)
  return { player, change, councils, main: Math.round((weights.main / total) * SEATS), total: SEATS }
}

export function localCard(G, result) {
  const up = result.change >= 0
  const first = G.councillors == null
  const headline = first
    ? `You won ${result.player} of ${result.total} council seats and control ${result.councils} councils.`
    : `You ${up ? 'gained' : 'lost'} ${Math.abs(result.change)} council seats, holding ${result.player} of ${result.total} and controlling ${result.councils} councils.`
  const mood = first ? 0 : clamp(result.change / 60, -6, 6)
  const choice = (text, outcomeTxt, effect) => ({ text, outcomeTxt, outcome: 'neutral', effect })
  return {
    id: `local_${G.weeksElapsed}`,
    tag: 'Local elections',
    art: 'LOCAL ELECTIONS',
    title: up ? 'Your councillors are celebrating' : 'A bad night in the town halls',
    body: `${headline} The press are looking for a narrative.`,
    choices: [
      choice('Claim it as a mandate', up ? 'The numbers back you up.' : 'Nobody believes you.', { polls: up ? 0.8 : -0.8, partyMorale: mood, media: 1 }),
      choice('Be honest about what it means', 'Measured, and respected for it.', { trust: 1.5, partyMorale: mood * 0.7 }),
      choice('Order a review of the ground campaign', 'Dull work that pays off later.', { party: 2, partyMorale: mood * 0.5 })
    ]
  }
}
