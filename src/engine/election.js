// Campaigns, election night and forming a government.
import { seatWinners, countSeats, majorityOf, nationalShares } from './seats'
import { CAMPAIGN_WEEKS } from '../data/campaign'
import { PARTIES } from '../data/parties'

export const partyName = (id, G) =>
  id === 'player' ? G.party : PARTIES.find((p) => p.id === id)?.name ?? 'Others'
export const mainRivalId = (G) =>
  G.inPower ? G.rivalPartyId ?? 'labour' : G.governmentPartyId === 'labour' ? 'labour' : 'conservative'

// Voters will not hand power to a party that will not say what it would do with it.
export const PLEDGES_NEEDED = 5
export const programmeGap = (G) => (G.inPower ? 0 : Math.max(0, PLEDGES_NEEDED - Object.keys(G.policies ?? {}).length))

export function winnersFor(G, extra = {}) {
  const shares = nationalShares({ player: Math.max(3, G.polls - programmeGap(G) * 1.3), main: G.govPolls, mainId: mainRivalId(G) })
  return seatWinners(shares, {
    startType: G.startType,
    ideology: G.ideology,
    targets: G.targetSeatIds,
    mps: new Map((G.mps ?? []).map((m) => [m.constituencyId, m])),
    playerBoost: 1 + (G.ground ?? 0),
    ...extra
  })
}
export const projection = (G) => countSeats(winnersFor(G))

export function campaignCard(G) {
  const week = G.campaign.week
  const card = CAMPAIGN_WEEKS[week]
  const last = week === CAMPAIGN_WEEKS.length - 1
  return {
    id: `campaign_${card.key}_${G.weeksElapsed}`,
    tag: `Campaign week ${week + 1} of ${CAMPAIGN_WEEKS.length}`,
    art: 'GENERAL ELECTION',
    title: card.title,
    body: card.body,
    choices: card.choices.map((c) => ({ ...c, isCampaign: true, endsCampaign: last }))
  }
}

const PARTNERS = {
  libdem: { cost: 'You agree to electoral reform talks and a softer line on Europe.', ideology: -3, morale: -4 },
  snp: { cost: 'You agree to devolve more money and power to Scotland.', ideology: -5, morale: -7 },
  green: { cost: 'You agree to faster climate targets and no new drilling.', ideology: -6, morale: -4 },
  plaid: { cost: 'You agree to a new funding formula for Wales.', ideology: -2, morale: -2 },
  dup: { cost: 'You agree to extra money for Northern Ireland with few questions asked.', ideology: 5, morale: -5 }
}

// Who can govern after this result? Returns the choices open to you, or an empty list if none.
export function formationOptions(seats, G) {
  const mine = seats.player ?? 0
  const need = majorityOf(seats)
  if (mine >= need) return [{ type: 'majority', partners: [] }]
  const largest = Object.entries(seats).every(([id, n]) => id === 'player' || n < mine)
  const ids = Object.keys(PARTNERS).filter((id) => (seats[id] ?? 0) > 0 && (seats[id] ?? 0) < mine)
  const combos = [...ids.map((id) => [id]), ...ids.flatMap((a, i) => ids.slice(i + 1).map((b) => [a, b]))]
  const working = combos
    .map((partners) => ({ partners, total: mine + partners.reduce((n, id) => n + seats[id], 0) }))
    .filter((x) => x.total >= need)
    .sort((a, b) => a.partners.length - b.partners.length || b.total - a.total)
    .slice(0, 2)
  const options = working.map((x) => ({ type: 'coalition', partners: x.partners, total: x.total }))
  // A minority government needs to be the biggest party and within reach of the line.
  if (largest && mine >= need - 60) options.push({ type: 'minority', partners: [] })
  if (options.length === 0) return []
  options.push({ type: 'opposition', partners: [] })
  return options.map((o) => ({ ...o, need, mine, names: o.partners.map((id) => partyName(id, G)) }))
}

export function formationChoice(option) {
  const names = option.names.join(' and ')
  if (option.type === 'coalition') {
    return {
      text: `Form a coalition with ${names} (${option.total} seats)`,
      outcomeTxt: `You shake hands with ${names}. ${option.partners.map((id) => PARTNERS[id].cost).join(' ')}`,
      outcome: 'positive',
      effect: {
        partyMorale: option.partners.reduce((n, id) => n + PARTNERS[id].morale, 0)
      },
      ideologyShift: option.partners.reduce((n, id) => n + PARTNERS[id].ideology, 0),
      formation: option
    }
  }
  if (option.type === 'minority') {
    return { text: `Govern as a minority (${option.mine} of ${option.need} needed)`, outcomeTxt: 'You take office and hope nobody can agree on how to remove you.', outcome: 'neutral', effect: {}, formation: option }
  }
  return { text: 'Stay in opposition', outcomeTxt: 'You leave others to make the deals.', outcome: 'neutral', effect: {}, formation: option }
}

// The government when you are not in it: the bigger of the two old parties.
export function otherGovernment(seats) {
  return (seats.labour ?? 0) > (seats.conservative ?? 0) ? 'labour' : 'conservative'
}
