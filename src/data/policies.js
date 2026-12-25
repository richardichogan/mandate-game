// Policy areas, opposition stances, government stances
export const POLICY_AREAS = [
  {
    id: 'health',
    label: 'Health',
    icon: 'ti ti-stethoscope',
    blocs: { renters: 0.5, homeowners: 0.2, public_sector: 1, business: 0, under30: 0.3, rural: 0.2, pensioners: 0.6 },
    oppStances: [
      { id: 'health_more_funding', name: 'Pledge a major NHS funding boost', lean: 'left', desc: 'Commit to a large real-terms increase in NHS funding, paid for by higher taxes on the wealthiest.', ideologyShift: -8 },
      { id: 'health_reform_efficiency', name: 'Reform first, fund second', lean: 'centre', desc: 'Promise efficiency reforms to cut waiting lists before committing to further funding increases.', ideologyShift: 0 },
      { id: 'health_private_partnership', name: 'Expand private sector partnerships', lean: 'right', desc: 'Use private capacity to cut waiting lists and introduce more competition into delivery.', ideologyShift: 8 }
    ],
    govStances: [
      { id: 'health_workforce_plan', name: 'National workforce expansion plan', cost: 8.5, risk: 'Medium', lordsRisk: 'Medium', legal: 'No primary legislation required', timeline: '3 years', delivery: 45, desc: 'Train and recruit thousands of new doctors and nurses to rebuild frontline capacity.' },
      { id: 'health_waiting_list_blitz', name: 'Waiting list blitz using independent sector', cost: 4.2, risk: 'Low', lordsRisk: 'Low', legal: 'No primary legislation required', timeline: '18 months', delivery: 55, desc: 'Buy spare private capacity to clear the elective backlog quickly.' },
      { id: 'health_digital_overhaul', name: 'Digital records and AI triage overhaul', cost: 3.0, risk: 'High', lordsRisk: 'High', legal: 'Requires new data legislation', timeline: '4 years', delivery: 30, desc: 'Modernise NHS IT systems to cut administrative overhead and speed up diagnosis.' }
    ]
  },
  {
    id: 'economy',
    label: 'Economy',
    icon: 'ti ti-chart-line',
    blocs: { renters: 0.3, homeowners: 0.6, public_sector: 0.4, business: 1, under30: 0.3, rural: 0.4, pensioners: 0.7 },
    oppStances: [
      { id: 'econ_wealth_tax', name: 'New wealth tax on top earners', lean: 'left', desc: 'Introduce a new levy on the wealthiest estates and assets to fund public services.', ideologyShift: -10 },
      { id: 'econ_balanced_budget', name: 'Balanced budget rule', lean: 'centre', desc: 'Commit to balancing day-to-day spending against tax receipts within the parliament.', ideologyShift: 0 },
      { id: 'econ_growth_deregulation', name: 'Deregulation for growth', lean: 'right', desc: 'Cut business regulation and planning red tape to unlock private investment.', ideologyShift: 10 }
    ],
    govStances: [
      { id: 'econ_investment_bank', name: 'National investment bank', cost: 12.0, risk: 'Medium', lordsRisk: 'Medium', isMoneyBill: true, legal: 'Requires primary legislation', timeline: '2 years', delivery: 40, desc: 'Establish a state investment bank to crowd in private capital for infrastructure.' },
      { id: 'econ_tax_simplification', name: 'Tax simplification package', cost: 2.5, risk: 'Low', lordsRisk: 'Low', isMoneyBill: true, legal: 'Finance Bill required', timeline: '1 year', delivery: 60, desc: 'Simplify the tax code to reduce compliance burden on small businesses.' },
      { id: 'econ_industrial_strategy', name: 'Ten-year industrial strategy', cost: 9.0, risk: 'High', lordsRisk: 'High', isMoneyBill: true, legal: 'No primary legislation required', timeline: '5 years', delivery: 35, desc: 'Target subsidies and procurement at strategic growth sectors.' }
    ]
  },
  {
    id: 'housing',
    label: 'Housing',
    icon: 'ti ti-home',
    blocs: { renters: 1, homeowners: 0.7, public_sector: 0.2, business: 0.3, under30: 0.8, rural: 0.1, pensioners: 0.1 },
    oppStances: [
      { id: 'housing_rent_controls', name: 'Rent controls in high-demand areas', lean: 'left', desc: 'Cap annual rent increases in the most overheated rental markets.', ideologyShift: -9 },
      { id: 'housing_build_targets', name: 'National housebuilding targets', lean: 'centre-left', desc: 'Set binding housebuilding targets for local authorities with funding attached.', ideologyShift: -3 },
      { id: 'housing_planning_reform', name: 'Liberalise planning rules', lean: 'right', desc: 'Loosen planning restrictions to let the market build more, faster.', ideologyShift: 7 }
    ],
    govStances: [
      { id: 'housing_new_towns', name: 'New towns programme', cost: 7.5, risk: 'High', lordsRisk: 'High', legal: 'Requires primary legislation', timeline: '6 years', delivery: 25, desc: 'Build a wave of new towns on green belt releases near transport hubs.' },
      { id: 'housing_social_housing_fund', name: 'Social housing investment fund', cost: 6.0, risk: 'Medium', lordsRisk: 'Medium', legal: 'No primary legislation required', timeline: '3 years', delivery: 45, desc: 'Direct grant funding to councils and housing associations for social housing.' },
      { id: 'housing_first_buyer_scheme', name: 'First-time buyer support scheme', cost: 3.0, risk: 'Low', lordsRisk: 'Low', legal: 'Finance Bill required', timeline: '1 year', delivery: 55, desc: 'Offer mortgage guarantees and ISA top-ups for first-time buyers.' }
    ]
  },
  {
    id: 'education',
    label: 'Education',
    icon: 'ti ti-school',
    blocs: { renters: 0.2, homeowners: 0.3, public_sector: 0.8, business: 0.1, under30: 0.6, rural: 0.2, pensioners: 0.1 },
    oppStances: [
      { id: 'edu_free_school_meals', name: 'Universal free school meals', lean: 'left', desc: 'Extend free school meals to every primary-age child regardless of household income.', ideologyShift: -6 },
      { id: 'edu_curriculum_review', name: 'Curriculum modernisation review', lean: 'centre', desc: 'Commission an independent review of the national curriculum for the digital age.', ideologyShift: 0 },
      { id: 'edu_academy_expansion', name: 'Expand academy and free school model', lean: 'right', desc: 'Encourage more schools to convert to academy status with greater autonomy.', ideologyShift: 7 }
    ],
    govStances: [
      { id: 'edu_teacher_pay_deal', name: 'Above-inflation teacher pay settlement', cost: 4.0, risk: 'Low', lordsRisk: 'Low', legal: 'No primary legislation required', timeline: '1 year', delivery: 50, desc: 'Settle the pay dispute and stem the exodus from the profession.' },
      { id: 'edu_school_rebuild', name: 'School rebuilding programme', cost: 5.5, risk: 'Medium', lordsRisk: 'Medium', legal: 'No primary legislation required', timeline: '4 years', delivery: 35, desc: 'Replace crumbling school buildings identified as unsafe.' },
      { id: 'edu_skills_reform', name: 'Technical and skills reform', cost: 3.2, risk: 'Medium', lordsRisk: 'Medium', legal: 'Requires primary legislation', timeline: '3 years', delivery: 40, desc: 'Overhaul technical education routes and apprenticeship funding.' }
    ]
  },
  {
    id: 'immigration',
    label: 'Immigration',
    icon: 'ti ti-passport',
    blocs: { renters: 0.2, homeowners: 0.2, public_sector: 0.1, business: 0.5, under30: 0.3, rural: 0.8, pensioners: 0.3 },
    oppStances: [
      { id: 'imm_points_system', name: 'Reformed points-based system', lean: 'centre', desc: 'A clearer, skills-based points system balancing control with economic need.', ideologyShift: 0 },
      { id: 'imm_humanitarian_routes', name: 'Expand safe and legal routes', lean: 'left', desc: 'Create more safe, legal routes for refugees to reduce dangerous crossings.', ideologyShift: -8 },
      { id: 'imm_strict_caps', name: 'Strict annual numerical caps', lean: 'right', desc: 'Set hard annual caps on net migration with strict enforcement.', ideologyShift: 9 }
    ],
    govStances: [
      { id: 'imm_processing_overhaul', name: 'Asylum processing overhaul', cost: 1.8, risk: 'Medium', lordsRisk: 'Medium', legal: 'Requires primary legislation', timeline: '2 years', delivery: 38, desc: 'Speed up asylum decisions to clear the backlog and cut hotel costs.' },
      { id: 'imm_border_security', name: 'Border security investment', cost: 2.2, risk: 'Low', lordsRisk: 'Low', legal: 'No primary legislation required', timeline: '2 years', delivery: 48, desc: 'Invest in technology and enforcement to reduce small boat crossings.' },
      { id: 'imm_skilled_visa_reform', name: 'Skilled worker visa reform', cost: 0.6, risk: 'Low', lordsRisk: 'Low', legal: 'Immigration rules change only', timeline: '6 months', delivery: 58, desc: 'Streamline visa routes for sectors facing acute skills shortages.' }
    ]
  },
  {
    id: 'climate',
    label: 'Climate',
    icon: 'ti ti-leaf',
    blocs: { renters: 0.2, homeowners: 0.2, public_sector: 0.1, business: 0.4, under30: 1, rural: 0.5, pensioners: 0.6 },
    oppStances: [
      { id: 'climate_green_investment', name: 'Major green investment plan', lean: 'left', desc: 'A large state-backed investment programme in renewables and grid upgrades.', ideologyShift: -9 },
      { id: 'climate_market_incentives', name: 'Market-led decarbonisation', lean: 'centre-right', desc: 'Use tax incentives and carbon pricing to let markets drive the transition.', ideologyShift: 5 },
      { id: 'climate_pragmatic_mix', name: 'Pragmatic energy mix', lean: 'centre', desc: 'Balance renewables expansion with continued use of transitional energy sources.', ideologyShift: 0 }
    ],
    govStances: [
      { id: 'climate_grid_upgrade', name: 'National grid upgrade programme', cost: 11.0, risk: 'High', lordsRisk: 'High', legal: 'Requires primary legislation', timeline: '7 years', delivery: 22, desc: 'Modernise the grid to support mass renewable and EV uptake.' },
      { id: 'climate_home_insulation', name: 'Home insulation drive', cost: 4.5, risk: 'Low', lordsRisk: 'Low', legal: 'No primary legislation required', timeline: '3 years', delivery: 48, desc: 'Fund insulation upgrades to cut bills and emissions in the housing stock.' },
      { id: 'climate_carbon_price', name: 'Expanded carbon pricing', cost: 0.5, risk: 'Medium', lordsRisk: 'Medium', legal: 'Finance Bill required', timeline: '1 year', delivery: 42, desc: 'Widen the carbon price to more sectors of the economy.' }
    ]
  },
  {
    id: 'defence',
    label: 'Defence',
    icon: 'ti ti-shield',
    blocs: { renters: 0, homeowners: 0.2, public_sector: 0.2, business: 0.3, under30: 0.1, rural: 0.6, pensioners: 0.2 },
    oppStances: [
      { id: 'defence_spending_target', name: 'Raise defence spending target', lean: 'right', desc: 'Commit to a higher fixed percentage of GDP on defence spending.', ideologyShift: 8 },
      { id: 'defence_alliance_first', name: 'Alliance-first modernisation', lean: 'centre', desc: 'Prioritise NATO interoperability and modernise existing capability.', ideologyShift: 0 },
      { id: 'defence_diplomacy_first', name: 'Diplomacy-first posture', lean: 'left', desc: 'Emphasise diplomatic engagement and multilateral conflict prevention over spending increases.', ideologyShift: -7 }
    ],
    govStances: [
      { id: 'defence_equipment_renewal', name: 'Equipment renewal programme', cost: 6.0, risk: 'Medium', lordsRisk: 'Medium', legal: 'No primary legislation required', timeline: '5 years', delivery: 33, desc: 'Replace ageing equipment across the armed forces.' },
      { id: 'defence_cyber_capability', name: 'Cyber and digital capability build', cost: 2.0, risk: 'Medium', lordsRisk: 'Medium', legal: 'No primary legislation required', timeline: '3 years', delivery: 44, desc: 'Build dedicated cyber defence capability to counter state-level threats.' },
      { id: 'defence_recruitment_drive', name: 'Forces recruitment and retention drive', cost: 1.4, risk: 'Low', lordsRisk: 'Low', legal: 'No primary legislation required', timeline: '2 years', delivery: 50, desc: 'Address chronic undermanning with better pay and conditions.' }
    ]
  },
  {
    id: 'welfare',
    label: 'Welfare',
    icon: 'ti ti-heart-handshake',
    blocs: { renters: 0.6, homeowners: 0.1, public_sector: 0.7, business: 0, under30: 0.4, rural: 0.2, pensioners: 0.9 },
    oppStances: [
      { id: 'welfare_reverse_cuts', name: 'Reverse recent welfare cuts', lean: 'left', desc: 'Restore benefit levels cut in recent years and uprate in line with earnings.', ideologyShift: -9 },
      { id: 'welfare_simplify_system', name: 'Simplify the benefits system', lean: 'centre', desc: 'Streamline overlapping benefits into a single coherent system without major cost increases.', ideologyShift: 0 },
      { id: 'welfare_work_first', name: 'Stronger work-first conditionality', lean: 'right', desc: 'Tighten conditionality and sanctions to encourage faster return to work.', ideologyShift: 8 }
    ],
    govStances: [
      { id: 'welfare_uprating', name: 'Earnings-linked uprating', cost: 5.0, risk: 'Low', lordsRisk: 'Low', isMoneyBill: true, legal: 'No primary legislation required', timeline: '1 year', delivery: 52, desc: 'Link benefit uprating to earnings growth rather than prices.' },
      { id: 'welfare_disability_reform', name: 'Disability benefits reform', cost: 3.5, risk: 'High', lordsRisk: 'High', isMoneyBill: true, legal: 'Requires primary legislation', timeline: '3 years', delivery: 28, desc: 'Overhaul disability assessment processes amid criticism of fairness and delay.' },
      { id: 'welfare_childcare_support', name: 'Expanded childcare support', cost: 4.8, risk: 'Medium', lordsRisk: 'Medium', isMoneyBill: true, legal: 'No primary legislation required', timeline: '2 years', delivery: 41, desc: 'Extend free childcare hours to help parents return to work.' }
    ]
  },
  {
    id: 'transport',
    label: 'Transport',
    icon: 'ti ti-train',
    blocs: { renters: 0.2, homeowners: 0.2, public_sector: 0.1, business: 0.5, under30: 0.3, rural: 0.7, pensioners: 0.4 },
    oppStances: [
      { id: 'transport_rail_renationalisation', name: 'Bring rail back into public ownership', lean: 'left', desc: 'Renationalise rail franchises as contracts expire to cut costs and improve reliability.', ideologyShift: -8 },
      { id: 'transport_regional_investment', name: 'Regional connectivity investment', lean: 'centre', desc: 'Target investment at improving regional and rural transport links.', ideologyShift: 0 },
      { id: 'transport_road_investment', name: 'Major road investment programme', lean: 'right', desc: 'Prioritise road building and maintenance over rail subsidy.', ideologyShift: 6 }
    ],
    govStances: [
      { id: 'transport_rail_reform', name: 'Rail operator reform', cost: 3.0, risk: 'Medium', lordsRisk: 'Medium', legal: 'Requires primary legislation', timeline: '3 years', delivery: 36, desc: 'Consolidate fragmented rail operations under a single guiding mind.' },
      { id: 'transport_bus_funding', name: 'Local bus funding restoration', cost: 2.0, risk: 'Low', lordsRisk: 'Low', legal: 'No primary legislation required', timeline: '1 year', delivery: 50, desc: 'Restore funding to reverse years of rural bus route cuts.' },
      { id: 'transport_ev_infrastructure', name: 'EV charging infrastructure rollout', cost: 1.5, risk: 'Low', lordsRisk: 'Low', legal: 'No primary legislation required', timeline: '2 years', delivery: 46, desc: 'Accelerate the public EV charging network ahead of the petrol car phase-out.' }
    ]
  },
  {
    id: 'justice',
    label: 'Justice',
    icon: 'ti ti-gavel',
    blocs: { renters: 0.2, homeowners: 0.5, public_sector: 0.4, business: 0.1, under30: 0.2, rural: 0.4, pensioners: 0.4 },
    oppStances: [
      { id: 'justice_sentencing_reform', name: 'Rehabilitation-focused sentencing reform', lean: 'left', desc: 'Shift emphasis toward rehabilitation and reducing reoffending over punitive sentencing.', ideologyShift: -7 },
      { id: 'justice_court_backlog', name: 'Clear the court backlog', lean: 'centre', desc: 'Fund additional court sitting days and judges to clear the case backlog.', ideologyShift: 0 },
      { id: 'justice_tougher_sentencing', name: 'Tougher minimum sentencing', lean: 'right', desc: 'Introduce tougher minimum sentences for repeat and violent offenders.', ideologyShift: 8 }
    ],
    govStances: [
      { id: 'justice_prison_capacity', name: 'Prison capacity expansion', cost: 2.8, risk: 'Medium', lordsRisk: 'Medium', legal: 'No primary legislation required', timeline: '4 years', delivery: 30, desc: 'Build new prison places to relieve chronic overcrowding.' },
      { id: 'justice_court_digitisation', name: 'Court digitisation programme', cost: 1.2, risk: 'Low', lordsRisk: 'Low', legal: 'No primary legislation required', timeline: '2 years', delivery: 47, desc: 'Digitise court processes to speed up case handling.' },
      { id: 'justice_policing_uplift', name: 'Neighbourhood policing uplift', cost: 2.0, risk: 'Low', lordsRisk: 'Low', legal: 'No primary legislation required', timeline: '2 years', delivery: 53, desc: 'Fund more neighbourhood officers to rebuild visible community policing.' }
    ]
  }
]
