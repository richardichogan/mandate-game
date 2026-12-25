// The people around you move with how you are doing.
const clamp = (v, min, max) => Math.min(max, Math.max(min, v))
const pull = (value, target, rate) => value + (clamp(target, 5, 95) - value) * rate

export function peopleWeek(G, security) {
  const stats = G.stats
  const targets = {
    chief_of_staff: 20 + security * 0.8,
    shadow_chancellor: 25 + stats.economics * 0.55,
    party_chair: G.partyMorale ?? 60,
    major_donor: 15 + G.polls * 1.1 + (G.ideology - 50) * 0.4 + (G.inPower ? 10 : 0),
    lead_journalist: 20 + stats.media * 0.3 + G.trust * 0.45,
    union_leader: 75 - G.ideology * 0.5 + (G.blocs.public_sector ?? 20) * 0.5
  }
  const relations = { ...G.relations }
  for (const [key, target] of Object.entries(targets)) relations[key] = pull(relations[key] ?? 50, target, 0.04)

  const shadowCabinet = (G.shadowCabinet ?? []).map((m) => {
    const delivery = G.govPerformance?.[m.areaId]
    const target = G.inPower
      ? 15 + m.mediaSkill * 0.25 + (delivery ?? 45) * 0.6
      : 22 + m.mediaSkill * 0.3 + G.polls * 0.4 + (G.policies[m.areaId] ? 10 : -6)
    return { ...m, approval: clamp(pull(m.approval, target, 0.04) + (Math.random() - 0.5) * 1.6, 5, 95) }
  })

  const scores = Object.values(G.govPerformance ?? {})
  const delivered = G.inPower && scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : 30
  const competence = pull(G.competence ?? 45, stats.economics * 0.45 + stats.party * 0.2 + delivered * 0.35, 0.03)

  // Rebels stay quiet while you are winning.
  const winning = G.polls - (G.pollBase ?? G.polls) >= 0 && G.polls >= G.govPolls - 4
  const rebels = (G.rebels ?? []).map((r) => ({ ...r, loyalty: clamp(r.loyalty + (winning ? 0.08 : G.inPower ? -0.3 : -0.18), 5, 95) }))

  return { relations, shadowCabinet, competence, rebels }
}

// What a decision does to the people who care about it.
export function reactions(G, effect = {}) {
  const relations = { ...G.relations }
  const nudge = (key, amount) => { if (amount) relations[key] = clamp((relations[key] ?? 50) + amount, 5, 95) }
  nudge('lead_journalist', (effect.trust ?? 0) * 0.8)
  nudge('party_chair', (effect.party ?? 0) * 0.8 + (effect.partyMorale ?? 0) * 0.5)
  nudge('shadow_chancellor', (effect.economics ?? 0) * 1.5)
  nudge('major_donor', (effect.blocs?.business ?? 0) * 0.8 + (effect.economics ?? 0) * 0.5)
  nudge('union_leader', (effect.blocs?.public_sector ?? 0) * 0.8 - (effect.blocs?.business ?? 0) * 0.3)
  nudge('chief_of_staff', (effect.polls ?? 0) * 0.8)
  return relations
}

// Weekly money and goodwill that depend on who is on your side.
export function supportIncome(G) {
  return Math.max(0, (G.relations?.major_donor ?? 40) - 35) * 140 + (G.councillors ?? 0) * 3
}

const NEW_FACES = [
  'Imogen Hart', 'Samuel Okoro', 'Niamh Doyle', 'Arjun Mehta', 'Freya Lindqvist', 'Callum Reeve', 'Zainab Qureshi',
  'Owen Pritchard', 'Maya Fairbanks', 'Joseph Adeyemi', 'Helen Strachan', 'Luca Moretti', 'Grace Whitmore', 'Idris Bell'
]
export function newMinister(cabinet, minister, rng = Math.random) {
  const taken = new Set(cabinet.map((m) => m.name))
  const free = NEW_FACES.filter((n) => !taken.has(n))
  return {
    ...minister,
    name: free[Math.floor(rng() * free.length)] ?? 'A new backbencher',
    mediaSkill: 40 + Math.floor(rng() * 35),
    loyalty: 55 + Math.floor(rng() * 30),
    approval: 48 + Math.floor(rng() * 10)
  }
}
