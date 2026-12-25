// TREND_MILESTONES: long-horizon (~20-year) world-state events, rolled once per
// year by engine/trends.js's advanceTrends(). Anchored to the game's starting
// year of 2025 (see data/starts.js): minYear/maxYear are absolute years.
// Shape: {id, minYear, maxYear?, probabilityPerYear, headline, body,
//   effects: {techSovereignty?, geopoliticalRisk?, economy?: {growth?}, polls?, trust?}}
export const TREND_MILESTONES = [
  {
    id: 'trend_ai_job_displacement_wave1',
    minYear: 2027,
    maxYear: 2032,
    probabilityPerYear: 0.18,
    headline: 'First wave of AI-driven job losses hits white-collar sectors',
    body: 'Automation has begun displacing significant numbers of administrative and entry-level professional jobs, fuelling anxiety about the pace of change.',
    effects: { techSovereignty: 2, geopoliticalRisk: 1, polls: -0.4, economy: { growth: -0.1 } }
  },
  {
    id: 'trend_ai_job_displacement_wave2',
    minYear: 2032,
    maxYear: 2040,
    probabilityPerYear: 0.15,
    headline: 'Second wave of automation reaches skilled trades and logistics',
    body: 'Advances in robotics and AI planning systems are now displacing skilled trades and logistics workers, intensifying calls for a universal basic income debate.',
    effects: { techSovereignty: 3, geopoliticalRisk: 1, polls: -0.6, trust: -1 }
  },
  {
    id: 'trend_ai_compute_us_china_split',
    minYear: 2027,
    maxYear: 2034,
    probabilityPerYear: 0.16,
    headline: 'Global AI compute capacity consolidates around US and Chinese hyperscalers',
    body: 'Independent analysis confirms the overwhelming majority of frontier AI compute now sits with a handful of American and Chinese firms, raising sovereignty concerns across Europe.',
    effects: { techSovereignty: -3, geopoliticalRisk: 2 }
  },
  {
    id: 'trend_sovereign_ai_push',
    minYear: 2030,
    maxYear: 2042,
    probabilityPerYear: 0.12,
    headline: 'Calls grow for a sovereign domestic AI compute strategy',
    body: 'Industry leaders and security officials warn that reliance on foreign AI infrastructure leaves the country exposed, prompting renewed debate over a national compute strategy.',
    effects: { techSovereignty: -1, polls: 0.2 }
  },
  {
    id: 'trend_social_media_political_influence',
    minYear: 2026,
    maxYear: 2031,
    probabilityPerYear: 0.2,
    headline: 'Inquiry finds foreign-linked disinformation networks active on major platforms',
    body: 'A parliamentary inquiry concludes that coordinated, foreign-linked networks have been manipulating political discourse on major social platforms for years.',
    effects: { geopoliticalRisk: 3, trust: -2 }
  },
  {
    id: 'trend_social_media_algorithmic_polarisation',
    minYear: 2028,
    maxYear: 2036,
    probabilityPerYear: 0.14,
    headline: 'Study links recommendation algorithms to rising political polarisation',
    body: 'New academic research draws a direct line between social media recommendation systems and the hardening of political divides among the electorate.',
    effects: { geopoliticalRisk: 1, trust: -1, polls: -0.3 }
  },
  {
    id: 'trend_ukraine_frozen_conflict',
    minYear: 2026,
    maxYear: 2033,
    probabilityPerYear: 0.15,
    headline: 'Conflict in Eastern Europe settles into a prolonged stalemate',
    body: 'Years of fighting have ground into a tense, unresolved stalemate, with no clear resolution in sight and Western military and financial commitments continuing.',
    effects: { geopoliticalRisk: 3, economy: { growth: -0.15 } }
  },
  {
    id: 'trend_ukraine_reconstruction_pledge',
    minYear: 2030,
    maxYear: 2040,
    probabilityPerYear: 0.1,
    headline: 'International reconstruction pledging conference convened',
    body: 'Allied governments convene a major conference to pledge reconstruction funding, with domestic critics questioning the scale of the country\'s continued contribution.',
    effects: { geopoliticalRisk: -1, economy: { growth: -0.1 }, trust: 1 }
  },
  {
    id: 'trend_taiwan_tension_spike',
    minYear: 2027,
    maxYear: 2037,
    probabilityPerYear: 0.13,
    headline: 'Tensions spike sharply over Taiwan and semiconductor supply',
    body: 'A serious escalation in the Taiwan Strait sends shockwaves through global semiconductor markets, exposing the fragility of chip supply chains worldwide.',
    effects: { geopoliticalRisk: 5, techSovereignty: -2, economy: { growth: -0.3 } }
  },
  {
    id: 'trend_semiconductor_reshoring',
    minYear: 2029,
    maxYear: 2042,
    probabilityPerYear: 0.11,
    headline: 'Domestic semiconductor reshoring initiative gathers pace',
    body: 'Government and industry accelerate efforts to build domestic chip fabrication capacity in response to ongoing East Asian supply chain risk.',
    effects: { techSovereignty: 4, economy: { growth: 0.1 } }
  },
  {
    id: 'trend_iran_middle_east_flare_up',
    minYear: 2026,
    maxYear: 2034,
    probabilityPerYear: 0.14,
    headline: 'Renewed flare-up of instability across the Middle East',
    body: 'A fresh escalation involving Iran and regional powers threatens shipping lanes and energy markets, with the government under pressure to respond.',
    effects: { geopoliticalRisk: 4, economy: { growth: -0.2 } }
  },
  {
    id: 'trend_iran_proxy_de_escalation',
    minYear: 2031,
    maxYear: 2044,
    probabilityPerYear: 0.09,
    headline: 'Fragile de-escalation agreement reached in the Middle East',
    body: 'A cautiously welcomed de-escalation agreement reduces immediate tensions, though analysts warn the underlying causes remain unresolved.',
    effects: { geopoliticalRisk: -2, trust: 1 }
  },
  {
    id: 'trend_quantum_breakthrough_rival',
    minYear: 2032,
    maxYear: 2045,
    probabilityPerYear: 0.08,
    headline: 'Rival power claims a major quantum computing breakthrough',
    body: 'A geopolitical rival announces what it claims is a major quantum computing breakthrough with cryptographic implications, alarming security officials.',
    effects: { techSovereignty: -3, geopoliticalRisk: 2 }
  },
  {
    id: 'trend_ai_regulation_global_framework',
    minYear: 2028,
    maxYear: 2038,
    probabilityPerYear: 0.1,
    headline: 'Patchwork international AI regulation framework finally agreed',
    body: 'After years of negotiation, major economies agree a loose international framework for AI safety regulation, though enforcement mechanisms remain weak.',
    effects: { techSovereignty: 1, geopoliticalRisk: -1, trust: 1 }
  },
  {
    id: 'trend_climate_migration_pressure',
    minYear: 2030,
    maxYear: 2045,
    probabilityPerYear: 0.1,
    headline: 'Climate-driven migration pressure rises sharply',
    body: 'Worsening climate impacts in vulnerable regions drive a marked rise in migration pressure, becoming a dominant and divisive feature of domestic politics.',
    effects: { geopoliticalRisk: 2, polls: -0.3 }
  },
  {
    id: 'trend_universal_basic_services_debate',
    minYear: 2033,
    maxYear: 2045,
    probabilityPerYear: 0.08,
    headline: 'Mainstream parties begin seriously debating universal basic services',
    body: 'As automation reshapes the labour market, universal basic services move from fringe idea to mainstream policy debate across the political spectrum.',
    effects: { polls: 0.2, economy: { growth: -0.05 } }
  },
  {
    id: 'trend_cyber_warfare_normalisation',
    minYear: 2027,
    maxYear: 2040,
    probabilityPerYear: 0.12,
    headline: 'State-linked cyber operations against critical infrastructure become routine',
    body: 'Intelligence assessments confirm that state-linked cyber operations targeting critical national infrastructure have shifted from occasional to near-constant.',
    effects: { geopoliticalRisk: 3, techSovereignty: -1 }
  },
  {
    id: 'trend_ai_diplomacy_tool',
    minYear: 2034,
    maxYear: 2045,
    probabilityPerYear: 0.07,
    headline: 'AI systems increasingly used in diplomatic and military planning',
    body: 'Reports confirm the routine use of AI systems in diplomatic negotiation support and military planning by major powers, raising new questions of accountability.',
    effects: { techSovereignty: -1, geopoliticalRisk: 1 }
  }
]
