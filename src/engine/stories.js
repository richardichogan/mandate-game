// Picks, advances and renders multi-step stories. Everything kept in the save is plain data.
import { STORIES } from '../data/stories.js'
import { CONSTITUENCIES } from '../data/constituencies.js'
import { POLICY_AREAS } from '../data/policies.js'

const MAX_RUNNING = 2
const GAP_WEEKS = 12
const REPEAT_AFTER = 240

const EMPTY = { active: {}, done: {}, lastStart: 0 }
export const storyState = (G) => G.stories ?? EMPTY
const byId = (id) => STORIES.find((s) => s.id === id)
const pick = (list, rng) => list[Math.floor(rng() * list.length)]

export const fill = (text, vars) => text.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '')
export const storyTitle = (id, vars) => fill(byId(id)?.title ?? '', vars)

function castVars(G, rng) {
  const minister = pick(G.shadowCabinet ?? [], rng)
  const role = minister?.role ?? 'spokesperson'
  return {
    ministerId: minister?.id,
    name: minister?.name ?? 'a colleague',
    role: G.inPower ? role.replace('Shadow ', '') : role,
    seat: pick(CONSTITUENCIES, rng).name,
    exile: G.flags?.sacked?.name,
    uturn: POLICY_AREAS.find((a) => a.id === G.flags?.uturn)?.label.toLowerCase()
  }
}

const fits = (story, G) => story.mode === 'any' || (story.mode === 'gov') === !!G.inPower

// Stories that no longer fit (you changed sides of the despatch box) are dropped quietly.
export function pruneStories(G) {
  const state = storyState(G)
  const active = Object.fromEntries(Object.entries(state.active).filter(([id]) => byId(id) && fits(byId(id), G)))
  return { ...state, active }
}

// Returns { stories, due } where due is the story to show this week, if any.
export function storyWeek(G, rng = Math.random) {
  let state = pruneStories(G)
  const now = G.weeksElapsed
  const running = Object.keys(state.active).length
  if (running < MAX_RUNNING && now > 5 && now - (state.lastStart ?? 0) >= GAP_WEEKS) {
    const free = STORIES.filter((s) => !state.active[s.id] && (!state.done[s.id] || now - state.done[s.id].week >= REPEAT_AFTER) && fits(s, G) && (s.when?.(G) ?? true))
    // Stories that exist because of something you did jump the queue.
    const earned = free.filter((s) => s.earned)
    const next = pick(earned.length ? earned : free, rng)
    if (next) {
      state = { ...state, lastStart: now, active: { ...state.active, [next.id]: { step: 'start', due: now, part: 1, vars: castVars(G, rng), last: null } } }
    }
  }
  const due = Object.entries(state.active).find(([, s]) => s.due <= now)?.[0] ?? null
  return { stories: state, due }
}

const promiseKept = (G) => !Object.values(G.policyLifecycle ?? {}).some((p) => p.status === 'stalled' || p.status === 'withdrawn')

export function storyCard(G, id) {
  const story = byId(id)
  const run = storyState(G).active[id]
  const step = story.steps[run.step]
  const vars = run.vars
  const verdict = step.check === 'promise' ? (promiseKept(G) ? 'kept' : 'broken') : null
  const choices = step.choices
    .filter(([, , , o = {}]) => !o.when || o.when === verdict)
    .map(([text, outcomeTxt, effect, o = {}]) => {
      const mood = (effect.polls ?? 0) + (effect.trust ?? 0)
      const short = Object.entries(o.need ?? {}).find(([stat, level]) => (G.stats?.[stat] ?? 0) < level)
      const locked = short
        ? `Needs ${short[0] === 'party' ? 'party management' : short[0] === 'media' ? 'media skill' : short[0]} ${short[1]}, you have ${Math.floor(G.stats[short[0]])}`
        : (o.cost ?? 0) > G.funds ? 'You cannot afford it' : null
      return {
        text: fill(text, vars),
        outcomeTxt: fill(outcomeTxt, vars),
        outcome: mood > 0 ? 'positive' : mood < 0 ? 'negative' : 'neutral',
        effect,
        delivery: o.delivery,
        patience: o.patience,
        story: { go: o.go, wait: o.wait, end: o.end, sack: o.sack, loyalty: o.loyalty, rebels: o.rebels, flag: o.flag, flagClear: o.flagClear },
        risky: Array.isArray(o.go),
        locked
      }
    })
  return {
    id: `story_${id}_${run.step}_${G.weeksElapsed}`,
    storyId: id,
    tag: step.tag,
    art: story.art,
    title: fill(step.title, vars),
    body: fill(step.body, vars),
    part: run.part,
    storyName: storyTitle(id, vars),
    recap: run.last,
    choices
  }
}

// The story, flags and people after a decision.
export function resolveStory(G, event, choice, rng = Math.random) {
  const state = storyState(G)
  const run = state.active[event.storyId]
  if (!run) return {}
  const o = choice.story
  const now = G.weeksElapsed
  const active = { ...state.active }
  const done = { ...state.done }
  let flags = { ...G.flags }
  const out = {}

  let next = o.go
  if (Array.isArray(next)) {
    let roll = rng()
    next = (next.find(([chance]) => (roll -= chance) < 0) ?? next[next.length - 1])[1]
  }
  if (next) {
    active[event.storyId] = { ...run, step: next, part: run.part + 1, due: now + (o.wait ?? 8), last: choice.text }
  } else {
    delete active[event.storyId]
    done[event.storyId] = { week: now, ending: o.end ?? choice.text, title: storyTitle(event.storyId, run.vars) }
    // The U-turn that started a story has now been dealt with.
    if (event.storyId === 'uturn') delete flags.uturn
  }

  if (o.flag) flags[o.flag] = true
  if (o.flagClear) delete flags[o.flagClear]
  if (o.rebels) out.rebels = (G.rebels ?? []).map((r) => ({ ...r, loyalty: Math.min(95, Math.max(5, r.loyalty + o.rebels)) }))
  if (o.loyalty) out.shadowCabinet = (G.shadowCabinet ?? []).map((m) => (m.id === run.vars.ministerId ? { ...m, loyalty: Math.min(95, m.loyalty + o.loyalty) } : m))

  return {
    ...out,
    flags,
    stories: { ...state, active, done },
    sackedId: o.sack ? run.vars.ministerId : null
  }
}
