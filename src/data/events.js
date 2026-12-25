// Crisis event cards and PMQ sessions
export const EVENTS = [
  {
    id: 'evt_economic_shock',
    tag: 'ECONOMIC SHOCK',
    tagBg: '#A32D2D',
    tagColor: '#ffffff',
    title: 'Markets rattled by surprise inflation figures',
    body: 'Inflation has come in well above forecast, spooking markets and reigniting cost-of-living anger. Journalists want your response before the markets open in Asia.',
    // Only eligible when inflation is genuinely elevated — otherwise this card's
    // own premise ("come in well above forecast") would contradict the displayed
    // figure, exactly the kind of context-blind bug already fixed for PMQ topics.
    econPrecondition: (economy) => (economy?.inflation ?? 2.5) > 3.5,
    choices: [
      {
        text: 'Call for emergency support for struggling households',
        effect: { polls: 1.5, trust: 2, economics: -1 },
        outcome: 'positive',
        outcomeTxt: 'Your swift response was well received, though some economists questioned the cost.'
      },
      {
        text: 'Urge calm and caution against knee-jerk policy',
        effect: { polls: 0.3, trust: 1, economics: 2 },
        outcome: 'neutral',
        outcomeTxt: 'Commentators praised your composure, but it generated little public excitement.'
      },
      {
        text: 'Blame the government\'s economic mismanagement directly',
        effect: { polls: 1.0, trust: -1, media: 2 },
        outcome: 'neutral',
        outcomeTxt: 'The attack landed with your base but was dismissed by some as predictable point-scoring.'
      }
    ]
  },
  {
    id: 'evt_scandal',
    tag: 'SCANDAL',
    tagBg: '#BA7517',
    tagColor: '#ffffff',
    title: 'Senior aide caught in expenses row',
    body: 'A senior member of your team has been caught up in a damaging story about misused expenses. The press are demanding to know if you knew.',
    choices: [
      {
        text: 'Sack the aide immediately and apologise',
        effect: { polls: -0.5, trust: 3, party: -3 },
        outcome: 'positive',
        outcomeTxt: 'The decisive action limited the damage, though some loyalists were unhappy at the speed of it.'
      },
      {
        text: 'Stand by the aide while an investigation takes place',
        effect: { polls: -1.5, trust: -2, party: 2 },
        outcome: 'negative',
        outcomeTxt: 'The story dragged on for days, with critics accusing you of weak leadership.',
        schedules: [
          { delayWeeks: 3, kind: 'follow_up', payload: { eventId: 'evt_scandal_investigation_concludes' } }
        ]
      },
      {
        text: 'Deflect by pointing to similar cases on the other side',
        effect: { polls: -1.0, trust: -3, media: -1 },
        outcome: 'negative',
        outcomeTxt: 'Whataboutery did not land well and the story stayed in the headlines longer than it should have.'
      }
    ]
  },
  {
    id: 'evt_scandal_investigation_concludes',
    tag: 'FOLLOW-UP',
    tagBg: '#BA7517',
    tagColor: '#ffffff',
    title: 'Expenses investigation concludes',
    body: 'The internal investigation into the expenses row has concluded. The findings are about to be made public.',
    choices: [
      {
        text: 'Publish the findings in full and address them head-on',
        effect: { polls: 0.3, trust: 3 },
        outcome: 'positive',
        outcomeTxt: 'Full transparency drew praise, even from critics.'
      },
      {
        text: 'Release a summary but withhold the full report',
        effect: { polls: -0.5, trust: -1, media: -1 },
        outcome: 'negative',
        outcomeTxt: 'The partial release fuelled suspicion of a cover-up.'
      },
      {
        text: 'Let this pass without further comment',
        effect: { trust: -1 },
        outcome: 'neutral',
        outcomeTxt: 'The story quietly faded, though some questions went unanswered.'
      }
    ]
  },
  {
    id: 'evt_foreign_crisis',
    tag: 'FOREIGN POLICY',
    tagBg: '#185FA5',
    tagColor: '#ffffff',
    title: 'Sudden escalation in an overseas conflict',
    body: 'An overseas conflict has escalated sharply overnight, with British nationals caught up in the unrest. You are expected to make a statement within hours.',
    choices: [
      {
        text: 'Call for robust international intervention',
        effect: { polls: 0.8, trust: 1, media: 1, charisma: 1 },
        outcome: 'positive',
        outcomeTxt: 'Your statesmanlike tone was well received across the spectrum.'
      },
      {
        text: 'Urge a cautious, diplomacy-first approach',
        effect: { polls: 0.2, trust: 1, vision: 1 },
        outcome: 'neutral',
        outcomeTxt: 'Some praised the caution; others felt it lacked urgency.'
      },
      {
        text: 'Criticise the government\'s handling of the crisis',
        effect: { polls: 1.0, trust: -1, media: 1 },
        outcome: 'neutral',
        outcomeTxt: 'The attack generated coverage but opened you up to charges of opportunism.'
      },
      {
        text: 'Decline to comment until more facts are known',
        effect: { polls: -0.5, media: -2 },
        outcome: 'negative',
        outcomeTxt: 'Your silence was filled by rivals, and commentators called it a missed moment.'
      }
    ]
  },
  {
    id: 'evt_media_storm',
    tag: 'MEDIA STORM',
    tagBg: '#3B6D11',
    tagColor: '#ffffff',
    title: 'Viral clip taken out of context',
    body: 'A clip of an old speech is going viral, edited in a way that misrepresents your position. The story is dominating social media and now spreading to broadcast.',
    choices: [
      {
        text: 'Address it head-on in a direct video statement',
        effect: { polls: 0.5, media: 3, charisma: 2 },
        outcome: 'positive',
        outcomeTxt: 'Your direct response cut through and the story faded within a day.'
      },
      {
        text: 'Let the press office handle it quietly',
        effect: { polls: -0.3, media: -1 },
        outcome: 'negative',
        outcomeTxt: 'The story lingered longer than expected without a clear personal response.'
      },
      {
        text: 'Threaten legal action against those spreading it',
        effect: { polls: -0.8, media: -2, trust: -1 },
        outcome: 'negative',
        outcomeTxt: 'The legal threat was seen as heavy-handed and generated more attention, not less.'
      }
    ]
  },
  {
    id: 'evt_backbench_rebellion',
    tag: 'PARTY REBELLION',
    tagBg: '#A32D2D',
    tagColor: '#ffffff',
    title: 'Backbenchers threaten to vote against the whip',
    body: 'A group of backbenchers is threatening to defy the party whip on an upcoming vote, citing concerns about the direction of policy.',
    choices: [
      {
        text: 'Meet the rebels and offer concessions',
        effect: { party: 4, trust: 1, polls: -0.2 },
        outcome: 'positive',
        outcomeTxt: 'The concessions defused the rebellion, though some saw it as a sign of weakness.'
      },
      {
        text: 'Stand firm and threaten to withdraw the whip',
        effect: { party: -5, polls: 0.3, trust: -1 },
        outcome: 'negative',
        outcomeTxt: 'The hardline approach won short-term discipline but deepened resentment.'
      },
      {
        text: 'Delay the vote to allow tempers to cool',
        effect: { party: 1, polls: -0.5 },
        outcome: 'neutral',
        outcomeTxt: 'The delay bought time, but commentators noted it as a sign of a divided party.'
      }
    ]
  },
  {
    id: 'evt_local_election',
    tag: 'LOCAL ELECTIONS',
    tagBg: '#185FA5',
    tagColor: '#ffffff',
    title: 'Local elections deliver a mixed verdict',
    body: 'Results are in from this year\'s local elections. Your party made gains in some councils but lost ground in others, and the press are looking for a narrative.',
    isLocalElection: true,
    choices: [
      {
        text: 'Claim the results as a clear mandate for your direction',
        effect: { polls: 1.0, party: 2, media: 1 },
        outcome: 'positive',
        outcomeTxt: 'Confident framing helped set the narrative in your favour.',
        schedules: [
          { delayWeeks: 2, kind: 'follow_up', payload: { eventId: 'evt_media_storm' } }
        ]
      },
      {
        text: 'Acknowledge the mixed results honestly',
        effect: { polls: 0.2, trust: 2 },
        outcome: 'neutral',
        outcomeTxt: 'The honesty was respected but generated little momentum.'
      },
      {
        text: 'Blame poor results on local factors, not national strategy',
        effect: { polls: -0.3, party: -2, trust: -1 },
        outcome: 'negative',
        outcomeTxt: 'The excuse was seen as evasive and drew further scrutiny of your strategy.'
      }
    ]
  },
  {
    id: 'evt_nhs_strikes',
    tag: 'NHS STRIKES',
    tagBg: '#A32D2D',
    tagColor: '#ffffff',
    title: 'Nurses and junior doctors announce fresh strike dates',
    body: 'Health unions have announced a new wave of strikes over pay, warning of significant disruption to planned care. The public is split on where blame lies.',
    choices: [
      {
        text: 'Call for urgent talks and a new pay offer',
        effect: { polls: 0.7, trust: 2, economics: -1 },
        outcome: 'positive',
        outcomeTxt: 'The offer to negotiate was welcomed, though some questioned the cost.',
        schedules: [
          { delayWeeks: 2, kind: 'follow_up', payload: { eventId: 'evt_nhs_pay_deal_outcome' } }
        ]
      },
      {
        text: 'Urge both sides to find a compromise without commenting further',
        effect: { polls: 0.1, trust: 0 },
        outcome: 'neutral',
        outcomeTxt: 'The neutral tone avoided controversy but satisfied no one.'
      },
      {
        text: 'Blame the unions for putting patients at risk',
        effect: { polls: 0.4, trust: -2, media: 1 },
        outcome: 'negative',
        outcomeTxt: 'The attack pleased some but was seen as callous by health workers.'
      }
    ]
  },
  {
    id: 'evt_nhs_pay_deal_outcome',
    tag: 'FOLLOW-UP',
    tagBg: '#A32D2D',
    tagColor: '#ffffff',
    title: 'NHS pay talks reach a conclusion',
    body: 'The pay negotiations triggered by the strikes have concluded. The result is about to be announced.',
    choices: [
      {
        text: 'Champion the deal as a fair resolution for all sides',
        effect: { polls: 0.5, trust: 2 },
        outcome: 'positive',
        outcomeTxt: 'The resolution was broadly welcomed as a sensible outcome.'
      },
      {
        text: 'Stay quiet and let the unions and government take credit or blame',
        effect: { trust: -1 },
        outcome: 'neutral',
        outcomeTxt: 'Your silence meant the story moved on without your input.'
      }
    ]
  },
  {
    id: 'evt_housing_crisis',
    tag: 'HOUSING',
    tagBg: '#BA7517',
    tagColor: '#ffffff',
    title: 'Report warns of deepening housing crisis',
    body: 'A new report shows homebuilding targets being missed badly while rents and mortgage costs climb. Renters and first-time buyers are demanding answers.',
    choices: [
      {
        text: 'Pledge a major housebuilding and renters\' rights package',
        effect: { polls: 0.8, vision: 2, economics: -1 },
        outcome: 'positive',
        outcomeTxt: 'The ambitious pledge was praised, though sceptics doubted delivery.'
      },
      {
        text: 'Call for planning reform without committing to new spending',
        effect: { polls: 0.2, economics: 1 },
        outcome: 'neutral',
        outcomeTxt: 'The modest response satisfied fiscal hawks but underwhelmed renters.'
      },
      {
        text: 'Blame local councils for blocking development',
        effect: { polls: 0.3, trust: -1, media: 1 },
        outcome: 'negative',
        outcomeTxt: 'The deflection was seen as avoiding responsibility for the national picture.'
      }
    ]
  },
  {
    id: 'evt_energy_price_spike',
    tag: 'ENERGY CRISIS',
    tagBg: '#3B6D11',
    tagColor: '#ffffff',
    title: 'Energy regulator announces sharp price cap rise',
    body: 'Household energy bills are set to jump again after the regulator raised the price cap, reigniting fears of a fresh cost-of-living squeeze this winter.',
    choices: [
      {
        text: 'Demand an emergency support package for vulnerable households',
        effect: { polls: 0.9, trust: 2, economics: -2 },
        outcome: 'positive',
        outcomeTxt: 'The call for action resonated strongly with worried households.'
      },
      {
        text: 'Push a longer-term plan to boost domestic energy supply',
        effect: { polls: 0.3, vision: 2 },
        outcome: 'neutral',
        outcomeTxt: 'The long-term framing was respected but offered no immediate relief.'
      },
      {
        text: 'Accuse energy firms of profiteering at the public\'s expense',
        effect: { polls: 0.6, media: 2, trust: -1 },
        outcome: 'neutral',
        outcomeTxt: 'The attack on energy firms played well with the public but drew accusations of populism.'
      }
    ]
  },
  {
    id: 'evt_education_funding_row',
    tag: 'EDUCATION',
    tagBg: '#185FA5',
    tagColor: '#ffffff',
    title: 'Schools warn of funding shortfall crisis',
    body: 'Headteachers across the country say real-terms funding cuts are forcing staff layoffs and larger class sizes. Parents\' groups are demanding intervention.',
    choices: [
      {
        text: 'Promise to protect and increase per-pupil funding',
        effect: { polls: 0.6, trust: 2, economics: -1 },
        outcome: 'positive',
        outcomeTxt: 'Parents and teachers welcomed the commitment, though funding it remained a question.'
      },
      {
        text: 'Call for efficiency reforms within schools first',
        effect: { polls: -0.2, economics: 1, trust: -1 },
        outcome: 'negative',
        outcomeTxt: 'The emphasis on efficiency was seen as dodging the funding question.'
      },
      {
        text: 'Highlight the issue but avoid committing to new spending',
        effect: { polls: 0.2, media: 1 },
        outcome: 'neutral',
        outcomeTxt: 'The sympathetic but vague response generated modest goodwill.'
      }
    ]
  },
  {
    id: 'evt_policing_failure',
    tag: 'CRIME & POLICING',
    tagBg: '#A32D2D',
    tagColor: '#ffffff',
    title: 'Damning report on police response times',
    body: 'A watchdog report reveals rising response times and falling charge rates for serious crimes, sparking public anger over policing standards.',
    choices: [
      {
        text: 'Demand more frontline officers and faster response targets',
        effect: { polls: 0.7, trust: 1, economics: -1 },
        outcome: 'positive',
        outcomeTxt: 'The tough response on policing played well with the public.'
      },
      {
        text: 'Call for a root-and-branch review of police effectiveness',
        effect: { polls: 0.2, vision: 1 },
        outcome: 'neutral',
        outcomeTxt: 'The measured call for review was respected but lacked urgency for some.'
      },
      {
        text: 'Blame chronic underfunding by the current government',
        effect: { polls: 0.5, media: 1, trust: -1 },
        outcome: 'neutral',
        outcomeTxt: 'The attack scored political points but was criticised as opportunistic.'
      }
    ]
  },
  {
    id: 'evt_ai_regulation_row',
    tag: 'TECH & AI',
    tagBg: '#3B6D11',
    tagColor: '#ffffff',
    title: 'Row erupts over AI regulation plans',
    body: 'Tech firms and campaigners clash publicly over proposed AI safety rules, with industry warning of an exodus of investment and critics warning of public harm.',
    choices: [
      {
        text: 'Back strong AI safety regulation despite industry pushback',
        effect: { polls: 0.4, trust: 2, economics: -1 },
        outcome: 'positive',
        outcomeTxt: 'The principled stance was praised by safety campaigners, though business groups grumbled.',
        schedules: [
          { delayWeeks: 3, kind: 'follow_up', payload: { eventId: 'evt_ai_investment_response' } }
        ]
      },
      {
        text: 'Champion a light-touch approach to protect investment',
        effect: { polls: 0.3, economics: 2, trust: -1 },
        outcome: 'neutral',
        outcomeTxt: 'Industry welcomed the stance, but critics warned of inadequate safeguards.'
      },
      {
        text: 'Avoid taking a firm position until more consultation is done',
        effect: { polls: -0.3, media: -1 },
        outcome: 'negative',
        outcomeTxt: 'The lack of a clear position was seen as dithering on a major issue.'
      }
    ]
  },
  {
    id: 'evt_ai_investment_response',
    tag: 'FOLLOW-UP',
    tagBg: '#3B6D11',
    tagColor: '#ffffff',
    title: 'Tech investment figures respond to AI rules',
    body: 'New investment figures are out, showing how the tech sector has responded to the government\'s AI safety regulations — the ones you backed despite industry pushback a few weeks ago.',
    choices: [
      {
        text: 'Point to the figures as proof your call for regulation was right',
        effect: { polls: 0.4, trust: 1 },
        outcome: 'positive',
        outcomeTxt: 'The reassuring figures helped settle the row in your favour.'
      },
      {
        text: 'Acknowledge a dip but argue the safeguards were still worth it',
        effect: { polls: -0.2, economics: -1, trust: 1 },
        outcome: 'neutral',
        outcomeTxt: 'The honest acknowledgement was respected but gave critics ammunition.'
      }
    ]
  },
  {
    id: 'evt_transport_strikes',
    tag: 'TRANSPORT',
    tagBg: '#BA7517',
    tagColor: '#ffffff',
    title: 'Rail strikes bring network to a standstill',
    body: 'A fresh wave of rail strikes has paralysed commuter routes nationwide, with commuters and businesses furious at the disruption.',
    choices: [
      {
        text: 'Call for binding arbitration to end the dispute quickly',
        effect: { polls: 0.5, trust: 1, party: -1 },
        outcome: 'positive',
        outcomeTxt: 'The push for a quick resolution was welcomed by frustrated commuters.'
      },
      {
        text: 'Express sympathy for workers without criticising the strikes',
        effect: { polls: 0.1, party: 2, trust: -1 },
        outcome: 'neutral',
        outcomeTxt: 'The sympathetic tone pleased the union base but frustrated commuters.'
      },
      {
        text: 'Condemn the strikes as holding the country to ransom',
        effect: { polls: 0.3, trust: -1, party: -2, media: 1 },
        outcome: 'negative',
        outcomeTxt: 'The harsh condemnation drew anger from within your own party.'
      }
    ]
  },
  {
    id: 'evt_fiscal_shock_unfunded_tax_cuts',
    tag: 'FISCAL CRISIS',
    tagBg: '#A32D2D',
    tagColor: '#ffffff',
    title: 'Party demands unfunded tax-cut pledge',
    body: 'Your party\'s right wing has been pushing hard for a bold unfunded tax-cut pledge in your alternative budget, to energise the base. With your poll lead growing, markets are starting to take an incoming government\'s plans seriously. Your own economic advisers warn the pledge could unsettle the gilt market if you\'re seen as a credible government-in-waiting. You must decide whether to make the pledge anyway.',
    choices: [
      {
        text: 'Make the pledge, betting the base will reward boldness',
        effect: {
          polls: 2.0,
          trust: -1,
          party: 3,
          economy: { bondYield: 2.5, inflation: 0.4 }
        },
        outcome: 'negative',
        outcomeTxt: 'Investors pricing in your rising chances of forming a government took fright at the unfunded pledge. Bond yields spiked and the pound weakened. Your press office went into overdrive, but the damage was done.'
      },
      {
        text: 'Pledge a phased approach with fiscal credibility conditions instead',
        effect: {
          polls: 0.2,
          trust: 2,
          party: -1,
          economy: { bondYield: -0.3 }
        },
        outcome: 'positive',
        outcomeTxt: 'Your steady hand reassured markets watching a likely future government, though some party activists grumbled at the caution.'
      },
      {
        text: 'Defer any commitment pending your own policy review',
        effect: {
          polls: -0.5,
          trust: 1,
          party: -2
        },
        outcome: 'neutral',
        outcomeTxt: 'You bought time to study the options, but the party\'s disappointed wing accused you of bottling it.'
      }
    ]
  },
  {
    id: 'evt_fiscal_shock_borrowing_splurge',
    tag: 'FISCAL CRISIS',
    tagBg: '#A32D2D',
    tagColor: '#ffffff',
    title: 'Government signals ambitious borrowing-funded spending plan',
    body: 'Ministers are leaking plans for a multi-year borrowing-funded public investment splurge. The idea is popular with the public, but economists fear it could overheat the economy and push inflation/debt spiralling. The plan is the government\'s to make — but how you position your party against it will shape your own credibility.',
    choices: [
      {
        text: 'Back the spending plan enthusiastically, demand it go even further',
        effect: {
          polls: 1.8,
          trust: -1,
          economics: 2,
          economy: { bondYield: 2.0, inflation: 0.5, debt: 3 }
        },
        outcome: 'negative',
        outcomeTxt: 'Markets took fright at the debt trajectory regardless. Gilt yields jumped and the Bank of England warned of stagflation risks. Your enthusiastic backing of a now-reckless-looking plan left your own judgement in question.'
      },
      {
        text: 'Cautiously welcome the ambition but demand strict fiscal rules and audits',
        effect: {
          polls: 0.8,
          trust: 1,
          economics: 1,
          economy: { bondYield: 2.0, inflation: 0.5, debt: 3 }
        },
        outcome: 'positive',
        outcomeTxt: 'The plan went ahead and markets wobbled regardless, but your conditional, rules-first framing won praise from City analysts as the more credible position.'
      },
      {
        text: 'Reject the plan and warn it will end in a fiscal crisis',
        effect: {
          polls: -1.2,
          trust: 2,
          economics: 1,
          economy: { bondYield: 2.0, inflation: 0.5, debt: 3 }
        },
        outcome: 'neutral',
        outcomeTxt: 'The plan went ahead despite your warning, and when the markets wobbled exactly as you\'d predicted, your fiscal credibility improved — though some called your caution uninspiring at the time.'
      }
    ]
  },
  {
    id: 'evt_infrastructure_investment_pledge',
    tag: 'LONG-TERM STRATEGY',
    tagBg: '#185FA5',
    tagColor: '#ffffff',
    title: 'Major infrastructure investment pledge announced',
    body: 'You unveil an ambitious manifesto commitment to transformative infrastructure projects—new rail, roads, research facilities—that you pledge to deliver if elected. Developing and launching the fully-costed policy package is itself expensive, and the credibility of the pledge depends on how bold you go.',
    choices: [
      {
        text: 'Launch the full £50bn 10-year manifesto commitment with a major costed policy paper',
        effect: {
          funds: -150000,
          polls: 1.2,
          trust: 1,
          economics: 1
        },
        delayedEffects: [
          {
            delayWeeks: 52,
            effect: { economy: { growth: 0.4 } },
            note: 'Markets begin pricing in the long-term growth potential of the infrastructure pledge as it gains credibility.'
          }
        ],
        outcome: 'positive',
        outcomeTxt: 'Your vision drew praise and energized supporters, though the cost of developing and launching the policy paper stung the campaign budget.'
      },
      {
        text: 'Pledge the programme but spread the commitment thinly over 20 years',
        effect: {
          funds: -50000,
          polls: 0.5,
          trust: 1,
          economics: 0.5
        },
        delayedEffects: [
          {
            delayWeeks: 104,
            effect: { economy: { growth: 0.3 } },
            note: 'The patient, long-horizon infrastructure pledge slowly gains credibility with investors.'
          }
        ],
        outcome: 'neutral',
        outcomeTxt: 'A more affordable pace, but the vision felt diluted and the payoff seemed distant.'
      },
      {
        text: 'Shelve the infrastructure pledge to focus on immediate cost-of-living relief',
        effect: {
          polls: 0.3,
          trust: -1,
          economics: -1
        },
        outcome: 'neutral',
        outcomeTxt: 'Near-term relief felt hollow without a vision for the future.'
      }
    ]
  }
]

