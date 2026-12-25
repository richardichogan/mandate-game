import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { applyEffect } from '../engine/effects'
import { advanceEconomy, BOUNDS } from '../engine/economy'
import { recalcPolls, driftPolls, alignBlocs } from '../engine/polling'
import { useConferenceStore } from './conferenceStore'
import { applyWeeklyPlan } from '../engine/marketingPlan'
import { selectCandidate } from '../engine/candidates'
import { projectSeats, PLAYER_PARTY_ID, deriveOppositionStanding } from '../engine/seats'
import { advancePolicyLifecycle } from '../engine/policyLifecycle'
import { pushHansard } from '../engine/hansard'
import { pushSnapshot, getDelta } from '../engine/history'
import { applyTransmission } from '../engine/transmission'
import { isSittingWeek, isMpcWeek, isBudgetWeek } from '../engine/calendar'
import { decideRateMove } from '../engine/economy'
import { decideElectionCall } from '../engine/electionTiming'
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

function buildTvRoundEvent(show, areaLabel, format, roundIdx, totalRounds, weeksElapsed) {
  const template = TV_ROUND_TEMPLATES[format]?.[roundIdx - 1]
  if (!template) return null
  return {
    id: `tv_round_${roundIdx}_${weeksElapsed}`,
    tag: format === 'audience' ? 'QUESTION TIME' : show.toUpperCase(),
    tagBg: '#378ADD',
    tagColor: '#ffffff',
    title: `${show}: question ${roundIdx} of ${totalRounds}`,
    body: template.body(areaLabel, show),
    choices: template.choices.map((c) => ({
      ...c,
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

  const committedAreaIds = new Set(Object.keys(G.policies ?? {}))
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
      tag: 'SHADOW CABINET',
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
      body: `${show} wants to discuss ${area.label} with the party — your ${minister.role}'s pledge has put it on the agenda. Do you go on yourself, or send ${minister.name}?${formatNote}`,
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
    tag: 'SHADOW CABINET',
    tagBg: '#378ADD',
    tagColor: '#ffffff',
    title: `${minister.name} writes a column`,
    body: headline,
    lastShadowSpotlightId: minister.id,
    choices: [{ text: 'Note the coverage', effect, outcome: strong ? 'positive' : 'neutral', outcomeTxt: headline }]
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

// Seeds G.seatsActual once at game start from the constituencies.js lean archetypes.
// The player's fictional party is modelled as displacing a slice of the "marginal"
// archetype proportional to its starting poll share — it doesn't contest the safe
// seats of the real establishment parties. This keeps the seats model internally
// consistent with projectSeats' marginal-seat swing logic.
export function seedSeatsActual(startingPolls) {
  const counts = {}
  for (const seat of CONSTITUENCIES) {
    if (seat.lean === 'marginal') continue
    const partyId = {
      'safe-conservative': 'conservative',
      'safe-labour': 'labour',
      'safe-snp': 'snp',
      'safe-sinn-fein': 'sinn_fein',
      'safe-libdem': 'libdem',
      'safe-plaid': 'plaid',
      'safe-dup': 'dup',
      'safe-green': 'green'
    }[seat.lean]
    if (partyId) counts[partyId] = (counts[partyId] ?? 0) + 1
  }

  const marginalSeats = CONSTITUENCIES.filter((s) => s.lean === 'marginal')
  const playerShareOfMarginals = Math.min(0.6, Math.max(0, startingPolls / 100))
  const playerSeatCount = Math.round(marginalSeats.length * playerShareOfMarginals)
  const labConSplit = marginalSeats.length - playerSeatCount

  counts[PLAYER_PARTY_ID] = playerSeatCount
  counts.labour = (counts.labour ?? 0) + Math.round(labConSplit / 2)
  counts.conservative = (counts.conservative ?? 0) + (labConSplit - Math.round(labConSplit / 2))

  return counts
}

function computeCommonsEffectiveSize(seatsActual) {
  const abstainerIds = new Set(PARTIES.filter((p) => p.abstainsFromWestminster).map((p) => p.id))
  let abstainSeats = 0
  for (const [partyId, count] of Object.entries(seatsActual)) {
    if (abstainerIds.has(partyId)) abstainSeats += count
  }
  return 650 - abstainSeats
}

function seedMPs(seatsActual) {
  const playerSeatCount = seatsActual[PLAYER_PARTY_ID] ?? 0
  const playerConstituencies = CONSTITUENCIES.filter((s) => s.lean === 'marginal').slice(0, playerSeatCount)
  return playerConstituencies.map((seat, idx) => {
    // Use deterministic seed-based generation for initial game start
    // (don't call selectCandidate here, which uses Math.random; instead use
    // the same pseudo-random pattern as existing loyalty/scandalRisk).
    return {
      constituencyId: seat.id,
      name: `MP for ${seat.name}`,
      charisma: 45 + ((idx * 11) % 40),
      localPopularity: 50 + ((idx * 9) % 35),
      loyalty: 50 + ((idx * 7) % 30),
      scandalRisk: 5 + ((idx * 3) % 15)
    }
  })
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

// Seat rolls use a fixed seed, so a marginal changes hands because the polls moved,
// not because the dice were thrown again this week.
function fixedRng() {
  let a = 20250101
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function computeSeatProjection(G) {
  const playerShare = G.polls ?? 0
  const govShare = G.govPolls ?? 0
  const govId = G.governmentPartyId === 'labour' ? 'labour' : 'conservative'
  const rivalId = govId === 'labour' ? 'conservative' : 'labour'
  const shares = {
    [PLAYER_PARTY_ID]: playerShare,
    [govId]: govShare,
    [rivalId]: playerShare * 0.3 + (100 - playerShare - govShare) * 0.5
  }
  const candidateModifiers = {}
  for (const mp of G.mps ?? []) {
    candidateModifiers[mp.constituencyId] = { charisma: mp.charisma ?? 50, localPopularity: mp.localPopularity ?? 50 }
  }
  return projectSeats(CONSTITUENCIES, shares, G.startType, candidateModifiers, fixedRng(), G.targetSeatIds ?? [])
}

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

// Fields added after the first saves existed.
function upgradeSave(G, pendingEvents = []) {
  if (!G) return G
  const electionPending = pendingEvents.some((e) => e.id?.startsWith('general_election_'))
  const aligned = G.blocsAligned
    ? {}
    : { blocs: alignBlocs(G.blocs, G.polls), blocBase: alignBlocs(G.blocBase ?? G.blocs, G.pollBase ?? G.polls), lastBlocAvg: G.polls, blocsAligned: true }
  return {
    ...G,
    ...aligned,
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

        // Section 7: seats model — seeded once, only perturbed by by-elections thereafter.
        base.blocs = alignBlocs(base.blocs, base.polls)
        base.blocBase = { ...base.blocs }
        base.lastBlocAvg = base.polls
        base.pollBase = base.polls
        base.blocsAligned = true
        base.govPollBase = base.govPolls
        base.trustBase = base.trust
        base.moraleBase = base.partyMorale
        base.statBase = { ...base.stats }
        base.seatsActual = seedSeatsActual(base.polls)
        base.seatsProjected = { ...base.seatsActual }
        base.commonsEffectiveSize = computeCommonsEffectiveSize(base.seatsActual)
        // The cabinet in data/cast.js and the seat model both have the Conservatives in office;
        // updated to the actual winner whenever a general election resolves (F4).
        base.governmentPartyId = 'conservative'
        base.seatsProjected = computeSeatProjection(base)
        base.oppositionStanding = deriveOppositionStanding(base.seatsActual, PLAYER_PARTY_ID, base.governmentPartyId)

        // Section 9: MPs for the player's own party, derived from seatsActual.
        base.mps = seedMPs(base.seatsActual)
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
          const membershipIncome = 500 + (next.polls ?? 0) * 60
          next = { ...next, funds: (next.funds ?? 0) + shortMoney + membershipIncome }
        }

        // Apply the weekly marketing plan (replaces old doAction flow).
        const { weeklyPlan, weeklyBudget, mediaChannelMix } = get()
        const clampedBudget = Math.min(weeklyBudget ?? 0, next.funds)
        const planDelta = applyWeeklyPlan(next, weeklyPlan, clampedBudget, next.mediaHistory, mediaChannelMix)
        next = { ...next, ...planDelta }

        // Weekly drift happens every week, including weeks a trigger below cuts short.
        next = { ...next, ...driftPolls(next) }

        set({ G: next })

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

        // 5. Conference trigger. Any week in October or November counts, so another event
        // landing in the first week of October cannot cancel the whole conference.
        if ((next.date.month === 10 || next.date.month === 11) && next.date.year !== next.lastConfYear) {
          set({ G: { ...next, running: false } })
          useConferenceStore.getState().openConference(next.date.year)
          return
        }

        // 6. PMQ trigger. Phase F1: only fire during sitting weeks (recess skips PMQ).
        if (isSittingWeek(next.date) && next.weeksElapsed - next.pmqWeek >= 10 && next.weeksElapsed > 4) {
          get().queuePMQ()
          set({ G: { ...get().G, pmqWeek: next.weeksElapsed, running: false } })
          return
        }

        // 7. Local election trigger.
        if ((next.date.month === 4 || next.date.month === 5) && next.weeksElapsed - next.localElecWeek > 40 - (next.localElecWeek === 0 ? 40 : 0)) {
          const localEvent = EVENTS.find((e) => e.isLocalElection)
          if (localEvent) {
            get().queueEvent(localEvent.id)
            set({ G: { ...get().G, localElecWeek: next.weeksElapsed, running: false } })
            return
          }
        }

        // 7b. General election call trigger (F4). Fires after local election, before gov crisis.
        // Probabilistic, weighted by years-since-Parliament-start and government poll lead.
        // Guards against double-firing in same tick via !next.electionCalled flag.
        if (decideElectionCall(next, Math.random) && !next.electionCalled) {
          const electionEvent = {
            id: 'general_election_' + next.weeksElapsed,
            tag: 'GENERAL ELECTION',
            tagBg: '#1B7A6E',
            tagColor: '#ffffff',
            title: 'General election called',
            body: 'The government has called a general election. Parliament has been dissolved and campaigning is underway.',
            choices: [
              {
                text: 'Acknowledge the announcement and prepare to campaign',
                effect: { polls: 0 },
                outcome: 'neutral',
                outcomeTxt: 'You prepare to campaign as the election approaches.',
                isElectionResolution: true
              }
            ]
          }
          set({
            pendingEvents: [...get().pendingEvents, electionEvent],
            G: { ...next, electionCalled: true, running: false }
          })
          return
        }

        // 8. Government delivery crisis check.
        if (next.inPower) {
          const lowDelivery = Object.values(next.govPerformance).some((d) => d < 35)
          if (lowDelivery && Math.random() < 0.15) {
            const crisisEvents = EVENTS.filter((e) => !e.isLocalElection && e.tag !== 'FOLLOW-UP' && !STRATEGY_MOMENT_IDS.includes(e.id) && (!e.econPrecondition || e.econPrecondition(next.economy)))
            const pick = pickPreferringUnused(crisisEvents, next.usedEventIds)
            get().queueEvent(pick.id)
            set({ G: { ...get().G, running: false } })
            return
          }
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
        if ((next.weeksBelowThreshold ?? 0) >= LEADERSHIP_WEEKS_THRESHOLD) {
          const leadershipEvent = {
            id: 'leadership_challenge_' + next.weeksElapsed,
            tag: 'LEADERSHIP CHALLENGE',
            tagBg: '#A32D2D',
            tagColor: '#ffffff',
            title: 'Backbenchers move against your leadership',
            body: 'Letters have reached the threshold required to trigger a confidence vote in your leadership. Senior MPs have submitted nominations for a leadership election. How will you campaign to survive it?',
            choices: [
              {
                text: 'Go on a reassurance tour, ruling out major changes',
                effect: { trust: 3, partyMorale: 2 },
                outcome: 'neutral',
                outcomeTxt: 'You embark on a reassurance tour to build support among backbenchers.',
                isLeadershipVote: true,
                surviveChance: 0.55
              },
              {
                text: 'Offer concessions and a partial reshuffle to win over rebels',
                effect: { partyMorale: -3 },
                outcome: 'neutral',
                outcomeTxt: 'You shuffle the team and make concessions to key rebels.',
                isLeadershipVote: true,
                surviveChance: 0.7
              },
              {
                text: 'Defy them and call their bluff',
                effect: { trust: -5 },
                outcome: 'neutral',
                outcomeTxt: 'You openly defy the rebels and challenge them to vote.',
                isLeadershipVote: true,
                surviveChance: 0.4
              }
            ]
          }
          set({
            pendingEvents: [...get().pendingEvents, leadershipEvent],
            G: { ...next, weeksBelowThreshold: 0, running: false }
          })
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
        const govAction = decideGovAction(next, govPollTrend, Math.random)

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
          const weakest = [...govCast].sort((a, b) => a.approval - b.approval)[0]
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
        } else if (Math.random() < 0.15) {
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
        if (next.weeksElapsed % 6 === 0 && Object.keys(next.policies ?? {}).length > 0) {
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
        if (next.weeksElapsed % 8 === 0) {
          const candidates = EVENTS.filter((e) => !e.isLocalElection && e.tag !== 'FOLLOW-UP' && !STRATEGY_MOMENT_IDS.includes(e.id) && (!e.econPrecondition || e.econPrecondition(next.economy)))
          const pick = pickPreferringUnused(candidates, next.usedEventIds)
          get().queueEvent(pick.id)
          set({ G: { ...get().G, running: false } })
          return
        }

        // 9b. Fiscal/strategy moment: the big set-piece cards, twice a year (aligned
        // with the real Budget cadence), each usable once per game — no fallback to
        // repeats once all three have fired, unlike the generic pools.
        if (next.weeksElapsed % 26 === 0) {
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
        if (Math.random() < 0.05) {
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
        if (Math.random() < 0.08) {
          const pool = get().G.inPower
            ? TRADE_EVENTS
            : TRADE_EVENTS.filter((e) => !e.id.startsWith('trade_regulator_friction_'))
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

        // 9b. Policy lifecycle advance (section 9). Bills only progress through
        // Parliament when the player IS the government — opposition policy choices
        // are manifesto commitments, not legislation, so this whole block (lifecycle
        // advance, regulator friction, Hansard logging of status moves) is gated on
        // G.inPower. Government-mode-full-flow is out of scope, so in practice this
        // currently never fires for the player, but the guard is correctness-critical
        // regardless of which mode is active.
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

        // 9d. MP resignation/recall risk check. Real UK by-elections run at roughly
        // 0-3 per year across the whole Commons, not per MP per week — the original
        // /1000 denominator gave each MP a ~1-3% chance EVERY week, which with a few
        // dozen MPs meant a by-election fired almost every tick. Dividing by 30000
        // instead targets ~0.5-2 by-elections/year depending on party size and MP risk
        // profile, which is the realistic cadence.
        {
          const cur = get().G
          if ((cur.mps ?? []).length > 0) {
            for (const mp of cur.mps) {
              const risk = ((100 - mp.loyalty) * 0.3 + mp.scandalRisk * 0.7) / 30000
              if (Math.random() < risk) {
                const byElectionEvent = {
                  id: `byelection_${mp.constituencyId}_${cur.weeksElapsed}`,
                  tag: 'BY-ELECTION',
                  tagBg: '#A32D2D',
                  tagColor: '#ffffff',
                  title: `By-election triggered: ${mp.name} stands down`,
                  body: `${mp.name} has resigned, triggering a by-election in their constituency.`,
                  choices: [
                    {
                      text: 'Fight hard to hold the seat',
                      effect: { polls: 0.2 },
                      outcome: 'neutral',
                      outcomeTxt: 'The by-election campaign is under way.',
                      byElectionConstituencyId: mp.constituencyId
                    }
                  ],
                  isByElection: true,
                  constituencyId: mp.constituencyId
                }
                set({
                  pendingEvents: [...get().pendingEvents, byElectionEvent],
                  G: { ...get().G, running: false }
                })
                break
              }
            }
          }
        }

        // F5: Strategic make-way resignation check. A hostile rebel may trigger a
        // controlled resignation to create a by-election opportunity for a leadership rival.
        {
          const cur = get().G
          if (cur.rebels && cur.rebels.length > 0) {
            const result = resolveStrategicResignation(cur.rebels)
            if (result.shouldTriggerMakeWay) {
              // Find a safe seat held by the player to vacate
              const playerSafeSeat = cur.mps.find((mp) => {
                const constituency = CONSTITUENCIES.find((c) => c.id === mp.constituencyId)
                return constituency && (constituency.lean === 'marginal' || constituency.lean === 'safe-labour')
              })
              if (playerSafeSeat) {
                const makeWayEvent = {
                  id: `makeway_${playerSafeSeat.constituencyId}_${cur.weeksElapsed}`,
                  tag: 'STRATEGIC',
                  tagBg: '#5B4B8A',
                  tagColor: '#ffffff',
                  title: 'MP steps aside',
                  body: `${playerSafeSeat.name} has announced they will not contest the seat again, citing a wish to give the party fresh leadership options.`,
                  choices: [
                    {
                      text: 'Acknowledge the move',
                      effect: {},
                      outcome: 'neutral',
                      outcomeTxt: 'A by-election will be called in the constituency.',
                      isMakeWayElection: true,
                      makeWayConstituencyId: playerSafeSeat.constituencyId,
                      makeWayRivalKey: result.rivalId,
                      makeWayRivalName: result.rivalName
                    }
                  ],
                  isMakeWay: true,
                  constituencyId: playerSafeSeat.constituencyId
                }
                set({
                  pendingEvents: [...get().pendingEvents, makeWayEvent],
                  G: { ...get().G, running: false }
                })
                return
              }
            }
          }
        }

        if (get().pendingEvents.length > 0) return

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

        // 9f. Recompute live seat projection from current poll standing (notional/live).
        {
          const cur = get().G
          const seatsProjected = computeSeatProjection(cur)
          const oppositionStanding = deriveOppositionStanding(cur.seatsActual, PLAYER_PARTY_ID, cur.governmentPartyId)
          set({ G: { ...cur, seatsProjected, oppositionStanding } })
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
            if (standing === 'official') {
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
              return
            }

            set({ G: updated })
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
        if (!choice) return
        const before = get().G
        const logStart = get().outcomeLog.length

        get().applyEff(choice.effect)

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
          const roundEvent = buildTvRoundEvent(choice.tvShow, choice.tvAreaLabel, choice.tvFormat, 1, choice.tvTotalRounds, get().G?.weeksElapsed ?? 0)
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
              const roundEvent = buildTvRoundEvent(choice.tvShow, choice.tvAreaLabel, choice.tvFormat, nextRoundIdx, choice.tvTotalRounds, G.weeksElapsed)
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

        // Section 9: by-election resolution. Apply projectSeats-style swing to the single
        // affected constituency using current national poll standing, update seatsActual,
        // log to Hansard, and remove the resigning MP from G.mps.
        if (event.isByElection && event.constituencyId) {
          const G = get().G
          if (G) {
            const seat = CONSTITUENCIES.find((s) => s.id === event.constituencyId)
            const seatName = seat?.name ?? event.constituencyId
            const playerShare = G.polls ?? 0
            const govShare = G.govPolls ?? 0
            const winner = playerShare >= govShare ? PLAYER_PARTY_ID : (G.governmentPartyId ?? 'conservative')
            const winnerName = winner === PLAYER_PARTY_ID ? G.party : (PARTIES.find((p) => p.id === winner)?.name ?? winner)
            const newSeatsActual = { ...G.seatsActual }
            const won = winner === PLAYER_PARTY_ID
            // The seat was yours to start with, so holding it changes nothing.
            if (!won) {
              newSeatsActual[PLAYER_PARTY_ID] = Math.max(0, (newSeatsActual[PLAYER_PARTY_ID] ?? 0) - 1)
              newSeatsActual[winner] = (newSeatsActual[winner] ?? 0) + 1
            }
            const newMps = G.mps.filter((mp) => mp.constituencyId !== event.constituencyId)
            if (won) {
              const candidate = selectCandidate()
              newMps.push({ constituencyId: event.constituencyId, name: `MP for ${seatName}`, charisma: candidate.charisma, localPopularity: candidate.localPopularity, loyalty: candidate.loyalty, scandalRisk: candidate.scandalRisk })
            }
            const resultSummary = won
              ? `By-election result: ${G.party} holds ${seatName}.`
              : `By-election result: ${winnerName} takes ${seatName} from ${G.party}.`
            const newHansard = pushHansard(G.hansard, {
              week: G.weeksElapsed,
              year: G.date.year,
              chamber: 'commons',
              type: 'by_election',
              summary: resultSummary
            })
            const newPressLog = logPressStory(G.pressLog, {
              week: G.weeksElapsed,
              year: G.date.year,
              headline: resultSummary,
              favoursPlayer: won
            })
            set({
              G: {
                ...get().G,
                seatsActual: newSeatsActual,
                commonsEffectiveSize: computeCommonsEffectiveSize(newSeatsActual),
                mps: newMps,
                hansard: newHansard,
                pressLog: newPressLog
              },
              outcomeLog: [...get().outcomeLog, { id: eventId + '_result', text: resultSummary, type: won ? 'positive' : 'negative' }]
            })
          }
        }

        // F5: Make-way by-election resolution. A controlled resignation creates a safe
        // by-election opportunity for a chosen leadership rival. The rival is guaranteed to win
        // (minimal swing risk), seeded as a strong candidate, and added to G.mps.
        if (choice.isMakeWayElection) {
          const G = get().G
          if (G && choice.makeWayConstituencyId && choice.makeWayRivalKey) {
            // Generate a strong candidate for the rival
            const strongRivalCandidate = {
              constituencyId: choice.makeWayConstituencyId,
              name: choice.makeWayRivalName || 'New MP',
              charisma: 70 + Math.floor(Math.random() * 20),
              localPopularity: 70 + Math.floor(Math.random() * 20),
              loyalty: 80 + Math.floor(Math.random() * 15),
              scandalRisk: 3 + Math.floor(Math.random() * 5)
            }

            // Remove the stepping-aside MP and add the new one
            const newMps = G.mps.filter((mp) => mp.constituencyId !== choice.makeWayConstituencyId)
            newMps.push(strongRivalCandidate)

            // Log the result
            const seat = CONSTITUENCIES.find((s) => s.id === choice.makeWayConstituencyId)
            const seatName = seat?.name ?? choice.makeWayConstituencyId
            const resultSummary = `By-election result: ${choice.makeWayRivalName} is elected for your party in ${seatName}, as planned.`
            const newHansard = pushHansard(G.hansard, {
              week: G.weeksElapsed,
              year: G.date.year,
              chamber: 'commons',
              type: 'by_election',
              summary: resultSummary
            })
            const newPressLog = logPressStory(G.pressLog, {
              week: G.weeksElapsed,
              year: G.date.year,
              headline: resultSummary,
              favoursPlayer: true
            })

            set({
              G: {
                ...get().G,
                mps: newMps,
                hansard: newHansard,
                pressLog: newPressLog
              },
              outcomeLog: [...get().outcomeLog, { id: eventId + '_result', text: resultSummary, type: 'positive' }]
            })
          }
        }

        // F4: General election resolution. Special marker field isElectionResolution signals
        // that this choice requires bespoke logic rather than the normal effect path.
        // Lock in seatsProjected as the new actual result, reset parliament calendar counters,
        // reseed MPs for the player's new seat count, and log the election to Hansard.
        if (choice.isElectionResolution) {
          const G = get().G
          if (G) {
            // Snapshot current seatsProjected as the election result
            const newSeatsActual = computeSeatProjection(G)
            const playerNewSeats = newSeatsActual[PLAYER_PARTY_ID] ?? 0
            // Build simple result narration
            let winnerName = ''
            let winnerPartyId = ''
            let winnerSeats = 0
            for (const [partyId, seats] of Object.entries(newSeatsActual)) {
              if (seats > winnerSeats) {
                winnerSeats = seats
                winnerPartyId = partyId
                // Map partyId to party name for narration
                const party = PARTIES.find((p) => p.id === partyId)
                winnerName = party ? party.name : partyId
              }
            }
            const officialsStanding = deriveOppositionStanding(newSeatsActual, PLAYER_PARTY_ID, winnerPartyId)
            const resultSummary = `General election result: ${winnerName} is the largest party with ${winnerSeats} seats. ${G.party} wins ${playerNewSeats}.`

            // King's Speech: the new government sets out its legislative programme,
            // themed off the winning party's leanIdeology (0=left, 100=right) so each
            // governing party's agenda actually reflects where it sits on the spectrum.
            const winnerParty = PARTIES.find((p) => p.id === winnerPartyId)
            const winnerLean = winnerParty?.leanIdeology ?? 50
            const programThemes =
              winnerLean < 35
                ? ['increased investment in the NHS and public services', 'stronger workers\' rights and trade union protections', 'a wealth tax on the highest earners to fund public investment']
                : winnerLean > 65
                  ? ['tax cuts to boost growth and enterprise', 'deregulation to support business investment', 'tougher sentencing and stricter immigration enforcement']
                  : ['fiscal discipline paired with targeted infrastructure investment', 'modest, growth-focused tax reform', 'a pragmatic, broadly continuity-based legislative programme']
            const kingsSpeechSummary = `King's Speech: the new ${winnerName} government sets out its programme — ${programThemes.join('; ')}.`

            // Reseed MPs for the player's new seat count using the existing seedMPs logic
            const newMps = seedMPs(newSeatsActual)

            // Reset parliament calendar counters for the new Parliament
            const updatedG = {
              ...G,
              seatsActual: newSeatsActual,
              commonsEffectiveSize: computeCommonsEffectiveSize(newSeatsActual),
              mps: newMps,
              parliamentFirstSatWeek: G.weeksElapsed,
              electionCalled: false,
              lastElection: {
                year: G.date.year,
                seats: newSeatsActual,
                previous: G.seatsActual,
                share: G.polls,
                govShare: G.govPolls,
                winnerName,
                winnerPartyId,
                standing: officialsStanding,
                seen: false
              },
              mpcWeek: 0,
              budgetWeek: 0,
              oppositionStanding: officialsStanding,
              governmentPartyId: winnerPartyId || G.governmentPartyId,
              hansard: pushHansard(G.hansard, {
                week: G.weeksElapsed,
                year: G.date.year,
                chamber: 'commons',
                type: 'general_election',
                summary: resultSummary
              }),
              pressLog: logPressStory(G.pressLog, {
                week: G.weeksElapsed,
                year: G.date.year,
                headline: resultSummary,
                favoursPlayer: false
              })
            }

            if (officialsStanding === 'official') {
              // Official Opposition gets the real set-piece: a live response to the
              // Debate on the Address, same convention as the Budget Response event.
              const kingsSpeechEvent = {
                id: 'kings_speech_response_' + updatedG.weeksElapsed,
                tag: 'KING\'S SPEECH',
                tagBg: '#1B7A6E',
                tagColor: '#ffffff',
                title: 'The Debate on the Address — your response',
                body: kingsSpeechSummary + ' As Leader of the Official Opposition, you respond in the Debate on the Address.',
                choices: [
                  {
                    text: 'Welcome the parts you can support, while marking clear dividing lines',
                    effect: { polls: 1.5, trust: 2 },
                    outcome: 'neutral',
                    outcomeTxt: 'Your measured response is seen as statesmanlike.'
                  },
                  {
                    text: 'Attack the programme as out of touch with the country\'s priorities',
                    effect: { polls: 2.5, trust: -1 },
                    outcome: 'neutral',
                    outcomeTxt: 'Your attack cuts through, though some see it as relentlessly negative.'
                  },
                  {
                    text: 'Table an amendment to the Address setting out your own priorities',
                    effect: { polls: 1, party: 2 },
                    outcome: 'neutral',
                    outcomeTxt: 'The amendment is defeated on a government majority, but it puts your alternative on record.'
                  }
                ]
              }
              updatedG.hansard = pushHansard(updatedG.hansard, {
                week: updatedG.weeksElapsed,
                year: updatedG.date.year,
                chamber: 'commons',
                type: 'kings_speech',
                summary: kingsSpeechSummary
              })
              set({
                pendingEvents: [...get().pendingEvents, kingsSpeechEvent],
                G: { ...updatedG, running: false }
              })
            } else {
              updatedG.hansard = pushHansard(updatedG.hansard, {
                week: updatedG.weeksElapsed,
                year: updatedG.date.year,
                chamber: 'commons',
                type: 'kings_speech',
                summary: kingsSpeechSummary
              })
              set({ G: updatedG })
            }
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
        const newPolicies = { ...G.policies, [areaId]: stanceId }
        const newGovPerformance = { ...G.govPerformance }
        if (G.inPower && newGovPerformance[areaId] === undefined) {
          newGovPerformance[areaId] = 50
        }
        // Pledges move you along the left-right line. Swapping one undoes the old shift first.
        const oppStances = POLICY_AREAS.find((p) => p.id === areaId)?.oppStances ?? []
        const shiftOf = (id) => oppStances.find((x) => x.id === id)?.ideologyShift ?? 0
        const ideology = clamp((G.ideology ?? 50) + (shiftOf(stanceId) - shiftOf(G.policies[areaId])) * 0.5, 5, 95)
        const merged = { ...G, ideology, policies: newPolicies, govPerformance: newGovPerformance }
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
        if (!G) return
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
        if (typeof penalty.funds === 'number') merged.funds = Math.max(0, merged.funds + penalty.funds)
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

        const newHistory = [...pmqState.history, { question: choice.text, pmResponse: choice.pmResponse, label: choice.label }]
        const nextIdx = exchangeIdx + 1

        if (nextIdx >= pmqState.session.exchanges.length) {
          // PMQs complete — clear sentinel from pending events.
          const G = get().G
          set({
            pmqState: null,
            lastResult: {
              title: `PMQs: ${pmqState.session.topic}`,
              choice: null,
              lines: [`Final exchange. You: "${choice.text}" The PM: "${choice.pmResponse}"`],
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
            G: upgradeSave(saved.G, saved.pendingEvents),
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
        merged.G = upgradeSave(merged.G, merged.pendingEvents)
        return merged
      }
    }
  )
)
