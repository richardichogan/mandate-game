// Everything that only happens once you are in Downing Street.
import { POLICY_AREAS } from '../data/policies'
import { PM_QUESTIONS } from '../data/pmPmqs'
import { GOV_CAST, LABOUR_CAST } from '../data/cast'
import { SHADOW_CABINET } from '../data/shadowCabinet'

const clamp = (v, min, max) => Math.min(max, Math.max(min, v))
const copy = (x) => JSON.parse(JSON.stringify(x))

const OFFICE = {
  economy: 'Chancellor of the Exchequer', health: 'Health Secretary', housing: 'Housing Secretary',
  education: 'Education Secretary', immigration: 'Home Secretary', climate: 'Energy Secretary',
  defence: 'Defence Secretary', welfare: 'Work and Pensions Secretary', transport: 'Transport Secretary',
  justice: 'Justice Secretary'
}
export const roleFor = (areaId, inPower) =>
  inPower ? OFFICE[areaId] : SHADOW_CABINET.find((m) => m.areaId === areaId)?.role
const rename = (cabinet, inPower) => (cabinet ?? []).map((m) => ({ ...m, role: roleFor(m.areaId, inPower) }))

export const castFor = (partyId) => copy(partyId === 'labour' ? LABOUR_CAST : GOV_CAST)

// The other side's front bench once you have taken their jobs.
const asOpposition = (cast) => cast.map((m) => ({
  ...m,
  role: m.id === 'pm' ? 'Leader of the Opposition' : `Shadow ${m.role.replace(' of the Exchequer', '')}`
}))

export function takeOffice(G, rivalId, partners, rivalPolls) {
  const manifesto = { ...G.policies }
  return {
    inPower: true,
    governmentPartyId: 'player',
    rivalPartyId: rivalId,
    manifesto,
    policies: {},
    govPerformance: Object.fromEntries(Object.keys(manifesto).map((id) => [id, 50])),
    policyLifecycle: {},
    costed: [],
    govCast: asOpposition(castFor(rivalId)),
    shadowCabinet: rename(G.shadowCabinet, true),
    coalition: partners.length ? { partners, patience: 70 } : null,
    govPolls: rivalPolls,
    govPollBase: rivalPolls,
    pollBase: G.polls,
    officeWeek: G.weeksElapsed,
    partyMorale: clamp((G.partyMorale ?? 60) + 10, 5, 92),
    trust: clamp(G.trust + 4, 5, 92),
    moraleBase: 58,
    terms: (G.terms ?? 0) + 1,
    weeksBelowThreshold: 0
  }
}

// Called after an election that keeps you in Downing Street.
export function newTerm(G, partners, rivalId, rivalPolls) {
  return {
    rivalPartyId: rivalId,
    govCast: rivalId === G.rivalPartyId ? G.govCast : asOpposition(castFor(rivalId)),
    coalition: partners.length ? { partners, patience: 70 } : null,
    govPolls: rivalPolls,
    govPollBase: rivalPolls,
    pollBase: G.polls,
    terms: (G.terms ?? 0) + 1
  }
}

export function leaveOffice(G, governmentId, governmentPolls) {
  return {
    inPower: false,
    governmentPartyId: governmentId,
    rivalPartyId: null,
    // Your old pledges come back as your starting point.
    policies: { ...(G.manifesto ?? {}) },
    manifesto: null,
    govPerformance: {},
    policyLifecycle: {},
    costed: [],
    coalition: null,
    govCast: castFor(governmentId),
    shadowCabinet: rename(G.shadowCabinet, false),
    projects: (G.projects ?? []).map((p) => (p.status === 'underway' ? { ...p, status: 'cancelled' } : p)),
    govPolls: governmentPolls,
    govPollBase: governmentPolls,
    pollBase: G.polls
  }
}

export const planFor = (areaId, stanceId) =>
  POLICY_AREAS.find((a) => a.id === areaId)?.govStances.find((s) => s.id === stanceId)

const DONE = ['royal_assent', 'enacted']

