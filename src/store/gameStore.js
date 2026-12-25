import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { applyEffect } from '../engine/effects'
import { advanceEconomy, BOUNDS } from '../engine/economy'
import { recalcPolls, driftPolls, alignBlocs } from '../engine/polling'
import { useConferenceStore } from './conferenceStore'
import { applyWeeklyPlan } from '../engine/marketingPlan'
import { seatVote, seatWinners, countSeats, winnerOf, nationalShares, majorityOf, PLAYER_PARTY_ID, deriveOppositionStanding, seedOf } from '../engine/seats'
import { projection, winnersFor, mainRivalId, campaignCard, formationOptions, formationChoice, otherGovernment, partyName } from '../engine/election'
import { takeOffice, newTerm, leaveOffice, governWeek, budgetCard, pmqSession, castFor } from '../engine/government'
import { localElections, localCard } from '../engine/local'
import { peopleWeek, reactions, supportIncome, newMinister } from '../engine/people'
import { liftFor } from '../engine/polling'
import { GOV_MODE_EVENTS, PARTNER_CARDS } from '../data/govModeEvents'
import { advancePolicyLifecycle } from '../engine/policyLifecycle'
import { pushHansard } from '../engine/hansard'
import { pushSnapshot, getDelta } from '../engine/history'
import { applyTransmission } from '../engine/transmission'
import { isSittingWeek, isMpcWeek, isBudgetWeek } from '../engine/calendar'
import { decideRateMove } from '../engine/economy'
import { decideElectionCall } from '../engine/electionTiming'
import { storyWeek, storyCard, resolveStory } from '../engine/stories'
import { REBELS } from '../data/rebels'
import { STARTS } from '../data/starts'
import { EVENTS, PMQ_SESSIONS } from '../data/events'
import { CONSTITUENCIES } from '../data/constituencies'
import { PARTIES } from '../data/parties'
import { DEVOLVED_BODIES } from '../data/devolved'
import { GOV_EVENTS } from '../data/govEvents'
import { PRESS_OUTLETS } from '../data/press'
import { TREND_MILESTONES } from '../data/trends'
import { advanceTrends } from '../engine/trends'
import { PROJECT_TEMPLATES } from '../data/projects'
import { advanceProjects } from '../engine/projects'
import { CYBER_EVENTS } from '../data/cyberEvents'
import { TRADE_EVENTS } from '../data/tradeEvents'
import { REGULATORS } from '../data/regulators'
import { scoreTopicRelevance, pickWeightedByRelevance, buildDynamicContext } from '../engine/pmqRelevance'
import { GOV_CAST, SUCCESSOR_NAMES } from '../data/cast'
import { resolveCastEvent, reshuffle, interpolateCast, resolveStrategicResignation } from '../engine/cast'
import { decideGovAction } from '../engine/govAI'
import { computeLeadershipSecurity } from '../engine/leadership'
import { PARTY_COLORS } from '../utils/partyColors'
import { POLICY_AREAS } from '../data/policies'
import { SHADOW_CABINET } from '../data/shadowCabinet'

// Picks a random item from `pool` preferring ones whose id isn't in `usedIds`.
// Falls back to allowing repeats once the bank is exhausted, rather than crashing.
function pickPreferringUnused(pool, usedIds) {
  if (!pool || pool.length === 0) return null
  const usedSet = new Set(usedIds ?? [])
  const unused = pool.filter((item) => !usedSet.has(item.id))
  const candidates = unused.length > 0 ? unused : pool
  return candidates[Math.floor(Math.random() * candidates.length)]
}

// Logs a press story for a gov event / event outcome to G.pressLog, picking a
// random outlet to "run" the headline, weighted loosely by audienceShare.
function logPressStory(pressLog, { week, year, headline }) {
  const totalShare = PRESS_OUTLETS.reduce((sum, o) => sum + (o.audienceShare ?? 0), 0)
  let r = Math.random() * totalShare
  let outlet = PRESS_OUTLETS[0]
  for (const o of PRESS_OUTLETS) {
    r -= o.audienceShare ?? 0
    if (r <= 0) { outlet = o; break }
  }
  return [...(pressLog ?? []), { week, year, outlet: outlet.name, headline, lean: outlet.lean }]
}

// Advisor push event: ties a pendingEvent directly to one of the player's OWN
// committed manifesto pledges (G.policies), rather than the generic event pool
// drawing unrelated content that can read as if it's fighting the player's own
// platform. Picks a committed area (rotating away from whichever was pushed last),
// and offers a few ways to actively advance that specific pledge.
function buildAdvisorPushEvent(G) {
  const committedAreaIds = Object.keys(G.policies ?? {})
  if (committedAreaIds.length === 0) return null

  const candidates = committedAreaIds.filter((id) => id !== G.lastAdvisorPushAreaId)
  const areaId = (candidates.length > 0 ? candidates : committedAreaIds)[
    Math.floor(Math.random() * (candidates.length > 0 ? candidates.length : committedAreaIds.length))
  ]
  const area = POLICY_AREAS.find((a) => a.id === areaId)
  if (!area) return null
  const stance = area.oppStances.find((s) => s.id === G.policies[areaId])
  if (!stance) return null

  // The two blocs this policy area cares about most, so the "grassroots" choice
  // moves the demographic the pledge is actually aimed at, not a generic number.
  const topBlocs = Object.entries(area.blocs ?? {})
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2)
    .map(([k]) => k)
  const blocsBoost = (amount) => Object.fromEntries(topBlocs.map((k) => [k, amount]))

  return {
    id: `advisor_push_${areaId}_${G.weeksElapsed}`,
    tag: 'ADVISOR',
    tagBg: '#1B7A6E',
    tagColor: '#ffffff',
    title: `Advisor briefing: push on ${area.label}`,
    body: `Your advisor wants to capitalise on your "${stance.name}" pledge — "${stance.desc}" How do you want to push it this week?`,
    advisorAreaId: areaId,
    choices: [
      {
        text: 'Run a targeted media push',
        effect: { polls: 0.4, media: 1, funds: -20000 },
        outcome: 'positive',
        outcomeTxt: `Your media push on ${area.label} got solid coverage.`
      },
      {
        text: 'Organise a grassroots/local campaign push',
        effect: { party: 1, blocs: blocsBoost(2) },
        outcome: 'positive',
        outcomeTxt: `Activists on the ground made real headway with the voters who care most about ${area.label}.`
      },
      {
        text: 'Raise it via a Parliamentary question',
        effect: { trust: 1, polls: 0.2 },
        outcome: 'neutral',
        outcomeTxt: `Your question got the pledge on the record, if without much fanfare.`
      },
      {
        text: 'Push on all fronts at once',
        effect: { polls: 0.6, media: 1, party: 1, trust: 1, blocs: blocsBoost(2), funds: -35000 },
        outcome: 'positive',
        outcomeTxt: `The full-court press on ${area.label} paid off, at real cost to the campaign budget.`
      }
    ]
  }
}

const TV_SHOWS = ['Question Time', 'Sunday with Laura Kuenssberg', 'Good Morning Britain', 'Newsnight']

// Multi-round exchange content for when the player attends personally on an
// audience or interview-format show. Audience format (Question Time) gets 3 rounds
// of direct public questions; interview format (Kuenssberg/Newsnight) gets 2 rounds
// of host-led follow-up. Fixed effects per choice, same convention as PMQ exchanges
// (no dice roll — the choice itself IS the skill expression).
const TV_ROUND_TEMPLATES = {
  audience: [
    {
      body: (area) => `An audience member asks: "Why should anyone believe your party can actually deliver on ${area}?"`,
      choices: [
        { text: 'Give a detailed, confident answer', effect: { trust: 1, polls: 0.2 } },
        { text: "Turn it back on the government's record", effect: { polls: 0.3, media: 1, trust: -0.3 } },
        { text: 'Acknowledge the challenge honestly', effect: { trust: 0.6 } }
      ]
    },
    {
      body: () => 'A second audience member presses: "But how would you actually pay for it?"',
      choices: [
        { text: 'Set out the funding plan in detail', effect: { trust: 1, economics: 1 } },
        { text: 'Argue it pays for itself through growth', effect: { polls: 0.3, economics: -0.5 } },
        { text: 'Admit some details are still being worked out', effect: { trust: -0.3, polls: -0.2 } }
      ]
    },
    {
      body: () => 'A third audience member, visibly frustrated, asks: "When will ordinary people actually feel the difference?"',
      choices: [
        { text: 'Give a clear, specific timeline', effect: { trust: 1.2, polls: 0.3 } },
        { text: 'Speak passionately about the bigger picture', effect: { polls: 0.4, charisma: 1 } },
        { text: 'Be candid that change will take time', effect: { trust: 0.8, polls: -0.2 } }
      ]
    }
  ],
  interview: [
    {
      body: (area, show) => `${show} opens by pressing: "Isn't your ${area} pledge just undeliverable without new taxes?"`,
      choices: [
        { text: 'Push back firmly on the premise', effect: { polls: 0.3, trust: -0.2, media: 1 } },
        { text: 'Engage seriously with the funding question', effect: { trust: 1, economics: 1 } },
        { text: "Pivot to attacking the government's own record", effect: { polls: 0.4, media: 1, trust: -0.5 } }
      ]
    },
    {
      body: (area, show) => `${show} follows up: "Be honest — what would you cut to pay for this?"`,
      choices: [
        { text: 'Name a specific, defensible trade-off', effect: { trust: 1.2 } },
        { text: 'Refuse to be drawn into hypotheticals', effect: { polls: -0.3, trust: -0.5 } },
        { text: 'Argue growth removes the need for cuts', effect: { polls: 0.3, economics: -0.5 } }
      ]
    }
  ]
}

const IN_OFFICE_LINES = {
  "Turn it back on the government's record": 'Compare it with what you inherited',
  "Pivot to attacking the government's own record": 'Pivot to the mess you inherited',
  'Why should anyone believe your party can actually deliver on': 'Why should anyone believe this government will deliver on'
}

function buildTvRoundEvent(show, areaLabel, format, roundIdx, totalRounds, weeksElapsed, inPower) {
  const template = TV_ROUND_TEMPLATES[format]?.[roundIdx - 1]
  if (!template) return null
  return {
    id: `tv_round_${roundIdx}_${weeksElapsed}`,
    tag: format === 'audience' ? 'QUESTION TIME' : show.toUpperCase(),
    tagBg: '#378ADD',
    tagColor: '#ffffff',
    title: `${show}: question ${roundIdx} of ${totalRounds}`,
    body: inPower
      ? template.body(areaLabel, show).replace('your party can actually deliver on', 'this government will deliver on')
      : template.body(areaLabel, show),
    choices: template.choices.map((c) => ({
      ...c,
      text: inPower ? IN_OFFICE_LINES[c.text] ?? c.text : c.text,
      outcome: c.effect.polls > 0 || c.effect.trust > 0 ? 'positive' : 'neutral',
      outcomeTxt: c.text,
      isTvRound: true,
      tvRoundIdx: roundIdx,
      tvTotalRounds: totalRounds,
      tvShow: show,
      tvAreaLabel: areaLabel,
      tvFormat: format
    }))
  }
}
// Real formats: Question Time is studio-AUDIENCE-driven (questions come from the
// public, selected live by the host); Kuenssberg/Newsnight are HOST-led one-on-one
// interviews, no general audience; GMB is a shorter, lighter sofa interview. Audience
// and interview formats get a multi-round exchange when you attend yourself (see
// TV_ROUND_TEMPLATES); sofa stays a single light exchange.
const TV_SHOW_FORMATS = {
  'Question Time': 'audience',
  'Sunday with Laura Kuenssberg': 'interview',
  Newsnight: 'interview',
  'Good Morning Britain': 'sofa'
}

// Big set-piece fiscal/strategy cards (the "Truss moment" demonstrations of the
// economic transmission mechanic) — deliberately excluded from the generic weekly
// random-event pools below and given their own rare, twice-a-year trigger instead.
// They used to fire from the flat periodic/crisis draw, which made them show up
// disconnected from anything the player had actually committed to — these are
// special set-pieces, not background filler.
const STRATEGY_MOMENT_IDS = ['evt_fiscal_shock_unfunded_tax_cuts', 'evt_fiscal_shock_borrowing_splurge', 'evt_infrastructure_investment_pledge']

