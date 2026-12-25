// Pure engine for government cast dynamics

// Resolve a scandal-kind gov event: modify a random minister's approval/scandalRisk
// Returns { ministerId, approvalDrop, scandalRiskRise, resign, leadershipChallenge }
export function resolveCastEvent(govCast, kind, rng = Math.random) {
  if (kind !== 'scandal' || !govCast || govCast.length === 0) {
    return { ministerId: null }
  }

  // Pick a random minister
  const minister = govCast[Math.floor(rng() * govCast.length)]
  const approvalDrop = 8 + Math.floor(rng() * 10) // 8-17 points
  const scandalRiskRise = 3 + Math.floor(rng() * 5) // 3-7 points

  const newApproval = minister.approval - approvalDrop
  const newScandalRisk = minister.scandalRisk + scandalRiskRise

  // Resign if approval drops below 30 OR scandalRisk exceeds 25
  const resign = newApproval < 30 || newScandalRisk > 25

  // PM-specific: leadership challenge if approval drops below 25
  const leadershipChallenge = minister.id === 'pm' && newApproval < 25

  return {
    ministerId: minister.id,
    approvalDrop,
    scandalRiskRise,
    resign,
    leadershipChallenge
  }
}

// Reshuffle: replace a departed minister with a fresh successor
// Returns a NEW govCast array with the replacement
export function reshuffle(govCast, departedMinisterId, successorNames, rng = Math.random) {
  if (!govCast) return []

  const departedIdx = govCast.findIndex((m) => m.id === departedMinisterId)
  if (departedIdx === -1) return govCast

  const departed = govCast[departedIdx]
  // Never hand a job to someone who already holds one.
  const taken = new Set(govCast.map((m) => m.name))
  const free = (successorNames ?? []).filter((n) => !taken.has(n))
  const successorName = free.length > 0 ? free[Math.floor(rng() * free.length)] : 'A new backbencher'

  const successor = {
    id: departed.id, // Keep the same role id
    role: departed.role,
    name: successorName,
    party: departed.party,
    approval: 45 + Math.floor(rng() * 10), // 45-55
    loyalty: 48 + Math.floor(rng() * 8), // 48-56
    scandalRisk: 3 + Math.floor(rng() * 4), // 3-6
    archetype: 'New to role'
  }

  return govCast.map((m, idx) => (idx === departedIdx ? successor : m))
}

// Derive initials from a name for avatar display
export function deriveMinisterInitials(name) {
  if (!name) return ''
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return ''
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

// Interpolate cast names into a string: {pm}, {chancellor}, {home}, {foreign}, {health}
export function interpolateCast(str, govCast) {
  if (!str || typeof str !== 'string') return str
  if (!govCast || govCast.length === 0) return str

  const lookup = {}
  for (const minister of govCast) {
    if (minister.id === 'pm') lookup.pm = minister.name
    else if (minister.id === 'chancellor') lookup.chancellor = minister.name
    else if (minister.id === 'home_secretary') lookup.home = minister.name
    else if (minister.id === 'foreign_secretary') lookup.foreign = minister.name
    else if (minister.id === 'health_secretary') lookup.health = minister.name
  }

  let result = str
  if (lookup.pm) result = result.replace(/{pm}/g, lookup.pm)
  if (lookup.chancellor) result = result.replace(/{chancellor}/g, lookup.chancellor)
  if (lookup.home) result = result.replace(/{home}/g, lookup.home)
  if (lookup.foreign) result = result.replace(/{foreign}/g, lookup.foreign)
  if (lookup.health) result = result.replace(/{health}/g, lookup.health)

  return result
}

// Resolves a strategic make-way resignation: identifies a hostile rebel whose loyalty
// is below a threshold and returns whether they should trigger a make-way opportunity.
// Pure function, takes G.rebels array.
export function resolveStrategicResignation(rebels, rng = Math.random) {
  if (!rebels || rebels.length === 0) {
    return { shouldTriggerMakeWay: false }
  }

  // Find any rebel with very low loyalty, representing a leadership threat.
  // Use a simple loyalty threshold of 30 or lower.
  const hostileRebels = rebels.filter((r) => (r.loyalty ?? 50) < 30)
  if (hostileRebels.length === 0) {
    return { shouldTriggerMakeWay: false }
  }

  // Pick the most hostile (lowest loyalty)
  const rival = hostileRebels.reduce((best, current) => {
    return (current.loyalty ?? 50) < (best.loyalty ?? 50) ? current : best
  })

  // ~5% chance per check when a qualifying rebel exists
  if (rng() < 0.05) {
    return {
      shouldTriggerMakeWay: true,
      rivalId: rival.key || rival.id,
      rivalName: rival.name || 'rival'
    }
  }

  return { shouldTriggerMakeWay: false }
}