// One week of running the country.
export function governWeek(G) {
  const weeks = G.weeksElapsed - (G.officeWeek ?? 0)
  const performance = { ...G.govPerformance }
  const costed = new Set(G.costed ?? [])
  let headroom = G.economy.headroom

  for (const area of POLICY_AREAS) {
    const plan = planFor(area.id, G.policies[area.id])
    const promised = G.manifesto?.[area.id]
    if (!plan) {
      // A manifesto promise with no plan behind it starts to hurt after three months.
      if (promised && weeks > 12) performance[area.id] = clamp((performance[area.id] ?? 50) - 0.35, 5, 95)
      continue
    }
    const status = G.policyLifecycle?.[area.id]?.status
    const minister = G.shadowCabinet?.find((m) => m.areaId === area.id)
    const skill = ((minister?.approval ?? 50) - 50) * 0.2 + ((G.competence ?? 45) - 45) * 0.3
    let target = plan.delivery + skill + (DONE.includes(status) ? 30 : 8)
    if (status === 'stalled' || status === 'withdrawn') target = 25
    if (headroom < 0) target -= 12
    const current = performance[area.id] ?? 50
    performance[area.id] = clamp(current + (target - current) * 0.03, 5, 95)
    // The bill arrives when the law does.
    if (DONE.includes(status) && !costed.has(area.id)) {
      costed.add(area.id)
      headroom = clamp(headroom - plan.cost * 0.5, -5, 30)
    }
  }

  const scores = Object.values(performance)
  const average = scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : 45
  return {
    govPerformance: performance,
    costed: [...costed],
    // A growing economy slowly gives the Treasury room again.
    economy: { ...G.economy, headroom: clamp(headroom + (G.economy.growth > 0.8 ? 0.06 : 0), -5, 30) },
    // Governing wears support down, and only delivery wins it back.
    blocBase: Object.fromEntries(Object.entries(G.blocBase).map(([k, v]) => [k, clamp(v - 0.06 + clamp((average - 52) * 0.0012, -0.04, 0.025), 8, 70)])),
    govPollBase: clamp((G.govPollBase ?? 30) + 0.055, 15, 44)
  }
}

export function budgetCard(G) {
  const headroom = G.economy.headroom
  return {
    id: `pm_budget_${G.weeksElapsed}`,
    tag: 'Your Budget',
    title: 'The Chancellor needs a decision',
    body: `Debt is ${G.economy.debt.toFixed(1)}% of GDP and you have £${headroom.toFixed(1)}bn of headroom. Every plan you pass comes out of that.`,
    choices: [
      { text: 'Raise taxes', outcome: 'neutral', outcomeTxt: 'The money is there now. The headlines are not kind.', effect: { polls: -1.5, trust: 1, economy: { headroom: 9 }, blocs: { homeowners: -4, business: -3 } } },
      { text: 'Borrow to invest', outcome: 'neutral', outcomeTxt: 'Popular today. The gilt market is watching.', effect: { polls: 0.5, economy: { headroom: 7, debt: 2, bondYield: 0.35, growth: 0.2 } } },
      { text: 'Cut day-to-day spending', outcome: 'neutral', outcomeTxt: 'The books improve and the services feel it.', effect: { polls: -0.8, partyMorale: -3, economy: { headroom: 6 }, blocs: { public_sector: -6, business: 3 } } },
      { text: 'Steady as she goes', outcome: 'neutral', outcomeTxt: 'A quiet Budget, which markets like.', effect: { trust: 1, economy: { headroom: 2.5 } } }
    ]
  }
}

// Three questions: your weakest promises first.
export function pmqSession(G, rng = Math.random) {
  const scored = Object.entries(G.govPerformance).sort((a, b) => a[1] - b[1]).map(([id]) => id)
  const rest = Object.keys(PM_QUESTIONS).filter((id) => !scored.slice(0, 2).includes(id))
  const areas = [...scored.slice(0, 2)]
  while (areas.length < 3) areas.push(rest.splice(Math.floor(rng() * rest.length), 1)[0])
  const leader = G.govCast?.find((m) => m.id === 'pm')?.name ?? 'The Leader of the Opposition'

  const exchanges = areas.map((id) => {
    const options = PM_QUESTIONS[id]
    const [question, subject] = options[Math.floor(rng() * options.length)]
    const good = (G.govPerformance[id] ?? 40) >= 52
    return {
      question,
      choices: [
        {
          label: 'Defend your record',
          text: `This government is delivering on ${subject}, and the figures will show it.`,
          effect: good ? { polls: 0.6, trust: 1, partyMorale: 1 } : { polls: -0.6, trust: -2 }
        },
        {
          label: 'Turn it on them',
          text: `We will take no lectures on ${subject} from the people who broke it.`,
          effect: { polls: 0.2, party: 1, trust: -0.6 }
        },
        {
          label: 'Concede and commit',
          text: `Progress on ${subject} has been too slow. I will not pretend otherwise, and here is what changes.`,
          effect: good ? { trust: 0.5 } : { trust: 2, partyMorale: -1.5 }
        }
      ]
    }
  })
  return {
    id: `pm_pmq_${G.weeksElapsed}`,
    asPM: true,
    leader,
    topic: `${leader} comes for your record`,
    context: 'You answer. The weakest parts of your programme are where they will push.',
    exchanges
  }
}