// Shadow Cabinet spotlight: gives the player's own shadow ministers active agency
// (manifesto suggestions, TV appearances, newspaper columns) rather than being
// purely decorative approval bars in PeopleTab. Picks one minister (preferring one
// whose policy area is actually committed to, rotating away from last time) and
// one of three activity kinds.
function buildShadowSpotlightEvent(G, rng = Math.random) {
  const cabinet = G.shadowCabinet ?? []
  if (cabinet.length === 0) return null

  const committedAreaIds = new Set(G.inPower ? [] : Object.keys(G.policies ?? {}))
  const candidates = cabinet.filter((m) => m.id !== G.lastShadowSpotlightAreaId)
  const pool = candidates.length > 0 ? candidates : cabinet
  // Prefer ministers whose area is committed, since manifesto suggestions need that.
  const committedPool = pool.filter((m) => committedAreaIds.has(m.areaId))
  const minister = (committedPool.length > 0 ? committedPool : pool)[Math.floor(rng() * (committedPool.length > 0 ? committedPool.length : pool.length))]
  const area = POLICY_AREAS.find((a) => a.id === minister.areaId)
  if (!area) return null

  const canSuggestManifesto = committedAreaIds.has(minister.areaId)
  const kinds = canSuggestManifesto ? ['manifesto_suggestion', 'tv_appearance', 'column'] : ['tv_appearance', 'column']
  const kind = kinds[Math.floor(rng() * kinds.length)]

  if (kind === 'manifesto_suggestion') {
    const currentStanceId = G.policies[minister.areaId]
    const alternatives = area.oppStances.filter((s) => s.id !== currentStanceId)
    const suggested = alternatives[Math.floor(rng() * alternatives.length)]
    if (!suggested) return null
    return {
      id: `shadow_manifesto_${minister.id}_${G.weeksElapsed}`,
      tag: G.inPower ? 'CABINET' : 'SHADOW CABINET',
      tagBg: '#378ADD',
      tagColor: '#ffffff',
      title: `${minister.name} proposes a manifesto update`,
      body: `${minister.name} (${minister.role}) thinks you should sharpen your ${area.label} position: "${suggested.name}" — ${suggested.desc}`,
      lastShadowSpotlightId: minister.id,
      choices: [
        {
          text: `Adopt ${minister.name}'s suggestion`,
          effect: { trust: 1 },
          outcome: 'positive',
          outcomeTxt: `You adopt ${minister.name}'s suggested line on ${area.label}.`,
          isManifestoSuggestion: true,
          manifestoAreaId: minister.areaId,
          manifestoStanceId: suggested.id
        },
        {
          text: 'Stick with your current position',
          effect: { partyMorale: -1 },
          outcome: 'neutral',
          outcomeTxt: `${minister.name} accepts your call, for now.`
        }
      ]
    }
  }

  if (kind === 'tv_appearance') {
    // Broadcasters have invited the party onto a political show. A real choice:
    // attend personally as leader (higher stakes both ways, judged on YOUR own
    // charisma stat) or send the relevant shadow minister instead (lower stakes,
    // judged on their mediaSkill). Resolution happens in resolveEvent via the
    // isTvAppearance marker, since the outcome depends on which option is picked.
    const show = TV_SHOWS[Math.floor(rng() * TV_SHOWS.length)]
    const format = TV_SHOW_FORMATS[show] ?? 'sofa'
    const totalRounds = format === 'audience' ? 3 : format === 'interview' ? 2 : 0
    const formatNote =
      format === 'audience'
        ? ' Expect direct questions from the studio audience.'
        : format === 'interview'
          ? ` Expect a tough one-on-one grilling from ${show}'s host.`
          : ' A lighter sofa-style chat, but still live.'
    return {
      id: `shadow_tv_${minister.id}_${G.weeksElapsed}`,
      tag: 'TV INVITATION',
      tagBg: '#378ADD',
      tagColor: '#ffffff',
      title: `Invitation to appear on ${show}`,
      body: `${show} wants to discuss ${area.label} with the party — your ${minister.role}'s work has put it on the agenda. Do you go on yourself, or send ${minister.name}?${formatNote}`,
      lastShadowSpotlightId: minister.id,
      choices: [
        format === 'sofa'
          ? {
              text: 'Attend yourself',
              effect: {},
              outcome: 'neutral',
              outcomeTxt: '',
              isTvAppearance: true,
              tvSkillSource: 'player',
              tvShow: show,
              tvAreaLabel: area.label,
              tvRisk: 'high'
            }
          : {
              text: 'Attend yourself',
              effect: {},
              outcome: 'neutral',
              outcomeTxt: '',
              isTvKickoff: true,
              tvShow: show,
              tvAreaLabel: area.label,
              tvFormat: format,
              tvTotalRounds: totalRounds
            },
        {
          text: `Send ${minister.name} (${minister.role})`,
          effect: {},
          outcome: 'neutral',
          outcomeTxt: '',
          isTvAppearance: true,
          tvSkillSource: 'minister',
          tvMinisterName: minister.name,
          tvMinisterSkill: minister.mediaSkill,
          tvShow: show,
          tvAreaLabel: area.label,
          tvRisk: 'low'
        }
      ]
    }
  }

  // column
  const roll = rng()
  const threshold = (minister.mediaSkill ?? 50) / 100
  const strong = roll < threshold
  const effect = strong ? { trust: 1, media: 1 } : { media: 0 }
  const headline = strong
    ? `${minister.name} writes a sharp column setting out your ${area.label} pledge — well received across the press.`
    : `${minister.name} writes a column on ${area.label}; it lands without much impact.`
  return {
    id: `shadow_column_${minister.id}_${G.weeksElapsed}`,
    tag: G.inPower ? 'CABINET' : 'SHADOW CABINET',
    tagBg: '#378ADD',
    tagColor: '#ffffff',
    title: `${minister.name} writes a column`,
    body: headline,
    lastShadowSpotlightId: minister.id,
    choices: [{ text: 'Note the coverage', effect, outcome: strong ? 'positive' : 'neutral', outcomeTxt: headline }]
  }
}

// By-elections go against whoever is in government.
function byElectionVotes(G, seat, boost) {
  const mine = G.polls * (G.inPower ? 0.82 : 1.05)
  const main = G.govPolls * (G.inPower ? 1.05 : 0.82)
  return seatVote(seat, nationalShares({ player: mine, main, mainId: mainRivalId(G) }), { startType: G.startType, ideology: G.ideology, playerBoost: boost })
}
function byElectionOdds(G, seat) {
  const votes = byElectionVotes(G, seat, 1.15)
  return votes.player / Math.max(...Object.values(votes))
}

function confidenceCard(G, why) {
  const vote = (text, outcomeTxt, effect, surviveChance) => ({ text, outcomeTxt, effect, surviveChance, outcome: 'neutral', isConfidenceVote: true })
  return {
    id: `confidence_${G.weeksElapsed}`,
    tag: 'Confidence Vote',
    art: 'LEADERSHIP CHALLENGE',
    title: 'Your government is on the line',
    body: `${why} Lose this and there is an election.`,
    choices: [
      vote('Buy off the smaller parties', 'It costs a great deal and gets you through, perhaps.', { economy: { headroom: -4 }, trust: -2 }, 0.85),
      vote('Appeal to the national interest', 'A good speech. Speeches do not vote.', { trust: 1 }, 0.55),
      vote('Dare them to bring you down', 'Bold.', { polls: 0.8 }, 0.35)
    ]
  }
}

function resignationCard(G, minister) {
  return {
    id: `resign_${minister.id}_${G.weeksElapsed}`,
    tag: 'Cabinet',
    title: `${minister.name} is in trouble`,
    body: `Your ${minister.role} has lost the confidence of the department and much of the party.`,
    choices: [
      { text: 'Stand by them', outcomeTxt: 'You spend political capital you may need later.', outcome: 'negative', effect: { trust: -2, polls: -0.5 } },
      { text: 'Ask for their resignation', outcomeTxt: 'They go quietly and a successor is appointed.', outcome: 'neutral', effect: { partyMorale: -1 }, sack: minister.id }
    ]
  }
}

const DEFAULT_PLAN = { media: 25, ground: 25, party: 25, fundraising: 25 }

const LEADER_NAMES_PLACEHOLDER = ''

const LEADERSHIP_CONTEXTS = {
  grassroots: {
    label: 'Grassroots contest winner',
    desc: 'You won a hard-fought membership ballot against the establishment favourite.',
    relationsDelta: { chief_of_staff: -5, party_chair: -10, major_donor: -15, union_leader: 15 },
    partyMoraleDelta: 10,
    ideologyDelta: -8,
    rebelLoyaltyAdjust: [{ index: 0, delta: 15 }, { index: 1, delta: -10 }]
  },
  anointed: {
    label: 'Establishment-anointed',
    desc: 'The party hierarchy cleared the field for you early.',
    relationsDelta: { chief_of_staff: 10, party_chair: 15, major_donor: 10, union_leader: -10 },
    partyMoraleDelta: -5,
    ideologyDelta: 6,
    rebelLoyaltyAdjust: [{ index: 0, delta: -15 }, { index: 1, delta: 10 }]
  },
  coalition: {
    label: 'Coalition-brokered compromise',
    desc: 'You emerged as the consensus candidate after a deadlocked contest.',
    relationsDelta: { chief_of_staff: 0, party_chair: 5, major_donor: 0, union_leader: 5 },
    partyMoraleDelta: 0,
    ideologyDelta: 0,
    rebelLoyaltyAdjust: [{ index: 0, delta: 5 }, { index: 2, delta: 5 }]
  }
}


