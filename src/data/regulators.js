// REGULATORS: lightweight independent regulator entities, modelled like devolved.js's
// pattern — structural flavour only, no simulated regulator decision-making.
// {id, name, remit, independence: 0-100}. `remit` loosely maps to a policyArea id
// (policies.js) for the friction-event check in gameStore.js: when a govStance for
// that area reaches the 'committee' policyLifecycle stage and the regulator's
// independence is high, there's a small probabilistic chance of a friction event.
export const REGULATORS = [
  { id: 'fca', name: 'Financial Conduct Authority', remit: 'economy', independence: 80 },
  { id: 'ofgem', name: 'Ofgem', remit: 'climate', independence: 70 },
  { id: 'ofcom', name: 'Ofcom', remit: 'immigration', independence: 65 },
  { id: 'cma', name: 'Competition and Markets Authority', remit: 'economy', independence: 75 }
]
