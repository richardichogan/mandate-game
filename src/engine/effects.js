// applyEffect(G, effect) -> Partial<G>
// Pure function. Returns only the fields that changed, clamped to bounds.
// Supports nested effect.economy for Phase E2 transmission/delayed effects.

import { BOUNDS } from './economy.js'

const clamp = (v, min, max) => Math.min(max, Math.max(min, v))

// Gains get harder the higher you already are, so nothing reaches the ceiling by habit.
const taper = (current, change, ceiling = 85) => (change > 0 ? change * Math.min(1, Math.max(0.08, (ceiling - current) / 30)) : change)

const STAT_KEYS = ['charisma', 'economics', 'media', 'party', 'vision']

export function applyEffect(G, effect) {
  if (!effect) return {}
  const out = {}

  if (typeof effect.polls === 'number') {
    out.polls = clamp(G.polls + taper(G.polls, effect.polls, 50), 3, 55)
  }

  if (typeof effect.trust === 'number') {
    out.trust = clamp(G.trust + taper(G.trust, effect.trust), 5, 95)
  }

  if (typeof effect.competence === 'number') {
    out.competence = clamp(G.competence + effect.competence, 5, 95)
  }

  if (typeof effect.partyMorale === 'number') {
    out.partyMorale = clamp((G.partyMorale ?? 60) + taper(G.partyMorale ?? 60, effect.partyMorale), 5, 95)
  }

  if (typeof effect.funds === 'number') {
    out.funds = Math.max(0, G.funds + effect.funds)
  }

  const statDelta = {}
  let hasStatDelta = false
  for (const key of STAT_KEYS) {
    if (typeof effect[key] === 'number') {
      statDelta[key] = clamp(G.stats[key] + taper(G.stats[key], effect[key]), 5, 95)
      hasStatDelta = true
    }
  }
  if (hasStatDelta) {
    out.stats = { ...G.stats, ...statDelta }
  }

  // Phase E2: nested economy object support.
  if (effect.economy && typeof effect.economy === 'object') {
    const economyDelta = {}
    let hasEconomyDelta = false
    for (const [key, value] of Object.entries(effect.economy)) {
      if (typeof value === 'number' && BOUNDS[key]) {
        const [min, max] = BOUNDS[key]
        economyDelta[key] = clamp((G.economy?.[key] ?? 0) + value, min, max)
        hasEconomyDelta = true
      }
    }
    if (hasEconomyDelta) {
      out.economy = { ...G.economy, ...economyDelta }
    }
  }

  // Nested blocs object support — lets a choice target specific demographic blocs
  // directly (e.g. the advisor "push your manifesto pledge" mechanic moving the
  // bloc(s) a given policy area actually cares about, per policies.js's blocs map).
  if (effect.blocs && typeof effect.blocs === 'object') {
    const blocsDelta = {}
    let hasBlocsDelta = false
    for (const [key, value] of Object.entries(effect.blocs)) {
      if (typeof value === 'number') {
        blocsDelta[key] = clamp((G.blocs?.[key] ?? 0) + value, 0, 100)
        hasBlocsDelta = true
      }
    }
    if (hasBlocsDelta) {
      out.blocs = { ...G.blocs, ...blocsDelta }
    }
  }

  return out
}