export const PMQ_SESSIONS = [
  {
    id: 'pmq_cost_of_living',
    topic: 'The cost of living and household bills',
    context: 'The Prime Minister insists the government\'s plan is "working" and accuses you of having no alternative.',
    exchanges: [
      {
        choices: [
          {
            text: 'Why does the Prime Minister keep citing headline inflation figures while families are still struggling to pay their bills?',
            effect: { polls: 0.6, charisma: 1, trust: 1 },
            label: 'Highlight lived experience',
            pmResponse: 'The Right Honourable Member should welcome falling inflation instead of talking Britain down — this government\'s plan is working, and the figures prove it.'
          },
          {
            text: 'Does the Prime Minister accept that, despite the headline figures, living standards are still falling for ordinary families?',
            effect: { polls: 0.2, trust: 1 },
            label: 'Balanced response',
            pmResponse: 'We never said the job was done — but progress is progress, and I\'d rather build on it than pretend it isn\'t happening.'
          },
          {
            text: 'Is the Prime Minister simply reading lines written for him by advisers who haven\'t seen a supermarket receipt in years?',
            effect: { polls: 0.4, media: 1, trust: -1 },
            label: 'Personal attack',
            pmResponse: 'I\'ll take economic competence over personal insults any day — the Right Honourable Member should leave the playground jibes at the school gates.'
          }
        ]
      },
      {
        choices: [
          {
            text: 'Will the Prime Minister finally publish a costed plan to genuinely bring down the cost of living, down to the last penny?',
            effect: { polls: 0.8, economics: 1, charisma: 1 },
            label: 'Detailed costing',
            pmResponse: 'Our plan is fully costed and set out in the Budget documents the Right Honourable Member clearly hasn\'t read.'
          },
          {
            text: 'Given the government\'s own record on costings, does the Prime Minister think he\'s in any position to lecture anyone on arithmetic?',
            effect: { polls: 0.3, media: 1 },
            label: 'Deflect with attack',
            pmResponse: 'Lecturing on arithmetic from the party that crashed the economy is a bold strategy — I look forward to the apology that never comes.'
          },
          {
            text: 'Can the Prime Minister at least commit to publishing full costings of his next fiscal event before, not after, the announcement?',
            effect: { polls: -0.3, trust: 0 },
            label: 'Defer the answer',
            pmResponse: 'All our plans are subject to the normal fiscal timetable, and I won\'t be bounced into pre-announcing decisions for the Right Honourable Member\'s convenience.'
          }
        ]
      },
      {
        choices: [
          {
            text: 'Will the Prime Minister stop dwelling on history and tell the House what he is actually doing about the cost of living today?',
            effect: { polls: 0.5, charisma: 1 },
            label: 'Stay on message',
            pmResponse: 'I\'m happy to focus on today — and today this government is cutting taxes for working people, which is more than his party ever managed.'
          },
          {
            text: 'Will the Prime Minister at least acknowledge that mistakes were made on all sides in handling this crisis?',
            effect: { polls: 0.1, trust: 2 },
            label: 'Show humility',
            pmResponse: 'I appreciate the tone — and yes, no government gets everything right, but this one is taking the difficult decisions his party ducked.'
          },
          {
            text: 'Given his own party\'s record on the economy, does the Prime Minister really think he\'s earned the right to lecture this side of the House?',
            effect: { polls: 0.7, media: 1, trust: -1 },
            label: 'Counter-attack',
            pmResponse: 'I\'ll happily compare our record to the chaos his party left behind — every single time, on every single measure.'
          }
        ]
      }
    ]
  },
  {
    id: 'pmq_nhs_waiting_lists',
    topic: 'NHS waiting lists',
    context: 'The Prime Minister claims waiting lists are "finally turning a corner" and challenges you to acknowledge progress.',
    exchanges: [
      {
        choices: [
          {
            text: 'Will the Prime Minister explain to my constituent, who has waited three years for treatment, exactly which corner has been turned?',
            effect: { polls: 0.6, trust: 1 },
            label: 'Constituent case',
            pmResponse: 'I\'m sorry to hear about that case, and no wait is acceptable, but the figures nationally are moving in the right direction for the first time in years.'
          },
          {
            text: 'Does the Prime Minister accept that modest progress on waiting lists is not the same as fixing the NHS?',
            effect: { polls: 0.2, trust: 1 },
            label: 'Measured concession',
            pmResponse: 'I accept there is more to do, and we\'re not declaring victory — but a fall is a fall, and I\'d have thought the Right Honourable Member would welcome it.'
          },
          {
            text: 'Is the Prime Minister seriously asking this House to believe these waiting list figures, given his department\'s record on data?',
            effect: { polls: 0.3, media: 1, trust: -1 },
            label: 'Dispute the numbers',
            pmResponse: 'These are independently verified NHS statistics, not something dreamt up in Downing Street — perhaps the Right Honourable Member should check his sources.'
          }
        ]
      },
      {
        choices: [
          {
            text: 'Where exactly does the Prime Minister intend to find the doctors and nurses needed to deliver on his promises?',
            effect: { polls: 0.7, vision: 1 },
            label: 'Detailed workforce plan',
            pmResponse: 'We have a long-term workforce plan with record numbers in training — something his party never managed in thirteen years.'
          },
          {
            text: 'Isn\'t the real problem here a lack of political will rather than a lack of detailed plans?',
            effect: { polls: 0.2, charisma: 1 },
            label: 'Rhetorical pivot',
            pmResponse: 'Political will is exactly what delivered this plan — what was his party\'s excuse for the missing decade before it?'
          },
          {
            text: 'After years of workforce planning failure under this government, why should anyone believe these new promises?',
            effect: { polls: 0.5, media: 1, trust: -1 },
            label: 'Attack record',
            pmResponse: 'It\'s a bit rich being lectured on workforce planning by the party that left the NHS chronically understaffed for a decade.'
          }
        ]
      },
      {
        choices: [
          {
            text: 'Would the Prime Minister support using private capacity as a pragmatic, short-term way of cutting waiting lists?',
            effect: { polls: 0.3, economics: 1, trust: -1 },
            label: 'Pragmatic support',
            pmResponse: 'I welcome any pragmatism on this, and frankly it\'s about time the opposition stopped treating the independent sector as a dirty word.'
          },
          {
            text: 'Will the Prime Minister rule out further privatisation of NHS capacity dressed up as a "short-term fix"?',
            effect: { polls: 0.4, party: 1, trust: 1 },
            label: 'Principled opposition',
            pmResponse: 'Nobody is privatising the NHS — using spare capacity to treat patients faster is common sense, not ideology.'
          },
          {
            text: 'Rather than getting drawn into a private-versus-public debate, will the Prime Minister address the underlying workforce shortage?',
            effect: { polls: -0.2, media: -1 },
            label: 'Avoid the question',
            pmResponse: 'I notice the Right Honourable Member would rather change the subject than answer a straight question on private capacity.'
          }
        ]
      }
    ]
  },
  {
    id: 'pmq_immigration_asylum',
    topic: 'Immigration and the asylum backlog',
    context: 'The Prime Minister insists the backlog is being cleared "faster than ever" and dares you to set out your own numbers.',
    exchanges: [
      {
        choices: [
          {
            text: 'Will the Prime Minister finally tell the House what his actual net migration target is?',
            effect: { polls: 0.5, trust: 1, vision: 1 },
            label: 'Give a clear figure',
            pmResponse: 'We have set out a clear plan to bring numbers down through controlled, managed routes — unlike the open-door chaos his party would deliver.'
          },
          {
            text: 'Isn\'t the Prime Minister\'s obsession with a single migration number a distraction from the real failures in the system?',
            effect: { polls: 0.1, media: 1 },
            label: 'Reframe the debate',
            pmResponse: 'Numbers matter to the public even if the Right Honourable Member would rather not discuss them.'
          },
          {
            text: 'Is the Prime Minister using immigration as a political distraction from his government\'s wider failures?',
            effect: { polls: 0.4, trust: -1, media: 1 },
            label: 'Attack motives',
            pmResponse: 'It\'s this government that is actually fixing the system, while his party offers nothing but slogans and no plan whatsoever.'
          }
        ]
      },
      {
        choices: [
          {
            text: 'Does the Prime Minister support returning failed asylum seekers more quickly, and if so, why hasn\'t he done it?',
            effect: { polls: 0.4, trust: 1 },
            label: 'Support faster process',
            pmResponse: 'We are returning more people than ever and speeding up processing — though I note the Right Honourable Member has voted against every measure that would help.'
          },
          {
            text: 'Will the Prime Minister guarantee that speeding up returns will not come at the expense of basic fairness?',
            effect: { polls: 0.2, party: 1 },
            label: 'Emphasise fairness',
            pmResponse: 'Fairness and speed are not mutually exclusive, and frankly the current backlog serves no one\'s sense of fairness.'
          },
          {
            text: 'Why does the Prime Minister insist on framing this as a simple yes-or-no question when the reality is far more complex?',
            effect: { polls: -0.3, media: -1 },
            label: 'Decline to engage',
            pmResponse: 'It\'s a simple question because the public deserves a simple answer, and dodging it doesn\'t make the problem go away.'
          }
        ]
      },
      {
        choices: [
          {
            text: 'Will the Prime Minister join me in condemning dangerous Channel crossings while also committing to safe and legal routes?',
            effect: { polls: 0.4, trust: 1 },
            label: 'Balanced condemnation',
            pmResponse: 'I welcome any cross-party agreement on stopping the boats, though I\'ll judge the opposition by their votes, not their words.'
          },
          {
            text: 'Shouldn\'t the Prime Minister be directing his fire at the smuggling gangs rather than at desperate people in small boats?',
            effect: { polls: 0.3, media: 1 },
            label: 'Target the gangs',
            pmResponse: 'We are going after the gangs harder than ever, with new cross-border units — but enforcement only works if returns happen too.'
          },
          {
            text: 'Does the Prime Minister think the language of "condemnation" is helping or simply inflaming an already toxic debate?',
            effect: { polls: -0.4, party: -1, trust: 1 },
            label: 'Reject the framing',
            pmResponse: 'The public expects plain speaking on illegal crossings, not the kind of mealy-mouthed evasion we just heard.'
          }
        ]
      }
    ]
  },
  {
    id: 'pmq_taxation',
    topic: 'Taxation and the burden on working people',
    context: 'The Prime Minister insists tax cuts are "on the way" once the public finances allow and accuses you of planning to raise taxes.',
    exchanges: [
      {
        choices: [
          {
            text: 'Will the Prime Minister rule out, here and now, any future tax rises on working people?',
            effect: { polls: 0.6, trust: 2 },
            label: 'Clear pledge',
            pmResponse: 'I\'ve already been clear — we are cutting taxes for working people, while the Right Honourable Member refuses to rule out increases of his own.'
          },
          {
            text: 'Will the Prime Minister at least commit to fairness in the tax system, even if he won\'t give specific pledges today?',
            effect: { polls: 0.1, vision: 1 },
            label: 'Vague reassurance',
            pmResponse: 'Fairness is exactly what drives our tax policy, unlike the spend-now, tax-later approach we\'d get from the other side.'
          },
          {
            text: 'How can the Prime Minister talk about tax cuts with a straight face given his own record of stealth tax rises?',
            effect: { polls: 0.5, media: 1, trust: -1 },
            label: 'Counter-attack',
            pmResponse: 'I\'ll take no lectures on stealth taxes from a party whose last manifesto promised the earth and delivered nothing but borrowing.'
          }
        ]
      },
      {
        choices: [
          {
            text: 'How exactly would the Prime Minister fund his spending pledges without quietly raising taxes by the back door?',
            effect: { polls: 0.7, economics: 2 },
            label: 'Detailed funding plan',
            pmResponse: 'Every commitment we\'ve made is funded through growth and closing loopholes, set out in full at the Budget — unlike his unfunded wish list.'
          },
          {
            text: 'Doesn\'t the Prime Minister accept that sensible investment now pays for itself many times over through growth?',
            effect: { polls: 0.2, vision: 1, economics: -1 },
            label: 'Growth argument',
            pmResponse: '"Investment now, pay later" is exactly the kind of fantasy economics that got this country into trouble before.'
          },
          {
            text: 'Given this government\'s economic record, does the Prime Minister think he\'s in any position to question anyone else\'s figures?',
            effect: { polls: 0.3, media: 1, trust: -1 },
            label: 'Deflect with attack',
            pmResponse: 'Our economic record stands up to scrutiny far better than the chaos his party left behind, and the markets know it.'
          }
        ]
      },
      {
        choices: [
          {
            text: 'Will the Prime Minister back a fair, proportionate contribution from the very highest earners?',
            effect: { polls: 0.4, trust: 1, party: 1 },
            label: 'Back fair contribution',
            pmResponse: 'We already ask the highest earners to pay their fair share — a wealth tax would simply drive investment and jobs out of Britain.'
          },
          {
            text: 'Is the Prime Minister keeping all tax options on the table, including a wealth tax, or has he already ruled it out?',
            effect: { polls: -0.2, media: -1 },
            label: 'Avoid commitment',
            pmResponse: 'I\'m not going to do a running commentary on every speculative tax idea — that\'s simply not how responsible government works.'
          },
          {
            text: 'Will the Prime Minister rule out a wealth tax to give businesses and investors the certainty they need?',
            effect: { polls: 0.1, economics: 2, party: -1 },
            label: 'Rule it out',
            pmResponse: 'I can confirm we have no plans for a wealth tax — Britain needs to attract investment, not chase it away.'
          }
        ]
      }
    ]
  },
  {
    id: 'pmq_housing_crisis',
    topic: 'The housing crisis and homebuilding targets',
    context: 'The Prime Minister claims housebuilding is "at record levels" and challenges you to explain your own targets.',
    exchanges: [
      {
        choices: [
          {
            text: 'Will the Prime Minister explain why, despite his "record" housing starts, renters and buyers are still locked out of the market?',
            effect: { polls: 0.5, trust: 1 },
            label: 'Highlight real impact',
            pmResponse: 'Housing starts are up because we\'ve cut the planning red tape his party left in place for years — the benefits will follow.'
          },
          {
            text: 'Does the Prime Minister accept that some progress on housing starts is no substitute for genuine ambition?',
            effect: { polls: 0.2, trust: 1 },
            label: 'Measured concession',
            pmResponse: 'We are ambitious, and proud of the progress — though I agree there\'s further to go, which is why we\'re not stopping here.'
          },
          {
            text: 'Are these housing figures anything more than cherry-picked statistics designed to flatter the government?',
            effect: { polls: 0.3, media: 1, trust: -1 },
            label: 'Dispute the numbers',
            pmResponse: 'These are official statistics, not spin, and the Right Honourable Member would do well to check them before making accusations.'
          }
        ]
      },
      {
        choices: [
          {
            text: 'What is the Prime Minister\'s own annual housebuilding target, and why has he repeatedly missed it?',
            effect: { polls: 0.7, vision: 2 },
            label: 'Set a clear target',
            pmResponse: 'Our target remains ambitious and we are making real progress towards it, despite the planning obstacles inherited from years past.'
          },
          {
            text: 'Wouldn\'t serious planning reform do more for housing supply than another arbitrary headline target?',
            effect: { polls: 0.2, economics: 1 },
            label: 'Reframe to reform',
            pmResponse: 'We are reforming planning, and targets matter too — you need both, not one instead of the other.'
          },
          {
            text: 'Given the Prime Minister has missed every housing target he\'s ever set, why should anyone believe him now?',
            effect: { polls: 0.5, media: 1, trust: -1 },
            label: 'Attack record',
            pmResponse: 'We inherited a planning system in chaos, and turning that around takes time — something his party never managed to do at all.'
          }
        ]
      },
      {
        choices: [
          {
            text: 'Would the Prime Minister support targeted green belt reform where local need genuinely demands it?',
            effect: { polls: 0.3, economics: 1, party: -1 },
            label: 'Pragmatic reform',
            pmResponse: 'We\'re open to sensible, targeted reform where it makes sense — though I note the local opposition this often provokes from his own backbenches.'
          },
          {
            text: 'Will the Prime Minister commit to protecting the green belt and prioritising brownfield development instead?',
            effect: { polls: 0.3, party: 1, trust: 1 },
            label: 'Protect green belt',
            pmResponse: 'We back brownfield first, but pretending the green belt alone can solve this crisis is simply not realistic.'
          },
          {
            text: 'Rather than getting drawn into a green belt argument, shouldn\'t the Prime Minister recognise housing need varies hugely by region?',
            effect: { polls: -0.2, media: -1 },
            label: 'Avoid the question',
            pmResponse: 'Regional variation is real, but it\'s also a convenient way to avoid giving a straight answer, which is exactly what just happened.'
          }
        ]
      }
    ]
  },
  {
    id: 'pmq_school_funding',
    topic: 'School funding and education standards',
    context: 'The Prime Minister insists school standards are "the envy of the world" and challenges your record on education.',
    exchanges: [
      {
        choices: [
          {
            text: 'Will the Prime Minister address the overcrowded classrooms and teacher shortages behind these exam results, rather than just the headline?',
            effect: { polls: 0.5, trust: 1 },
            label: 'Highlight classroom reality',
            pmResponse: 'Exam results are improving because of the hard work of teachers and pupils, and I won\'t let that be talked down.'
          },
          {
            text: 'Will the Prime Minister welcome this progress while also committing to fairer funding for schools that need it most?',
            effect: { polls: 0.2, trust: 1 },
            label: 'Balanced response',
            pmResponse: 'I welcome the cross-party recognition of progress, and yes, funding fairness is something we continue to work on.'
          },
          {
            text: 'Is the Prime Minister simply papering over a teacher recruitment crisis with a single set of exam statistics?',
            effect: { polls: 0.4, media: 1, trust: -1 },
            label: 'Attack on recruitment',
            pmResponse: 'Recruitment is challenging across the public sector, but we are investing in bursaries and retention payments that his party never offered.'
          }
        ]
      },
      {
        choices: [
          {
            text: 'What concrete steps will the Prime Minister take to recruit and retain the teachers our schools desperately need?',
            effect: { polls: 0.7, economics: -1, vision: 1 },
            label: 'Costed retention plan',
            pmResponse: 'We\'ve announced retention bonuses and a clear pay framework — a plan, unlike the empty promises from the opposition benches.'
          },
          {
            text: 'Doesn\'t the Prime Minister accept that working conditions matter every bit as much as pay in keeping teachers in the classroom?',
            effect: { polls: 0.2, charisma: 1 },
            label: 'Broaden the argument',
            pmResponse: 'Conditions matter, which is why we\'re cutting unnecessary bureaucracy for teachers — though pay reform remains central too.'
          },
          {
            text: 'Isn\'t falling teacher morale, after years under this government, the real root of the recruitment crisis?',
            effect: { polls: 0.4, media: 1, trust: -1 },
            label: 'Attack record',
            pmResponse: 'Morale challenges exist across many professions post-pandemic — turning that around takes sustained investment, which we are providing.'
          }
        ]
      },
      {
        choices: [
          {
            text: 'Will the Prime Minister commit, unconditionally, to protecting and expanding free school meals?',
            effect: { polls: 0.5, trust: 2, economics: -1 },
            label: 'Protect and expand',
            pmResponse: 'We support free school meals for those who need them, but expansion has to be balanced against the wider fiscal picture.'
          },
          {
            text: 'Does the Prime Minister support the principle of free school meals, even given fiscal constraints?',
            effect: { polls: 0.1, economics: 1 },
            label: 'Cautious support',
            pmResponse: 'Yes, in principle, and we continue to fund the scheme — though I won\'t pretend resources are unlimited.'
          },
          {
            text: 'Will the Prime Minister give a firm commitment on free school meals funding, or is this being kicked into the long grass?',
            effect: { polls: -0.3, trust: -1 },
            label: 'Defer commitment',
            pmResponse: 'Decisions of this scale are rightly considered as part of the full spending review process, not announced on the hoof.'
          }
        ]
      }
    ]
  },
  {
    id: 'pmq_defence_foreign_policy',
    topic: 'Defence spending and foreign policy strategy',
    context: 'The Prime Minister insists defence spending is "fully funded" and challenges your commitment to national security.',
    exchanges: [
      {
        choices: [
          {
            text: 'Will the Prime Minister set out a clear, funded timetable for the defence spending increases he claims to support?',
            effect: { polls: 0.6, trust: 2, economics: -1 },
            label: 'Match the commitment',
            pmResponse: 'I welcome any genuine cross-party support for defence spending, and we already have a clear, funded trajectory in place.'
          },
          {
            text: 'How exactly does the Prime Minister intend to fund his defence commitments without further strain on public finances?',
            effect: { polls: 0.2, economics: 1 },
            label: 'Question the funding',
            pmResponse: 'Defence spending is fully costed within our fiscal plans — national security isn\'t something we gamble with.'
          },
          {
            text: 'Is the Prime Minister using national security as a political football rather than a genuine cross-party priority?',
            effect: { polls: 0.3, media: 1, trust: -1 },
            label: 'Attack motives',
            pmResponse: 'It\'s this government that has consistently prioritised national security, while his party\'s record on defence speaks for itself.'
          }
        ]
      },
      {
        choices: [
          {
            text: 'Will the Prime Minister reaffirm, without qualification, our nation\'s commitment to our key overseas alliances?',
            effect: { polls: 0.5, charisma: 1, trust: 1 },
            label: 'Reaffirm unity',
            pmResponse: 'I\'m glad to reaffirm that unconditional commitment, and I welcome the unity across this House on such a vital issue.'
          },
          {
            text: 'Will the Prime Minister support our alliances while also committing to a proper strategic review of our commitments?',
            effect: { polls: 0.2, vision: 1 },
            label: 'Call for review',
            pmResponse: 'We constantly review our strategic posture, and our alliances remain central to it — that isn\'t in question.'
          },
          {
            text: 'Is it not time to ask honestly whether all of our current alliances still serve Britain\'s national interest?',
            effect: { polls: -0.3, trust: -1, media: 1 },
            label: 'Question alliances',
            pmResponse: 'That sort of question, asked at this moment, sends entirely the wrong signal to our allies and our adversaries alike.'
          }
        ]
      },
      {
        choices: [
          {
            text: 'Will the Prime Minister commit, without hesitation, to increased support for our ally currently under threat?',
            effect: { polls: 0.4, trust: 1, charisma: 1 },
            label: 'Back support',
            pmResponse: 'Yes, without hesitation — and I\'m glad to see that support is shared on both sides of this House.'
          },
          {
            text: 'Will the Prime Minister set out a clear strategy before committing to any further increase in support for this ally?',
            effect: { polls: 0.1, vision: 1 },
            label: 'Ask for strategy',
            pmResponse: 'We have a clear strategy, regularly reviewed with our allies, and I\'m happy to update the House further in due course.'
          },
          {
            text: 'Shouldn\'t the Prime Minister exercise more caution before committing this country to further overseas obligations?',
            effect: { polls: -0.2, trust: -1 },
            label: 'Express caution',
            pmResponse: 'Caution is one thing — hesitation in the face of aggression sends a dangerous message, and I won\'t be sending that message.'
          }
        ]
      }
    ]
  },
  {
    id: 'pmq_crime_policing',
    topic: 'Crime rates and policing resources',
    context: 'The Prime Minister claims crime is "down across the board" and dares you to admit it.',
    exchanges: [
      {
        choices: [
          {
            text: 'Will the Prime Minister look at charge rates for serious offences, rather than the headline figure, before claiming success?',
            effect: { polls: 0.5, trust: 1 },
            label: 'Challenge the measure',
            pmResponse: 'Charge rates are improving too, and the overall trend is clearly downward — the Right Honourable Member should welcome that.'
          },
          {
            text: 'Will the Prime Minister accept some progress while also committing to far more visible policing on our streets?',
            effect: { polls: 0.2, trust: 1 },
            label: 'Measured concession',
            pmResponse: 'I accept visible policing matters to communities, and we are putting more officers on the beat as a result.'
          },
          {
            text: 'Is the Prime Minister manipulating crime statistics to paint a rosier picture than the one people actually experience?',
            effect: { polls: 0.3, media: 1, trust: -1 },
            label: 'Dispute the numbers',
            pmResponse: 'These figures come from the independent Office for National Statistics, not Downing Street spin doctors.'
          }
        ]
      },
      {
        choices: [
          {
            text: 'How many additional, fully funded police officers will the Prime Minister put on the streets, and by when?',
            effect: { polls: 0.7, economics: -1, vision: 1 },
            label: 'Specific recruitment pledge',
            pmResponse: 'We have already delivered record officer numbers, funded properly, unlike the cuts his party presided over for years.'
          },
          {
            text: 'Isn\'t better use of existing police resources more important than simply chasing a headline recruitment number?',
            effect: { polls: 0.2, economics: 1 },
            label: 'Efficiency argument',
            pmResponse: 'Efficiency matters, but numbers matter too — communities want to see more officers, not just a more efficient fewer.'
          },
          {
            text: 'Will the Prime Minister finally take responsibility for years of cuts to neighbourhood policing under his government?',
            effect: { polls: 0.4, media: 1, trust: -1 },
            label: 'Attack record',
            pmResponse: 'We have reversed those cuts and gone further, with record recruitment — the trajectory now is entirely in the right direction.'
          }
        ]
      },
      {
        choices: [
          {
            text: 'Will the Prime Minister back tougher sentencing for serious repeat offenders, starting immediately?',
            effect: { polls: 0.4, trust: 1 },
            label: 'Back tougher sentencing',
            pmResponse: 'We already are toughening sentences for serious repeat offenders — I\'m glad to see the opposition has finally caught up.'
          },
          {
            text: 'Will the Prime Minister support a proper balance between punishment and rehabilitation, rather than headline-chasing on sentencing?',
            effect: { polls: 0.1, vision: 1 },
            label: 'Balanced approach',
            pmResponse: 'Punishment and rehabilitation aren\'t mutually exclusive, but the public rightly expects serious crime to carry serious consequences.'
          },
          {
            text: 'Will the Prime Minister resist the temptation to legislate on sentencing policy without proper evidence behind it?',
            effect: { polls: -0.3, party: 1, trust: 1 },
            label: 'Principled caution',
            pmResponse: 'Our sentencing reforms are evidence-led and victim-focused — I won\'t apologise for putting victims first.'
          }
        ]
      }
    ]
  },
  {
    id: 'pmq_energy_net_zero',
    topic: 'Energy bills and the path to net zero',
    context: 'The Prime Minister insists the energy transition is being managed "responsibly" and challenges your green commitments.',
    exchanges: [
      {
        choices: [
          {
            text: 'Will the Prime Minister finally admit that his net zero plans are pushing energy bills higher right now?',
            effect: { polls: 0.4, vision: 2 },
            label: 'Long-term framing',
            pmResponse: 'Renewables are now the cheapest form of new power, and over time this transition will bring bills down, not up.'
          },
          {
            text: 'Will the Prime Minister at least be honest with the public about the short-term costs of the green transition?',
            effect: { polls: 0.1, trust: 1 },
            label: 'Honest acknowledgement',
            pmResponse: 'There are short-term costs, yes, and I won\'t pretend otherwise — but the alternative, doing nothing, costs far more in the long run.'
          },
          {
            text: 'Is the Prime Minister simply dismissing legitimate concerns about energy bills as a "deliberate distortion"?',
            effect: { polls: 0.2, media: 1, trust: -1 },
            label: 'Dismiss the framing',
            pmResponse: 'I\'m dismissing scaremongering, not legitimate concerns — there\'s a difference, and the Right Honourable Member knows it.'
          }
        ]
      },
      {
        choices: [
          {
            text: 'Will the Prime Minister rule out new domestic oil and gas licences and back renewable investment instead?',
            effect: { polls: 0.3, party: 1, economics: -1 },
            label: 'Back renewables',
            pmResponse: 'Ruling out domestic supply entirely would only increase our reliance on foreign imports — that\'s not energy security, it\'s recklessness.'
          },
          {
            text: 'Does the Prime Minister agree that a pragmatic mix of energy sources is needed during this transition period?',
            effect: { polls: 0.3, economics: 1, party: -1 },
            label: 'Pragmatic mix',
            pmResponse: 'I do agree, and that\'s exactly our approach — a pragmatic mix while we build out renewable capacity at record pace.'
          },
          {
            text: 'Rather than getting drawn into a binary on oil and gas, shouldn\'t the Prime Minister focus on energy security broadly?',
            effect: { polls: -0.2, media: -1 },
            label: 'Avoid commitment',
            pmResponse: 'Energy security is exactly why we need a balanced approach, not the all-or-nothing positions some would prefer.'
          }
        ]
      },
      {
        choices: [
          {
            text: 'Will the Prime Minister commit to a fully funded home insulation programme to help households cut their bills?',
            effect: { polls: 0.6, economics: -1, vision: 1 },
            label: 'Funded insulation plan',
            pmResponse: 'We already have a significant insulation scheme running, and I\'m always open to going further where the funding allows.'
          },
          {
            text: 'Wouldn\'t targeted incentives be a more efficient way to boost home insulation than direct government spending?',
            effect: { polls: 0.2, economics: 1 },
            label: 'Incentive-based approach',
            pmResponse: 'Incentives are part of our approach, alongside direct support for those who need it most.'
          },
          {
            text: 'Why has the government\'s record on home insulation schemes been so consistently poor?',
            effect: { polls: 0.3, media: 1, trust: -1 },
            label: 'Attack record',
            pmResponse: 'We\'ve insulated more homes than at any point in the last decade — I\'d be careful throwing stones from his party\'s glass house.'
          }
        ]
      }
    ]
  },
  {
    id: 'pmq_welfare_reform',
    topic: 'Welfare reform and benefits spending',
    context: 'The Prime Minister insists welfare reforms are getting people "back into work" and challenges your alternative.',
    exchanges: [
      {
        choices: [
          {
            text: 'Will the Prime Minister guarantee that disabled people will be properly protected under these welfare reforms?',
            effect: { polls: 0.4, trust: 2 },
            label: 'Conditional support',
            pmResponse: 'Protections for disabled people are built into these reforms — this is about supporting people into work, not punishing the vulnerable.'
          },
          {
            text: 'Will the Prime Minister commit to an independent review before pushing ahead with any further changes?',
            effect: { polls: 0.1, vision: 1 },
            label: 'Call for review',
            pmResponse: 'These reforms have already been extensively consulted on — another review would simply delay help that people need now.'
          },
          {
            text: 'Will the Prime Minister withdraw these reforms, which amount to nothing less than an attack on the vulnerable?',
            effect: { polls: 0.3, party: 1, trust: 1, economics: -1 },
            label: 'Oppose outright',
            pmResponse: 'Calling sensible employment support an "attack on the vulnerable" is exactly the kind of scaremongering that helps no one into work.'
          }
        ]
      },
      {
        choices: [
          {
            text: 'Shouldn\'t the focus be on getting people into good, well-paid jobs rather than simply debating the benefits bill?',
            effect: { polls: 0.5, vision: 1 },
            label: 'Focus on employment',
            pmResponse: 'That is precisely the focus of our reforms, and the employment figures are moving in the right direction as a result.'
          },
          {
            text: 'Does the Prime Minister actually believe current benefits spending levels are sustainable in the long run?',
            effect: { polls: -0.3, media: -1 },
            label: 'Avoid the question',
            pmResponse: 'I notice the Right Honourable Member would rather avoid a straight answer on his own party\'s spending plans.'
          },
          {
            text: 'Will the Prime Minister defend the welfare system as a vital safety net rather than treating it as a target for cuts?',
            effect: { polls: 0.2, trust: 1, economics: -1 },
            label: 'Defend the safety net',
            pmResponse: 'It remains a vital safety net under this government, but a safety net that also helps people back to independence, not dependency.'
          }
        ]
      },
      {
        choices: [
          {
            text: 'Will the Prime Minister commit to a fair benefits cap that includes clear exemptions for the most vulnerable?',
            effect: { polls: 0.4, trust: 1 },
            label: 'Fair cap with exemptions',
            pmResponse: 'We already have exemptions in place for the most vulnerable, and the cap itself ensures fairness for taxpayers too.'
          },
          {
            text: 'Will the Prime Minister hold off on any further benefits cap changes until the full fiscal picture is clear?',
            effect: { polls: -0.2, economics: 1 },
            label: 'Defer commitment',
            pmResponse: 'We\'ve set out our fiscal position clearly, and further delay would only prolong uncertainty for claimants and taxpayers alike.'
          },
          {
            text: 'Will the Prime Minister scrap this arbitrary and harmful benefits cap altogether?',
            effect: { polls: 0.2, party: 1, trust: -1 },
            label: 'Reject the cap',
            pmResponse: 'It\'s not arbitrary — it reflects what is fair to ask of the taxpayer, and I make no apology for that.'
          }
        ]
      }
    ]
  },
  {
    id: 'pmq_devolution',
    topic: 'Devolution and the future of the union',
    context: 'The Prime Minister insists the union is "stronger than ever" and accuses you of playing politics with devolution.',
    exchanges: [
      {
        choices: [
          {
            text: 'Will the Prime Minister commit to a constructive review of further powers for the devolved nations?',
            effect: { polls: 0.4, vision: 1 },
            label: 'Constructive review',
            pmResponse: 'I\'m always open to constructive dialogue on devolution, but I won\'t pre-judge the outcome of any review before it\'s begun.'
          },
          {
            text: 'Will the Prime Minister reaffirm the current devolution settlement without further changes?',
            effect: { polls: 0.1, trust: 1 },
            label: 'Defend the status quo',
            pmResponse: 'The current settlement works well, and I see no compelling case for unpicking it at this time.'
          },
          {
            text: 'Is the Prime Minister simply neglecting the legitimate concerns of the devolved nations?',
            effect: { polls: 0.4, media: 1, trust: -1 },
            label: 'Attack neglect',
            pmResponse: 'I meet regularly with leaders across the union, and that accusation simply doesn\'t reflect the engagement that takes place.'
          }
        ]
      },
      {
        choices: [
          {
            text: 'Will the Prime Minister firmly rule out any new referendum on independence?',
            effect: { polls: 0.3, party: 1, trust: 1 },
            label: 'Firmly oppose',
            pmResponse: 'I agree entirely — now is not the time, and frankly it never serves the public to keep relitigating settled questions.'
          },
          {
            text: 'Shouldn\'t these questions be settled through ongoing dialogue rather than another divisive vote?',
            effect: { polls: 0.1, vision: 1 },
            label: 'Push dialogue',
            pmResponse: 'Dialogue is exactly the right approach, and that\'s how this government intends to keep handling these matters.'
          },
          {
            text: 'Will the Prime Minister leave the door open to a future referendum rather than shutting it down outright?',
            effect: { polls: -0.3, party: -1 },
            label: 'Leave door open',
            pmResponse: 'Leaving that door open just creates years of uncertainty — better to be clear now than equivocate for the sake of it.'
          }
        ]
      },
      {
        choices: [
          {
            text: 'Will the Prime Minister pledge a fairer funding formula for local services across all the nations of the union?',
            effect: { polls: 0.5, trust: 2, economics: -1 },
            label: 'Pledge fairer funding',
            pmResponse: 'We already operate a needs-based funding formula, and I\'m always willing to look again at whether it remains fit for purpose.'
          },
          {
            text: 'Doesn\'t responsibility for local service funding ultimately rest with the devolved governments themselves?',
            effect: { polls: 0.1, vision: 1 },
            label: 'Defer to devolved governments',
            pmResponse: 'Quite right — devolved governments make their own spending choices within the funding settlement we provide.'
          },
          {
            text: 'Isn\'t the strain on local services across the nations a direct result of this government\'s fiscal mismanagement?',
            effect: { polls: 0.4, media: 1, trust: -1 },
            label: 'Attack record',
            pmResponse: 'Funding to the nations has actually increased in real terms under this government — the Right Honourable Member should check his facts.'
          }
        ]
      }
    ]
  },
  {
    id: 'pmq_transport_infrastructure',
    topic: 'Transport strikes and crumbling infrastructure',
    context: 'The Prime Minister insists infrastructure investment is "at record levels" and blames unions for current disruption.',
    exchanges: [
      {
        choices: [
          {
            text: 'Will the Prime Minister get both sides back round the table urgently to end these damaging rail strikes?',
            effect: { polls: 0.5, trust: 1 },
            label: 'Call for talks',
            pmResponse: 'Talks are ongoing, and I welcome any constructive pressure to get a deal done quickly — but it takes both sides to compromise.'
          },
          {
            text: 'Will the Prime Minister at least express some sympathy for passengers caught up in this dispute, without taking sides?',
            effect: { polls: 0.1, trust: 1 },
            label: 'Sympathise with passengers',
            pmResponse: 'Of course passengers have my sympathy — that\'s precisely why we need this dispute resolved as quickly as possible.'
          },
          {
            text: 'Will the Prime Minister finally condemn these strikes as the unacceptable disruption they clearly are?',
            effect: { polls: 0.3, party: -2, trust: -1 },
            label: 'Condemn the strikes',
            pmResponse: 'I share the public\'s frustration, and frankly the unions need to explain why they keep choosing disruption over negotiation.'
          }
        ]
      },
      {
        choices: [
          {
            text: 'Will the Prime Minister commit to a clear, fully funded pipeline of major rail investment?',
            effect: { polls: 0.6, vision: 2, economics: -1 },
            label: 'Funded infrastructure pipeline',
            pmResponse: 'We already have record infrastructure investment committed, and I\'m happy to set out the full pipeline for the Right Honourable Member.'
          },
          {
            text: 'Will the Prime Minister guarantee that any new rail investment delivers genuine value for taxpayers\' money?',
            effect: { polls: 0.2, economics: 1 },
            label: 'Demand value for money',
            pmResponse: 'Value for money is at the heart of every infrastructure decision we make, unlike some of the blank-cheque promises from the other side.'
          },
          {
            text: 'Given the history of delays and cost overruns, why should anyone trust this government with another rail project?',
            effect: { polls: 0.3, media: 1, trust: -1 },
            label: 'Attack past failures',
            pmResponse: 'We\'ve learned lessons from past projects and tightened oversight considerably — that scrutiny is exactly why delivery is improving.'
          }
        ]
      },
      {
        choices: [
          {
            text: 'Will the Prime Minister pledge a dedicated fund to fix Britain\'s crumbling local roads and bridges?',
            effect: { polls: 0.5, economics: -1, trust: 1 },
            label: 'Dedicated repair fund',
            pmResponse: 'We\'ve already redirected funding from cancelled rail projects into local roads — exactly the kind of dedicated investment being asked for.'
          },
          {
            text: 'Will the Prime Minister give councils more flexibility over their own infrastructure funding to fix local roads faster?',
            effect: { polls: 0.2, vision: 1 },
            label: 'More council flexibility',
            pmResponse: 'Flexibility for councils is something we keep under constant review, alongside the direct funding already going to local highways.'
          },
          {
            text: 'Isn\'t the state of our local roads and bridges a direct result of years of underinvestment by this government?',
            effect: { polls: 0.4, media: 1, trust: -1 },
            label: 'Attack underinvestment',
            pmResponse: 'Investment in local infrastructure has actually increased under this government — the backlog predates us by some considerable time.'
          }
        ]
      }
    ]
  },
  {
    id: 'pmq_social_care',
    topic: 'Social care funding and an ageing population',
    context: 'The Prime Minister insists social care reform is "finally being delivered" and challenges your record on the issue.',
    exchanges: [
      {
        choices: [
          {
            text: 'Will the Prime Minister admit that these reforms still leave a major funding gap in social care?',
            effect: { polls: 0.5, trust: 1 },
            label: 'Highlight funding gap',
            pmResponse: 'These reforms are a significant first step, and I\'ve never claimed they solve every problem overnight.'
          },
          {
            text: 'Will the Prime Minister welcome the principle of these reforms while committing to faster delivery?',
            effect: { polls: 0.2, trust: 1 },
            label: 'Measured concession',
            pmResponse: 'I welcome the constructive tone, and yes, we are working to accelerate delivery wherever possible.'
          },
          {
            text: 'Are these social care reforms not simply too little, far too late, for families who need help now?',
            effect: { polls: 0.3, media: 1, trust: -1 },
            label: 'Dismiss as inadequate',
            pmResponse: 'This is the most significant social care reform in a generation — dismissing it outright does a disservice to the families it will help.'
          }
        ]
      },
      {
        choices: [
          {
            text: 'Will the Prime Minister set out a fully costed, long-term plan to fix social care funding for good?',
            effect: { polls: 0.7, economics: -1, vision: 2 },
            label: 'Costed long-term plan',
            pmResponse: 'We have published a long-term funding settlement, and I\'d welcome the opposition actually engaging with the detail rather than just criticising it.'
          },
          {
            text: 'Will the Prime Minister establish a genuine cross-party commission to find lasting consensus on social care?',
            effect: { polls: 0.3, vision: 1 },
            label: 'Cross-party commission',
            pmResponse: 'I\'m open to cross-party talks on the long-term shape of the system, provided it doesn\'t become another excuse for delay.'
          },
          {
            text: 'Why is the Prime Minister avoiding any firm commitment on social care until the next fiscal event?',
            effect: { polls: -0.3, trust: -1 },
            label: 'Defer the answer',
            pmResponse: 'Major funding commitments are rightly made at fiscal events — that\'s responsible government, not avoidance.'
          }
        ]
      },
      {
        choices: [
          {
            text: 'Will the Prime Minister back a fair, affordable cap on lifetime care costs for families?',
            effect: { polls: 0.4, trust: 1 },
            label: 'Back a fair cap',
            pmResponse: 'We already have a cap in place, and I believe it strikes the right balance between protection and affordability.'
          },
          {
            text: 'How exactly does the Prime Minister intend to fund a cap on care costs without further strain elsewhere?',
            effect: { polls: 0.1, economics: 1 },
            label: 'Question funding',
            pmResponse: 'The cap is funded as part of our wider fiscal plans, fully set out and scrutinised by the Office for Budget Responsibility.'
          },
          {
            text: 'Will the Prime Minister commit to further analysis before making any decision on a cap for families?',
            effect: { polls: -0.2, media: -1 },
            label: 'Decline to commit',
            pmResponse: 'We\'ve done the analysis already — families have waited long enough for a decision, not yet another review.'
          }
        ]
      }
    ]
  },
  {
    id: 'pmq_local_government_funding',
    topic: 'Local government funding and council bankruptcies',
    context: 'The Prime Minister insists council funding is "fair and sustainable" and blames poor local management for any shortfalls.',
    exchanges: [
      {
        choices: [
          {
            text: 'Will the Prime Minister acknowledge that years of real-terms cuts, not local mismanagement, are driving council collapse?',
            effect: { polls: 0.5, trust: 1 },
            label: 'Highlight funding cuts',
            pmResponse: 'Funding has actually kept pace overall — where councils are struggling, local decision-making is very often part of the story too.'
          },
          {
            text: 'While some councils could undoubtedly manage better, isn\'t funding the core problem here?',
            effect: { polls: 0.2, trust: 1 },
            label: 'Balanced response',
            pmResponse: 'I accept funding is part of the picture, but it isn\'t the whole picture, and good local management still matters enormously.'
          },
          {
            text: 'Is blaming local councils for this crisis not simply an exercise in shifting responsibility away from central government?',
            effect: { polls: 0.3, media: 1, trust: -1 },
            label: 'Reject the framing',
            pmResponse: 'I\'m not shifting blame — I\'m being honest that both funding and management matter, which is more than can be said for the alternative.'
          }
        ]
      },
      {
        choices: [
          {
            text: 'Will the Prime Minister deliver a fairer, multi-year funding settlement to stop more councils going bankrupt?',
            effect: { polls: 0.6, economics: -1, vision: 1 },
            label: 'Fairer funding settlement',
            pmResponse: 'We are moving towards multi-year settlements to give councils more certainty, and I expect to say more on this shortly.'
          },
          {
            text: 'Shouldn\'t reform of council spending and oversight come before any further central bailouts?',
            effect: { polls: 0.2, economics: 1 },
            label: 'Push spending reform',
            pmResponse: 'Reform and better oversight absolutely matter, and we\'re working with councils to ensure money is spent wisely.'
          },
          {
            text: 'Will the Prime Minister finally take responsibility for years of neglecting local government funding?',
            effect: { polls: 0.4, media: 1, trust: -1 },
            label: 'Attack record',
            pmResponse: 'Local government funding has grown under this government — the picture the Right Honourable Member paints simply isn\'t accurate.'
          }
        ]
      },
      {
        choices: [
          {
            text: 'Does the Prime Minister accept that modest, fair council tax rises are sometimes a necessary part of the solution?',
            effect: { polls: -0.1, economics: 1, trust: 1 },
            label: 'Accept necessity',
            pmResponse: 'Council tax decisions are rightly made locally, but I understand why some councils feel they have little choice.'
          },
          {
            text: 'Shouldn\'t central government close the funding gap, rather than expecting local taxpayers to foot the bill?',
            effect: { polls: 0.4, trust: 1 },
            label: 'Push central funding',
            pmResponse: 'We are providing significant central support, but local taxpayers also have a role to play in funding local services.'
          },
          {
            text: 'Rather than focusing on council tax, shouldn\'t the Prime Minister be tackling waste and inefficiency in local spending?',
            effect: { polls: -0.2, media: -1 },
            label: 'Avoid the question',
            pmResponse: 'Efficiency matters everywhere, but it\'s no substitute for a straight answer on funding, which I notice we still haven\'t had.'
          }
        ]
      }
    ]
  },
  {
    id: 'pmq_economy_growth',
    topic: 'The economy, growth and the productivity gap',
    context: 'The Prime Minister insists growth figures show the economy "turning a corner" and challenges your plan for productivity.',
    exchanges: [
      {
        choices: [
          {
            text: 'Will the Prime Minister admit that, compared to our international peers, this growth remains stubbornly weak?',
            effect: { polls: 0.5, trust: 1 },
            label: 'Highlight weak growth',
            pmResponse: 'Growth is improving, and international comparisons rarely tell the full story of the headwinds we\'ve faced.'
          },
          {
            text: 'Will the Prime Minister welcome this growth while setting out a clearer plan to sustain it?',
            effect: { polls: 0.2, trust: 1 },
            label: 'Measured concession',
            pmResponse: 'I welcome the recognition of progress, and yes, our growth plan continues to evolve as the economy strengthens.'
          },
          {
            text: 'Are these growth figures anything more than a statistical blip dressed up as an economic success story?',
            effect: { polls: 0.3, media: 1, trust: -1 },
            label: 'Dispute the numbers',
            pmResponse: 'These figures are independently verified, and dismissing every piece of good news as a "blip" is starting to look like a pattern.'
          }
        ]
      },
      {
        choices: [
          {
            text: 'What is the Prime Minister\'s actual plan to close the long-standing productivity gap with our competitors?',
            effect: { polls: 0.7, vision: 2, economics: 1 },
            label: 'Detailed growth plan',
            pmResponse: 'We have a comprehensive plan on skills, infrastructure and investment — far more substantial than anything offered from the opposition benches.'
          },
          {
            text: 'Doesn\'t economic stability and business confidence matter more right now than another flashy new initiative?',
            effect: { polls: 0.2, economics: 1 },
            label: 'Stability argument',
            pmResponse: 'Stability is exactly what this government has delivered, and businesses tell me that consistently.'
          },
          {
            text: 'Isn\'t this productivity gap simply the result of years of chronic underinvestment under this government?',
            effect: { polls: 0.4, media: 1, trust: -1 },
            label: 'Attack record',
            pmResponse: 'We\'ve increased capital investment significantly — the productivity challenge is a long-term one this government is finally addressing.'
          }
        ]
      },
      {
        choices: [
          {
            text: 'Will the Prime Minister reaffirm his respect for the independence of the Bank of England on interest rates?',
            effect: { polls: 0.3, trust: 1 },
            label: 'Defend independence',
            pmResponse: 'Absolutely — Bank of England independence is a cornerstone of economic credibility, and I won\'t undermine it.'
          },
          {
            text: 'Doesn\'t the Prime Minister accept that lower interest rates would offer real relief to struggling households right now?',
            effect: { polls: 0.4, economics: -1 },
            label: 'Push for relief',
            pmResponse: 'Interest rate decisions sit with the independent Bank of England, and that independence is precisely why we don\'t comment on rate paths.'
          },
          {
            text: 'Will the Prime Minister, for once, give a straight view on the direction of monetary policy?',
            effect: { polls: -0.2, media: -1 },
            label: 'Decline to comment',
            pmResponse: 'It would be entirely improper for me to comment on monetary policy, and the Right Honourable Member knows that perfectly well.'
          }
        ]
      }
    ]
  }
]