function deriveInitials(name) {
  if (!name) return ''
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return ''
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

// The Commons as you inherit it. The last election is played out without you, then you are
// given the seats where your party is strongest.
const OPENING_SEATS = { insurgent: 4, challenger: 46, contender: 142 }
const LAST_GOV_SHARE = 43

export function openingSeats(startType, ideology = STARTS[startType].ideology) {
  const shares = nationalShares({ player: 12, main: LAST_GOV_SHARE, mainId: 'conservative' })
  const winners = seatWinners({ ...shares, player: 0 }, { startType, ideology })
  CONSTITUENCIES
    .map((seat, i) => {
      const votes = seatVote(seat, shares, { startType, ideology })
      return { i, ni: seat.lean === 'ni', strength: (votes.player ?? 0) / Math.max(...Object.values(votes)) }
    })
    .filter((x) => !x.ni)
    .sort((a, b) => b.strength - a.strength)
    .slice(0, OPENING_SEATS[startType])
    .forEach(({ i }) => { winners[i] = PLAYER_PARTY_ID })
  return winners
}
export const seedSeatsActual = (startType) => countSeats(openingSeats(startType))

function computeCommonsEffectiveSize(seatsActual) {
  return 650 - (seatsActual.sinn_fein ?? 0)
}

// One MP for every seat you hold. Anyone who keeps their seat keeps their record.
function seedMPs(winners, existing = []) {
  const known = new Map(existing.map((mp) => [mp.constituencyId, mp]))
  return CONSTITUENCIES.filter((_, i) => winners[i] === PLAYER_PARTY_ID).map((seat) => {
    const roll = (key, from, width) => from + Math.floor(seedOf(seat.id + key) * width)
    return known.get(seat.id) ?? {
      constituencyId: seat.id,
      name: `The MP for ${seat.name}`,
      charisma: roll('c', 35, 40),
      localPopularity: roll('l', 45, 35),
      loyalty: roll('y', 50, 30),
      scandalRisk: roll('s', 5, 15)
    }
  })
}

// Brings the Commons up to date after any change of seats.
function withSeats(G, winners) {
  const seatsActual = countSeats(winners)
  return {
    ...G,
    seatWinners: winners,
    seatsActual,
    commonsEffectiveSize: computeCommonsEffectiveSize(seatsActual),
    mps: seedMPs(winners, G.mps),
    oppositionStanding: deriveOppositionStanding(seatsActual, G.governmentPartyId),
    targetSeatIds: (G.targetSeatIds ?? []).filter((id) => winners[Number(id.slice(5)) - 1] !== PLAYER_PARTY_ID)
  }
}

function normalizePlan(plan, changedKey) {
  const keys = ['media', 'ground', 'party', 'fundraising']
  if (!changedKey) return plan
  const changedVal = clampPct(plan[changedKey])
  const otherKeys = keys.filter((k) => k !== changedKey)
  const remaining = 100 - changedVal
  const otherTotal = otherKeys.reduce((sum, k) => sum + (plan[k] ?? 0), 0)
  const next = { ...plan, [changedKey]: changedVal }
  if (otherTotal <= 0) {
    const share = remaining / otherKeys.length
    otherKeys.forEach((k) => { next[k] = share })
  } else {
    otherKeys.forEach((k) => {
      next[k] = remaining * ((plan[k] ?? 0) / otherTotal)
    })
  }
  return next
}

function clampPct(v) {
  return Math.min(100, Math.max(0, v ?? 0))
}

const clamp = (v, min, max) => Math.min(max, Math.max(min, v))

const deepCopy = (obj) => JSON.parse(JSON.stringify(obj))

function advanceDate(date) {
  let { year, month, week } = date
  week += 1
  if (week >= 4) {
    week = 0
    month += 1
    if (month >= 13) {
      month = 1
      year += 1
    }
  }
  return { year, month, week }
}

export const computeSeatProjection = (G) => projection(G)

// What a decision actually changed, for the result card.
const RESULT_KEYS = ['polls', 'trust', 'partyMorale', 'funds']
const RESULT_STATS = ['charisma', 'economics', 'media', 'party', 'vision']
function diffState(before, after) {
  const changes = []
  for (const k of RESULT_KEYS) {
    const d = (after?.[k] ?? 0) - (before?.[k] ?? 0)
    if (Math.abs(d) >= (k === 'funds' ? 1 : 0.05)) changes.push({ key: k, delta: d })
  }
  for (const k of RESULT_STATS) {
    const d = (after?.stats?.[k] ?? 0) - (before?.stats?.[k] ?? 0)
    if (Math.abs(d) >= 0.05) changes.push({ key: k, delta: d })
  }
  return changes
}

// Election and by-election cards from the older seat model no longer work, so drop them.
const currentCards = (events = []) => events.filter((e) => !e.id?.startsWith('general_election_') && !(e.isByElection && !e.choices?.[0]?.byElection))

// Fields added after the first saves existed.
function upgradeSave(G, pendingEvents = []) {
  if (!G) return G
  const electionPending = pendingEvents.some((e) => e.id?.startsWith('campaign_'))
  const aligned = G.blocsAligned
    ? {}
    : { blocs: alignBlocs(G.blocs, G.polls), blocBase: alignBlocs(G.blocBase ?? G.blocs, G.pollBase ?? G.polls), lastBlocAvg: G.polls, blocsAligned: true }
  // Saves from before the 650-seat model get a fresh Commons.
  let seats = {}
  if (G.seatModel !== 2) {
    const winners = openingSeats(G.startType, G.ideology)
    const fresh = withSeats({ ...G, mps: [], targetSeatIds: [], governmentPartyId: G.governmentPartyId ?? 'conservative' }, winners)
    seats = { seatModel: 2, seatWinners: fresh.seatWinners, seatsActual: fresh.seatsActual, mps: fresh.mps, targetSeatIds: [], commonsEffectiveSize: fresh.commonsEffectiveSize, lastElection: null, terms: 0, ground: 0 }
    seats.seatsProjected = projection({ ...G, ...seats })
  }
  return {
    ...G,
    ...aligned,
    ...seats,
    running: false,
    pollBase: G.pollBase ?? G.polls,
    govPollBase: G.govPollBase ?? 38,
    trustBase: G.trustBase ?? G.trust,
    moraleBase: G.moraleBase ?? 60,
    statBase: G.statBase ?? { ...G.stats },
    // An election card lost to a page refresh used to block every later election.
    electionCalled: G.electionCalled && electionPending
  }
}

const UI_DEFAULTS = {
  pendingEvents: [],
  pmqState: null,
  lastResult: null,
  autoPlayWanted: false,
  ticker: null,
  weeklyPlan: { media: 25, ground: 25, party: 25, fundraising: 25 },
  mediaChannelMix: { social: 34, print: 33, broadcast: 33 }
}

export const useGameStore = create(
  persist(
    (set, get) => ({
      G: null,
      pendingEvents: [],
      outcomeLog: [],
      activeTab: 'briefing',
      lastResult: null,
      ticker: null,
      autoPlayWanted: false,
      pmqState: null,
      weeklyPlan: { ...DEFAULT_PLAN },
      weeklyBudget: 0,
      mediaChannelMix: { social: 34, print: 33, broadcast: 33 },

      initGame: (startType, partyName, options = {}) => {
        const base = deepCopy(STARTS[startType])
        const rebels = deepCopy(REBELS)
        if (partyName) base.party = partyName
        base.rebels = rebels

        // Section 10: leadership-context adjustments applied after the deep copy.
        const leadershipContext = options.leadershipContext && LEADERSHIP_CONTEXTS[options.leadershipContext]
        if (leadershipContext) {
          base.relations = { ...base.relations }
          for (const [key, delta] of Object.entries(leadershipContext.relationsDelta)) {
            if (typeof base.relations[key] === 'number') {
              base.relations[key] = Math.min(95, Math.max(5, base.relations[key] + delta))
            }
          }
          base.partyMorale = Math.min(95, Math.max(5, (base.partyMorale ?? 60) + leadershipContext.partyMoraleDelta))
          base.ideology = Math.min(95, Math.max(5, (base.ideology ?? 50) + leadershipContext.ideologyDelta))
          for (const adj of leadershipContext.rebelLoyaltyAdjust) {
            if (base.rebels[adj.index]) {
              base.rebels[adj.index] = {
                ...base.rebels[adj.index],
                loyalty: Math.min(95, Math.max(5, base.rebels[adj.index].loyalty + adj.delta))
              }
            }
          }
          base.leadershipContext = options.leadershipContext
        }

        // Section 11: persona / party branding.
        base.leaderName = options.leaderName || LEADER_NAMES_PLACEHOLDER
        base.partyColor = options.partyColor || PARTY_COLORS[0].hex
        base.leaderInitials = options.leaderInitials || deriveInitials(base.leaderName)

        base.blocs = alignBlocs(base.blocs, base.polls)
        base.blocBase = { ...base.blocs }
        base.lastBlocAvg = base.polls
        base.pollBase = base.polls
        base.blocsAligned = true
        base.govPollBase = base.govPolls
        base.trustBase = base.trust
        base.moraleBase = base.partyMorale
        base.statBase = { ...base.stats }
        base.seatModel = 2
        base.governmentPartyId = 'conservative'
        base.rivalPartyId = null
        base.coalition = null
        base.campaign = null
        base.ground = 0
        base.terms = 0
        base.councillors = null
        base.mps = []
        Object.assign(base, withSeats(base, openingSeats(startType, base.ideology)))
        base.seatsProjected = computeSeatProjection(base)

        base.policyLifecycle = {}

        // Section 8: Hansard log and devolved alignment.
        base.hansard = []
        base.devolvedAlignment = DEVOLVED_BODIES.reduce((acc, body) => {
          acc[body.id] = body.alignmentWithWestminster
          return acc
        }, {})
        base.localGovControl = 50

        // Section E3: Initialize the government cast (deep copy to allow mutation).
        base.govCast = deepCopy(GOV_CAST)
        // Shadow Cabinet: the player's own team, one named figure per policy area.
        base.shadowCabinet = deepCopy(SHADOW_CABINET)
        base.lastShadowSpotlightAreaId = null

        if (get().ticker) clearInterval(get().ticker)
        useConferenceStore.getState().reset()
        set({
          ticker: null,
          autoPlayWanted: false,
          lastResult: null,
          G: base,
          pendingEvents: [],
          outcomeLog: [],
          activeTab: 'briefing',
          pmqState: null,
          weeklyPlan: { ...DEFAULT_PLAN },
          mediaChannelMix: { social: 34, print: 33, broadcast: 33 },
          weeklyBudget: Math.min(25000, Math.round((base.funds ?? 0) * 0.02))
        })
      },

      // Section 8 helper: append-only Hansard log entry, exported as a store action so
      // other modules (conferenceStore, event resolution) can call it via useGameStore.getState().
      logHansard: (entry) => {
        const G = get().G
        if (!G) return
        const week = G.weeksElapsed
        const year = G.date.year
        set({ G: { ...G, hansard: pushHansard(G.hansard, { week, year, ...entry }) } })
      },

      setWeeklyPlan: (partialPlan) => {
        const { weeklyPlan } = get()
        const changedKey = Object.keys(partialPlan)[0]
        const merged = { ...weeklyPlan, ...partialPlan }
        const normalized = normalizePlan(merged, changedKey)
        set({ weeklyPlan: normalized })
      },

      // Media channel mix: how the overall "Media" allocation splits across social,
      // print, and broadcast — each has distinct dynamics in marketingPlan.js (social
      // is fast/cheap/volatile with gaffe risk, print builds trust more durably,
      // broadcast is the most expensive but reaches all blocs evenly). Transient UI
      // state, same convention as weeklyPlan — not persisted, resets each session.
      setMediaChannelMix: (partialMix) => {
        const { mediaChannelMix } = get()
        const changedKey = Object.keys(partialMix)[0]
        const merged = { ...mediaChannelMix, ...partialMix }
        const keys = ['social', 'print', 'broadcast']
        const changedVal = clampPct(merged[changedKey])
        const otherKeys = keys.filter((k) => k !== changedKey)
        const remaining = 100 - changedVal
        const otherTotal = otherKeys.reduce((sum, k) => sum + (merged[k] ?? 0), 0)
        const normalized = { ...merged, [changedKey]: changedVal }
        if (otherTotal <= 0) {
          const share = remaining / otherKeys.length
          otherKeys.forEach((k) => { normalized[k] = share })
        } else {
          otherKeys.forEach((k) => { normalized[k] = remaining * ((merged[k] ?? 0) / otherTotal) })
        }
        set({ mediaChannelMix: normalized })
      },

      setWeeklyBudget: (amount) => {
        const G = get().G
        const max = G ? G.funds : Infinity
        set({ weeklyBudget: Math.min(Math.max(0, amount), max) })
      },

      scheduleReaction: ({ sourceId, delayWeeks, kind, payload }) => {
        const G = get().G
        if (!G) return
        const id = `reaction_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
        const entry = {
          id,
          sourceId,
          triggerWeek: G.weeksElapsed + delayWeeks,
          kind,
          payload
        }
        set({ G: { ...G, scheduledReactions: [...(G.scheduledReactions ?? []), entry] } })
      },

      scheduleEffect: ({ delayWeeks, effect, note }) => {
        const G = get().G
        if (!G) return
        const id = 'peff_' + Date.now() + '_' + Math.floor(Math.random() * 100000)
        set({
          G: {
            ...G,
            pendingEffects: [
              ...(G.pendingEffects ?? []),
              { id, triggerWeek: G.weeksElapsed + delayWeeks, effect, note }
            ]
          }
        })
      },

      setPartyName: (name) => {
        const G = get().G
        if (!G) return
        set({ G: { ...G, party: name } })
      },

      applyEff: (effect) => {
        const G = get().G
        if (!G) return
        const delta = applyEffect(G, effect)
        const merged = { ...G, ...delta }
        const pollDelta = recalcPolls(merged)
        set({ G: { ...merged, ...pollDelta } })
      },

      advanceWeek: () => {
        const G = get().G
        if (!G) return
        if (get().pendingEvents.length > 0 || G.gameOver || useConferenceStore.getState().open) return
        set({ lastResult: null })

        // E1: snapshot the current (pre-advance) state at the start of the tick so every
        // advanced week yields exactly one snapshot regardless of early-return triggers.
        let next = { ...G }
        next.history = pushSnapshot(G.history, G)
        next.date = advanceDate(next.date)
        next.weeksElapsed = next.weeksElapsed + 1
        next.economy = advanceEconomy(next.economy)

        // 3b. Yearly tick (Phase D §14.1/14.2): trends + grand national projects both
        // advance once per year, detected by the year boundary crossed by advanceDate above.
        const isYearTick = next.date.year !== G.date.year
        {
          const trendResult = advanceTrends(next, TREND_MILESTONES, next.usedTrendIds, Math.random)
          next.techSovereignty = trendResult.techSovereignty
          next.geopoliticalRisk = trendResult.geopoliticalRisk
          next.usedTrendIds = trendResult.usedTrendIds
          if (trendResult.economyDelta?.growth) {
            next.economy = { ...next.economy, growth: next.economy.growth + trendResult.economyDelta.growth }
          }
          if (trendResult.pollsDelta) next.polls = clampPct(next.polls + trendResult.pollsDelta)
          if (trendResult.trustDelta) next.trust = clampPct(next.trust + trendResult.trustDelta)
          if (trendResult.fired) {
            // Reusing the 'commons' chamber tag for world-state milestones — there is no
            // better-fitting existing Hansard chamber enum value for ambient world events.
            next.hansard = pushHansard(next.hansard, {
              week: next.weeksElapsed,
              year: next.date.year,
              chamber: 'commons',
              type: 'trend_milestone',
              summary: trendResult.fired.headline
            })
          }
        }
        {
          const projResult = advanceProjects(next, next.projects, Math.random, {
            yearTick: isYearTick,
            templates: PROJECT_TEMPLATES
          })
          next.projects = projResult.projects
          next.economy = { ...next.economy, headroom: next.economy.headroom + projResult.headroomDelta }
          for (const ev of projResult.events) {
            const template = PROJECT_TEMPLATES.find((t) => t.id === ev.templateId)
            if (!template) continue
            if (ev.kind === 'complete') {
              const eff = template.payoffEffects ?? {}
              if (typeof eff.techSovereignty === 'number') {
                next.techSovereignty = clampPct(next.techSovereignty + eff.techSovereignty)
              }
              if (eff.economy?.growth) {
                next.economy = { ...next.economy, growth: next.economy.growth + eff.economy.growth }
              }
              if (typeof eff.polls === 'number') next.polls = clampPct(next.polls + eff.polls)
              if (eff.blocs) {
                const newBlocs = { ...next.blocs }
                for (const [blocId, delta] of Object.entries(eff.blocs)) {
                  newBlocs[blocId] = clampPct((newBlocs[blocId] ?? 0) + delta)
                }
                next.blocs = newBlocs
              }
              next.hansard = pushHansard(next.hansard, {
                week: next.weeksElapsed,
                year: next.date.year,
                chamber: 'commons',
                type: 'project_complete',
                summary: `${template.name} completed.`
              })
            } else if (ev.kind === 'overrun') {
              next.economy = { ...next.economy, headroom: next.economy.headroom - template.totalCost * 0.05 }
              next.hansard = pushHansard(next.hansard, {
                week: next.weeksElapsed,
                year: next.date.year,
                chamber: 'commons',
                type: 'project_overrun',
                summary: `${template.name} hit by cost overruns.`
              })
            } else if (ev.kind === 'scandal') {
              next.polls = clampPct(next.polls - 1)
              next.trust = clampPct(next.trust - 2)
              next.hansard = pushHansard(next.hansard, {
                week: next.weeksElapsed,
                year: next.date.year,
                chamber: 'commons',
                type: 'project_scandal',
                summary: `Scandal hits ${template.name}.`
              })
            }
          }
        }

        // Real income sources, applied before the weekly plan spend: Short Money is
        // actual UK state funding for opposition parties, paid per seat held (real
        // 2023-24 rate ~£19,400/seat/year, simplified here to a flat weekly figure);
        // membership/small-donor income is a rough trickle scaled by poll standing
        // (a more popular party plausibly has more members and small donors). This
        // is the missing "where does the money actually come from" answer — funds
        // previously only moved via the self-referential fundraising slider and
        // scripted event effects.
        {
          const seatCount = next.seatsActual?.[PLAYER_PARTY_ID] ?? 0
          const shortMoney = seatCount * (19400 / 52)
          const membershipIncome = 1000 + (next.polls ?? 0) * 260
          // Short Money is for opposition parties only.
          next = { ...next, funds: (next.funds ?? 0) + (next.inPower ? 0 : shortMoney) + membershipIncome + supportIncome(next) }
        }

        // Apply the weekly marketing plan (replaces old doAction flow).
        const { weeklyPlan, weeklyBudget, mediaChannelMix } = get()
        const clampedBudget = Math.min(weeklyBudget ?? 0, next.funds)
        const planDelta = applyWeeklyPlan(next, weeklyPlan, clampedBudget, next.mediaHistory, mediaChannelMix)
        next = { ...next, ...planDelta }

        // Weekly drift happens every week, including weeks a trigger below cuts short.
        next = { ...next, ...driftPolls(next) }
        if (next.inPower) next = { ...next, ...governWeek(next) }
        next = { ...next, ...peopleWeek(next, computeLeadershipSecurity(next)), ground: (next.ground ?? 0) * 0.97 }
        next.seatsProjected = computeSeatProjection(next)

        // A campaign replaces everything else: one decision a week until polling day.
        if (next.campaign) {
          set({ G: { ...next, running: false }, pendingEvents: [...get().pendingEvents, campaignCard(next)] })
          return
        }

        set({ G: next })
        get().runBackground(G)
        next = get().G

        // 4b. Reaction-chain check: materialize any scheduled reactions due this week.
        const dueReactions = (next.scheduledReactions ?? []).filter((r) => r.triggerWeek <= next.weeksElapsed)
        if (dueReactions.length > 0) {
          const remaining = (next.scheduledReactions ?? []).filter((r) => r.triggerWeek > next.weeksElapsed)
          const materialized = dueReactions
            .map((r) => [...EVENTS, ...TRADE_EVENTS, ...CYBER_EVENTS].find((e) => e.id === r.payload?.eventId))
            .filter(Boolean)
          set({
            pendingEvents: [...get().pendingEvents, ...materialized],
            G: { ...next, scheduledReactions: remaining, running: false }
          })
          return
        }

        if (get().pendingEvents.length > 0) return

        // 5. Conference trigger. Any week in October or November counts, so another event
        // landing in the first week of October cannot cancel the whole conference.
        if ((next.date.month === 10 || next.date.month === 11) && next.date.year !== next.lastConfYear) {
          set({ G: { ...next, running: false } })
          useConferenceStore.getState().openConference(next.date.year)
          return
        }

        // 6. PMQ trigger. Phase F1: only fire during sitting weeks (recess skips PMQ).
        if (isSittingWeek(next.date) && next.weeksElapsed - next.pmqWeek >= (next.inPower ? 8 : 10) && next.weeksElapsed > 4) {
          get().queuePMQ()
          set({ G: { ...get().G, pmqWeek: next.weeksElapsed, running: false } })
          return
        }

        // 7. Local elections, every spring.
        if ((next.date.month === 4 || next.date.month === 5) && (next.localElecWeek === 0 || next.weeksElapsed - next.localElecWeek > 40)) {
          const result = localElections(next)
          set({
            pendingEvents: [...get().pendingEvents, localCard(next, result)],
            G: {
              ...next,
              running: false,
              localElecWeek: next.weeksElapsed,
              councillors: result.player,
              hansard: pushHansard(next.hansard, { week: next.weeksElapsed, year: next.date.year, chamber: 'commons', type: 'local_elections', summary: `Local elections: ${result.player} council seats, ${result.councils} councils.` })
            }
          })
          return
        }

        // 7b. The government calls an election, or the five years run out.
        if (decideElectionCall(next, Math.random)) {
          set({ G: next })
          get().startCampaign(next.inPower ? 'limit' : 'government')
          return
        }

        // Running stories take their next step before anything random happens.
        const story = storyWeek(next)
        next = { ...next, stories: story.stories }
        if (story.due) {
          set({ G: { ...next, running: false }, pendingEvents: [...get().pendingEvents, storyCard(next, story.due)] })
          return
        }
        set({ G: next })

        const inParliament = next.weeksElapsed - next.parliamentFirstSatWeek
        if (!next.inPower && next.startType !== 'contender' && inParliament > 72 && next.lastBreakthrough !== next.parliamentFirstSatWeek &&
            next.polls - next.pollBase >= (next.startType === 'insurgent' ? 9 : 8)) {
          set({
            G: { ...next, running: false, lastBreakthrough: next.parliamentFirstSatWeek },
            pendingEvents: [...get().pendingEvents, get().breakthroughCard(next)]
          })
          return
        }

        if (next.inPower) {
          get().governmentEvents()
          if (get().pendingEvents.length > 0) return
        }

        // 8a. Leadership security check (F8): player's own jeopardy crisis.
        // Positioned near gov-delivery-crisis since this is the player's equivalent crisis.
        // Threshold: 35 (security score 0-100); consecutive weeks threshold: 4 weeks.
        const leadershipSecurity = computeLeadershipSecurity(next)
        const LEADERSHIP_SECURITY_THRESHOLD = 35
        const LEADERSHIP_WEEKS_THRESHOLD = 4
        if (leadershipSecurity < LEADERSHIP_SECURITY_THRESHOLD) {
          next.weeksBelowThreshold = (next.weeksBelowThreshold ?? 0) + 1
        } else {
          next.weeksBelowThreshold = 0
        }
        const immune = next.weeksElapsed - (next.lastChallengeWeek ?? -99) < 48
        if ((next.weeksBelowThreshold ?? 0) >= LEADERSHIP_WEEKS_THRESHOLD && !immune) {
          set({ G: next })
          get().queueLeadershipChallenge('Weeks of bad headlines and worse morale have taken their toll.')
          return
        }

        // 8b. Government dynamism, driven by a rule-based government AI (no LLM,
        // no runtime API — a weighted decision over strategic options scored against
        // the government's actual situation: poll gap, trust, fiscal headroom, and
        // how fast the player is rising). 'routine' keeps the old ~15%-chance flat
        // GOV_EVENTS draw; the other three are deliberate weighted picks that always
        // fire once chosen, since they represent the government actively choosing
        // to act rather than a random background occurrence.
        const govPollTrend = getDelta(next.history ?? [], 'polls', 4)
        const govAction = next.inPower ? 'none' : decideGovAction(next, govPollTrend, Math.random)

        if (govAction === 'giveaway') {
          const measures = [
            { name: 'a pre-election income tax cut', economy: { bondYield: 0.4, inflation: 0.2 } },
            { name: 'a one-off cost-of-living support payment', economy: { headroom: -3 } },
            { name: 'a public-sector pay rise', economy: { headroom: -2.5, inflation: 0.1 } }
          ]
          const measure = measures[Math.floor(Math.random() * measures.length)]
          const cur = next
          const headline = `Government announces ${measure.name} in an apparent bid to shore up support.`
          const updated = {
            ...cur,
            govPolls: clampPct(cur.govPolls + 1.5),
            economy: Object.fromEntries(
              Object.entries({ ...cur.economy, ...measure.economy }).map(([k, v]) =>
                BOUNDS[k] ? [k, clamp(v, ...BOUNDS[k])] : [k, v]
              )
            ),
            hansard: pushHansard(cur.hansard, {
              week: cur.weeksElapsed,
              year: cur.date.year,
              chamber: 'commons',
              type: 'gov_giveaway',
              summary: headline
            }),
            pressLog: logPressStory(cur.pressLog, {
              week: cur.weeksElapsed,
              year: cur.date.year,
              headline,
              favoursPlayer: false
            }),
            running: false
          }
          set({ G: updated })
          next = updated
        } else if (govAction === 'reshuffle') {
          const cur = next
          const govCast = cur.govCast ?? []
          const weakest = govCast.filter((m) => m.id !== 'pm').sort((a, b) => a.approval - b.approval)[0]
          if (weakest) {
            const updatedGovCast = reshuffle(govCast, weakest.id, SUCCESSOR_NAMES, Math.random)
            const successor = updatedGovCast.find((m) => m.id === weakest.id)
            const headline = `${weakest.name} moved on as ${weakest.role} in a pre-emptive reshuffle; ${successor?.name ?? 'a successor'} appointed in an apparent bid to reset the government's narrative.`
            const updated = {
              ...cur,
              govCast: updatedGovCast,
              govTrust: clampPct(cur.govTrust + 2),
              hansard: pushHansard(cur.hansard, {
                week: cur.weeksElapsed,
                year: cur.date.year,
                chamber: 'commons',
                type: 'gov_reshuffle',
                summary: headline
              }),
              pressLog: logPressStory(cur.pressLog, {
                week: cur.weeksElapsed,
                year: cur.date.year,
                headline,
                favoursPlayer: false
              }),
              running: false
            }
            set({ G: updated })
            next = updated
          }
        } else if (govAction === 'attack') {
          const cur = next
          const attacks = [
            `Ministers question whether ${cur.party} is ready for office.`,
            `Chancellor claims ${cur.party} plans "do not add up".`,
            `Government launches attack adverts against ${cur.party}.`,
            `${cur.party} "all slogans, no sums", says Prime Minister.`,
            `Cabinet fans out across the airwaves to attack ${cur.party}.`
          ]
          const lastLine = (cur.pressLog ?? []).slice(-8).map((x) => x.headline)
          const fresh = attacks.filter((x) => !lastLine.includes(x))
          const headline = (fresh.length ? fresh : attacks)[Math.floor(Math.random() * (fresh.length || attacks.length))]
          const updated = {
            ...cur,
            polls: clampPct(cur.polls - 0.4),
            trust: clampPct(cur.trust - 1),
            hansard: pushHansard(cur.hansard, {
              week: cur.weeksElapsed,
              year: cur.date.year,
              chamber: 'commons',
              type: 'gov_attack',
              summary: headline
            }),
            pressLog: logPressStory(cur.pressLog, {
              week: cur.weeksElapsed,
              year: cur.date.year,
              headline,
              favoursPlayer: false
            }),
            running: false
          }
          set({ G: updated })
          next = updated
        } else if (govAction !== 'none' && Math.random() < 0.15) {
          const pick = pickPreferringUnused(GOV_EVENTS, next.usedGovEventIds)
          if (pick) {
            const cur = next

            // E3: Interpolate cast names into the headline
            const interpolatedHeadline = interpolateCast(pick.headline, cur.govCast ?? [])

            // E3: Handle scandal-kind events with cast resolution
            let updatedGovCast = cur.govCast ?? []
            let castEffect = ''
            if (pick.kind === 'scandal') {
              const castResult = resolveCastEvent(updatedGovCast, 'scandal', Math.random)
              if (castResult.ministerId) {
                const minister = updatedGovCast.find((m) => m.id === castResult.ministerId)
                if (minister) {
                  // Apply changes to that minister
                  updatedGovCast = updatedGovCast.map((m) =>
                    m.id === castResult.ministerId
                      ? {
                          ...m,
                          approval: Math.max(5, m.approval - castResult.approvalDrop),
                          scandalRisk: Math.min(30, m.scandalRisk + castResult.scandalRiskRise)
                        }
                      : m
                  )

                  if (castResult.resign || castResult.leadershipChallenge) {
                    const departed = updatedGovCast.find((m) => m.id === castResult.ministerId)
                    updatedGovCast = reshuffle(updatedGovCast, castResult.ministerId, SUCCESSOR_NAMES, Math.random)
                    const successor = updatedGovCast.find((m) => m.id === castResult.ministerId)
                    if (departed && successor) {
                      if (castResult.leadershipChallenge) {
                        castEffect = ` ${departed.name} faces leadership challenge and is replaced by ${successor.name}.`
                      } else {
                        castEffect = ` ${departed.name} resigns as ${minister.role}; ${successor.name} appointed.`
                      }
                    }
                  }
                }
              }
            }

            const newGovPolls = clampPct(cur.govPolls + (pick.govPollsEffect ?? 0))
            const newGovTrust = clampPct(cur.govTrust + (pick.govTrustEffect ?? 0))
            const newHansard = pushHansard(cur.hansard, {
              week: cur.weeksElapsed,
              year: cur.date.year,
              chamber: 'commons',
              type: 'gov_event',
              summary: interpolatedHeadline + castEffect
            })
            const newPressLog = logPressStory(cur.pressLog, {
              week: cur.weeksElapsed,
              year: cur.date.year,
              headline: interpolatedHeadline,
              favoursPlayer: pick.kind !== 'success'
            })
            const updated = {
              ...cur,
              govCast: updatedGovCast,
              govPolls: newGovPolls,
              govTrust: newGovTrust,
              hansard: newHansard,
              pressLog: newPressLog,
              usedGovEventIds: [...(cur.usedGovEventIds ?? []), pick.id],
              running: false
            }
            set({ G: updated })
            next = updated
          }
        }

        // 8e. Advisor push: ties a pendingEvent to one of the player's own committed
        // manifesto pledges, on a different cadence (every 6 weeks) than the generic
        // periodic draw below, so it doesn't compete for the same tick. Only fires if
        // at least one policy area has actually been committed to.
        if (!next.inPower && next.weeksElapsed % 6 === 0 && Object.keys(next.policies ?? {}).length > 0) {
          const advisorEvent = buildAdvisorPushEvent(next)
          if (advisorEvent) {
            set({
              pendingEvents: [...get().pendingEvents, advisorEvent],
              G: { ...next, lastAdvisorPushAreaId: advisorEvent.advisorAreaId, running: false }
            })
            return
          }
        }

        // 8f. Shadow Cabinet spotlight: your own team actively doing something
        // (manifesto suggestion, TV appearance, newspaper column), own cadence
        // (every 7 weeks) so it doesn't collide with the advisor push (6) or the
        // generic periodic draw (8).
        if (next.weeksElapsed % 7 === 0 && (next.shadowCabinet ?? []).length > 0) {
          const spotlightEvent = buildShadowSpotlightEvent(next, Math.random)
          if (spotlightEvent) {
            set({
              pendingEvents: [...get().pendingEvents, spotlightEvent],
              G: { ...next, lastShadowSpotlightAreaId: spotlightEvent.lastShadowSpotlightId, running: false }
            })
            return
          }
        }

        // 9. Periodic random event.
        if (!next.inPower && next.weeksElapsed % 8 === 0) {
          const candidates = EVENTS.filter((e) => !e.isLocalElection && e.tag !== 'FOLLOW-UP' && !STRATEGY_MOMENT_IDS.includes(e.id) && (!e.econPrecondition || e.econPrecondition(next.economy)))
          const pick = pickPreferringUnused(candidates, next.usedEventIds)
          get().queueEvent(pick.id)
          set({ G: { ...get().G, running: false } })
          return
        }

        // 9b. Fiscal/strategy moment: the big set-piece cards, twice a year (aligned
        // with the real Budget cadence), each usable once per game — no fallback to
        // repeats once all three have fired, unlike the generic pools.
        if (!next.inPower && next.weeksElapsed % 26 === 0) {
          const unusedStrategy = STRATEGY_MOMENT_IDS.filter((id) => !(next.usedEventIds ?? []).includes(id))
          if (unusedStrategy.length > 0) {
            const pickId = unusedStrategy[Math.floor(Math.random() * unusedStrategy.length)]
            get().queueEvent(pickId)
            set({ G: { ...get().G, running: false } })
            return
          }
        }

        // 8c. Cyber crime: extends the weekly random-event draw (Phase D §14.3) at a
        // smaller ~5% probability, mutually exclusive with the section 9 draw above
        // since both early-return. De-duped via usedCyberEventIds.
        if (!next.inPower && Math.random() < 0.05) {
          const pick = pickPreferringUnused(CYBER_EVENTS, next.usedCyberEventIds)
          if (pick) {
            const { pendingEvents } = get()
            set({
              pendingEvents: [...pendingEvents, pick],
              G: { ...next, usedCyberEventIds: [...new Set([...(next.usedCyberEventIds ?? []), pick.id])], running: false }
            })
            return
          }
        }

        // 8d. Trade/macro/regulator-flavoured events (Phase D §15): extends the same
        // weekly random-event draw pattern as 8c above at a slightly larger ~8%
        // probability, mutually exclusive with 8c/9 since all three early-return.
        // De-duped via usedTradeEventIds. Regulator-friction cards specifically are
        // about *government* policy independence, so they're excluded from this pool
        // while the player is in opposition (those only fire via the inPower-gated
        // 9b2 check below, tied to the player's own bill reaching committee).
        if (!next.inPower && Math.random() < 0.08) {
          const pool = TRADE_EVENTS.filter((e) => !e.id.startsWith('trade_regulator_friction_'))
          const pick = pickPreferringUnused(pool, next.usedTradeEventIds)
          if (pick) {
            const { pendingEvents } = get()
            set({
              pendingEvents: [...pendingEvents, pick],
              G: { ...next, usedTradeEventIds: [...new Set([...(next.usedTradeEventIds ?? []), pick.id])], running: false }
            })
            return
          }
        }

        // 9d. By-elections: one or two a year, in your seats or someone else's.
        if (get().pendingEvents.length === 0 && Math.random() < 1 / 30) {
          get().queueByElection()
          if (get().pendingEvents.length > 0) return
        }

        // F5: Strategic make-way resignation check. A hostile rebel may trigger a
        // controlled resignation to create a by-election opportunity for a leadership rival.
        {
          const cur = get().G
          if (cur.rebels?.length > 0 && cur.mps.length > 1 && cur.lastMakeWay !== cur.parliamentFirstSatWeek) {
            const result = resolveStrategicResignation(cur.rebels)
            if (result.shouldTriggerMakeWay) {
              const mp = cur.mps[Math.floor(Math.random() * cur.mps.length)]
              const seatName = CONSTITUENCIES.find((c) => c.id === mp.constituencyId)?.name
              const choice = (text, outcomeTxt, effect, rebelShift) => ({ text, outcomeTxt, effect, outcome: 'neutral', rebel: { key: result.rivalId, loyalty: rebelShift } })
              set({
                pendingEvents: [...get().pendingEvents, {
                  id: `makeway_${mp.constituencyId}_${cur.weeksElapsed}`,
                  tag: 'STRATEGIC',
                  title: `A seat is being cleared for ${result.rivalName}`,
                  body: `Your MP for ${seatName} is ready to stand aside so that ${result.rivalName} can get back into the spotlight. Your whips smell a leadership bid.`,
                  choices: [
                    choice(`Bring ${result.rivalName} inside the tent`, 'You give them a job and a reason to behave.', { partyMorale: 2, trust: -1 }, 30),
                    choice('Block the deal', 'They are furious, and say so to anyone who will listen.', { partyMorale: -4, party: 2 }, -10),
                    choice('Let it happen and say nothing', 'The plotting continues in plain sight.', { partyMorale: -1 }, -3)
                  ]
                }],
                G: { ...get().G, running: false, lastMakeWay: cur.parliamentFirstSatWeek }
              })
              return
            }
          }
        }

        if (get().pendingEvents.length > 0) return
      },

      // A new party's moment: once a parliament, if you have been climbing, the chance to break through.
      breakthroughCard: (G) => {
        const choice = (text, outcomeTxt, effect, extra = {}) => ({ text, outcomeTxt, effect, outcome: 'positive', ...extra })
        return {
          id: `breakthrough_${G.weeksElapsed}`,
          tag: 'Breakthrough',
          art: 'GENERAL ELECTION',
          title: 'The country is looking for someone else',
          body: `Voters are restless with both big parties, and you are up ${Math.round(G.polls - G.pollBase)} points since the last election. Chances like this do not come twice. What do you do with it?`,
          choices: [
            choice('Go big: a national tour and a bold offer', 'Halls fill up. People start to believe you could win.', { polls: 3, vision: 3, funds: -Math.round(G.funds * 0.4) }, { floor: 2 }),
            choice('Recruit serious people and look ready', 'Quieter, but the support is more likely to stick.', { polls: 1, trust: 6, economics: 3 }, { floor: 3 }),
            choice('Keep your head down and avoid mistakes', 'The moment passes. So does the risk.', { partyMorale: -5 }, { floor: 0, outcome: 'neutral' })
          ]
        }
      },

      // What happens every week whatever else is going on: bills, rates, the Budget, knock-on effects.
      runBackground: (G) => {
        // Bills only move through Parliament when you are the government.
        if (get().G.inPower) {
          const lifecycleDelta = advancePolicyLifecycle(get().G)
          set({ G: { ...get().G, ...lifecycleDelta } })

          // 9b2. Regulator-friction check (Phase D §15): reuses the policyLifecycle
          // 'committee' stage already computed above plus REGULATORS data — when a
          // policy area with an associated high-independence regulator just reached
          // 'committee', there's a small chance of a friction event firing via the
          // existing pendingEvents/reaction-chain machinery (no new state machinery).
          {
            const cur = get().G
            const lifecycle = cur.policyLifecycle ?? {}
            for (const reg of REGULATORS) {
              const state = lifecycle[reg.remit]
              if (state?.status === 'committee' && reg.independence >= 65 && Math.random() < 0.08) {
                const frictionEvent = TRADE_EVENTS.find((e) => e.id === `trade_regulator_friction_${reg.id}`)
                if (frictionEvent && !get().pendingEvents.some((e) => e.id === frictionEvent.id)) {
                  set({
                    pendingEvents: [...get().pendingEvents, frictionEvent],
                    G: { ...get().G, running: false }
                  })
                }
                break
              }
            }
          }

          // 9c. Hansard logging for any policy lifecycle status changes this tick.
          {
            const cur = get().G
            const prevLifecycle = G.policyLifecycle ?? {}
            let hansardLog = cur.hansard
            for (const [areaId, state] of Object.entries(cur.policyLifecycle ?? {})) {
              const prevState = prevLifecycle[areaId]
              if (!prevState || prevState.status !== state.status) {
                hansardLog = pushHansard(hansardLog, {
                  week: cur.weeksElapsed,
                  year: cur.date.year,
                  chamber: state.status === 'lords' ? 'lords' : 'commons',
                  type: 'policy_status',
                  summary: `${areaId} policy moved to "${state.status}".`
                })
              }
            }
            set({ G: { ...cur, hansard: hansardLog } })
          }
        }

        // 9e. Devolved alignment drift (section 8) — drifts slowly toward/away based on
        // ideology distance between G.ideology and each body's dominant party lean.
        {
          const cur = get().G
          const newAlignment = { ...(cur.devolvedAlignment ?? {}) }
          for (const body of DEVOLVED_BODIES) {
            const dominantParty = PARTIES.find((p) => p.id === body.dominantParty)
            if (!dominantParty) continue
            const distance = Math.abs((cur.ideology ?? 50) - dominantParty.leanIdeology)
            const target = Math.max(0, 100 - distance)
            const current = newAlignment[body.id] ?? body.alignmentWithWestminster
            newAlignment[body.id] = current + (target - current) * 0.02
          }
          set({ G: { ...cur, devolvedAlignment: newAlignment } })
        }

        // F1: MPC rate decision (discrete, at MPC weeks only). Non-pausing background update.
        {
          const cur = get().G
          const nextMpcWeek = (cur.mpcWeek ?? 0) + 1
          let updated = { ...cur, mpcWeek: nextMpcWeek }
          if (isMpcWeek(updated)) {
            // Business-outlook signal for the Committee: recent FTSE trend as a
            // % move over roughly one MPC cycle, fed into decideRateMove alongside
            // inflation/growth so the rate decision reflects market confidence too.
            const ftseTrend = getDelta(updated.history ?? [], 'stockMarketIndex', 6)
            const ftseBaseline = updated.economy.stockMarketIndex || 8200
            const outlookPct = (ftseTrend / ftseBaseline) * 100
            const rateDelta = decideRateMove(updated.economy, outlookPct)
            const newRate = clamp(updated.economy.interestRate + rateDelta, ...BOUNDS.interestRate)
            updated = {
              ...updated,
              economy: { ...updated.economy, interestRate: newRate },
              mpcWeek: 0
            }
            // Log the MPC decision regardless of outcome (hold/cut/hike).
            const verb = rateDelta === 0 ? 'holds' : rateDelta > 0 ? 'raises' : 'cuts'
            const decisionMsg = `Bank of England ${verb} interest rates ${rateDelta === 0 ? 'at' : 'to'} ${newRate.toFixed(2)}%`
            updated.hansard = pushHansard(updated.hansard, {
              week: updated.weeksElapsed,
              year: updated.date.year,
              chamber: 'commons',
              type: 'monetary_policy',
              summary: decisionMsg
            })
            updated.pressLog = logPressStory(updated.pressLog, {
              week: updated.weeksElapsed,
              year: updated.date.year,
              headline: decisionMsg,
              favoursPlayer: false
            })
          }
          set({ G: updated })
        }

        // F1: Budget week headroom/debt adjustment (discrete, every ~26 weeks). Non-pausing background update.
        // F3: Also enqueue a pausing "Budget Response" event if standing is 'official'.
        {
          const cur = get().G
          const nextBudgetWeek = (cur.budgetWeek ?? 0) + 1
          let updated = { ...cur, budgetWeek: nextBudgetWeek }
          if (isBudgetWeek(updated)) {
            // Apply the discrete headroom drain via transmission, gated to Budget weeks only.
            const transmissionResult = applyTransmission(updated.economy, G.economy, { applyHeadroomDrain: true })
            updated = {
              ...updated,
              economy: transmissionResult.economy,
              budgetWeek: 0
            }
            // Log OBR-style forecast summary.
            const summary = `Autumn Budget: debt ${updated.economy.debt.toFixed(1)}% GDP, headroom £${updated.economy.headroom.toFixed(1)}bn.`
            updated.hansard = pushHansard(updated.hansard, {
              week: updated.weeksElapsed,
              year: updated.date.year,
              chamber: 'commons',
              type: 'budget',
              summary: summary
            })
            updated.pressLog = logPressStory(updated.pressLog, {
              week: updated.weeksElapsed,
              year: updated.date.year,
              headline: summary,
              favoursPlayer: false
            })

            // F3: Enqueue Budget Response pausing event only for 'official' opposition standing.
            const standing = updated.oppositionStanding ?? 'minor'
            if (standing === 'official' && !updated.inPower) {
              const budgetResponseEvent = {
                id: 'budget_response_' + updated.weeksElapsed,
                tag: 'BUDGET RESPONSE',
                tagBg: '#185FA5',
                tagColor: '#ffffff',
                title: 'Chancellor delivers the Budget — your response',
                body: `The government has announced a Budget with debt at ${updated.economy.debt.toFixed(1)}% of GDP and headroom of £${updated.economy.headroom.toFixed(1)}bn. As Leader of the Official Opposition, you must respond to the key measures.`,
                choices: [
                  {
                    text: 'Welcome the measures cautiously',
                    effect: { polls: 2, trust: 1 },
                    outcome: 'neutral',
                    outcomeTxt: 'Your measured response is well received.'
                  },
                  {
                    text: 'Attack the Budget as a missed opportunity',
                    effect: { polls: 3, trust: -1 },
                    outcome: 'neutral',
                    outcomeTxt: 'Your opposition cuts through, though you face criticism for being negative.'
                  },
                  {
                    text: 'Demand the government announce specific concessions',
                    effect: { polls: 1, trust: 2 },
                    outcome: 'neutral',
                    outcomeTxt: 'Your demands carry weight as Official Opposition, but the government resists.'
                  }
                ]
              }
              set({
                pendingEvents: [...get().pendingEvents, budgetResponseEvent],
                G: { ...updated, running: false }
              })
            } else set({ G: updated })
          }
        }

        // E2: Economic transmission (non-pausing background update).
        // Apply knock-on effects between economic indicators (rates → household blocs, etc.).
        // Phase F1: headroom drain is only applied at Budget weeks (above), so pass applyHeadroomDrain: false.
        {
          const cur = get().G
          const transmissionResult = applyTransmission(cur.economy, G.economy, { applyHeadroomDrain: false })
          const newBlocs = { ...cur.blocs }
          for (const [blocId, delta] of Object.entries(transmissionResult.blocDeltas)) {
            newBlocs[blocId] = clampPct((newBlocs[blocId] ?? 0) + delta)
          }
          const updatedTrust = clampPct((cur.trust ?? 50) + transmissionResult.trustDelta)
          set({
            G: {
              ...cur,
              economy: transmissionResult.economy,
              blocs: newBlocs,
              trust: updatedTrust
            }
          })
        }

        // E2: Apply any pending effects due this week (non-pausing background update).
        {
          const cur = get().G
          const due = (cur.pendingEffects ?? []).filter((p) => p.triggerWeek <= cur.weeksElapsed)
          const remaining = (cur.pendingEffects ?? []).filter((p) => p.triggerWeek > cur.weeksElapsed)
          let updated = { ...cur, pendingEffects: remaining }
          for (const pe of due) {
            const effectDelta = applyEffect(updated, pe.effect)
            updated = { ...updated, ...effectDelta }
            if (pe.note) {
              updated.pressLog = logPressStory(updated.pressLog, {
                week: updated.weeksElapsed,
                year: updated.date.year,
                headline: pe.note
              })
              updated.hansard = pushHansard(updated.hansard, {
                week: updated.weeksElapsed,
                year: updated.date.year,
                chamber: 'commons',
                type: 'delayed_effect',
                summary: pe.note
              })
            }
          }
          set({ G: updated })
        }

        // 10. recalcPolls (after transmission + pending effects so polls reflect bloc/economy changes).
        set({ G: { ...get().G, ...recalcPolls(get().G) } })
      },

      // The ticker is the single source of truth for "is time running". G.running gets
      // cleared by background events, which used to leave the button saying Play while
      // the clock carried on, with no way to stop it.
      togglePlay: () => {
        const { G, ticker } = get()
        if (!G) return
        if (ticker) {
          clearInterval(ticker)
          set({ G: { ...G, running: false }, ticker: null, autoPlayWanted: false })
        } else {
          get().startTicker()
          set({ autoPlayWanted: true })
        }
      },

      dismissResult: () => set({ lastResult: null }),

      // Back to the start screen. The game in progress is kept as the "last session" save.
      quitToMenu: () => {
        const { ticker, G } = get()
        if (ticker) clearInterval(ticker)
        if (G && !G.gameOver) get().saveToSlot(0)
        useConferenceStore.getState().reset()
        set({ ...UI_DEFAULTS, G: null, outcomeLog: [], activeTab: 'briefing' })
      },

      // Starts the auto-advance interval. Factored out of togglePlay so that
      // resolving an event/PMQ/leadership vote etc. can resume play automatically
      // when the player had autoplay running before a pausing event interrupted it,
      // instead of forcing them to click Play again after every single decision.
      startTicker: () => {
        const { G, ticker } = get()
        if (!G || ticker) return
        const id = setInterval(() => {
          const state = get()
          if (!state.G || state.G.gameOver || state.pendingEvents.length > 0 || useConferenceStore.getState().open) {
            clearInterval(id)
            set({ ticker: null, G: state.G ? { ...state.G, running: false } : null })
            return
          }
          state.advanceWeek()
        }, 1500)
        set({ G: { ...G, running: true }, ticker: id })
      },

      // Call after any action that may have cleared the last pendingEvent — if the
      // player had autoplay on before a pausing event interrupted it, resume the
      // ticker now that there's nothing left to resolve.
      resumeAutoPlayIfWanted: () => {
        const { G, pendingEvents, autoPlayWanted, ticker } = get()
        if (!G || G.gameOver || !autoPlayWanted || pendingEvents.length > 0 || useConferenceStore.getState().open) return
        if (ticker) {
          // The old interval from before the pause is still alive (it only notices
          // a pause on its own next 1500ms tick) — it'll keep advancing weeks fine,
          // but the trigger-ladder branch that paused us already set running:false.
          // Just correct the flag so the Play/Pause button reflects reality.
          if (!G.running) set({ G: { ...G, running: true } })
        } else {
          get().startTicker()
        }
      },

      resolveEvent: (eventId, choiceIdx) => {
        const event = get().pendingEvents.find((e) => e.id === eventId)
        if (!event) return
        const choice = event.choices[choiceIdx]
        if (!choice || choice.locked) return
        const before = get().G
        const logStart = get().outcomeLog.length

        get().applyEff(choice.effect)
        {
          const cur = get().G
          const updated = { ...cur, relations: reactions(cur, choice.effect) }
          if (choice.delivery) {
            const performance = { ...cur.govPerformance }
            for (const [area, d] of Object.entries(choice.delivery)) performance[area] = clamp((performance[area] ?? 50) + d, 5, 95)
            updated.govPerformance = performance
          }
          if (choice.patience && cur.coalition) updated.coalition = { ...cur.coalition, patience: clamp(cur.coalition.patience + choice.patience, 0, 100) }
          if (choice.ideologyShift) updated.ideology = clamp(cur.ideology + choice.ideologyShift, 5, 95)
          set({ G: updated })
        }

        if (Array.isArray(choice.schedules)) {
          for (const s of choice.schedules) {
            get().scheduleReaction({ sourceId: eventId, delayWeeks: s.delayWeeks, kind: s.kind, payload: s.payload })
          }
        }

        // E2: schedule any delayed effects from this choice.
        if (Array.isArray(choice.delayedEffects)) {
          for (const de of choice.delayedEffects) {
            get().scheduleEffect({ delayWeeks: de.delayWeeks, effect: de.effect, note: de.note })
          }
        }

        // Shadow Cabinet manifesto suggestion: accepting it actually changes the
        // committed stance for that policy area, same as choosePolicy would.
        if (choice.isManifestoSuggestion) {
          get().choosePolicy(choice.manifestoAreaId, choice.manifestoStanceId)
        }

        // TV kickoff: attending yourself on an audience/interview-format show starts
        // a multi-round exchange (round 1) instead of a single roll — Question Time's
        // real format is the studio audience asking direct questions; Kuenssberg/
        // Newsnight are host-led interviews. You answer specific questions yourself,
        // same pattern as PMQ's exchange mechanic, rather than one dice roll standing
        // in for the whole appearance.
        if (choice.isTvKickoff) {
          const roundEvent = buildTvRoundEvent(choice.tvShow, choice.tvAreaLabel, choice.tvFormat, 1, choice.tvTotalRounds, get().G?.weeksElapsed ?? 0, get().G?.inPower)
          if (roundEvent) {
            set({ pendingEvents: [...get().pendingEvents, roundEvent] })
          }
        }

        // TV round resolution: each round's effect is already applied via the normal
        // applyEff(choice.effect) call above (same convention as PMQ exchanges — the
        // choice itself carries the effect, no separate dice roll). This just decides
        // whether to queue the next round or wrap up with a final press/Hansard note.
        if (choice.isTvRound) {
          const G = get().G
          if (G) {
            const nextRoundIdx = choice.tvRoundIdx + 1
            if (nextRoundIdx <= choice.tvTotalRounds) {
              const roundEvent = buildTvRoundEvent(choice.tvShow, choice.tvAreaLabel, choice.tvFormat, nextRoundIdx, choice.tvTotalRounds, G.weeksElapsed, G.inPower)
              if (roundEvent) {
                set({ pendingEvents: [...get().pendingEvents, roundEvent] })
              }
            } else {
              const who = G.leaderName || G.party
              const headline = `${who} wraps up the ${choice.tvShow} appearance on ${choice.tvAreaLabel}.`
              const newHansard = pushHansard(G.hansard, {
                week: G.weeksElapsed,
                year: G.date.year,
                chamber: 'commons',
                type: 'tv_appearance',
                summary: headline
              })
              const newPressLog = logPressStory(G.pressLog, {
                week: G.weeksElapsed,
                year: G.date.year,
                headline,
                favoursPlayer: true
              })
              set({
                G: { ...G, hansard: newHansard, pressLog: newPressLog },
                outcomeLog: [...get().outcomeLog, { id: eventId + '_wrapup', text: headline, type: 'neutral' }]
              })
            }
          }
        }

        // TV invitation resolution: outcome depends on which option was picked —
        // attending yourself is judged on your own charisma stat (higher stakes,
        // bigger swings either way); sending a minister is judged on their mediaSkill
        // (lower stakes). Resolved here rather than via a static effect, since the
        // quality of the appearance is genuinely a roll, not a scripted outcome.
        if (choice.isTvAppearance) {
          const G = get().G
          if (G) {
            const skillValue = choice.tvSkillSource === 'player' ? (G.stats?.charisma ?? 50) : (choice.tvMinisterSkill ?? 50)
            const threshold = skillValue / 100
            const magnitude = choice.tvRisk === 'high' ? 1.0 : 0.55
            const who = choice.tvSkillSource === 'player' ? (G.leaderName || G.party) : choice.tvMinisterName
            const roll = Math.random()
            let effect, headline
            if (roll < threshold) {
              effect = { polls: 0.6 * magnitude, media: 1, trust: 0.8 * magnitude }
              headline = `${who} dazzles on ${choice.tvShow}, landing a clear message on ${choice.tvAreaLabel}.`
            } else if (roll < threshold + (1 - threshold) * 0.6) {
              effect = { polls: 0.1 * magnitude }
              headline = `${who} has a mixed outing on ${choice.tvShow}, failing to land a clear message on ${choice.tvAreaLabel}.`
            } else {
              effect = { polls: -0.5 * magnitude, trust: -1 * magnitude, media: -1 * magnitude }
              headline = `${who} stumbles on a question about ${choice.tvAreaLabel} live on ${choice.tvShow} — an awkward clip is already doing the rounds.`
            }
            get().applyEff(effect)
            const updatedG = get().G
            const newHansard = pushHansard(updatedG.hansard, {
              week: updatedG.weeksElapsed,
              year: updatedG.date.year,
              chamber: 'commons',
              type: 'tv_appearance',
              summary: headline
            })
            const newPressLog = logPressStory(updatedG.pressLog, {
              week: updatedG.weeksElapsed,
              year: updatedG.date.year,
              headline,
              favoursPlayer: effect.polls > 0
            })
            set({
              G: { ...updatedG, hansard: newHansard, pressLog: newPressLog },
              outcomeLog: [...get().outcomeLog, { id: eventId + '_result', text: headline, type: effect.polls > 0 ? 'positive' : effect.polls < 0 ? 'negative' : 'neutral' }]
            })
          }
        }

        // F8: Leadership vote resolution. If this choice is marked as a leadership vote,
        // resolve it probabilistically based on surviveChance. Losing ends the game.
        // Winning leaves a lingering scar (small trust/partyMorale penalty).
        if (choice.isLeadershipVote) {
          const G = get().G
          if (G) {
            const survived = Math.random() < (choice.surviveChance ?? 0.5)
            if (!survived) {
              // Lost the vote — game over
              const newHansard = pushHansard(G.hansard, {
                week: G.weeksElapsed,
                year: G.date.year,
                chamber: 'commons',
                type: 'leadership_challenge',
                summary: 'Leadership election held: you have been removed as leader.'
              })
              const newPressLog = logPressStory(G.pressLog, {
                week: G.weeksElapsed,
                year: G.date.year,
                headline: 'Leadership election held: you have been removed as leader.',
                favoursPlayer: false
              })
              set({
                G: {
                  ...get().G,
                  gameOver: true,
                  gameOverReason: 'leadership_challenge',
                  hansard: newHansard,
                  pressLog: newPressLog
                }
              })
            } else {
              // Survived the vote but took a hit to morale and trust (lingering scar)
              const newTrust = clamp(G.trust - 3, 0, 100)
              const newPartyMorale = clamp(G.partyMorale - 3, 0, 100)
              const newHansard = pushHansard(G.hansard, {
                week: G.weeksElapsed,
                year: G.date.year,
                chamber: 'commons',
                type: 'leadership_challenge',
                summary: 'Leadership election held: you survive but with reduced authority.'
              })
              const newPressLog = logPressStory(G.pressLog, {
                week: G.weeksElapsed,
                year: G.date.year,
                headline: 'Leadership election held: you survive but with reduced authority.',
                favoursPlayer: false
              })
              set({
                G: {
                  ...get().G,
                  trust: newTrust,
                  partyMorale: newPartyMorale,
                  hansard: newHansard,
                  pressLog: newPressLog
                }
              })
            }
          }
        }

        if (event.isByElection) {
          get().resolveByElection(event, choice)
        }

        if (choice.floor) {
          const cur = get().G
          set({ G: { ...cur, blocBase: Object.fromEntries(Object.entries(cur.blocBase).map(([k, v]) => [k, clamp(v + choice.floor, 3, 55)])) } })
        }

        if (choice.rebel) {
          const cur = get().G
          set({ G: { ...cur, rebels: cur.rebels.map((r) => (r.key === choice.rebel.key ? { ...r, loyalty: clamp(r.loyalty + choice.rebel.loyalty, 5, 95) } : r)) } })
        }

        if (choice.sack) {
          get().replaceMinister(choice.sack)
        }
        if (choice.story) {
          const { sackedId, ...changes } = resolveStory(get().G, event, choice)
          set({ G: { ...get().G, ...changes } })
          if (sackedId) {
            const gone = get().G.shadowCabinet.find((m) => m.id === sackedId)
            set({ G: { ...get().G, lastReshuffleWeek: undefined } })
            get().replaceMinister(sackedId)
            if (gone) set({ G: { ...get().G, flags: { ...get().G.flags, sacked: { name: gone.name, week: get().G.weeksElapsed } } } })
          }
        }
        if (choice.isCampaign) {
          get().resolveCampaignChoice(choice)
        }
        if (choice.formation) {
          get().formGovernment(choice.formation)
        }
        if (choice.isConfidenceVote) {
          const cur = get().G
          if (Math.random() > choice.surviveChance) {
            set({ G: { ...cur, coalition: null } })
            get().startCampaign('confidence')
          }
        }

        // Read the queue and log fresh: the branches above may have added a follow-on card
        // (the next TV question, the King's Speech) or a result line of their own.
        const ownLog = choice.outcomeTxt ? [{ id: eventId, text: choice.outcomeTxt, type: choice.outcome }] : []
        const outcomeLog = [...get().outcomeLog, ...ownLog]
        const newLines = outcomeLog.slice(logStart)
        set({
          pendingEvents: get().pendingEvents.filter((e) => e.id !== eventId),
          outcomeLog,
          lastResult: {
            title: event.title,
            choice: choice.text,
            lines: newLines.map((l) => l.text),
            changes: diffState(before, get().G)
          }
        })
        get().resumeAutoPlayIfWanted()
      },

      choosePolicy: (areaId, stanceId) => {
        const G = get().G
        if (!G) return
        if (G.inPower) {
          const status = G.policyLifecycle?.[areaId]?.status
          if (G.policies[areaId] === stanceId && status !== 'stalled' && status !== 'withdrawn') return
          const lifecycle = { ...G.policyLifecycle }
          delete lifecycle[areaId]
          set({ G: { ...G, policies: { ...G.policies, [areaId]: stanceId }, policyLifecycle: lifecycle, costed: (G.costed ?? []).filter((id) => id !== areaId), govPerformance: { ...G.govPerformance, [areaId]: G.govPerformance[areaId] ?? 50 } } })
          return
        }
        const newPolicies = { ...G.policies, [areaId]: stanceId }
        const newGovPerformance = { ...G.govPerformance }
        if (G.inPower && newGovPerformance[areaId] === undefined) {
          newGovPerformance[areaId] = 50
        }
        // Pledges move you along the left-right line. Swapping one undoes the old shift first.
        const oppStances = POLICY_AREAS.find((p) => p.id === areaId)?.oppStances ?? []
        const shiftOf = (id) => oppStances.find((x) => x.id === id)?.ideologyShift ?? 0
        const ideology = clamp((G.ideology ?? 50) + (shiftOf(stanceId) - shiftOf(G.policies[areaId])) * 0.5, 5, 95)
        // Changing a pledge people have already heard can come back to haunt you.
        const flipped = G.policies[areaId] && G.policies[areaId] !== stanceId && G.weeksElapsed > 12
        const flags = flipped ? { ...G.flags, uturn: areaId } : G.flags
        const merged = { ...G, flags, ideology, policies: newPolicies, govPerformance: newGovPerformance }
        const pollDelta = recalcPolls(merged)
        set({ G: { ...merged, ...pollDelta } })

        // E2: handle delayedEffects from policy stances (if present).
        // Stances are simple id/name/description objects without an effect or delayedEffects field,
        // but this check is harmless for forward compatibility.
        const area = POLICY_AREAS.find((p) => p.id === areaId)
        const stances = G.inPower ? area?.govStances : area?.oppStances
        const stance = stances?.find((s) => s.id === stanceId)
        if (stance && Array.isArray(stance.delayedEffects)) {
          for (const de of stance.delayedEffects) {
            get().scheduleEffect({ delayWeeks: de.delayWeeks, effect: de.effect, note: de.note })
          }
        }
      },

      // Strategic seat targeting: pick a small number of marginal constituencies to
      // concentrate campaign resources on, boosting their projected swing (see
      // engine/seats.js). Capped at 5 — a real campaign can only spread so far, and
      // an uncapped list would just be "boost everywhere", defeating the point of
      // targeting at all. Toggling an already-targeted seat removes it.
      toggleTargetSeat: (constituencyId) => {
        const G = get().G
        if (!G) return
        const current = G.targetSeatIds ?? []
        if (current.includes(constituencyId)) {
          set({ G: { ...G, targetSeatIds: current.filter((id) => id !== constituencyId) } })
        } else if (current.length < 5) {
          set({ G: { ...G, targetSeatIds: [...current, constituencyId] } })
        }
      },

      // Phase D §14.2: propose a grand national project — immediate start, no
      // separate approval step, status 'underway' right away.
      proposeProject: (templateId) => {
        const G = get().G
        if (!G?.inPower) return
        const template = PROJECT_TEMPLATES.find((t) => t.id === templateId)
        if (!template) return
        if ((G.projects ?? []).some((p) => p.templateId === templateId && p.status === 'underway')) return
        const instance = {
          id: `${templateId}_${G.weeksElapsed}`,
          templateId,
          status: 'underway',
          startedWeek: G.weeksElapsed,
          weeksElapsed: 0,
          totalSpent: 0
        }
        set({ G: { ...G, projects: [...(G.projects ?? []), instance] } })
      },

      abandonProject: (projectId) => {
        const G = get().G
        if (!G) return
        const idx = (G.projects ?? []).findIndex((p) => p.id === projectId && p.status === 'underway')
        if (idx === -1) return
        const proj = G.projects[idx]
        const template = PROJECT_TEMPLATES.find((t) => t.id === proj.templateId)
        if (!template) return
        const newProjects = [...G.projects]
        newProjects[idx] = { ...proj, status: 'abandoned' }
        let merged = { ...G, projects: newProjects }
        const penalty = template.abandonPenalty ?? {}
        if (typeof penalty.polls === 'number') merged.polls = clampPct(merged.polls + penalty.polls)
        if (typeof penalty.trust === 'number') merged.trust = clampPct(merged.trust + penalty.trust)
        if (typeof penalty.techSovereignty === 'number') {
          merged.techSovereignty = clampPct(merged.techSovereignty + penalty.techSovereignty)
        }
        merged.hansard = pushHansard(merged.hansard, {
          week: merged.weeksElapsed,
          year: merged.date.year,
          chamber: 'commons',
          type: 'project_abandoned',
          summary: `${template.name} abandoned.`
        })
        set({ G: merged })
      },

      closeElectionResult: () => {
        const G = get().G
        if (!G?.lastElection) return
        set({ G: { ...G, lastElection: { ...G.lastElection, seen: true } } })
      },

      // Parliament is dissolved and the six-week campaign begins with its first decision.
      startCampaign: (calledBy) => {
        const G = get().G
        if (!G || G.campaign) return
        const why = {
          government: 'The government has called a general election.',
          player: 'You have asked for a dissolution. The country votes in six weeks.',
          limit: 'Parliament has run its five years.',
          confidence: 'You lost a confidence vote. Parliament is dissolved.'
        }[calledBy]
        const next = {
          ...G,
          running: false,
          campaign: { week: 0, calledBy },
          electionCalled: true,
          ground: 0,
          hansard: pushHansard(G.hansard, { week: G.weeksElapsed, year: G.date.year, chamber: 'commons', type: 'dissolution', summary: why })
        }
        const card = campaignCard(next)
        set({ G: next, lastResult: null, pendingEvents: [{ ...card, body: `${why} ${card.body}` }], pmqState: null })
      },

      callElection: () => {
        const { G, pendingEvents } = get()
        if (!G?.inPower || G.campaign || pendingEvents.length > 0 || G.weeksElapsed - G.parliamentFirstSatWeek < 48) return
        set({ activeTab: 'briefing' })
        get().startCampaign('player')
      },

      resolveCampaignChoice: (choice) => {
        let G = get().G
        if (!G?.campaign) return
        const extra = []
        if (choice.gamble) {
          const skill = G.stats[choice.gamble.stat] ?? 50
          const won = Math.random() < clamp(skill / 100, 0.2, 0.85)
          get().applyEff(won ? choice.gamble.win : choice.gamble.lose)
          extra.push({ id: 'gamble_' + G.weeksElapsed, text: won ? choice.gamble.winTxt : choice.gamble.loseTxt, type: won ? 'positive' : 'negative' })
          G = get().G
        }
        const cost = Math.round(G.funds * (choice.cost ?? 0))
        // Money buys votes, with less for each extra pound.
        const bought = cost > 0 ? Math.min(1.5, Math.sqrt(cost / 1e6)) : 0
        if (bought) get().applyEff({ polls: bought })
        G = get().G
        set({
          outcomeLog: [...get().outcomeLog, ...extra],
          G: {
            ...G,
            funds: G.funds - cost,
            govPolls: clamp(G.govPolls + (choice.gov ?? 0), 15, 55),
            ground: (G.ground ?? 0) + (choice.ground ?? 0),
            campaign: { ...G.campaign, week: G.campaign.week + 1 }
          }
        })
        if (choice.endsCampaign) get().holdElection()
      },

      holdElection: () => {
        const G = get().G
        if (!G) return
        // Polls are never quite right on the night.
        const night = { ...G, polls: clamp(G.polls + (Math.random() - 0.5) * 3, 3, 62) }
        const winners = winnersFor(night)
        const seats = countSeats(winners)
        const options = formationOptions(seats, G)
        const mine = seats.player ?? 0
        const before = G.seatsActual.player ?? 0
        const incumbent = G.inPower
        let next = withSeats(G, winners)
        next = { ...next, campaign: null, electionCalled: false, ground: 0, parliamentFirstSatWeek: G.weeksElapsed, mpcWeek: 0, budgetWeek: 0 }

        if (options.length === 0) {
          const governmentId = otherGovernment(seats)
          if (incumbent) {
            const left = leaveOffice(next, governmentId, clamp(G.govPolls + 4, 30, 44))
            next = { ...next, ...left, blocBase: Object.fromEntries(Object.entries(next.blocs).map(([k, v]) => [k, clamp(v - liftFor(left.policies, k), 0, 100)])) }
          } else {
            const changed = governmentId !== G.governmentPartyId
            next = { ...next, governmentPartyId: governmentId, govCast: changed ? castFor(governmentId) : next.govCast, govPollBase: 38, govTrust: 55 }
          }
        }
        next.oppositionStanding = deriveOppositionStanding(seats, next.governmentPartyId)
        const largest = Object.entries(seats).sort((a, b) => b[1] - a[1])[0]
        const headline = largest[0] === PLAYER_PARTY_ID
          ? `General election: ${G.party} is the largest party with ${mine} seats.`
          : `General election: ${partyName(largest[0], G)} is the largest party with ${largest[1]} seats. ${G.party} wins ${mine}.`
        next.lastElection = {
          year: G.date.year,
          seats,
          previous: G.seatsActual,
          share: night.polls,
          winnerName: partyName(largest[0], G),
          winnerPartyId: largest[0],
          governmentId: options.length === 0 ? next.governmentPartyId : null,
          majority: majorityOf(seats),
          canGovern: options.length > 0,
          lostOffice: incumbent && options.length === 0,
          seen: false
        }
        next.hansard = pushHansard(next.hansard, { week: G.weeksElapsed, year: G.date.year, chamber: 'commons', type: 'general_election', summary: headline })
        next.pressLog = logPressStory(next.pressLog, { week: G.weeksElapsed, year: G.date.year, headline, favoursPlayer: mine > before })
        next.seatsProjected = computeSeatProjection(next)
        set({ G: next, outcomeLog: [...get().outcomeLog, { id: 'election_' + G.weeksElapsed, text: headline, type: mine > before ? 'positive' : 'negative' }] })

        if (options.length === 1 && options[0].type === 'majority') {
          get().formGovernment(options[0])
        } else if (options.length > 0) {
          const card = {
            id: `formation_${G.weeksElapsed}`,
            tag: 'Hung Parliament',
            art: 'GENERAL ELECTION',
            title: 'Nobody has a majority. What do you do?',
            body: `You hold ${mine} seats and ${majorityOf(seats)} are needed to command the Commons.`,
            choices: options.map(formationChoice)
          }
          set({ pendingEvents: [...get().pendingEvents, card] })
        } else if (incumbent || mine < before * 0.75) {
          get().queueLeadershipChallenge(incumbent ? 'You have lost the election, and Downing Street with it.' : `You lost ${before - mine} seats.`)
        }
      },

      formGovernment: (option) => {
        const G = get().G
        if (!G) return
        const seats = G.seatsActual
        if (option.type === 'opposition') {
          const governmentId = otherGovernment(seats)
          let next = { ...G, governmentPartyId: governmentId, govCast: castFor(governmentId), govPollBase: 36 }
          if (G.inPower) {
            const left = leaveOffice(G, governmentId, clamp(G.govPolls + 4, 30, 44))
            next = { ...G, ...left, blocBase: Object.fromEntries(Object.entries(G.blocs).map(([k, v]) => [k, clamp(v - liftFor(left.policies, k), 0, 100)])) }
          }
          next.oppositionStanding = deriveOppositionStanding(seats, governmentId)
          next.lastElection = { ...G.lastElection, governmentId }
          set({ G: next })
          return
        }
        const rivalId = otherGovernment(seats)
        const rivalPolls = clamp(G.govPolls - (G.inPower ? 0 : 7), 22, 40)
        const office = G.inPower ? newTerm(G, option.partners, rivalId, rivalPolls) : takeOffice(G, rivalId, option.partners, rivalPolls)
        const headline = G.inPower ? `${G.party} stays in government.` : `${G.leaderName || G.party} is Prime Minister.`
        const next = { ...G, ...office, blocBase: { ...G.blocs }, oppositionStanding: 'official' }
        next.lastElection = { ...G.lastElection, governmentId: 'player' }
        next.hansard = pushHansard(next.hansard, { week: G.weeksElapsed, year: G.date.year, chamber: 'commons', type: 'government_formed', summary: headline })
        next.pressLog = logPressStory(next.pressLog, { week: G.weeksElapsed, year: G.date.year, headline, favoursPlayer: true })
        next.seatsProjected = computeSeatProjection(next)
        set({ G: next, outcomeLog: [...get().outcomeLog, { id: 'office_' + G.weeksElapsed, text: headline, type: 'positive' }] })
      },

      queueLeadershipChallenge: (why) => {
        const G = get().G
        if (!G) return
        const security = computeLeadershipSecurity(G)
        const vote = (text, outcomeTxt, effect, base) => {
          const surviveChance = clamp(base + (security - 50) / 100, 0.15, 0.92)
          const odds = surviveChance >= 0.7 ? 'you should win' : surviveChance >= 0.5 ? 'it will be close' : 'you will probably lose'
          return { text: `${text} (whips say ${odds})`, outcomeTxt, effect, outcome: 'neutral', isLeadershipVote: true, surviveChance }
        }
        set({
          G: { ...G, running: false, weeksBelowThreshold: 0, lastChallengeWeek: G.weeksElapsed },
          pendingEvents: [...get().pendingEvents, {
            id: 'leadership_challenge_' + G.weeksElapsed,
            tag: 'LEADERSHIP CHALLENGE',
            title: 'Your MPs move against you',
            body: `${why} Enough letters have gone in to force a vote on your leadership. How do you fight it?`,
            choices: [
              vote('Go on a reassurance tour, ruling out major changes', 'You work the tea rooms for a week.', { trust: 3, partyMorale: 2 }, 0.62),
              vote('Offer concessions and a partial reshuffle', 'You give the rebels some of what they want.', { partyMorale: -3 }, 0.74),
              vote('Defy them and call their bluff', 'You dare them to do it.', { trust: -5 }, 0.45)
            ]
          }]
        })
      },

      // The week's business of running the country: the Budget, your partners and the crises.
      governmentEvents: () => {
        const G = get().G
        if (!G?.inPower) return
        const push = (card, extra = {}) => set({ G: { ...get().G, running: false, ...extra }, pendingEvents: [...get().pendingEvents, card] })
        const weeks = G.weeksElapsed - G.officeWeek

        if (G.coalition) {
          const drain = G.polls < (G.pollBase ?? G.polls) - 2 ? 0.45 : 0.12
          const patience = G.coalition.patience - drain
          if (patience < 10) {
            const names = G.coalition.partners.map((id) => partyName(id, G)).join(' and ')
            const stillHas = G.seatsActual.player >= majorityOf(G.seatsActual)
            set({ G: { ...G, coalition: null, hansard: pushHansard(G.hansard, { week: G.weeksElapsed, year: G.date.year, chamber: 'commons', type: 'coalition_ends', summary: `${names} left the government.` }) } })
            if (!stillHas) push(confidenceCard(get().G, `${names} have walked out of your government.`))
            return
          }
          set({ G: { ...G, coalition: { ...G.coalition, patience } } })
          if (patience < 45 && weeks % 12 === 6) return push(PARTNER_CARDS[0])
        } else if (G.seatsActual.player < majorityOf(G.seatsActual) && G.weeksElapsed - (G.lastConfidence ?? G.officeWeek) >= 36 && G.govPolls > G.polls - 3) {
          return push(confidenceCard(G, 'The opposition has tabled a motion of no confidence.'), { lastConfidence: G.weeksElapsed })
        }

        if (G.weeksElapsed - (G.lastPmBudget ?? G.officeWeek - 28) >= 48) return push(budgetCard(get().G), { lastPmBudget: G.weeksElapsed })

        const troubled = G.shadowCabinet.find((m) => m.approval < 22)
        if (troubled && weeks % 10 === 3) return push(resignationCard(get().G, troubled))

        if (weeks % 5 === 2) {
          const used = G.usedGovModeIds ?? []
          const pick = pickPreferringUnused(GOV_MODE_EVENTS, used)
          return push({ ...pick, id: `${pick.id}_${G.weeksElapsed}` }, { usedGovModeIds: used.length >= GOV_MODE_EVENTS.length - 1 ? [] : [...used, pick.id] })
        }
      },

      queueByElection: () => {
        const G = get().G
        if (!G) return
        const gb = CONSTITUENCIES.map((seat, i) => ({ seat, holder: G.seatWinners[i] })).filter((x) => x.seat.lean !== 'ni')
        const mine = gb.filter((x) => x.holder === PLAYER_PARTY_ID)
        const others = gb.filter((x) => x.holder !== PLAYER_PARTY_ID)
        // Contests you care about: your own seats, or ones you have a chance of taking.
        const near = others
          .map((x) => ({ ...x, odds: byElectionOdds(G, x.seat) }))
          .sort((a, b) => b.odds - a.odds)
          .slice(0, 80)
        const pool = mine.length > 0 && Math.random() < 0.5 ? mine : near
        const { seat, holder } = pool[Math.floor(Math.random() * pool.length)]
        const holding = holder === PLAYER_PARTY_ID
        const cost = Math.round(Math.max(20000, Math.min(400000, G.funds * 0.15)) / 1000) * 1000
        const afford = (price) => Math.min(1, G.funds / price)
        const choice = (text, outcomeTxt, plan) => ({ text, outcomeTxt, outcome: 'neutral', effect: {}, byElection: plan })
        set({
          G: { ...G, running: false },
          pendingEvents: [...get().pendingEvents, {
            id: `byelection_${seat.id}_${G.weeksElapsed}`,
            tag: 'BY-ELECTION',
            title: holding ? `Your MP for ${seat.name} stands down` : `By-election in ${seat.name}`,
            body: holding
              ? 'This is your seat to lose, and governments and leaders are judged on these nights.'
              : `The seat is held by ${partyName(holder, G)}. It is a chance to show momentum, or to fall flat.`,
            isByElection: true,
            constituencyId: seat.id,
            choices: [
              choice(`Throw everything at it (£${(cost / 1000).toFixed(0)}k)`, 'Every activist you have is on the train.', { boost: 1 + 0.25 * afford(cost), cost, profile: 1 }),
              choice(`Run a well-known local candidate (£${(cost / 4000).toFixed(0)}k)`, 'A solid campaign with a familiar face.', { boost: 1 + 0.12 * afford(cost / 4), cost: cost / 4, profile: 0.6 }),
              choice(holding ? 'Parachute in a loyalist and save the money' : 'Field a paper candidate', 'You keep your powder dry.', { boost: holding ? 0.92 : 0.6, cost: 0, profile: holding ? 1 : 0.2 })
            ]
          }]
        })
      },

      resolveByElection: (event, choice) => {
        const G = get().G
        const plan = choice.byElection
        if (!G || !plan) return
        const index = CONSTITUENCIES.findIndex((s) => s.id === event.constituencyId)
        const seat = CONSTITUENCIES[index]
        if (!seat) return
        const votes = byElectionVotes(G, seat, plan.boost)
        for (const k of Object.keys(votes)) votes[k] *= 0.88 + Math.random() * 0.24
        const winner = winnerOf(votes)
        const before = G.seatWinners[index]
        const total = Object.values(votes).reduce((a, b) => a + b, 0)
        const winners = [...G.seatWinners]
        winners[index] = winner
        const won = winner === PLAYER_PARTY_ID
        const held = before === PLAYER_PARTY_ID
        const summary = `${seat.name}: ${won ? (held ? `${G.party} holds the seat` : `${G.party} gains it from ${partyName(before, G)}`) : `${partyName(winner, G)} wins`}. Your share was ${Math.round((100 * votes.player) / total)}%.`
        const swing = won ? (held ? 0.3 : 1.2) : held ? -1.2 : -0.3
        set({ G: { ...G, funds: Math.max(0, G.funds - plan.cost) } })
        get().applyEff({ polls: swing * plan.profile, partyMorale: swing * 3 * plan.profile })
        const cur = get().G
        const next = withSeats(cur, winners)
        next.hansard = pushHansard(cur.hansard, { week: cur.weeksElapsed, year: cur.date.year, chamber: 'commons', type: 'by_election', summary })
        next.pressLog = logPressStory(cur.pressLog, { week: cur.weeksElapsed, year: cur.date.year, headline: summary, favoursPlayer: won })
        set({ G: next, outcomeLog: [...get().outcomeLog, { id: event.id + '_result', text: summary, type: won ? 'positive' : 'negative' }] })
      },

      replaceMinister: (id) => {
        const G = get().G
        if (!G) return
        const minister = G.shadowCabinet.find((m) => m.id === id)
        if (!minister || G.weeksElapsed - (G.lastReshuffleWeek ?? -99) < 8) return
        const fresh = newMinister(G.shadowCabinet, minister)
        set({
          G: {
            ...G,
            shadowCabinet: G.shadowCabinet.map((m) => (m.id === id ? fresh : m)),
            partyMorale: clamp(G.partyMorale - 2, 5, 95),
            lastReshuffleWeek: G.weeksElapsed,
            hansard: pushHansard(G.hansard, { week: G.weeksElapsed, year: G.date.year, chamber: 'commons', type: 'reshuffle', summary: `${fresh.name} replaces ${minister.name} as ${minister.role}.` })
          }
        })
      },

      setTab: (tab) => set({ activeTab: tab }),

      queueEvent: (eventId) => {
        const event = EVENTS.find((e) => e.id === eventId)
        if (!event) return
        const { pendingEvents, G } = get()
        if (pendingEvents.some((e) => e.id === eventId)) return
        set({
          pendingEvents: [...pendingEvents, event],
          G: G ? { ...G, running: false, usedEventIds: [...new Set([...(G.usedEventIds ?? []), eventId])] } : G
        })
      },

      queuePMQ: () => {
        const G = get().G
        if (G?.inPower) {
          const session = pmqSession(G)
          set({
            pmqState: { session, exchangeIdx: 0, history: [], before: { polls: G.polls, trust: G.trust, partyMorale: G.partyMorale, funds: G.funds, stats: G.stats } },
            pendingEvents: [...get().pendingEvents, { id: 'pmq_sentinel', tag: 'PMQs', title: "Prime Minister's Questions", body: session.topic, choices: [] }]
          })
          return
        }
        const usedSet = new Set(G?.usedPmqIds ?? [])
        const unused = PMQ_SESSIONS.filter((s) => !usedSet.has(s.id))
        const candidates = unused.length > 0 ? unused : PMQ_SESSIONS
        const scores = scoreTopicRelevance(G, candidates)
        const baseSession = pickWeightedByRelevance(candidates, scores) ?? PMQ_SESSIONS[0]
        let dynamicContext = buildDynamicContext(G, baseSession.id)
        // E3: Interpolate cast names into the dynamic context
        dynamicContext = interpolateCast(dynamicContext, G?.govCast ?? [])
        // E3: Also interpolate into exchanges' pmResponse strings at runtime
        const exchanges = (baseSession.exchanges ?? []).map((ex) => ({
          ...ex,
          choices: (ex.choices ?? []).map((c) => ({
            ...c,
            pmResponse: interpolateCast(c.pmResponse, G?.govCast ?? [])
          }))
        }))
        const session = { ...baseSession, exchanges, dynamicContext }
        if (G && session?.id) {
          set({ G: { ...G, usedPmqIds: [...new Set([...(G.usedPmqIds ?? []), session.id])] } })
        }
        const sentinel = {
          id: 'pmq_sentinel',
          tag: 'PMQs',
          title: 'Prime Minister\'s Questions',
          body: session.topic,
          choices: []
        }
        set({
          pmqState: { session, exchangeIdx: 0, history: [], before: { polls: G.polls, trust: G.trust, partyMorale: G.partyMorale, funds: G.funds, stats: G.stats } },
          pendingEvents: [...get().pendingEvents, sentinel]
        })
      },

      pmqChoose: (exchangeIdx, choiceIdx) => {
        const { pmqState } = get()
        if (!pmqState) return
        const exchange = pmqState.session.exchanges[exchangeIdx]
        if (!exchange) return
        const choice = exchange.choices[choiceIdx]
        if (!choice) return

        get().applyEff(choice.effect)
        set({ G: { ...get().G, relations: reactions(get().G, choice.effect) } })

        if (Array.isArray(choice.schedules)) {
          for (const s of choice.schedules) {
            get().scheduleReaction({ sourceId: 'pmq', delayWeeks: s.delayWeeks, kind: s.kind, payload: s.payload })
          }
        }

        // E2: schedule any delayed effects from this choice.
        if (Array.isArray(choice.delayedEffects)) {
          for (const de of choice.delayedEffects) {
            get().scheduleEffect({ delayWeeks: de.delayWeeks, effect: de.effect, note: de.note })
          }
        }

        const asPM = pmqState.session.asPM
        const newHistory = [...pmqState.history, asPM ? { question: exchange.question, pmResponse: choice.text, label: choice.label } : { question: choice.text, pmResponse: choice.pmResponse, label: choice.label }]
        const nextIdx = exchangeIdx + 1

        if (nextIdx >= pmqState.session.exchanges.length) {
          // PMQs complete — clear sentinel from pending events.
          const G = get().G
          set({
            pmqState: null,
            lastResult: {
              title: `PMQs: ${pmqState.session.topic}`,
              choice: null,
              lines: [asPM ? `Your last answer: "${choice.text}"` : `Final exchange. You: "${choice.text}" The PM: "${choice.pmResponse}"`],
              changes: diffState(pmqState.before, G)
            },
            pendingEvents: get().pendingEvents.filter((e) => e.id !== 'pmq_sentinel'),
            outcomeLog: [...get().outcomeLog, { id: 'pmq', text: 'PMQs concluded.', type: 'neutral' }],
            G: G
              ? {
                  ...G,
                  hansard: pushHansard(G.hansard, {
                    week: G.weeksElapsed,
                    year: G.date.year,
                    chamber: 'commons',
                    type: 'pmqs',
                    summary: `PMQs concluded on the topic of ${pmqState.session.topic}.`
                  })
                }
              : G
          })
          get().resumeAutoPlayIfWanted()
        } else {
          set({ pmqState: { ...pmqState, exchangeIdx: nextIdx, history: newHistory } })
        }
      },

      // Section 11: explicit save slots, separate from the always-on zustand persist
      // autosave key ('mandate-save-v2'). Same {G, outcomeLog} shape as partialize below.
      // Slot 0 is written automatically when you leave a game; 1 to 5 are yours.
      saveToSlot: (n) => {
        const { G, outcomeLog, pendingEvents, pmqState, weeklyPlan, weeklyBudget, mediaChannelMix } = get()
        if (!G) return false
        try {
          localStorage.setItem(
            `mandate-save-v2-slot-${n}`,
            JSON.stringify({ G, outcomeLog, pendingEvents, pmqState, weeklyPlan, weeklyBudget, mediaChannelMix })
          )
          return true
        } catch {
          return false
        }
      },

      loadFromSlot: (n) => {
        try {
          const saved = JSON.parse(localStorage.getItem(`mandate-save-v2-slot-${n}`))
          if (!saved?.G) return
          if (get().ticker) clearInterval(get().ticker)
          useConferenceStore.getState().reset()
          set({
            ...UI_DEFAULTS,
            weeklyBudget: Math.min(25000, Math.round((saved.G.funds ?? 0) * 0.02)),
            ...saved,
            pendingEvents: currentCards(saved.pendingEvents),
            G: upgradeSave(saved.G, currentCards(saved.pendingEvents)),
            outcomeLog: saved.outcomeLog ?? [],
            activeTab: 'briefing'
          })
        } catch {
          // Unreadable save: leave the current screen as it is.
        }
      },

      listSlots: () => {
        const slots = []
        for (let n = 0; n <= 5; n++) {
          try {
            const raw = localStorage.getItem(`mandate-save-v2-slot-${n}`)
            if (!raw) continue
            const { G } = JSON.parse(raw)
            if (G) {
              slots.push({
                slot: n,
                party: G.party,
                partyColor: G.partyColor,
                polls: G.polls,
                leaderName: G.leaderName,
                date: G.date
              })
            }
          } catch {
            // Skip corrupt slot.
          }
        }
        return slots
      }
    }),
    {
      name: 'mandate-save-v11',
      partialize: (state) => ({
        G: state.G,
        outcomeLog: state.outcomeLog,
        pendingEvents: state.pendingEvents,
        pmqState: state.pmqState,
        weeklyPlan: state.weeklyPlan,
        weeklyBudget: state.weeklyBudget,
        mediaChannelMix: state.mediaChannelMix
      }),
      merge: (persistedState, currentState) => {
        const merged = { ...currentState, ...persistedState }
        merged.pendingEvents = currentCards(merged.pendingEvents)
        merged.G = upgradeSave(merged.G, merged.pendingEvents)
        return merged
      }
    }
  )
)
