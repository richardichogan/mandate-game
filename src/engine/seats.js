// First-past-the-post across 650 seats. Every seat has a local starting profile; national
// support swings each party's local vote up or down, and the biggest share wins the seat.
// Pure functions: no randomness, so a seat only changes hands because something moved.
import { CONSTITUENCIES } from '../data/constituencies'

export const PLAYER_PARTY_ID = 'player'
export const TOTAL_SEATS = 650

// Local strength of each party by type of seat, and the national shares those profiles assume.
const PROFILE = {
  con: { conservative: 48, labour: 28, libdem: 14, green: 6 },
  lab: { labour: 50, conservative: 24, libdem: 9, green: 9 },
  swing: { conservative: 39, labour: 39, libdem: 10, green: 6 },
  ld: { libdem: 46, conservative: 32, labour: 13, green: 5 },
  snp: { snp: 44, labour: 30, conservative: 14, libdem: 8 },
  plaid: { plaid: 40, labour: 26, conservative: 20, libdem: 6 },
  green: { green: 42, labour: 34, conservative: 10, libdem: 6 }
}
const REFERENCE = { conservative: 36, labour: 36, libdem: 11, green: 6, snp: 3.5, plaid: 0.6 }

// Where each starting position finds it easiest to win votes.
const AFFINITY = {
  insurgent: { lab: 1.2, con: 0.75, swing: 1, ld: 0.8, snp: 0.7, plaid: 0.8, green: 1 },
  challenger: { con: 1.15, lab: 0.85, swing: 1.15, ld: 0.85, snp: 0.65, plaid: 0.7, green: 0.7 },
  contender: { con: 1.12, lab: 0.88, swing: 1.12, ld: 0.9, snp: 0.7, plaid: 0.7, green: 0.7 }
}

// A stable number between 0 and 1 for a given string, so each seat keeps its own quirks.
export function seedOf(text) {
  let h = 2166136261
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619)
  h ^= h >>> 13
  h = Math.imul(h, 0x5bd1e995)
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296
}
const spread = (text, width) => 1 + (seedOf(text) - 0.5) * width

// Northern Ireland has its own parties and yours does not stand there.
const NI_SEATS = CONSTITUENCIES.filter((s) => s.lean === 'ni').map((s) => s.id)
const niWinner = (seat) => {
  const i = NI_SEATS.indexOf(seat.id)
  return i % 18 < 7 ? 'sinn_fein' : i % 18 < 13 ? 'dup' : 'other'
}

// national = { player, main, mainId }: your share, and the share of the other headline party
// (the government while you oppose it, the Official Opposition once you govern).
export function nationalShares({ player, main, mainId = 'conservative' }) {
  const second = mainId === 'conservative' ? 'labour' : 'conservative'
  const rest = Math.max(20, 100 - player - main)
  return {
    player,
    [mainId]: main,
    [second]: Math.max(6, rest * 0.66),
    libdem: rest * 0.2,
    green: rest * 0.1,
    snp: Math.min(3.5, rest * 0.07),
    plaid: Math.min(0.6, rest * 0.012)
  }
}

export function seatVote(seat, shares, opts = {}) {
  if (seat.lean === 'ni') return { [niWinner(seat)]: 100 }
  const profile = PROFILE[seat.lean]
  const votes = {}
  for (const [party, local] of Object.entries(profile)) {
    votes[party] = local * Math.sqrt((shares[party] ?? 0) / REFERENCE[party]) ** 1.3 * spread(seat.id + party, 0.4)
  }
  const affinity = AFFINITY[opts.startType]?.[seat.lean] ?? 1
  // Your pledges move you left or right, which changes which seats like you.
  const tilt = ((opts.ideology ?? 50) - 50) / 250
  const geography = seat.lean === 'con' ? 1 + tilt : seat.lean === 'lab' ? 1 - tilt : 1
  // Places differ a lot in how willing they are to try someone new, which is why even a
  // landslide leaves hundreds of seats out of reach.
  const openness = 0.3 + 1.4 * seedOf(seat.id + 'you')
  let player = (shares.player ?? 0) * affinity * geography * openness
  const mp = opts.mps?.get(seat.id)
  if (mp) player *= 1 + ((mp.charisma + mp.localPopularity - 100) / 100) * 0.08
  if (opts.targets?.includes(seat.id)) player *= 1.18
  // A sitting MP has a name people know.
  if (mp) player *= 1.15
  votes.player = player * (opts.playerBoost ?? 1)
  return votes
}

export const winnerOf = (votes) => Object.entries(votes).reduce((best, x) => (x[1] > best[1] ? x : best))[0]

// How far ahead (or behind, if negative) you are in a seat, as a share of the winner's vote.
export function marginOf(votes) {
  const mine = votes.player ?? 0
  const rival = Math.max(...Object.entries(votes).filter(([p]) => p !== 'player').map(([, v]) => v))
  return (mine - rival) / Math.max(mine, rival, 0.01)
}

export function seatWinners(shares, opts = {}) {
  return CONSTITUENCIES.map((seat) => winnerOf(seatVote(seat, shares, opts)))
}

export function countSeats(winners) {
  const counts = { player: 0 }
  for (const id of winners) counts[id] = (counts[id] ?? 0) + 1
  return counts
}

// Sinn Féin do not take their seats, which lowers the number needed for a majority.
export function majorityOf(seats) {
  return Math.floor((TOTAL_SEATS - (seats?.sinn_fein ?? 0)) / 2) + 1
}

export function deriveOppositionStanding(seats, governmentId) {
  const mine = seats?.player ?? 0
  const rivals = Object.entries(seats ?? {})
    .filter(([id]) => id !== governmentId && id !== 'player')
    .map(([, n]) => n)
    .sort((a, b) => b - a)
  if (mine > (rivals[0] ?? 0)) return 'official'
  return mine > (rivals[1] ?? 0) ? 'third_party' : 'minor'
}
