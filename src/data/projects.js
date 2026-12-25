// PROJECT_TEMPLATES: grand national project options the player can propose.
// totalCost is £bn, deducted weekly from G.economy.headroom (not G.funds) via
// engine/projects.js's advanceProjects() — national-scale spending is fiscal
// headroom, distinct from the campaign-cash marketing-plan budget.
// Shape: {id, name, desc, totalCost, durationYears, overrunRiskPerYear,
//   scandalRiskPerYear, payoffEffects: {techSovereignty?, economy?: {growth}, polls?, blocs?},
//   abandonPenalty}
export const PROJECT_TEMPLATES = [
  {
    id: 'proj_high_speed_rail',
    name: 'National High-Speed Rail Programme',
    desc: 'An HS2-style high-speed rail line linking major cities, promising jobs and connectivity at enormous cost.',
    totalCost: 55,
    durationYears: 8,
    overrunRiskPerYear: 0.12,
    scandalRiskPerYear: 0.05,
    payoffEffects: { economy: { growth: 0.3 }, polls: 1.5, blocs: { business: 4, rural: -2 } },
    abandonPenalty: { polls: -3, trust: -4, funds: -2000000 }
  },
  {
    id: 'proj_olympic_bid',
    name: 'Olympic & Global Games Bid',
    desc: 'A prestige bid to host a major international sporting event, boosting national morale and tourism.',
    totalCost: 18,
    durationYears: 5,
    overrunRiskPerYear: 0.15,
    scandalRiskPerYear: 0.08,
    payoffEffects: { polls: 2.5, trust: 1, blocs: { under30: 3, business: 3 } },
    abandonPenalty: { polls: -2, trust: -2 }
  },
  {
    id: 'proj_quantum_ai_institute',
    name: 'National Quantum & AI Research Institute',
    desc: 'A major sovereign investment in quantum computing and AI research, aimed at a homegrown technological breakthrough.',
    totalCost: 22,
    durationYears: 6,
    overrunRiskPerYear: 0.08,
    scandalRiskPerYear: 0.03,
    payoffEffects: { techSovereignty: 12, economy: { growth: 0.2 }, blocs: { business: 2, under30: 2 } },
    abandonPenalty: { polls: -1.5, trust: -1, techSovereignty: -3 }
  },
  {
    id: 'proj_industrial_strategy',
    name: 'Sovereign Supply Chain & Industrial Strategy',
    desc: 'A reshoring and industrial-strategy programme to reduce reliance on fragile global supply chains.',
    totalCost: 30,
    durationYears: 7,
    overrunRiskPerYear: 0.1,
    scandalRiskPerYear: 0.04,
    payoffEffects: { economy: { growth: 0.25 }, techSovereignty: 5, blocs: { business: 3, public_sector: 2 } },
    abandonPenalty: { polls: -2, trust: -2, funds: -1000000 }
  },
  {
    id: 'proj_national_grid_renewal',
    name: 'National Grid Renewal Programme',
    desc: 'A large-scale upgrade of ageing energy grid infrastructure to support renewables and growth.',
    totalCost: 40,
    durationYears: 9,
    overrunRiskPerYear: 0.13,
    scandalRiskPerYear: 0.05,
    payoffEffects: { economy: { growth: 0.2 }, polls: 1, blocs: { rural: 2, business: 2 } },
    abandonPenalty: { polls: -2.5, trust: -3 }
  }
]
