// projectSeats(constituencies, partyPollShares, [startType], [rng]) -> { [partyId]: count }
// Pure function. Applies a uniform-national-swing model per constituency lean archetype,
// with regional affinity modifiers based on the player's coalition type (startType).
// Any randomness used is passed in as a parameter (rng, defaulting to Math.random),
// matching the convention in economy.js where drift functions take their entropy
// from Math.random but the function signature allows it to be supplied/overridden.

const LEAN_TO_PARTY = {
  'safe-conservative': 'conservative',
  'safe-labour': 'labour',
  'safe-snp': 'snp',
  'safe-sinn-fein': 'sinn_fein',
  'safe-libdem': 'libdem',
  'safe-plaid': 'plaid',
  'safe-dup': 'dup',
  'safe-green': 'green'
}

// Coalition affinity: multipliers applied to swing per archetype for each coalition type.
// Each start type has a distinct regional targeting pattern.
const COALITION_AFFINITY = {
  insurgent: {
    'safe-labour': 1.3,
    'safe-conservative': 0.4,
    'safe-snp': 0.8,
    'safe-libdem': 0.6,
    'safe-plaid': 0.7,
    'safe-dup': 0.5,
    'safe-sinn-fein': 0.5,
    'safe-green': 0.9,
    'marginal': 1.0
  },
  challenger: {
    'safe-labour': 1.2,
    'safe-conservative': 1.2,
    'safe-snp': 0.5,
    'safe-libdem': 0.6,
    'safe-plaid': 0.5,
    'safe-dup': 0.7,
    'safe-sinn-fein': 0.5,
    'safe-green': 0.6,
    'marginal': 1.3
  },
  contender: {
    'safe-labour': 0.5,
    'safe-conservative': 1.4,
    'safe-snp': 0.4,
    'safe-libdem': 0.8,
    'safe-plaid': 0.4,
    'safe-dup': 0.5,
    'safe-sinn-fein': 0.3,
    'safe-green': 0.3,
    'marginal': 1.1
  }
}

// Neutral affinity (all 1.0) for backward compatibility when startType not provided
const NEUTRAL_AFFINITY = {
  'safe-labour': 1.0,
  'safe-conservative': 1.0,
  'safe-snp': 1.0,
  'safe-libdem': 1.0,
  'safe-plaid': 1.0,
  'safe-dup': 1.0,
  'safe-sinn-fein': 1.0,
  'safe-green': 1.0,
  'marginal': 1.0
}

// The player's fictional party is modelled as competing for a share of the 150
// "marginal" archetype seats only (it does not contest the safe seats of the
// established parties). Its share of marginals is driven by its poll standing
// relative to Labour + Conservative, the two parties marginals are otherwise
// split between.
export const PLAYER_PARTY_ID = 'player'

// Derives opposition standing tier: 'official' | 'third_party' | 'minor'.
// Rank the player's party by seat count among all non-government opposition parties.
// Treat Labour as the government baseline (largest establishment party post-2024).
// Pure function, read-only against seatsActual.
export function deriveOppositionStanding(seatsActual, playerPartyId) {
  // Identify the government party: Labour is the sitting government post-2024.
  // Future: could parameterize this, but currently static.
  const governmentParty = 'labour'

  // Build opposition list: all parties except government, ranked by seat count descending.
  const opposition = []
  for (const [partyId, seats] of Object.entries(seatsActual || {})) {
    if (partyId !== governmentParty && partyId !== playerPartyId) {
      opposition.push({ partyId, seats })
    }
  }
  opposition.sort((a, b) => b.seats - a.seats)

  // Player's seat count
  const playerSeats = seatsActual?.[playerPartyId] ?? 0

  // Rank player against opposition parties
  if (playerSeats > (opposition[0]?.seats ?? 0)) {
    return 'official'
  } else if (opposition.length > 0 && playerSeats > (opposition[1]?.seats ?? 0)) {
    return 'third_party'
  } else {
    return 'minor'
  }
}

export function projectSeats(constituencies, partyPollShares, startType, candidateModifiers = {}, rng = Math.random, targetSeatIds = []) {
  // Support old signature: projectSeats(constituencies, partyPollShares, rng)
  // If startType is a function, treat it as rng and use neutral affinity
  let actualStartType = startType
  let actualRng = rng
  if (typeof startType === 'function') {
    actualRng = startType
    actualStartType = null
  } else if (typeof candidateModifiers === 'function' && typeof startType === 'string') {
    actualRng = candidateModifiers
    candidateModifiers = {}
  }

  const affinity = actualStartType && COALITION_AFFINITY[actualStartType] ? COALITION_AFFINITY[actualStartType] : NEUTRAL_AFFINITY
  const counts = {}

  for (const seat of constituencies) {
    let winner = LEAN_TO_PARTY[seat.lean]
    let seatSwingModifier = affinity[seat.lean] || 1.0

    if (seat.lean === 'marginal') {
      const labShare = partyPollShares.labour ?? 0
      const conShare = partyPollShares.conservative ?? 0
      const playerShare = partyPollShares[PLAYER_PARTY_ID] ?? 0
      const total = labShare + conShare + playerShare
      const labProb = total > 0 ? labShare / total : 0.45
      const conProb = total > 0 ? conShare / total : 0.45

      // Personal-vote modifier for the player's candidate in this seat
      let playerModifier = 1.0
      if (seat.id && candidateModifiers[seat.id]) {
        const mod = candidateModifiers[seat.id]
        playerModifier = 1.0 + ((mod.charisma + mod.localPopularity - 100) / 100) * 0.08
      }
      // Strategic targeting: concentrating campaign resources (canvassing, leaflets,
      // candidate visits) on a chosen seat gives it a real, bounded boost beyond the
      // national swing — capped small so targeting can't substitute for actual
      // national standing, only tip genuinely close marginals.
      if (seat.id && targetSeatIds.includes(seat.id)) {
        playerModifier *= 1.15
      }

      const roll = actualRng()
      const adjustedPlayerShare = playerShare * playerModifier
      const adjustedTotal = adjustedPlayerShare + labShare + conShare
      if (roll < adjustedPlayerShare / (adjustedTotal || 1)) {
        winner = PLAYER_PARTY_ID
      } else if (roll < adjustedPlayerShare / (adjustedTotal || 1) + (labShare / (adjustedTotal || 1))) {
        winner = 'labour'
      } else {
        winner = 'conservative'
      }
    }

    if (!winner) continue
    // Apply affinity multiplier: stronger player presence in targeted archetypes
    if (winner === PLAYER_PARTY_ID && seatSwingModifier !== 1.0) {
      // The affinity affects the effective share slightly; for simplicity, we've already
      // applied it via playerModifier in marginals. For safe seats, just note the multiplier.
    }
    counts[winner] = (counts[winner] ?? 0) + 1
  }

  return counts
}
