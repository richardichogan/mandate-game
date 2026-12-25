// TRADE_EVENTS: macro-economic / geopolitical / regulator-friction event cards
// (Phase D §15), same shape as data/events.js's EVENTS so they slot into the
// existing pendingEvents/EventCard machinery with no new UI work. Drawn weekly at
// ~8% probability alongside EVENTS/CYBER_EVENTS (see gameStore.js advanceWeek()),
// de-duplicated via G.usedTradeEventIds.
export const TRADE_EVENTS = [
  {
    id: 'trade_tariff_dispute',
    tag: 'TRADE WAR',
    tagBg: '#A32D2D',
    tagColor: '#ffffff',
    title: 'Major trading partner threatens new tariffs',
    body: 'A major trading partner has threatened sweeping new tariffs on British exports in retaliation for a long-running dispute, rattling exporters. The government is under pressure to respond.',
    choices: [
      {
        text: 'Demand the government open urgent negotiations to head off the tariffs',
        effect: { polls: 0.5, trust: 1, economics: -1 },
        outcome: 'positive',
        outcomeTxt: 'Your call for diplomacy was welcomed by exposed industries.'
      },
      {
        text: 'Accuse the government of being too weak to stand up to the threat',
        effect: { polls: 0.3, media: 1, trust: -1 },
        outcome: 'neutral',
        outcomeTxt: 'The combative line pleased some but worried business groups about escalation.'
      },
      {
        text: 'Stay out of it and let the government handle foreign affairs',
        effect: { polls: -0.3, trust: -1 },
        outcome: 'negative',
        outcomeTxt: 'Your silence looked like a lack of leadership when the tariffs proceeded regardless.'
      }
    ]
  },
  {
    id: 'trade_donor_funding_crunch',
    tag: 'PARTY FINANCES',
    tagBg: '#BA7517',
    tagColor: '#ffffff',
    title: 'Major donors pull back amid funding shortfall',
    body: 'Several major donors have quietly withdrawn support, leaving a hole in the party\'s finances. You need to decide how to balance the books.',
    choices: [
      {
        text: 'Cut the weekly campaign budget to live within your means',
        effect: { polls: -0.3, party: 1 },
        outcome: 'neutral',
        outcomeTxt: 'The belt-tightening was prudent but reduced your campaign\'s visibility.'
      },
      {
        text: 'Accept the shortfall and keep spending, risking a funds crunch later',
        effect: { funds: -150000, trust: -1 },
        outcome: 'negative',
        outcomeTxt: 'You kept up appearances, but questions about party finances began to circulate.'
      },
      {
        text: 'Launch a public small-donor fundraising drive instead',
        effect: { funds: 80000, party: 2, polls: 0.2 },
        outcome: 'positive',
        outcomeTxt: 'The grassroots appeal partially offset the shortfall and boosted morale.'
      }
    ]
  },
  {
    id: 'trade_rival_party_maneuver',
    tag: 'WESTMINSTER',
    tagBg: '#185FA5',
    tagColor: '#ffffff',
    title: 'Rival party outflanks you on a popular issue',
    body: 'A domestic rival has stolen a march with a well-timed policy announcement that is winning favourable headlines at your expense.',
    choices: [
      {
        text: 'Match the policy with your own, more ambitious version',
        effect: { polls: 0.4, economics: -1 },
        outcome: 'positive',
        outcomeTxt: 'Your counter-offer regained some of the lost ground.'
      },
      {
        text: 'Attack the rival\'s plan as unfunded and undeliverable',
        effect: { polls: 0.2, media: 1, trust: -1 },
        outcome: 'neutral',
        outcomeTxt: 'The attack scored points but did not fully neutralise the story.'
      },
      {
        text: 'Ignore it and stick to your own message',
        effect: { polls: -0.4 },
        outcome: 'negative',
        outcomeTxt: 'Your silence let the rival\'s framing dominate the news cycle.'
      }
    ]
  },
  {
    id: 'trade_geopolitical_rival_move',
    tag: 'GEOPOLITICS',
    tagBg: '#6B3FA0',
    tagColor: '#ffffff',
    title: 'Foreign power restricts key technology exports',
    body: 'A geopolitical rival has restricted exports of a technology critical to British industry, citing national security, in an apparent escalation of economic tension. The government faces calls to respond.',
    choices: [
      {
        text: 'Call on the government to accelerate domestic investment to cut dependency',
        effect: { polls: 0.3, economics: -1 },
        outcome: 'positive',
        outcomeTxt: 'The push for self-reliance was praised as a sensible long-term response.',
        schedules: [
          { delayWeeks: 4, kind: 'follow_up', payload: { eventId: 'trade_rival_party_maneuver' } }
        ]
      },
      {
        text: 'Urge ministers to seek alternative suppliers through allied nations',
        effect: { polls: 0.2, trust: 1 },
        outcome: 'neutral',
        outcomeTxt: 'Diversifying supply chains was a sound, if slower, response.'
      },
      {
        text: 'Issue a strong condemnation of the move',
        effect: { polls: 0.4, media: 1, trust: -1 },
        outcome: 'neutral',
        outcomeTxt: 'The condemnation played well domestically but had little practical effect.'
      }
    ]
  },
  {
    id: 'trade_energy_mix_shock',
    tag: 'ENERGY',
    tagBg: '#3B6D11',
    tagColor: '#ffffff',
    title: 'Gas supply disruption sends energy prices spiking',
    body: 'A disruption to international gas supply routes has sent wholesale energy prices spiking again, exposing the country\'s reliance on imported gas. The government is under pressure to act.',
    choices: [
      {
        text: 'Demand the government commit to a faster transition to renewables and nuclear',
        effect: { polls: 0.5, vision: 1, economics: -1 },
        outcome: 'positive',
        outcomeTxt: 'The push for energy independence was well received by a worried public.'
      },
      {
        text: 'Call on ministers to bring in emergency household energy support payments',
        effect: { polls: 0.6, trust: 1, economics: -2 },
        outcome: 'positive',
        outcomeTxt: 'Your call for relief was popular, putting pressure on the government to act.'
      },
      {
        text: 'Argue the market will correct itself without intervention',
        effect: { polls: -0.4, trust: -1 },
        outcome: 'negative',
        outcomeTxt: 'The hands-off response looked out of touch with struggling households.'
      }
    ]
  },
  {
    id: 'trade_regulator_friction_fca',
    tag: 'REGULATOR FRICTION',
    tagBg: '#A32D2D',
    tagColor: '#ffffff',
    title: 'Financial Conduct Authority pushes back on government plans',
    body: 'The FCA has publicly raised concerns that your economic policy proposals could conflict with its independent remit, triggering a tense standoff.',
    choices: [
      {
        text: 'Respect the FCA\'s independence and adjust the proposal',
        effect: { trust: 2, polls: -0.2, economics: -1 },
        outcome: 'positive',
        outcomeTxt: 'Deferring to the regulator was seen as a sign of institutional respect.'
      },
      {
        text: 'Press ahead and publicly question the regulator\'s judgement',
        effect: { polls: 0.3, trust: -2, media: 1 },
        outcome: 'negative',
        outcomeTxt: 'The clash with the regulator unsettled markets and drew criticism.'
      },
      {
        text: 'Seek a quiet compromise behind closed doors',
        effect: { trust: 1, polls: 0.1 },
        outcome: 'neutral',
        outcomeTxt: 'The low-key resolution avoided headlines but satisfied few fully.'
      }
    ]
  },
  {
    id: 'trade_regulator_friction_ofgem',
    tag: 'REGULATOR FRICTION',
    tagBg: '#3B6D11',
    tagColor: '#ffffff',
    title: 'Ofgem warns against political interference in price caps',
    body: 'Ofgem has warned that proposed government intervention in energy pricing risks undermining its independent regulatory role.',
    choices: [
      {
        text: 'Back off and let Ofgem set the cap independently',
        effect: { trust: 2, polls: -0.3 },
        outcome: 'positive',
        outcomeTxt: 'Respecting regulatory independence reassured markets, if not energy bill payers.'
      },
      {
        text: 'Override the warning and proceed with intervention',
        effect: { polls: 0.6, trust: -2 },
        outcome: 'negative',
        outcomeTxt: 'The intervention was popular short-term but raised concerns about regulatory capture.'
      },
      {
        text: 'Propose new legislation to formally widen your powers over the cap',
        effect: { polls: 0.2, trust: -1, party: 1 },
        outcome: 'neutral',
        outcomeTxt: 'The legislative route drew criticism but avoided an immediate confrontation.'
      }
    ]
  },
  {
    id: 'trade_regulator_friction_ofcom',
    tag: 'REGULATOR FRICTION',
    tagBg: '#185FA5',
    tagColor: '#ffffff',
    title: 'Ofcom raises concerns over media policy independence',
    body: 'Ofcom has signalled concern that a government policy proposal risks blurring the line between political direction and its statutory independence over broadcasting and telecoms.',
    choices: [
      {
        text: 'Withdraw the contentious element and respect Ofcom\'s remit',
        effect: { trust: 2, polls: -0.2 },
        outcome: 'positive',
        outcomeTxt: 'Stepping back was seen as a sensible defence of regulatory independence.'
      },
      {
        text: 'Push ahead regardless, citing the national interest',
        effect: { polls: 0.3, trust: -2, media: -1 },
        outcome: 'negative',
        outcomeTxt: 'The move drew sharp criticism from press freedom advocates.'
      },
      {
        text: 'Open a formal consultation to find a middle ground',
        effect: { trust: 1, polls: 0.1 },
        outcome: 'neutral',
        outcomeTxt: 'The consultation bought time without resolving the underlying tension.'
      }
    ]
  },
  {
    id: 'trade_regulator_friction_cma',
    tag: 'REGULATOR FRICTION',
    tagBg: '#6B3FA0',
    tagColor: '#ffffff',
    title: 'Competition watchdog flags conflict with industrial strategy',
    body: 'The Competition and Markets Authority has warned that elements of your economic policy could favour incumbent firms in ways that conflict with its competition remit.',
    choices: [
      {
        text: 'Amend the policy to address the competition concerns',
        effect: { trust: 2, polls: -0.2, economics: -1 },
        outcome: 'positive',
        outcomeTxt: 'The amendment was welcomed as evidence of respect for fair competition.'
      },
      {
        text: 'Argue strategic national interest should override competition concerns',
        effect: { polls: 0.3, trust: -2 },
        outcome: 'negative',
        outcomeTxt: 'The override was controversial and raised questions about regulatory capture.'
      },
      {
        text: 'Ask the CMA to conduct a formal review before proceeding',
        effect: { trust: 1, polls: 0.1, economics: -1 },
        outcome: 'neutral',
        outcomeTxt: 'The review delayed the policy but avoided a direct confrontation.'
      }
    ]
  },
  {
    id: 'trade_bond_market_jitters',
    tag: 'MARKETS',
    tagBg: '#185FA5',
    tagColor: '#ffffff',
    title: 'Gilt yields jump on fiscal credibility worries',
    body: 'UK government bond yields have jumped sharply amid investor worries about the sustainability of public borrowing, raising the cost of servicing the national debt.',
    choices: [
      {
        text: 'Reaffirm your own party\'s commitment to fiscal discipline',
        effect: { polls: 0.2, trust: 2, economics: 1 },
        outcome: 'positive',
        outcomeTxt: 'The reassurance helped position your party as the safe pair of hands.'
      },
      {
        text: 'Argue the government should be investing rather than panicking markets',
        effect: { polls: 0.1, vision: 1, economics: -1 },
        outcome: 'neutral',
        outcomeTxt: 'The argument was principled but did little to soothe the markets immediately.'
      },
      {
        text: 'Blame the government\'s record for the loss of market confidence',
        effect: { polls: 0.4, media: 1, trust: -1 },
        outcome: 'neutral',
        outcomeTxt: 'The attack scored political points but added to the sense of instability.'
      }
    ]
  },
  {
    id: 'trade_us_steel_pharma_tariffs',
    tag: 'TRADE WAR',
    tagBg: '#A32D2D',
    tagColor: '#ffffff',
    title: 'US administration announces steel and pharmaceutical tariffs targeting British exporters',
    body: 'The United States has announced new tariffs of 25% on imported steel and specialty pharmaceuticals, directly hitting two of Britain\'s major export sectors. Manufacturers have warned of supply chain disruptions and job losses.',
    choices: [
      {
        text: 'Demand the government urgently negotiate exemptions for critical pharmaceutical exports',
        effect: { polls: 0.4, trust: 1, economics: -1 },
        outcome: 'positive',
        outcomeTxt: 'Calls for urgent diplomacy were welcomed by the pharmaceutical industry and NHS leaders.'
      },
      {
        text: 'Accuse the government of failing to stand up for British steelmakers',
        effect: { polls: 0.3, media: 1, trust: -0.5 },
        outcome: 'neutral',
        outcomeTxt: 'The attack resonated in traditional steel regions but sounded partisan to others.'
      },
      {
        text: 'Call for an emergency support package for affected workers and firms',
        effect: { polls: 0.2, economics: -2, party: 1 },
        outcome: 'positive',
        outcomeTxt: 'The focus on workers\' welfare showed empathy, though the cost would be significant.'
      }
    ]
  },
  {
    id: 'trade_china_chip_export_ban',
    tag: 'GEOPOLITICS',
    tagBg: '#6B3FA0',
    tagColor: '#ffffff',
    title: 'China restricts rare-earth and advanced semiconductor component exports',
    body: 'Beijing has quietly tightened export controls on rare-earth minerals and certain advanced semiconductor components, citing national security. The move threatens Britain\'s electronics and defence manufacturing sectors. The government is facing calls to either retaliate or pursue alternative suppliers.',
    choices: [
      {
        text: 'Urge the government to fast-track domestic rare-earth processing capacity',
        effect: { polls: 0.3, vision: 1, economics: -2 },
        outcome: 'positive',
        outcomeTxt: 'The call for strategic self-reliance was praised as forward-thinking but ambitious.'
      },
      {
        text: 'Demand reciprocal export controls on sensitive UK technology to China',
        effect: { polls: 0.4, media: 1, trust: -0.5 },
        outcome: 'neutral',
        outcomeTxt: 'The tough stance played well domestically but risked further Chinese retaliation.'
      },
      {
        text: 'Call on the government to deepen ties with allied nations on supply-chain resilience',
        effect: { polls: 0.2, trust: 1 },
        outcome: 'neutral',
        outcomeTxt: 'The multilateral approach was sensible if slower than more combative alternatives.'
      }
    ]
  },
  {
    id: 'trade_ageing_population_pressure',
    tag: 'WELFARE',
    tagBg: '#BA7517',
    tagColor: '#ffffff',
    title: 'New ONS projections show accelerating pension and care-cost pressures',
    body: 'New Office for National Statistics projections show that pension and social-care costs will rise faster than previously estimated due to longer life expectancy and fewer working-age taxpayers. The government faces a stark choice: raise the triple lock, hike National Insurance, or accept widening deficits.',
    choices: [
      {
        text: 'Demand the government commit to maintaining the triple lock despite the cost',
        effect: { polls: 0.5, trust: 1 },
        outcome: 'positive',
        outcomeTxt: 'The call to protect pensioners\' incomes was popular but raised fiscal questions.'
      },
      {
        text: 'Call for a more targeted approach: means-testing for wealthier pensioners',
        effect: { polls: 0.1, economics: 1, trust: 0.5 },
        outcome: 'neutral',
        outcomeTxt: 'The nuanced position satisfied neither pensioners nor fiscal hawks fully.'
      },
      {
        text: 'Propose a gradual raising of the state pension age to reflect longer life expectancy',
        effect: { polls: -0.5, economics: 1, trust: -1 },
        outcome: 'negative',
        outcomeTxt: 'The unpopular proposal was attacked from all sides and damaged your standing with older voters.'
      }
    ]
  },
  {
    id: 'trade_housing_undersupply_crisis',
    tag: 'HOUSING',
    tagBg: '#185FA5',
    tagColor: '#ffffff',
    title: 'Mortgage approvals plummet as housing approvals stall; first-time buyers locked out',
    body: 'Data released today shows mortgage approvals have fallen to a 15-year low, with housing starts down 30% year-on-year. First-time buyers are being priced out of the market faster than ever. The government faces pressure to loosen planning restrictions and accelerate housing delivery.',
    choices: [
      {
        text: 'Demand an emergency planning reform to fast-track housebuilding',
        effect: { polls: 0.3, vision: 1, economics: 0.5 },
        outcome: 'positive',
        outcomeTxt: 'The call for action was welcomed by young voters and housing campaigners.'
      },
      {
        text: 'Attack the government for protecting local NIMBYism over young people\'s futures',
        effect: { polls: 0.2, media: 1, trust: -0.5 },
        outcome: 'neutral',
        outcomeTxt: 'The attack scored points with the under-30s but upset rural and suburban voters.'
      },
      {
        text: 'Call for temporary rent controls and first-time buyer support schemes',
        effect: { polls: 0.4, economics: -1, trust: 0.5 },
        outcome: 'positive',
        outcomeTxt: 'Direct support for struggling renters polled well, though economists warned of unintended effects.'
      }
    ]
  },
  {
    id: 'trade_ai_jobs_wave',
    tag: 'ECONOMY',
    tagBg: '#3B6D11',
    tagColor: '#ffffff',
    title: 'Major UK employer announces AI-driven restructuring; thousands of jobs at risk',
    body: 'A major British financial services firm has announced significant job cuts across administrative, customer service, and back-office roles, citing AI automation. The announcement has triggered alarm about the broader pace of workplace automation and whether safety nets are adequate.',
    choices: [
      {
        text: 'Demand the government establish a retraining fund for displaced workers',
        effect: { polls: 0.4, trust: 1, economics: -1 },
        outcome: 'positive',
        outcomeTxt: 'The focus on worker protection was praised and put pressure on the government to act.'
      },
      {
        text: 'Criticise the firm publicly and call for stricter employment protections',
        effect: { polls: 0.2, media: 1, trust: -0.5 },
        outcome: 'neutral',
        outcomeTxt: 'The attack on business scored points with unions but spooked investors.'
      },
      {
        text: 'Propose an expanded apprenticeship programme to pivot workers toward growth sectors',
        effect: { polls: 0.3, vision: 1, economics: -1 },
        outcome: 'positive',
        outcomeTxt: 'The forward-looking skills approach was well received by younger voters.'
      }
    ]
  },
  {
    id: 'trade_energy_net_zero_tension',
    tag: 'ENERGY',
    tagBg: '#6B3FA0',
    tagColor: '#ffffff',
    title: 'Global gas prices spike; energy security vs net-zero commitments collide',
    body: 'An unexpected supply disruption has pushed global gas prices up sharply, simultaneously raising household energy bills and reigniting the tension between accelerating the green transition and maintaining domestic energy security. Industry warns that rushing net-zero rollouts risks energy price spikes and blackout risk.',
    choices: [
      {
        text: 'Demand the government accelerate offshore wind and nuclear to break free of volatile gas markets',
        effect: { polls: 0.5, vision: 2, economics: -1 },
        outcome: 'positive',
        outcomeTxt: 'The call for long-term security through green energy was popular and principled.'
      },
      {
        text: 'Urge the government to activate emergency gas reserves and extend fossil fuel use pragmatically',
        effect: { polls: 0.2, trust: 0.5, vision: -1 },
        outcome: 'neutral',
        outcomeTxt: 'The pragmatic line avoided the energy crisis but looked like backsliding on climate commitments.'
      },
      {
        text: 'Call for an emergency windfall tax on energy companies to subsidise household bills',
        effect: { polls: 0.6, trust: 1, economics: -2 },
        outcome: 'positive',
        outcomeTxt: 'Direct relief for struggling households was popular, though concerns about market distortion were raised.'
      }
    ]
  }
]
