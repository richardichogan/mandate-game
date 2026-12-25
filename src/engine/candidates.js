// Pure engine for candidate quality generation
// Generates candidates with charisma, localPopularity, loyalty, and scandalRisk

// Generates a single candidate record with quality metrics
// rng: function returning [0,1), defaulting to Math.random
export function selectCandidate(rng = Math.random) {
  const charisma = 30 + Math.floor(rng() * 50)
  const localPopularity = 30 + Math.floor(rng() * 50)
  const loyalty = 30 + Math.floor(rng() * 50)
  const scandalRisk = 5 + Math.floor(rng() * 20)

  // ~10% chance of visibly weak candidate (low charisma AND localPopularity)
  if (rng() < 0.1) {
    return {
      charisma: 10 + Math.floor(rng() * 20),
      localPopularity: 10 + Math.floor(rng() * 20),
      loyalty,
      scandalRisk,
      rushed: true
    }
  }

  return {
    charisma,
    localPopularity,
    loyalty,
    scandalRisk,
    rushed: false
  }
}
