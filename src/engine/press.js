// computePressCoverage(story, outlets) -> number
// Pure function, no React/Zustand imports.
//
// `story` shape: { favoursPlayer: boolean, magnitude: number } — magnitude is the
// raw size of the underlying effect (e.g. abs(govPollsEffect) or abs(poll delta)).
//
// Returns an additive coverage modifier (NOT a multiplier) on the same scale as
// `magnitude`: positive means the press environment amplifies the story's effect
// in the direction it already points, negative means the press environment
// dampens/counteracts it. Callers add this to whatever poll/trust delta the story
// already produced.
//
// Mechanics: each outlet's contribution is `biasStrength * audienceShare/100 * magnitude`,
// signed positive (amplify) if the outlet's lean matches the story's favoured side,
// signed negative (dampen) if it opposes, and zero for neutral outlets (BBC, and any
// outlet with lean: 'neutral'). Contributions are summed across all outlets, weighted
// by audience share, so a story that favours the player gets amplified net-positive
// when pro-opposition outlets have more combined audience share than pro-government
// ones, and vice versa.
export function computePressCoverage(story, outlets) {
  if (!story || !outlets || outlets.length === 0) return 0
  const { favoursPlayer, magnitude } = story

  let total = 0
  for (const outlet of outlets) {
    const share = (outlet.audienceShare ?? 0) / 100
    if (outlet.lean === 'neutral') continue

    // pro-government outlets amplify stories that favour government (i.e. !favoursPlayer)
    // and dampen stories that favour the player; pro-opposition outlets do the reverse.
    const outletFavoursPlayerStory = outlet.lean === 'pro-opposition'
    const aligned = outletFavoursPlayerStory === favoursPlayer
    const sign = aligned ? 1 : -1

    total += sign * outlet.biasStrength * share * magnitude
  }

  return total
}
